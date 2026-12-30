// The art is static; this is a small, scene-local animated CanvasTexture.
// It is inserted before the board/fog and explicitly clipped to current FOV.
// Nothing here changes map data, sprite visibility, inventory or progression.
import { cabinLights, cabinTextureKey, cabinLightPassable } from './cabin-art';
import { EFFECT_KEYS } from './effect-preferences';
import { castleTerrainGroup } from './castle-line-of-sight';
import { groundsTextureKey, isGroundsFoliage, isGroundsWater, isGroundsLava, isGroundsIce } from './grounds-art';

const ART_SCALE = 3042 / 1000;
const TAU = Math.PI * 2;
const SIZE = 768;
const FRAME_MS = 50;
const point = (x, y) => ({ x: x * ART_SCALE, y: y * ART_SCALE });
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const tileKey = ({ x, y }) => x + '_' + y;
const terrainGroup = attrs => attrs ? castleTerrainGroup(attrs, attrs.w) : 'wall';

// Calibrated against the registered 1000px-wide composite map. Anchor is
// the floor at the foot of the wall, not the raised painted flame.
const TORCHES = [
  [198,205,205,216], [251,174,257,186], [302,141,308,154],
  [345,202,340,216], [378,151,383,160], [409,128,415,139],
  [302,323,310,331], [267,337,271,350], [207,326,207,340],
  [482,297,477,313], [510,297,516,310], [551,272,550,285],
  [594,266,589,278], [606,282,602,292], [571,357,564,370],
  [598,357,601,372], [636,340,643,351], [665,323,672,335],
  [400,371,397,385], [421,359,420,372], [427,470,420,484],
  [448,464,450,479], [487,442,493,455], [511,432,517,446],
  [262,475,273,488,1.5], [552,489,563,500], [582,479,588,492],
  [591,490,597,506], [710,389,721,398], [870,270,879,280],
  [549,18,550,23,0.75], [584,18,584,23,0.75],
  [549,61,552,68,0.75], [584,61,581,68,0.75],
  [547,108,560,119,0.78,1], [594,108,581,119,0.78,1],
  [860,324,851,335,0.78,1], [884,339,875,349,0.78,1],
  [250,518,249,530], [338,570,341,582], [430,617,431,628],
  [500,632,500,642], [640,638,642,648], [745,568,750,578]
].map(([x,y,ax,ay,size=1,fixture=0], i) => ({...point(x,y), anchor: point(ax,ay), radius: 130 + 18*size, size, fixture, seed:i*1.73}));

const FOUNTAINS = [point(927,368),point(857,416)];

// Each small crown or reed clump samples the registered HD texture itself,
// with a feathered alpha mask. Sway translates/rotates just that isolated
// patch; the rest of the grass, walls and tree trunk remain still.
const SWAY = [
  ['entrance-north', 395,33,10,12], ['entrance-north', 447,59,9,12],
  ['entrance-north', 689,44,9,12], ['entrance-north', 729,68,9,12],
  ['entrance-north', 535,15,7,9], ['entrance-north', 608,15,7,9],
  ['entrance-east', 959,467,10,12], ['entrance-east', 928,532,16,13],
  ['entrance-east', 972,484,7,10], ['entrance-east', 785,539,8,10],
  ['moat-west', 57,120,10,10], ['moat-west', 41,170,11,13],
  ['moat-west', 47,253,10,13], ['moat-west', 21,410,12,13],
  ['moat-west', 41,519,13,12], ['moat-west', 72,580,11,13],
  ['moat-south', 332,741,14,12], ['moat-south', 376,720,11,13],
  ['moat-south', 514,742,12,12], ['moat-south', 705,702,15,12],
  ['moat-south', 768,741,13,12], ['moat-south', 806,695,12,12]
].map(([key,x,y,rx,ry],i)=>({key,...point(x,y),rx:rx*ART_SCALE,ry:ry*ART_SCALE,seed:i*2.31}));

function polygon(ctx, points) {
  if (!points.length) return;
  ctx.moveTo(points[0].x, points[0].y);
  points.slice(1).forEach(p => ctx.lineTo(p.x,p.y));
  ctx.closePath();
}

export function lightRayEnd(origin, angle, radius, canPass, step = 10) {
  const dx = Math.cos(angle), dy = Math.sin(angle);
  let length = 0;
  for (let d = step; d <= radius; d += step) {
    if (!canPass(origin.x + dx*d, origin.y + dy*d)) break;
    length = d;
  }
  return {x: origin.x + dx*length, y: origin.y + dy*length};
}

export function flicker(time, seed) {
  return 0.86 + 0.10*Math.sin(time*9.1+seed) + 0.04*Math.sin(time*17.7+seed*3);
}

export default class CastleEffects {
  constructor(scene, patches, outdoors = false, cabin = false) {
    this.cabin = cabin;
    this.outdoors = outdoors;
    this.patchTextureKey = cabin ? () => cabinTextureKey(scene.mapname) : outdoors ? key => groundsTextureKey(key, scene.mapname) : key => 'castle_hd_' + key;
    this.scene = scene;
    this.patches = patches;
    this.lastFrame = -Infinity;
    this.textureKey = 'castle-live-effects';
    this.texture = scene.textures.createCanvas(this.textureKey, SIZE, SIZE);
    if (!this.texture) throw new Error('Canvas texture unavailable');
    this.texture.setFilter(0);
    this.ctx = this.texture.getContext();
    this.image = scene.add.image(0, 0, this.textureKey).setOrigin(0).setVisible(false);
    this.lights = cabin ? cabinLights(scene.mapname) : outdoors ? [] : TORCHES.map(t => ({ ...t }));
    if (outdoors && scene.mapname === 'm13') {
      // Two small canvases below the normal fog and actors. Map tours can
      // view both cones even when the player is outside their sight range.
      this.vents = [[31,20],[41,11]].map(([x,y]) => {
        const key = 'm13-vent-' + x;
        const texture = scene.textures.createCanvas(key, 176, 208);
        const image = scene.add.image(10 + 54*x, 72*y - 43, key).setOrigin(.5, 144/208);
        return { key, texture, image, phase: x };
      });
    }
    this.crowns = [];
    this.visibleSet = null;
    this.tiles = [];
    scene.events.once('shutdown', () => this.destroy());
  }

  tileAt(x, y) {
    const tile = this.scene.board.worldXYToTileXY(x,y,true);
    const attrs = this.scene.data.get('tileAttributes');
    return attrs?.[tile.y]?.[tile.x];
  }

  visibleAt(x,y) {
    const tile = this.scene.board.worldXYToTileXY(x,y,true);
    return this.scene.lastSeenTiles.has(tileKey(tile));
  }

  // Reject missing/impassable sight hexes, tall furniture and solid boundary
  // transitions, using source floor type. Iron gate shadows are a separate
  // cosmetic layer. This is intentionally conservative at doorway edges.
  lightPolygon(light) {
    const anchor = light.anchor;
    const attrs = this.tileAt(anchor.x,anchor.y);
    if (this.cabin) {
      // A painted sconce can be on a solid wall; find the closest adjoining
      // floor point if its hand-registered anchor is not passable.
      let start = anchor;
      if (!cabinLightPassable(attrs)) {
        const candidates = [];
        for(let r=10;r<=56;r+=10)for(let i=0;i<12;i++){
          const a=i*TAU/12, p={x:anchor.x+r*Math.cos(a),y:anchor.y+r*Math.sin(a)};
          if(cabinLightPassable(this.tileAt(p.x,p.y))) candidates.push(p);
        }
        start=candidates[0];
        if(!start)return [];
      }
      light.anchor=start;
      return Array.from({length:72},(_,i)=>lightRayEnd(start,i*TAU/72,light.radius,
        (x,y)=>cabinLightPassable(this.tileAt(x,y))));
    }
    const group = terrainGroup(attrs);
    if (group === 'wall' || attrs.sC >= 128) return [];
    const canPass = (x,y) => {
      const tile = this.tileAt(x,y);
      return !!tile && tile.sC < 128 && terrainGroup(tile) === group;
    };
    return Array.from({length:72},(_,i)=>lightRayEnd(anchor,i*TAU/72,light.radius,canPass));
  }

  initializeCrowns() {
    // Register foliage only to sight-cost forest tiles, not open paths.
    // Outdoor canopies use a continuous transparent light mask instead of
    // moving copies of painted ground. Keep the castle's existing sway.
    const sway = SWAY;
    this.crowns = sway.flatMap(item => {
      const patch = this.patches.find(p => p.key === item.key);
      const key = this.patchTextureKey(item.key);
      if (!patch || !this.scene.textures.exists(key)) return [];
      const src = this.scene.textures.get(key).getSourceImage();
      const {x,y,rx,ry}=item;
      if (x-rx<patch.x || y-ry<patch.y || x+rx>patch.x+patch.width || y+ry>patch.y+patch.height) return [];
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(rx*2); canvas.height = Math.ceil(ry*2);
      const c = canvas.getContext('2d');
      const sx = src.width/patch.width, sy = src.height/patch.height;
      c.drawImage(src,(x-rx-patch.x)*sx,(y-ry-patch.y)*sy,2*rx*sx,2*ry*sy,0,0,canvas.width,canvas.height);
      c.globalCompositeOperation='destination-in';
      c.save(); c.translate(canvas.width/2,canvas.height/2); c.scale(canvas.width/2,canvas.height/2);
      const fade=c.createRadialGradient(0,0,0.45,0,0,1);
      fade.addColorStop(0,'#fff'); fade.addColorStop(1,'rgba(255,255,255,0)');
      c.fillStyle=fade; c.fillRect(-1,-1,2,2); c.restore();
      return [{...item,canvas}];
    });
  }

  initializeArtMask() {
    // The art contains black cutaway void inside some otherwise visible hexes.
    // Clip the animated overlay to non-void artwork, not just the hex grid.
    // At half resolution this is one small cached mask, never read per frame.
    const map = this.scene.map.texture.getSourceImage();
    const mask = document.createElement('canvas');
    mask.width = Math.ceil(map.width/2);
    mask.height = Math.ceil(map.height/2);
    const c = mask.getContext('2d', {willReadFrequently:true});
    c.drawImage(map,0,0,mask.width,mask.height);
    this.patches.forEach(p=>{
      const key=this.patchTextureKey(p.key);
      if(this.scene.textures.exists(key)){
        c.drawImage(this.scene.textures.get(key).getSourceImage(),p.x/2,p.y/2,p.width/2,p.height/2);
      }
    });
    const pixels=c.getImageData(0,0,mask.width,mask.height);
    if(this.outdoors) this.initializeOutdoorCanopyMask(pixels,mask.width,mask.height);
    for(let i=0;i<pixels.data.length;i+=4){
      const brightness=Math.max(pixels.data[i],pixels.data[i+1],pixels.data[i+2]);
      pixels.data[i+3]=Math.min(255,Math.max(0,(brightness-12)*255/32));
      pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=255;
    }
    c.putImageData(pixels,0,0);
    this.artMask=mask;
    this.artMaskSize={width:map.width,height:map.height};
  }

  initializeOutdoorCanopyMask(pixels,width,height) {
    // Build once from the flattened HD image. Green foliage is selected by
    // its actual painted color, AND by the original forest tile data.
    const mask=document.createElement('canvas');
    mask.width=width;mask.height=height;
    const c=mask.getContext('2d');
    const color=c.createImageData(width,height);
    for(let i=0;i<pixels.data.length;i+=4){
      const r=pixels.data[i],g=pixels.data[i+1],b=pixels.data[i+2];
      const green=Math.max(0,Math.min(1,(g-Math.max(r,b)+3)/25));
      const light=Math.max(0,Math.min(1,(g-22)/55));
      color.data[i]=color.data[i+1]=color.data[i+2]=255;
      color.data[i+3]=Math.round(255*green*light);
    }
    c.putImageData(color,0,0);
    const forest=document.createElement('canvas');
    forest.width=width;forest.height=height;
    const f=forest.getContext('2d');
    f.scale(0.5,0.5);f.fillStyle='white';f.beginPath();
    this.scene.data.get('tileAttributes').forEach(row=>row.forEach(tile=>{
      if(isGroundsFoliage(tile.w)) polygon(f,this.scene.board.getGridPoints(tile.x,tile.y,true));
    }));
    f.fill();
    c.globalCompositeOperation='destination-in';
    c.filter='blur(3px)';c.drawImage(forest,0,0);
    c.filter='none';c.globalCompositeOperation='source-over';
    this.outdoorCanopyMask=mask;
    this.outdoorFoliageLayer=document.createElement('canvas');
    this.outdoorFoliageLayer.width=SIZE;this.outdoorFoliageLayer.height=SIZE;
  }

  drawOutdoorFoliage(t) {
    if(!this.outdoorCanopyMask)this.initializeArtMask();
    const {x,y,w,h}=this.bounds,extent=Math.max(w,h),scale=SIZE/extent;
    const layer=this.outdoorFoliageLayer, c=layer.getContext('2d');
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,SIZE,SIZE);
    c.setTransform(scale,0,0,scale,-x*scale,-y*scale);
    // Slow, irregular bands of faint sunlight pass through a continuous
    // canopy. No pixels of the painted landscape are copied or displaced.
    const spacing=120, phase=(t*9)%spacing;
    for(let n=Math.floor((x-phase)/spacing)-1;n<=Math.ceil((x+w-phase)/spacing)+1;n++){
      const p=n*spacing+phase;
      const g=c.createLinearGradient(p-45,0,p+45,0);
      g.addColorStop(0,'rgba(216,224,144,0)');
      g.addColorStop(.45,'rgba(216,224,144,0.055)');
      g.addColorStop(.65,'rgba(216,224,144,0.035)');
      g.addColorStop(1,'rgba(216,224,144,0)');
      c.fillStyle=g;c.fillRect(x,y,w,h);
    }
    c.globalCompositeOperation='destination-in';
    c.drawImage(this.outdoorCanopyMask,0,0,this.artMaskSize.width,this.artMaskSize.height);
    c.globalCompositeOperation='source-over';
    this.ctx.drawImage(layer,x,y,extent,extent);
  }

  rebuildVisible() {
    const board = this.scene.board;
    this.tiles = Array.from(this.scene.lastSeenTiles, key=>{
      const [x,y]=key.split('_').map(Number);
      const attrs=this.scene.data.get('tileAttributes')?.[y]?.[x];
      const points=board.getGridPoints(x,y,true).map(p=>({x:p.x,y:p.y}));
      const center=board.tileXYToWorldXY(x,y);
      return { attrs, points, x:center.x, y:center.y };
    }).filter(t=>t.attrs);
    this.visibleSet=this.scene.lastSeenTiles;
    if (!this.tiles.length) return;
    const points=this.tiles.flatMap(t=>t.points);
    this.bounds = {
      x:Math.floor(Math.min(...points.map(p=>p.x))),
      y:Math.floor(Math.min(...points.map(p=>p.y))),
      w:Math.ceil(Math.max(...points.map(p=>p.x))-Math.min(...points.map(p=>p.x)))+2,
      h:Math.ceil(Math.max(...points.map(p=>p.y))-Math.min(...points.map(p=>p.y)))+2
    };
  }

  drawLava(t) {
    const tiles=this.tiles.filter(tile=>isGroundsLava(tile.attrs.w));
    if(!tiles.length)return;
    if(!this.lavaMask){
      // Source raster has final authority: do not animate any new molten pixels
      // outside the original hazard even if AI paint extends beyond it.
      const map=this.scene.map.texture.getSourceImage();
      const mask=document.createElement('canvas');
      mask.width=Math.ceil(map.width/2);mask.height=Math.ceil(map.height/2);
      const mc=mask.getContext('2d',{willReadFrequently:true});
      mc.drawImage(map,0,0,mask.width,mask.height);
      const pixels=mc.getImageData(0,0,mask.width,mask.height);
      for(let i=0;i<pixels.data.length;i+=4){
        const r=pixels.data[i],g=pixels.data[i+1],b=pixels.data[i+2];
        pixels.data[i+3]=r>105&&r>g*1.55&&r>b*1.7&&g>b*1.1?255:0;
        pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=255;
      }
      mc.putImageData(pixels,0,0);this.lavaMask=mask;
      this.lavaMaskSize={width:map.width,height:map.height};
      this.lavaLayer=document.createElement('canvas');
      this.lavaLayer.width=SIZE;this.lavaLayer.height=SIZE;
    }
    const {x,y,w,h}=this.bounds,extent=Math.max(w,h),scale=SIZE/extent;
    const layer=this.lavaLayer,c=layer.getContext('2d');
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,SIZE,SIZE);
    c.setTransform(scale,0,0,scale,-x*scale,-y*scale);
    tiles.forEach(tile=>{
      c.save();c.beginPath();polygon(c,tile.points);c.clip();
      for(let i=0;i<3;i++){
        const phase=(t*.28+i/3+tile.x*.002+tile.y*.003)%1;
        const px=tile.x-30+phase*60,py=tile.y+Math.sin(i*3+tile.x*.04)*18;
        const a=.12+.24*Math.sin(phase*Math.PI);
        const g=c.createRadialGradient(px,py,0,px,py,15);
        g.addColorStop(0,'rgba(255,218,105,'+a+')');
        g.addColorStop(1,'rgba(255,85,0,0)');
        c.fillStyle=g;c.fillRect(px-15,py-15,30,30);
      }
      c.restore();
    });
    c.globalCompositeOperation='destination-in';
    c.drawImage(this.lavaMask,0,0,this.lavaMaskSize.width,this.lavaMaskSize.height);
    c.globalCompositeOperation='source-over';
    this.ctx.drawImage(layer,x,y,extent,extent);
  }

  // Native m12 coordinates. The caller clips to the current FOV.
  drawPirateEyes(t) {
    const c = this.ctx;
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (const side of [-1,1]) {
      const cx = 1590 + side * 285;
      if (!this.tiles.some(p => Math.abs(p.x-cx)<370 && Math.abs(p.y-1410)<310)) continue;
      const glow = c.createRadialGradient(cx,1420,0,cx,1420,280);
      glow.addColorStop(0, 'rgba(240,12,6,' + (0.34+0.11*Math.sin(t*3+side)) + ')');
      glow.addColorStop(1,'rgba(168,0,0,0)');
      c.fillStyle = glow;
      c.fillRect(cx-280,1140,560,560);
      for (let i=0; i<73; i++) {
        const u=i/72, x=1590+side*(58+482*u);
        const y=1410-102*Math.sin(2.38*u)+40*Math.pow(u,9);
        const phase=t*6+side+i*1.73;
        const h=(30+14*Math.sin(phase)+10*Math.sin(phase*1.6))*Math.pow(Math.sin(Math.PI*u),0.4);
        const sway=9*Math.sin(phase*.54);
        const g=c.createRadialGradient(x,y,0,x,y,37);
        g.addColorStop(0,'rgba(255,58,2,.38)');
        g.addColorStop(1,'rgba(210,14,0,0)');
        c.fillStyle=g;
        c.fillRect(x-37,y-37,74,74);
        c.fillStyle='rgba(255,101,8,.84)';
        c.beginPath();
        c.moveTo(x-6,y);
        c.bezierCurveTo(x-10,y-h*.34,x+sway,y-h*.45,x+sway,y-h);
        c.quadraticCurveTo(x+12,y-h*.3,x+6,y);
        c.fill();
        if (i%4===0) {
          const rise=(t*0.72+i*.37)%1;
          c.fillStyle='rgba(255,180,30,'+(1-rise)+')';
          c.fillRect(x+sway,y-16-rise*62,2,3);
        }
      }
    }
    c.restore();
  }

  drawVolcanoes(time, enabled) {
    if (!this.vents || time - this.lastVentFrame < FRAME_MS) return;
    this.lastVentFrame = time;
    for (const { image, texture, phase } of this.vents) {
      image.setVisible(enabled);
      if (!enabled) continue;
      const c = texture.getContext(), t = time / 1000 + phase;
      c.clearRect(0,0,176,208);
      const plume = (x,y,r,color) => {
        const gradient = c.createRadialGradient(x,y,0,x,y,r);
        gradient.addColorStop(0,color);
        gradient.addColorStop(1,'rgba(40,29,34,0)');
        c.fillStyle = gradient;
        c.fillRect(x-r,y-r,2*r,2*r);
      };
      for (let i=0; i<11; i++) {
        const age = (t*.32+i/11)%1;
        plume(88+age*(28+12*Math.sin(3*t-8*age)),140-age*111,
          13+age*29,'rgba(49,42,51,'+(.64*(1-age))+')');
      }
      c.globalCompositeOperation = 'lighter';
      const pulse = .5+.3*Math.sin(4*t)+.2*Math.sin(11*t);
      plume(88,144,31+14*pulse,'rgba(255,62,2,'+(.52+.36*pulse)+')');
      plume(88,144,12+6*pulse,'rgba(255,172,32,.94)');
      for (let i=0; i<18; i++) {
        const a=(t*.85+i/18)%1;
        c.fillStyle='rgba(255,161,30,'+(1-a)+')';
        c.fillRect(88+Math.cos(i*27)*a*41,144-(35+i*2)*a+14*a*a,2,3);
      }
      c.globalCompositeOperation = 'source-over';
      texture.refresh();
    }
  }

  drawWater(t) {
    const c=this.ctx;
    this.tiles.filter(tile=>this.outdoors ? isGroundsWater(tile.attrs.w) : tile.attrs.w==='Wot' || tile.attrs.w==='Ww^Ewf').forEach(tile=>{
      c.save(); c.beginPath(); polygon(c,tile.points); c.clip();
      for(let i=0;i<4;i++){
        const seed=tile.x*0.013+tile.y*0.021+i*2.13;
        const phase=(t*0.34+seed)%1;
        const x=tile.x-20+phase*39, y=tile.y+Math.sin(seed*2)*19;
        const a=this.outdoors ? 0.018+0.07*Math.pow(Math.sin(phase*Math.PI),2) : 0.09+0.21*Math.pow(Math.sin(phase*Math.PI),2);
        c.strokeStyle='rgba(169,226,220,'+a+')';
        c.lineWidth=0.9;
        c.beginPath(); c.moveTo(x-7,y); c.quadraticCurveTo(x,y-1.8,x+9,y+0.3); c.stroke();
      }
      c.restore();
    });
    if (this.outdoors) { this.drawShipWake(t); return; }
    FOUNTAINS.forEach((p,i)=>{
      if(!this.visibleAt(p.x,p.y)) return;
      for(let j=0;j<7;j++){
        const phase=(t*0.85+j/7)%1;
        const angle=j*2.399+i;
        const x=p.x+Math.cos(angle)*phase*12;
        const y=p.y-18*Math.sin(phase*Math.PI)+Math.sin(angle)*phase*4;
        c.fillStyle='rgba(187,242,255,'+(0.65*(1-phase))+')';
        c.beginPath();c.ellipse(x,y,1.2,2.3,0,0,TAU);c.fill();
      }
      c.strokeStyle='rgba(160,225,242,'+(0.3*(1-(t%1)))+')';
      c.beginPath();c.ellipse(p.x,p.y+2,5+(t%1)*12,2+(t%1)*4,0,0,TAU);c.stroke();
    });
  }

  drawShipWake(t) {
    // A bounded, cosmetic wake follows actual boarded transport movement.
    // Ice chips appear only for a ship with the existing ice travel flag.
    if(!['intro3','m7'].includes(this.scene.mapname)) return;
    const ship=this.scene.player?.container?.boardedTransport;
    const breaksIce=this.scene.mapname==='m7' && !!(ship?.config?.flagAttributes?.tF & 16);
    if(!ship || (this.scene.mapname==='m7'&&!breaksIce)){this.wake=[];this.lastShipPosition=null;return;}
    const current={x:ship.x,y:ship.y,t};
    this.wake=(this.wake||[]).filter(p=>t-p.t<1.1);
    const previous=this.lastShipPosition;
    if(previous){
      const dx=current.x-previous.x,dy=current.y-previous.y,d=Math.hypot(dx,dy);
      if(d>1 && d<75){
        this.wake.push({x:current.x-dx/d*18,y:current.y-dy/d*18,dx:dx/d,dy:dy/d,t});
      }else if(d>=75){this.wake=[];}
    }
    this.lastShipPosition=current;
    const c=this.ctx;
    c.save();c.beginPath();
    this.tiles.filter(tile=>isGroundsWater(tile.attrs.w)).forEach(tile=>polygon(c,tile.points));
    c.clip();
    this.wake.forEach(p=>{
      const age=(t-p.t)/1.1,spread=5+16*age;
      c.strokeStyle='rgba(195,231,223,'+(0.18*(1-age))+')';
      c.lineWidth=1.3;
      c.beginPath();c.moveTo(p.x-p.dy*spread,p.y+p.dx*spread);
      c.quadraticCurveTo(p.x-p.dx*(5+age*8),p.y-p.dy*(5+age*8),p.x+p.dy*spread,p.y-p.dx*spread);
      c.stroke();
    });
    c.restore();
    if(breaksIce){
      c.save();c.beginPath();
      this.tiles.filter(tile=>isGroundsIce(tile.attrs.w)).forEach(tile=>polygon(c,tile.points));
      c.clip();
      for(const p of this.wake){
        const age=(t-p.t)/1.1,spread=7+17*age,alpha=.60*(1-age);
        for(const side of [-1,1]){
          const x=p.x-p.dx*(3+age*13)-p.dy*spread*side;
          const y=p.y-p.dy*(3+age*13)+p.dx*spread*side;
          c.fillStyle='rgba(202,239,249,'+alpha+')';
          c.strokeStyle='rgba(72,137,172,'+(alpha*.72)+')';c.lineWidth=.75;
          c.beginPath();c.moveTo(x-p.dx*5,y-p.dy*5);
          c.lineTo(x+p.dy*side*5,y-p.dx*side*5);
          c.lineTo(x+p.dx*4,y+p.dy*4);c.closePath();c.fill();c.stroke();
          c.strokeStyle='rgba(212,239,250,'+(alpha*.75)+')';
          c.beginPath();c.moveTo(x,y);
          c.lineTo(x-p.dx*4-p.dy*side*5,y-p.dy*4+p.dx*side*5);
          c.lineTo(x-p.dx*9-p.dy*side*3,y-p.dy*9+p.dx*side*3);c.stroke();
        }
      }
      c.restore();
    }
  }

  drawFoliage(t) {
    if(this.outdoors){this.drawOutdoorFoliage(t);return;}
    if (!this.crownsReady) {this.initializeCrowns();this.crownsReady=true;}
    const c=this.ctx;
    this.crowns.forEach(p=>{
      if(!this.visibleAt(p.x,p.y)) return;
      c.save();c.translate(p.x,p.y+p.ry*0.4);
      c.rotate(Math.sin(t*1.65+p.seed)*0.031);
      c.translate(Math.sin(t*1.8+p.seed)*1.5,-p.ry*0.4);
      c.drawImage(p.canvas,-p.rx,-p.ry,p.rx*2,p.ry*2);
      c.restore();
    });
  }

  drawFlame(light,t) {
    const c=this.ctx, f=flicker(t,light.seed), size=light.size;
    const x=light.x, y=light.y;
    const height=(7+5*f)*size, bend=Math.sin(t*9+light.seed)*2*size;
    // Tiny wall sconces at the two gateway corridors provide an actual local
    // light source where the HD artwork had no flame. No floor obstruction.
    if(light.fixture){
      c.lineWidth=2*size;c.strokeStyle='#493623';
      c.beginPath();c.moveTo(x,y+size);c.lineTo(x,y+10*size);c.lineTo(x+4*size,y+12*size);c.stroke();
      c.fillStyle='#8e6b36';c.fillRect(x-3*size,y+size,6*size,3*size);
    }
    const halo=c.createRadialGradient(x,y,0,x,y,11*size);
    halo.addColorStop(0,'rgba(255,168,50,0.35)');halo.addColorStop(1,'rgba(255,114,17,0)');
    c.fillStyle=halo;c.fillRect(x-12*size,y-12*size,24*size,24*size);
    const grad=c.createLinearGradient(x,y+3*size,x,y-height);
    grad.addColorStop(0,'rgba(255,244,159,0.86)');grad.addColorStop(0.45,'rgba(255,175,45,0.84)');grad.addColorStop(1,'rgba(255,111,20,0)');
    c.fillStyle=grad;c.beginPath();c.moveTo(x-2.7*size,y+3*size);
    c.quadraticCurveTo(x-5*size,y-height*0.35,x+bend,y-height);
    c.quadraticCurveTo(x+5*size,y-height*0.3,x+2.7*size,y+3*size);c.closePath();c.fill();
    for(let i=0;i<2;i++){
      const a=(t*0.65+i*0.47+light.seed)%1;
      c.fillStyle='rgba(255,193,78,'+(0.46*(1-a))+')';
      c.fillRect(x+Math.sin(a*4+light.seed)*5*size,y-a*height*1.5,1.2*size,1.2*size);
    }
  }

  // A broad, layered magical fire. The foot is registered to the painted
  // chalice rim, not the old sprite's origin/offset. The preview calls only
  // this renderer: it never awards an item, changes alpha or opens a gate.
  drawRoyalEmber(light,t,animate) {
    const c=this.ctx, x=light.x, y=light.y;
    const phase=animate?t:0.8;
    const surge=0.9+0.1*Math.sin(phase*3.4);
    const halo=c.createRadialGradient(x,y-22,2,x,y-22,63);
    halo.addColorStop(0,'rgba(255,212,94,0.48)');
    halo.addColorStop(0.45,'rgba(255,116,27,0.22)');
    halo.addColorStop(1,'rgba(255,76,0,0)');
    c.fillStyle=halo;c.fillRect(x-64,y-86,128,128);
    c.save();c.translate(x,y);
    // Indistinct hot base, outer red-orange tongues and white-gold inner core.
    const base=c.createRadialGradient(0,-2,1,0,-2,19);
    base.addColorStop(0,'rgba(255,255,202,0.96)');base.addColorStop(0.5,'rgba(255,146,32,0.88)');base.addColorStop(1,'rgba(255,57,2,0)');
    c.fillStyle=base;c.beginPath();c.ellipse(0,-2,19,7,0,0,TAU);c.fill();
    const tongues=[
      [-11,30,9,0.2,'#ff5114','#ffbd32'],
      [11,37,9,2.3,'#ff6610','#ffe368'],
      [0,62,15,0.9,'#ff7b12','#fff7b4'],
      [-6,43,9,3.1,'#ff9e18','#fff4a6'],
      [5,44,8,4.1,'#ffc62d','#fff9d3'],
      [0,31,7,1.7,'#ffe177','#ffffe5']
    ];
    // The original painterly flame texture is deformed slightly over time.
    // Procedural tongues remain as an animated core and a no-asset fallback.
    const hasFlame=this.scene.textures.exists('castle_hd_royal_flame');
    if(hasFlame)c.globalAlpha=0.36;
    tongues.forEach(([offset,height,width,seed,outer,inner])=>{
      const h=height*surge*(0.87+0.13*Math.sin(phase*8+seed));
      const bend=Math.sin(phase*5.8+seed)*width*0.7;
      const twist=Math.sin(phase*9.1+seed)*width*0.47;
      const g=c.createLinearGradient(offset,1,offset,-h);
      g.addColorStop(0,inner);g.addColorStop(0.36,'#ffcf49');g.addColorStop(0.78,outer);g.addColorStop(1,'rgba(255,108,19,0.17)');
      c.fillStyle=g;c.beginPath();
      c.moveTo(offset-width*0.7,2);
      c.bezierCurveTo(offset-width,-h*0.2,offset+twist-width,-h*0.46,offset+bend,-h);
      c.bezierCurveTo(offset+bend-width*0.32,-h*0.54,offset+width*1.3,-h*0.27,offset+width*0.64,2);
      c.closePath();c.fill();
    });
    c.globalAlpha=1;
    if(hasFlame){
      const src=this.scene.textures.get('castle_hd_royal_flame').getSourceImage();
      const height=77*(0.92+0.08*Math.sin(phase*8.3));
      const width=Math.min(57,height*src.width/src.height)*(0.96+0.04*Math.sin(phase*5.1+1));
      c.save();c.rotate(Math.sin(phase*5.1)*0.035);
      c.globalAlpha=0.94+0.055*Math.sin(phase*11.2);
      c.drawImage(src,-width/2,-height+3,width,height);
      c.restore();
    }
    // Rising sparks with distinct paths, deterministic so reduced motion can
    // freeze the complete effect rather than hiding the awarded flame.
    for(let i=0;i<18;i++){
      const a=(phase*(0.35+i%3*0.12)+i*0.173)%1;
      const sx=Math.sin(i*2.399+a*3.8)*(7+22*a);
      const sy=-11-a*(55+(i%4)*8);
      const radius=0.6+(i%4)*0.32;
      c.fillStyle='rgba(255,219,125,'+((1-a)*0.9)+')';
      c.beginPath();c.ellipse(sx,sy,radius,radius*1.45,0,0,TAU);c.fill();
    }
    c.restore();
  }

  drawShadow(light,player,strength) {
    const c=this.ctx;
    const d=distance(player,light.anchor);
    if (d>=light.radius || d<5) return;
    const dx=(player.x-light.anchor.x)/d,dy=(player.y-light.anchor.y)/d;
    const len=13+24*d/light.radius, x=player.x,y=player.y+5;
    c.save(); c.translate(x,y);c.rotate(Math.atan2(dy,dx));
    const g=c.createLinearGradient(-4,0,len,0);
    g.addColorStop(0,'rgba(15,9,9,'+strength+')');g.addColorStop(1,'rgba(15,9,9,0)');
    c.fillStyle=g;c.beginPath();c.ellipse(len*0.42,0,len*0.62,6,0,0,TAU);c.fill();c.restore();
  }

  drawGateBars(light,strength) {
    const c=this.ctx;
    const doors=this.scene.doors?.getChildren?.()||[];
    doors.forEach(door=>{
      const gate=door.rexChess?.tileXYZ;
      if(!gate || !this.scene.lastSeenTiles.has(tileKey(gate)))return;
      const pos=this.scene.board.tileXYToWorldXY(gate.x,gate.y);
      if(distance(pos,light.anchor)>light.radius) return;
      const angle=Math.atan2(pos.y-light.anchor.y,pos.x-light.anchor.x);
      c.save();c.translate(pos.x,pos.y);c.rotate(angle);
      const g=c.createLinearGradient(0,0,38,0);
      g.addColorStop(0,'rgba(22,13,8,'+strength+')');g.addColorStop(1,'rgba(22,13,8,0)');
      c.fillStyle=g;
      for(let n=-2;n<=2;n++)c.fillRect(0,n*5,38,1.6);
      c.restore();
    });
  }

  drawLighting(light,t,player,animate) {
    const c=this.ctx;
    if(!light.polygon)light.polygon=this.lightPolygon(light);
    if(light.polygon.length<3)return;
    c.save();c.beginPath();polygon(c,light.polygon);c.clip();
    const intensity=animate?flicker(t,light.seed):0.88;
    const power=light.royal?1.65:1;
    const x=light.anchor.x,y=light.anchor.y;
    const gradient=c.createRadialGradient(x,y,0,x,y,light.radius);
    gradient.addColorStop(0,'rgba(255,179,72,'+(intensity*0.33*power)+')');
    gradient.addColorStop(0.42,'rgba(255,147,45,'+(intensity*0.17*power)+')');
    gradient.addColorStop(1,'rgba(255,122,27,0)');
    c.fillStyle=gradient;c.fillRect(x-light.radius,y-light.radius,light.radius*2,light.radius*2);
    if(player)this.drawShadow(light,player,0.4*intensity);
    this.drawGateBars(light,0.22*intensity);
    c.restore();
  }

  update(time) {
    const prefs=this.scene.ember.gameManager.effectPreferences;
    if(!this.scene.board || !prefs || !this.scene.lastSeenTiles) return;
    const brazier=(this.outdoors || this.cabin) ? null : this.scene.getSpriteByName('brazier');
    // Existing gameplay brazier frame animation may be paused cosmetically,
    // never hide or expose the object, change its alpha or trigger its actions.
    if(brazier?.anims?.currentAnim) {
      if(!prefs.fire && !brazier.anims.isPaused)brazier.anims.pause();
      if(prefs.fire && brazier.anims.isPaused)brazier.anims.resume();
    }
    this.drawVolcanoes(time, !!prefs.fire);
    const royalLit=!this.outdoors && !this.cabin && !!this.scene.ember.placedBrazier;
    const enabled=this.cabin ? prefs.fire || prefs.lighting : this.outdoors ? prefs.water || prefs.foliage || (['m5','m6','final','m12'].includes(this.scene.mapname) && prefs.fire) : royalLit || EFFECT_KEYS.some(k=>prefs[k]);
    if(!enabled){this.image.setVisible(false);return;}
    const changed=this.visibleSet!==this.scene.lastSeenTiles || this.previousPrefs!==prefs;
    if(!changed && time-this.lastFrame<FRAME_MS)return;
    this.lastFrame=time;this.previousPrefs=prefs;
    if(this.visibleSet!==this.scene.lastSeenTiles)this.rebuildVisible();
    if(!this.tiles.length){this.image.setVisible(false);return;}
    const c=this.ctx,{x,y,w,h}=this.bounds,extent=Math.max(w,h),scale=SIZE/extent,t=time/1000;
    this.image.setPosition(x,y).setDisplaySize(extent,extent).setVisible(true);
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,SIZE,SIZE);
    c.setTransform(scale,0,0,scale,-x*scale,-y*scale);
    c.save();c.beginPath();this.tiles.forEach(tile=>polygon(c,tile.points));c.clip();
    if(!this.cabin && prefs.water)this.drawWater(t);
    else {this.wake=[];this.lastShipPosition=null;}
    if(!this.cabin && prefs.foliage)this.drawFoliage(t);
    if(this.outdoors && ['m5','m6','final'].includes(this.scene.mapname) && prefs.fire)this.drawLava(t);
    if (this.outdoors && this.scene.mapname === 'm12' && prefs.fire) this.drawPirateEyes(t);
    // A hidden flame may illuminate a visible floor through an unoccluded
    // ray; the flame itself never renders outside the current FOV.
    let lights=this.lights.filter(l=>this.tiles.some(tile=>distance(tile,l.anchor)<l.radius+40));
    // Cosmetic preview is intentionally not a gameplay flag. Render the same
    // cinematic flame on an earned Ember, including after a saved-game reload.
    let royal=null;
    if(royalLit){
      const pos=this.scene.board.tileXYToWorldXY(32,12);
      if(this.visibleAt(pos.x,pos.y)){
        if(!this.royalLight)this.royalLight={x:pos.x-2,y:pos.y-7,anchor:{x:pos.x,y:pos.y+4},radius:222,seed:19,royal:true};
        royal=this.royalLight;
        lights=lights.concat([royal]);
      }
    }
    if(prefs.lighting)lights.forEach(l=>this.drawLighting(l,t,this.scene.player?.container,prefs.fire));
    if(prefs.fire)lights.filter(l=>!l.royal&&(this.visibleAt(l.x,l.y)||this.visibleAt(l.anchor.x,l.anchor.y))).forEach(l=>this.drawFlame(l,t));
    if(royal)this.drawRoyalEmber(royal,t,prefs.fire);
    c.restore();
    if(!this.artMask)this.initializeArtMask();
    c.globalCompositeOperation='destination-in';
    c.drawImage(this.artMask,0,0,this.artMaskSize.width,this.artMaskSize.height);
    c.globalCompositeOperation='source-over';
    this.texture.refresh();
  }

  destroy() {
    for (const { image, key } of this.vents || []) {
      if (image.scene) image.destroy();
      if (this.scene.textures.exists(key)) this.scene.textures.remove(key);
    }
    this.vents = null;
    if(this.image?.scene)this.image.destroy();
    if(this.scene.textures.exists(this.textureKey))this.scene.textures.remove(this.textureKey);
    this.crowns=[];this.tiles=[];this.artMask=null;this.outdoorCanopyMask=null;this.outdoorFoliageLayer=null;this.lavaMask=null;this.lavaLayer=null;this.image=null;
  }
}
