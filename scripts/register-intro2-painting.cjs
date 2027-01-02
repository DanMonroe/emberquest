// Register one continuous AI-painted outdoor scene without changing map data.
// Usage: node scripts/register-intro2-painting.cjs <painting.png> [output-dir] [intro2|intro3]
// A single resize BEFORE splitting avoids independent quadrant seams.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const painting = process.argv[2];
if (!painting) throw new Error('Specify the full-map painting.');
const output = process.argv[3] || path.resolve(__dirname, '../public/images/maps/hd');
const mapName=process.argv[4] || "intro2";
if(!["intro2","intro3"].includes(mapName))throw new Error("Unsupported outdoor map");
const [W,H]=mapName==="intro3"?[2340,1044]:[1152,1332];
const scale=2;
const magick = args => execFileSync('magick', args, {maxBuffer: 40*1024*1024});
const src = fs.readFileSync(path.resolve(__dirname,'../node_modules/emberquest-map-data/tiledata/'+mapName+'.js'),'utf8');
const map = Function('constants',src.replace(/^import.*\n/,'').replace('export default','return'))({FLAGS:{SPECIAL:new Proxy({}, {get:(_,k)=>({value:k})})}});
const preview = magick([painting,'-resize',W+'x'+H+'!','-alpha','off','-depth','8','rgb:-']);
function measure(x,y) {
  let water=0,dirt=0,n=0;
  for(let dy=-12;dy<=12;dy+=3)for(let dx=-12;dx<=12;dx+=3){
    if(dx*dx+dy*dy>144 || x+dx<0 || x+dx>=W || y+dy<0 || y+dy>=H)continue;
    const i=((y+dy)*W+x+dx)*3;
    const r=preview[i],g=preview[i+1],b=preview[i+2];
    if(b>r*1.18&&b>g*.77&&g>r*1.05)water++;
    if(r>g*.93&&g>b*1.08)dirt++;
    n++;
  }
  return {water:water/n,dirt:dirt/n};
}
const counts={water:0,road:0,other:0}, review=[];
for(const t of map.sceneTiles.flat()){
  const x=10+54*t.x,y=36+72*t.y-36*(t.x%2);
  if(x<18||x>W-18||y<18||y>H-18||t.w.startsWith('X')||t.w.includes('^B'))continue;
  const kind=t.w.startsWith('W')?'water':t.w.startsWith('R')?'road':'other';
  counts[kind]++;
  const m=measure(x,y);
  if((kind==='water'&&m.water<.55)||(kind!=='water'&&m.water>.45)||(kind==='road'&&m.dirt<.4)){
    review.push({x:t.x,y:t.y,kind,water:+m.water.toFixed(2),dirt:+m.dirt.toFixed(2)});
  }
}
console.log('Terrain center color audit:',counts,'manual review:',review);
// This heuristic flags likely topology mismatches but cannot classify
// submerged reeds or shadows; a human must also inspect both bridge landings,
// all flagged centers, forest boundaries and the final scene at game zoom.
if(review.length>10)throw new Error('Painting differs materially from source terrain. Review/repaint before exporting.');
fs.mkdirSync(output,{recursive:true});
const tmp=path.join(output,'.'+mapName+'-painting-registered.miff');
try {
  magick([painting,'-filter','Lanczos','-resize',W*scale+'x'+H*scale+'!','-alpha','off',tmp]);
  for(const [name,x,y] of [['northwest',0,0],['northeast',W/2,0],['southwest',0,H/2],['southeast',W/2,H/2]]){
    magick([tmp,'-crop',W/2*scale+'x'+H/2*scale+'+'+x*scale+'+'+y*scale,'+repage','-quality','87',path.join(output,mapName+'-'+name+'.webp')]);
  }
} finally { if(fs.existsSync(tmp))fs.unlinkSync(tmp); }
