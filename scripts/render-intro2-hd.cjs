// Assemble the AI-generated terrain swatches against the actual RexBoard
// geometry. This is a visual build step: it never modifies map data.
const fs = require('fs');
const { execFileSync } = require('child_process');
const path = require('path');
const root = path.resolve(__dirname, '..');
const atlas = process.argv[2];
if (!atlas) throw new Error('Usage: node scripts/render-intro2-hd.cjs <4x3 terrain atlas.png> [bridge sprite sheet.png]');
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
