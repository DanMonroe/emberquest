// Assemble the AI-generated terrain swatches against the actual RexBoard
// geometry. This is a visual build step: it never modifies map data.
const fs = require('fs');
const { execFileSync } = require('child_process');
const path = require('path');
const root = path.resolve(__dirname, '..');
const atlas = process.argv[2];
if (!atlas) throw new Error('Usage: node scripts/render-intro2-hd.cjs <4x3 terrain atlas.png> [bridge sprite sheet.png] [land landmark atlas.png] [water detail atlas.png]');
const mapDir = path.join(root, 'public/images/maps');
const raw = (file, args = []) => execFileSync('magick', [file, ...args, '-alpha', 'off', '-depth', '8', 'rgb:-'], { maxBuffer: 160*1024*1024 });
const cell = 352;
const tex = raw(atlas, ['-resize', '1408x1056!']);
const tw = cell*4;
const mapFile = path.join(mapDir, 'intro2.png');
const W = 1152, H = 1332, S = 3, width = W*S, height = H*S;
const original = raw(mapFile);
const src = fs.readFileSync(path.join(root, 'node_modules/emberquest-map-data/tiledata/intro2.js'),'utf8');
const map = Function('constants',src.replace(/^import.*\n/,'').replace('export default','return'))({FLAGS:{SPECIAL:{PORTAL:{value:2}}}});
function kind(t) {
  const w=t.w;
  if(w.startsWith('X'))return -1;
  if(w.includes('^B'))return 4; // the actual bridge is placed over water below
  if(w.startsWith('W'))return w==='Ww'?4:5;
  if(w.startsWith('R'))return 3;
  if(w.startsWith('S'))return 11;
  if(w.startsWith('M')) return t.sC>=128 ? 10 : t.sC>1 ? 10 : 9;
  if(w.startsWith('H'))return w==='Hhd'?9:8;
  if(w.includes('^F'))return /\^F(?:p|ds)/.test(w)?6:7;
  if(w.includes('^Ef'))return 2;
  if(w.startsWith('Gd')||w.startsWith('Gs'))return 1;
  return w.startsWith('Gll')?2:0;
}
const tiles=map.sceneTiles.map(row=>row.map(t=>({...t,cx:10+54*t.x,cy:36+72*t.y-36*(t.x%2),kind:kind(t)})));
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v);};
function mirror(v){v=((v%2)+2)%2;return v<=1?v:2-v;}
function sample(tile,x,y) {
  let k=tile.kind;
  if(k<0)return [23,29,25];
  const object=k===6||k===7||k===8||k===9||k===10||k===11;
  // Continuous terrain uses world coordinates so bridges between like
  // hexes are invisible. Forest/hill patches use deterministic variation.
  let u,v;
  if(object){
    const flip=(tile.x*7+tile.y*11)%2;
    u=clamp((x-tile.cx+44)/88,0,1);
    v=clamp((y-tile.cy+44)/88,0,1);
    if(flip)u=1-u;
    if(k===10 && tSightPartial(tile)) { k=9; }
  }else{
    u=mirror((x+4*Math.sin(y/35)+k*17)/105);
    v=mirror((y+4*Math.sin(x/39)+k*23)/105);
  }
  const sx=(k%4)*cell+4+u*(cell-9),sy=Math.floor(k/4)*cell+4+v*(cell-9);
  const ix=Math.floor(sx),iy=Math.floor(sy),fx=sx-ix,fy=sy-iy;
  const a=(iy*tw+ix)*3,b=a+3,c=a+tw*3,d=c+3;
  return [0,1,2].map(j=>(tex[a+j]*(1-fx)+tex[b+j]*fx)*(1-fy)+(tex[c+j]*(1-fx)+tex[d+j]*fx)*fy);
}
function tSightPartial(tile){return tile.sC>1&&tile.sC<128;}
function source(x,y){const i=(clamp(Math.round(y),0,H-1)*W+clamp(Math.round(x),0,W-1))*3;return [original[i],original[i+1],original[i+2]];}
const pixels=Buffer.alloc(width*height*3);
const mix=(a,b,t)=>a.map((v,i)=>v*(1-t)+b[i]*t);
for(let iy=0;iy<height;iy++){
  const y=(iy+.5)/S, cy=Math.round((y-36)/72);
  for(let ix=0;ix<width;ix++){
    const x=(ix+.5)/S,cx=Math.round((x-10)/54);
    // A small, smoothly varying boundary perturbation breaks up the
    // six straight edges without moving the center of any hex.
    const dx=6*Math.sin(x*.073+y*.055)+3*Math.sin(x*.173-y*.113);
    const dy=6*Math.sin(y*.068-x*.037)+3*Math.cos(y*.163+x*.087);
    let total=0,r=0,g=0,b=0,water=0,land=0,nearBridge=0;
    for(let ty=Math.max(0,cy-1);ty<=Math.min(tiles.length-1,cy+2);ty++){
      for(let tx=Math.max(0,cx-1);tx<=Math.min(tiles[0].length-1,cx+1);tx++){
        const t=tiles[ty][tx], xx=Math.abs(x+dx-t.cx),yy=Math.abs(y+dy-t.cy);
        const sd=Math.min(36-yy,(36-xx-yy*.5)/1.118);
        if(sd<=-8)continue;
        const weight=smooth((sd+8)/16), rgb=sample(t,x,y);
        total+=weight;r+=rgb[0]*weight;g+=rgb[1]*weight;b+=rgb[2]*weight;
        if(t.kind===4||t.kind===5)water+=weight;else if(t.kind>=0)land+=weight;
        if(t.w.includes('^B'))nearBridge+=weight;
      }
    }
    let rgb=total?[r/total,g/total,b/total]:source(x,y);
    // Layer a narrow weathered shoreline between land and water to avoid
    // muddy blue/green transitions. Keep bridge landing areas continuous.
    if(water>0&&land>0&&!nearBridge){
      const f=water/(land+water);
      const edge=Math.sin(Math.PI*f);
      rgb=mix(rgb,[107,98,66],edge*edge*.57);
    }
    // Preserve the original map's faded edges and existing bridge art until
    // the registered generated bridge sprites are composited below.
    const edge=smooth(Math.min(x,y,W-x,H-y)/32);
    rgb=mix(source(x,y),rgb,edge);
    if(process.argv[3]){
      // Narrow dirt clearings at bridge landings are cosmetic only: a
      // surrounding forest hex still retains its original movement/sight.
      const landing=(1-smooth(Math.hypot((x-671)/23,(y-970)/23)))*.8;
      if(landing>0)rgb=mix(rgb,sample({kind:3},x,y),landing);
    }else{
      const oldBridge=Math.max(
        (1-smooth((Math.abs(x-711)-18)/10))*(1-smooth((Math.abs(y-214)-49)/10)),
        (1-smooth((Math.abs((y-934)+.58*(x-711))-12)/9))*(1-smooth((Math.abs(x-711)-45)/12))
      );
      if(oldBridge>0)rgb=mix(rgb,source(x,y),oldBridge);
    }
    const p=(iy*width+ix)*3;
    pixels[p]=clamp(Math.round(rgb[0]),0,255);pixels[p+1]=clamp(Math.round(rgb[1]),0,255);pixels[p+2]=clamp(Math.round(rgb[2]),0,255);
  }
}
// Scene dressing: distinct hand-painted stamps selected only from the
// tile's original terrain/visibility class. Never place a tall landmark
// on open terrain or decor over a functional object, bridge or portal.
function loadStamps(file, cols, rows) {
  const size=360, w=size*cols,h=size*rows;
  const rgba=execFileSync('magick',[file,'-resize',w+'x'+h+'!','-alpha','on','-depth','8','rgba:-'],{maxBuffer:20*1024*1024});
  return {rgba,size,w,cols};
}
function stamp(sheet,index,cx,cy,dw,dh,{angle=0,flip=false,opacity=1,alphaFloor=.46}={}) {
  const {rgba,size,w,cols}=sheet;
  const c=Math.cos(angle),sn=Math.sin(angle);
  const r=Math.ceil(Math.hypot(dw,dh)/2);
  const x0=Math.max(0,Math.floor((cx-r)*S)), x1=Math.min(width,Math.ceil((cx+r)*S));
  const y0=Math.max(0,Math.floor((cy-r)*S)), y1=Math.min(height,Math.ceil((cy+r)*S));
  for(let py=y0;py<y1;py++)for(let px=x0;px<x1;px++){
    const dx=(px+.5)/S-cx,dy=(py+.5)/S-cy;
    let u=(dx*c+dy*sn)/dw+.5,v=(-dx*sn+dy*c)/dh+.5;
    if(flip)u=1-u;
    if(u<=0||u>=1||v<=0||v>=1)continue;
    const sx=(index%cols)*size+Math.floor(u*(size-1)),sy=Math.floor(index/cols)*size+Math.floor(v*(size-1));
    const p=(sy*w+sx)*4,o=(py*width+px)*3;
    const edge=smooth(Math.min(u,v,1-u,1-v)/.075);
    let coverage=rgba[p+3]/255;
    // The terrain sheet uses a partially transparent pale matte. Suppress
    // fringe-colored pixels while retaining opaque snow, flowers and rock.
    if(alphaFloor>=.4){
      const hi=Math.max(rgba[p],rgba[p+1],rgba[p+2]),lo=Math.min(rgba[p],rgba[p+1],rgba[p+2]);
      const matte=smooth((hi-145)/70)*(1-smooth((hi-lo-8)/45));
      coverage*=1-matte*(1-smooth((coverage-.79)/.19));
    }
    const a=smooth((coverage-alphaFloor)/(1-alphaFloor))*edge*opacity;
    if(a<.015)continue;
    for(let k=0;k<3;k++) pixels[o+k]=Math.round(pixels[o+k]*(1-a)+rgba[p+k]*a*.92);
  }
}
const protectedTiles=new Set([
  ...map.chests.map(t=>t.x+','+t.y),...map.signs.map(t=>t.x+','+t.y),
  ...map.uniques.agents.flatMap(t=>[t,...t.patrol.tiles]).map(t=>t.x+','+t.y),
  '13,3','13,13','12,13','12,14','13,14','13,2','13,4'
]);
const flat=tiles.flat();
const hash=(x,y,seed=0)=>{const n=Math.sin(x*91.713+y*47.347+seed*17.51)*43758.5453;return n-Math.floor(n);};
function decorated(tile) {
  return !tile.spcl&&!protectedTiles.has(tile.x+','+tile.y)&&tile.cx>30&&tile.cx<W-30&&tile.cy>35&&tile.cy<H-36;
}
if(process.argv[4]){
  const sheet=loadStamps(process.argv[4],4,3);
  let count=0;
  for(const t of flat){
    if(!decorated(t))continue;
    const rnd=hash(t.x,t.y),flip=hash(t.x,t.y,1)>.5;
    let idx=-1,dw=50,dh=50,angle=0,op=.92;
    if(t.kind===0||t.kind===1||t.kind===2){
      if(rnd<.24||t.w.includes('^Ef')|| (t.y>=15&&t.x>=8&&t.x<=13&&rnd<.54)){
        idx=0;dw=35+20*hash(t.x,t.y,2);dh=dw*.85;angle=(rnd-.5)*.7;
      }else if(rnd>.84){idx=1;dw=27;dh=25;op=.76;}
    }else if(t.kind===3){
      // Low stonework and occasional wagon ruts give the fast north road
      // a recognizably man-made surface. Rotate ruts to adjacent road.
      if(rnd<.48||t.y>=15&&rnd<.7){
        idx=rnd<.16?2:3;
        dw=idx===2?36:42;dh=idx===2?68:35;
        if(idx===2){
          const neighbor=flat.filter(q=>q!==t&&q.kind===3&&Math.hypot(q.cx-t.cx,q.cy-t.cy)<74)
            .sort((a,b)=>Math.abs(a.cx-t.cx)-Math.abs(b.cx-t.cx))[0];
          if(neighbor)angle=Math.atan2(neighbor.cx-t.cx,neighbor.cy-t.cy);
        }
        op=.91;
      }
    }else if(t.kind===6||t.kind===7){
      if(rnd<.57){
        idx=t.kind===6?(rnd>.55?7:4):(rnd>.42?5:7);dw=45+20*hash(t.x,t.y,3);dh=50+17*hash(t.x,t.y,2);op=.98;
      }else if(rnd>.93){idx=6;dw=31;dh=24;op=.85;}
    }else if(t.kind===8||t.kind===9){
      if(rnd<.54){idx=9;dw=54;dh=43;}
    }else if(t.kind===11){idx=8;dw=58;dh=54;}
    else if(t.kind===10&&t.sC>=128&&(t.tF&8)){
      idx=t.x===1&&t.y===15?11:10;dw=64;dh=69;op=.98;
    }else if(t.w.startsWith('M')&&t.sC>1&&t.sC<128){
      idx=9;dw=61;dh=45;op=.97;
    }
    if(idx>=0){stamp(sheet,idx,t.cx+(idx===0||idx===1?8*(rnd-.5):0),t.cy-(idx===4||idx===5||idx===7?3:0),dw,dh,{angle,flip,opacity:op});count++;}
  }
  console.log('Registered terrain embellishments:',count);
}
if(process.argv[5]){
  const sheet=loadStamps(process.argv[5],3,2);
  let count=0;
  for(const t of flat){
    if(!decorated(t))continue;
    const r=hash(t.x,t.y,4),flip=hash(t.x,t.y,5)>.5;
    if(t.kind===5&&r<.85){
      stamp(sheet,r<.46?0:1,t.cx,t.cy,42,39,{flip,opacity:.83,alphaFloor:.18});count++;
    }else if(t.kind===4&&!t.w.includes('^B')&&r<.20){
      stamp(sheet,3,t.cx,t.cy,43,34,{flip,opacity:.55,alphaFloor:.14});count++;
    }else if((t.kind===0||t.kind===1||t.kind===2||t.kind===3)&&r<.5){
      const bank=flat.find(q=>(q.kind===4||q.kind===5)&&!q.w.includes('^B')&&Math.hypot(q.cx-t.cx,q.cy-t.cy)<74);
      if(bank){
        // Low reeds follow the land-side bank, never obstruct a water hex.
        stamp(sheet,r<.26?2:5,t.cx+(bank.cx-t.cx)*.30,t.cy+(bank.cy-t.cy)*.30,36,29,{flip,opacity:.8,alphaFloor:.18});count++;
      }
    }
  }
  console.log('River/shore embellishments:',count);
}
const output=path.join(mapDir,'hd');
fs.mkdirSync(output,{recursive:true});
const intermediate='/tmp/emberquest-intro2-hd.png';
execFileSync('magick',['-size',width+'x'+height,'-depth','8','rgb:-',intermediate],{input:pixels,maxBuffer:160*1024*1024});
if(process.argv[3]){
  const bridge=process.argv[3];
  // The two isolated sprites have their transparent margins trimmed. The
  // destination geometry matches the original bridge approaches.
  const dimensions=execFileSync('magick',['identify','-format','%w %h',bridge],{encoding:'utf8'}).trim().split(' ').map(Number);
  const split=Math.round(dimensions[0]*0.43);
  for(const [i,dx,dy,dw,dh] of [[0,690,155,43,120],[1,657,894,108,78]]){
    const file='/tmp/emberquest-bridge-'+i+'.png';
    const clip = (i?dimensions[0]-split:split)+'x'+dimensions[1]+'+'+(i?split:0)+'+0';
    // Ignore tiny stray alpha pixels when computing the sprite bounds.
    const bounds=execFileSync('magick',[bridge,'-crop',clip,'+repage','-alpha','extract','-threshold','12%','-format','%@','info:'],{encoding:'utf8'}).trim();
    execFileSync('magick',[bridge,'-crop',clip,'+repage','-crop',bounds,'+repage','-resize',dw*3+'x'+dh*3+'!',file]);
    execFileSync('magick',[intermediate,file,'-geometry','+'+(dx*S)+'+'+(dy*S),'-compose','Over','-composite',intermediate]);
  }
}
for(const [name,x,y] of [['northwest',0,0],['northeast',576,0],['southwest',0,666],['southeast',576,666]]){
  execFileSync('magick',[intermediate,'-crop',576*S+'x'+666*S+'+'+x*S+'+'+y*S,'+repage','-quality','82',path.join(output,'intro2-'+name+'.webp')]);
}
execFileSync('magick',[intermediate,'-resize','1152x1332','/tmp/emberquest-intro2-preview.png']);
console.log('Rendered',width,height,'into four chunks.');
