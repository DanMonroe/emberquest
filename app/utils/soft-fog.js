// Continuous, one-sided fog contour smoothing. The original RexBoard fog polygons
// remain authoritative: this renderer can only add darkness, never reveal tiles.
// Fog styling is independent of the current map's art or map name.
export const softFogEnabled = debug => debug?.fog !== 'classic';

export const fogKey = ({ x, y }) => `${x}_${y}`;

export function extraFogAlpha(base, neighbor) {
  return base >= 1 || neighbor <= base ? 0 : (neighbor - base) / (1 - base);
}

export function edgeKey(a, b) {
  const pointKey = ({ x, y }) => `${Math.round(x * 100)},${Math.round(y * 100)}`;
  return [pointKey(a), pointKey(b)].sort().join('|');
}

export function tileFogAlpha(key, visible, seen) {
  return visible.has(key) ? 0 : seen.has(key) ? 0.4 : 1;
}

// Signed distance to the line, with the sign oriented toward the polygon center.
function inwardEdge(a, b, center) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy);
  const nx = -dy / length;
  const ny = dx / length;
  const sign = (center.x - a.x) * nx + (center.y - a.y) * ny >= 0 ? 1 : -1;
  return { x: a.x, y: a.y, bx: b.x, by: b.y, nx: nx * sign, ny: ny * sign };
}

export function featherAlpha(distance, width, amount) {
  const t = Math.max(0, Math.min(1, 1 - distance / width));
  return amount * t * t * (3 - 2 * t);
}

export function buildFogGeometry(board) {
  const tiles = new Map();
  const edgesByKey = new Map();
  board.forEachTileXY((tile) => {
    const key = fogKey(tile);
    // Rex may reuse the array; copy each point before the next call.
    const points = board.getGridPoints(tile.x, tile.y, true).map(p => ({ x: p.x, y: p.y }));
    if (points.length > 6 && edgeKey(points[0], points[0]) === edgeKey(points[points.length - 1], points[points.length - 1])) {
      points.pop();
    }
    if (points.length !== 6) {
      throw new Error('Expected six hex vertices from RexBoard');
    }
    const center = {
      x: points.reduce((sum, p) => sum + p.x, 0) / points.length,
      y: points.reduce((sum, p) => sum + p.y, 0) / points.length
    };
    const entry = { key, points, x: Math.min(...points.map(p => p.x)), y: Math.min(...points.map(p => p.y)), edges: [] };
    entry.width = Math.ceil(Math.max(...points.map(p => p.x)) - entry.x);
    entry.height = Math.ceil(Math.max(...points.map(p => p.y)) - entry.y);
    points.forEach((a, i) => {
      const b = points[(i + 1) % points.length];
      const edge = { ...inwardEdge(a, b, center), neighbor: null };
      entry.edges.push(edge);
      const id = edgeKey(a, b);
      if (edgesByKey.has(id)) {
        const other = edgesByKey.get(id);
        edge.neighbor = other.key;
        other.edge.neighbor = key;
      } else {
        edgesByKey.set(id, { key, edge });
      }
    });
    tiles.set(key, entry);
  });
  return tiles;
}

// A wider soft transition with a subtle, continuous world-space width variation.
// Periods are multiples of the castle grid spacing so texture variants can be reused.
export const DEFAULT_FEATHER_WIDTH = 24;
export const FEATHER_VARIATION = 4;
const PERIOD_X = 216;
const PERIOD_Y = 144;
const mod = (value, period) => ((value % period) + period) % period;

export function organicWidth(x, y, width) {
  const a = 2 * Math.PI * x / PERIOD_X;
  const b = 2 * Math.PI * y / PERIOD_Y;
  return width + FEATHER_VARIATION * (0.6 * Math.sin(a + b) + 0.4 * Math.cos(2 * a - b));
}

export function segmentDistance(x, y, edge) {
  const dx = edge.bx - edge.x;
  const dy = edge.by - edge.y;
  const t = Math.max(0, Math.min(1, ((x - edge.x) * dx + (y - edge.y) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - edge.x - t * dx, y - edge.y - t * dy);
}

// Look at adjoining tiles too: a nearby boundary must cast the same shadow
// on both sides of an equally visible hex seam. The finite segments round
// the ends of these shadows instead of extending straight lines indefinitely.
export function boundarySegments(tile, tiles, visible, seen) {
  const base = tileFogAlpha(tile.key, visible, seen);
  if (base >= 1) return [];
  const nearby = [tile, ...tile.edges.map(edge => tiles.get(edge.neighbor)).filter(Boolean)];
  const segments = new Map();
  nearby.forEach(entry => {
    const own = tileFogAlpha(entry.key, visible, seen);
    entry.edges.forEach(edge => {
      const other = edge.neighbor === null ? 1 : tileFogAlpha(edge.neighbor, visible, seen);
      if (Math.min(own, other) > base || Math.max(own, other) <= base) return;
      const amount = extraFogAlpha(base, Math.max(own, other));
      const key = edgeKey(edge, { x: edge.bx, y: edge.by });
      segments.set(key, { x: edge.x, y: edge.y, bx: edge.bx, by: edge.by, amount });
    });
  });
  return [...segments.values()];
}

// The union of visible/seen cells is sampled on a shared world-aligned
// raster, then blurred with three separable box passes (a Gaussian
// approximation). Thresholds deliberately inset the visual boundary so
// the original hex silhouette is hidden, without revealing unseen cells.
export const FOG_SAMPLE_STEP = 6;
export const FOG_NEIGHBOR_RINGS = 4;
export const FOG_CACHE_LIMIT = 384;

export function neighborhood(tile, tiles, rings=FOG_NEIGHBOR_RINGS) {
  const result = [tile], visited = new Set([tile.key]);
  for (let ring=0, first=0; ring<rings; ring++) {
    const end=result.length;
    for (; first<end; first++) {
      for (const e of result[first].edges) {
        const next=tiles.get(e.neighbor);
        if (next && !visited.has(next.key)) {
          visited.add(next.key);
          result.push(next);
        }
      }
    }
  }
  return result.sort((a,b)=>a.y-b.y||a.x-b.x);
}

function boxBlur(input, w, h, radius, horizontal) {
  const out=new Float32Array(input.length), n=2*radius+1;
  const major=horizontal?w:h, minor=horizontal?h:w;
  const index=(i,j)=>horizontal?j*w+i:i*w+j;
  for (let j=0;j<minor;j++) {
    let sum=0;
    for(let k=-radius;k<=radius;k++) sum+=input[index(Math.max(0,Math.min(major-1,k)),j)];
    for(let i=0;i<major;i++) {
      out[index(i,j)]=sum/n;
      sum+=input[index(Math.min(major-1,i+radius+1),j)]-input[index(Math.max(0,i-radius),j)];
    }
  }
  return out;
}

function blurMask(input,w,h,radius) {
  let out=input;
  for(let pass=0;pass<3;pass++) {
    out=boxBlur(out,w,h,radius,true);
    out=boxBlur(out,w,h,radius,false);
  }
  return out;
}

// The visible edge is intentionally recessed. The threshold is tuned so
// concave joins along adjacent hexes become almost straight while the
// center of a narrow visible corridor stays clear.
function smoothstep(low,high,value) {
  const p=Math.max(0,Math.min(1,(value-low)/(high-low)));
  return p*p*(3-2*p);
}

export function fogCoverage(value, broad=value,gradient=1) {
  const edge=smoothstep(.26,.40,value);
  // A much wider, translucent penumbra before the solid inset contour.
  // It rounds the large view outline rather than only the individual cells.
  // Where both sides of a narrow corridor overlap, attenuate the halo so
  // its usable center isn't swallowed by darkness.
  const narrowProtection=1-.90*(1-smoothstep(.025,.075,gradient))*smoothstep(.31,.46,broad)*(1-smoothstep(.25,.39,value));
  const penumbra=.62*smoothstep(.018,.49,broad)*narrowProtection;
  return 1-(1-edge)*(1-penumbra);
}

export function smoothFogField(tile, nearby, visible, seen, featherWidth=DEFAULT_FEATHER_WIDTH) {
  const step=FOG_SAMPLE_STEP, radius=Math.max(1,Math.min(5,Math.round(featherWidth/8)));
  const broadRadius=Math.max(radius,Math.min(6,Math.round(radius*1.7)));
  const margin=(broadRadius*3+2)*step;
  const x0=Math.floor(tile.x/step)*step-margin;
  const y0=Math.floor(tile.y/step)*step-margin;
  const w=Math.ceil((tile.x+tile.width-x0+margin)/step)+1;
  const h=Math.ceil((tile.y+tile.height-y0+margin)/step)+1;
  const state=new Int8Array(w*h).fill(-1);
  // Rasterize the complete union; only exact hex membership determines the
  // three input states. Shared-boundary samples resolve toward darkness.
  for(const entry of nearby) {
    const value=tileFogAlpha(entry.key,visible,seen);
    const minX=Math.max(0,Math.ceil((entry.x-x0)/step));
    const maxX=Math.min(w-1,Math.floor((entry.x+entry.width-x0)/step));
    const minY=Math.max(0,Math.ceil((entry.y-y0)/step));
    const maxY=Math.min(h-1,Math.floor((entry.y+entry.height-y0)/step));
    const code=value===0?0:value<1?1:2;
    for(let j=minY;j<=maxY;j++) for(let i=minX;i<=maxX;i++) {
      const x=x0+i*step,y=y0+j*step;
      if(entry.edges.every(e=>(x-e.x)*e.nx+(y-e.y)*e.ny>=-.0001)) {
        const k=j*w+i;
        state[k]=Math.max(state[k],code);
      }
    }
  }
  const notVisible=new Float32Array(w*h), unseen=new Float32Array(w*h);
  for(let k=0;k<state.length;k++) {
    notVisible[k]=state[k]===0?0:1;
    unseen[k]=state[k]===2||state[k]===-1?1:0;
  }
  const s1=blurMask(notVisible,w,h,radius),s2=blurMask(unseen,w,h,radius);
  const b1=blurMask(notVisible,w,h,broadRadius),b2=blurMask(unseen,w,h,broadRadius);
  const gradients=a=>{
    const out=new Float32Array(a.length);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++) {
      out[j*w+i]=Math.hypot(
        (a[j*w+Math.min(w-1,i+1)]-a[j*w+Math.max(0,i-1)])/2,
        (a[Math.min(h-1,j+1)*w+i]-a[Math.max(0,j-1)*w+i])/2);
    }
    return out;
  };
  const g1=gradients(s1),g2=gradients(s2);
  // Smooth the two distinct contour levels independently. This preserves
  // the explored-but-not-visible 40% shade and the 100% unseen blackout.
  // A truly isolated visible cell should still have a clear round center.
  // The cap ends well inside its hex, so it cannot change a shared seam.
  const isolated=visible.has(tile.key)&&tile.edges.every(e=>!visible.has(e.neighbor));
  const core=isolated?{
    x:tile.points.reduce((sum,p)=>sum+p.x,0)/tile.points.length,
    y:tile.points.reduce((sum,p)=>sum+p.y,0)/tile.points.length,
    radius:Math.min(tile.width,tile.height)*.30
  }:null;
  return { x0,y0,w,h,step,s1,s2,b1,b2,g1,g2,core };
}

export function smoothFogAlpha(field,x,y,base=0) {
  const {x0,y0,w,h,step,s1,s2,b1,b2,g1,g2}=field;
  const gx=Math.max(0,Math.min(w-1,(x-x0)/step)), gy=Math.max(0,Math.min(h-1,(y-y0)/step));
  const ix=Math.floor(gx),iy=Math.floor(gy),jx=Math.min(w-1,ix+1),jy=Math.min(h-1,iy+1);
  const fx=gx-ix,fy=gy-iy;
  const sample=a=>(a[iy*w+ix]*(1-fx)+a[iy*w+jx]*fx)*(1-fy)+(a[jy*w+ix]*(1-fx)+a[jy*w+jx]*fx)*fy;
  let desired=.4*fogCoverage(sample(s1),sample(b1),sample(g1))+.6*fogCoverage(sample(s2),sample(b2),sample(g2));
  if(field.core&&base===0) {
    const {x:cx,y:cy,radius}=field.core;
    const t=Math.max(0,Math.min(1,(Math.hypot(x-cx,y-cy)/radius-.30)/.70));
    desired=Math.min(desired,t*t*(3-2*t));
  }
  // Classic fog under this overlay always remains authoritative; the new
  // mask can only increase opacity, never remove it.
  return extraFogAlpha(base,Math.max(base,desired));
}

let textureCounter=0;

export default class SoftFog {
  constructor(scene, board, featherWidth=DEFAULT_FEATHER_WIDTH) {
    this.scene=scene;
    this.width=featherWidth;
    this.tiles=buildFogGeometry(board);
    this.sprites=new Map();
    this.textures=new Map();
    this.layouts=new Map();
    this.previousVisible=null;
    this.previousSeen=null;
    this.container=scene.add.container(0,0);
    scene.events.once('shutdown',()=>this.destroy());
  }

  update(visible,seen) {
    const dirty=new Set();
    if(!this.previousVisible) {
      seen.forEach(key=>dirty.add(key));
      visible.forEach(key=>dirty.add(key));
    } else {
      visible.forEach(key=>{if(!this.previousVisible.has(key))dirty.add(key);});
      this.previousVisible.forEach(key=>{if(!visible.has(key))dirty.add(key);});
      seen.forEach(key=>{if(!this.previousSeen.has(key))dirty.add(key);});
      this.previousSeen.forEach(key=>{if(!seen.has(key))dirty.add(key);});
    }
    // All cells inside the smoothing kernel must regenerate together.
    for(let ring=0;ring<FOG_NEIGHBOR_RINGS;ring++) {
      [...dirty].forEach(key=>{
        const tile=this.tiles.get(key);
        if(tile)tile.edges.forEach(e=>{if(e.neighbor!==null)dirty.add(e.neighbor);});
      });
    }
    dirty.forEach(key=>this.refreshTile(key,visible,seen));
    this.previousVisible=new Set(visible);
    this.previousSeen=new Set(seen);
    // Avoid keeping every historical boundary pattern on mobile GPUs.
    if(this.textures.size>FOG_CACHE_LIMIT) {
      const active=new Set([...this.sprites.values()].map(s=>s.texture.key));
      for(const [signature,key] of this.textures) {
        if(this.textures.size<=FOG_CACHE_LIMIT)break;
        if(!key||!active.has(key)) {
          if(key)this.scene.textures.remove(key);
          this.textures.delete(signature);
        }
      }
    }
  }

  refreshTile(key,visible,seen) {
    const tile=this.tiles.get(key);
    if(!tile)return;
    const base=tileFogAlpha(key,visible,seen);
    const existing=this.sprites.get(key);
    let texture=null;
    if(base<1) {
      const layout=this.layoutFor(tile);
      const nearby=layout.nearby;
      if(nearby.some(e=>tileFogAlpha(e.key,visible,seen)>base||e.edges.some(edge=>edge.neighbor===null))) {
        texture=this.textureFor(tile,layout,visible,seen,base);
      }
    }
    if(!texture) {
      if(existing){existing.destroy();this.sprites.delete(key);}
    } else if(existing) {
      existing.setTexture(texture);
    } else {
      const image=this.scene.add.image(tile.x,tile.y,texture).setOrigin(0,0);
      this.container.add(image);
      this.sprites.set(key,image);
    }
  }

  layoutFor(tile) {
    if(this.layouts.has(tile.key))return this.layouts.get(tile.key);
    const nearby=neighborhood(tile,this.tiles);
    const local=(x,y)=>[Math.round((x-tile.x)*100),Math.round((y-tile.y)*100)];
    // Static geometry is computed once per tile instead of rebuilding long
    // cache keys on every movement. Only the opacity states change.
    const layout={nearby,signature:JSON.stringify([tile.points.map(p=>local(p.x,p.y)),
      nearby.map(e=>e.points.map(p=>local(p.x,p.y))),this.width,
      Math.round(mod(tile.x,FOG_SAMPLE_STEP)*100),Math.round(mod(tile.y,FOG_SAMPLE_STEP)*100)])};
    this.layouts.set(tile.key,layout);
    return layout;
  }

  textureFor(tile,layout,visible,seen,base) {
    const nearby=layout.nearby;
    const states=nearby.map(e=>visible.has(e.key)?0:seen.has(e.key)?1:2).join('');
    const signature=layout.signature+'|'+base+'|'+states;
    if(this.textures.has(signature))return this.textures.get(signature);
    const field=smoothFogField(tile,nearby,visible,seen,this.width);
    const alpha=new Uint8Array(tile.width*tile.height);
    let any=false;
    for(let y=0;y<tile.height;y++)for(let x=0;x<tile.width;x++) {
      const wx=tile.x+x+.5,wy=tile.y+y+.5;
      if(tile.edges.every(e=>(wx-e.x)*e.nx+(wy-e.y)*e.ny>=-.0001)) {
        const value=Math.round(255*smoothFogAlpha(field,wx,wy,base));
        alpha[y*tile.width+x]=value;
        if(value)any=true;
      }
    }
    if(!any){this.textures.set(signature,null);return null;}
    const key=`hd-fog-${textureCounter++}`;
    const texture=this.scene.textures.createCanvas(key,tile.width,tile.height);
    const ctx=texture.getContext(),pixels=ctx.createImageData(tile.width,tile.height);
    for(let k=0;k<alpha.length;k++)pixels.data[k*4+3]=alpha[k];
    ctx.putImageData(pixels,0,0);
    texture.refresh();
    texture.setFilter(0);
    this.textures.set(signature,key);
    return key;
  }

  destroy() {
    if(this.container&&this.container.scene)this.container.destroy();
    this.container=null;
    this.sprites.clear();
    this.textures.forEach(key=>{if(key)this.scene.textures.remove(key);});
    this.textures.clear();
    this.layouts.clear();
    this.tiles.clear();
  }
}


