// Register an AI-painted world map to its original 66x50 logical terrain.
// Large free-roam maps must preserve terrain topology, especially shorelines,
// cover, mountain paths, bridges and fixed structures. A feathered compatibility
// mask retains source geometry where a full-map repaint drifts.
// Usage: node scripts/register-world-painting.cjs m4 painting.png full-output.webp
const fs = require('fs'), path = require('path'), os = require('os');
const {execFileSync} = require('child_process');
const [mapName, painting, fullOutput] = process.argv.slice(2);
if (!['m4','m8'].includes(mapName) || !painting || !fullOutput) throw Error('Specify map, AI painting and full output.');
const W = 3527, H = 3564, pixels = W*H;
const root = path.resolve(__dirname,'..');
const original = path.join(root,'public/images/maps',mapName+'-min.png');
const output = path.join(root,'public/images/maps/hd');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'eq-world-'));
const magick = args => execFileSync('magick',args,{maxBuffer:80*1024*1024});
const readRGB = (file, args=[]) => magick([file,...args,'-alpha','off','-depth','8','rgb:-']);
const src=fs.readFileSync(path.join(root,'node_modules/emberquest-map-data/tiledata',mapName+'.js'),'utf8');
const map=Function('constants',src.replace(/^import.*\n/,'').replace('export default','return'))({FLAGS:{SPECIAL:new Proxy({}, {get:(_,k)=>({value:k})})}});
const kind = t => {
  const w=t.w;
  if (/\^(?:B|V|L|Q|G)|^Rrc/.test(w)) return 'feature';
  if(w.startsWith('W'))return 'water';
  if(w.includes('^F'))return 'forest';
  if(w.startsWith('R'))return 'road';
  if(w.startsWith('M')||w.startsWith('A'))return 'mountain';
  if(w.startsWith('H'))return 'hill';
  return 'grass';
};
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const water=(r,g,b)=>b>r*1.17&&g>r*1.07&&b>g*.80;
const tan=(r,g,b)=>r>g*.95&&g>b*1.12;
const rock=(r,g,b)=>Math.min(r,g,b)>70 && Math.max(r,g,b)-Math.min(r,g,b)<55;
const tree=(r,g,b)=>g>r*.95 && g>b*1.03 && (g<97 && r<81 || b>r*.92 && g<115);
const score=(rgb,x,y,predicate)=>{
  let n=0,yes=0;
  for(let dy=-15;dy<=15;dy+=3)for(let dx=-15;dx<=15;dx+=3){
    if(dx*dx+dy*dy>225||x+dx<0||x+dx>=W||y+dy<0||y+dy>=H)continue;
    const i=((y+dy)*W+x+dx)*3;
    if(predicate(rgb[i],rgb[i+1],rgb[i+2]))yes++;
    n++;
  }
  return n?yes/n:0;
};
// Coarsely align regional AI artwork against source terrain centers.
// Local translations are blended smoothly across the whole painting rather
// than cutting up individual hexes. Keep translation bounded to ~1 tile.
function alignArtwork(rgb) {
  const step=144, nx=Math.ceil(W/step)+1, ny=Math.ceil(H/step)+1;
  const dxs=new Float32Array(nx*ny), dys=new Float32Array(nx*ny);
  const tiles=map.sceneTiles.flat().map(t=>({x:10+54*t.x,y:36+72*t.y-36*(t.x%2),k:kind(t)})).filter(t=>t.x>86&&t.x<W-86&&t.y>86&&t.y<H-86&&t.k!=='feature');
  function likelihood(k,r,g,b){
    const w=water(r,g,b),f=tree(r,g,b),d=tan(r,g,b),m=rock(r,g,b);
    if(k==='water')return w?3:-3;
    if(w)return -3;
    if(k==='forest')return f?1.5:-1;
    if(k==='mountain')return m?2:-1.5;
    if(k==='road')return d?1.2:-.5;
    return f||m?-.9:.75;
  }
  for(let gy=0;gy<ny;gy++)for(let gx=0;gx<nx;gx++){
    const x=gx*step,y=gy*step;
    const local=tiles.filter(t=>Math.abs(t.x-x)<=170&&Math.abs(t.y-y)<=170);
    let best=-Infinity,bx=0,by=0;
    for(let dy=-81;dy<=81;dy+=9)for(let dx=-81;dx<=81;dx+=9){
      let sum=-(Math.abs(dx)+Math.abs(dy))*.035;
      for(const t of local){
        const i=((t.y+dy)*W+t.x+dx)*3;
        sum+=likelihood(t.k,rgb[i],rgb[i+1],rgb[i+2]);
      }
      if(sum>best){best=sum;bx=dx;by=dy;}
    }
    dxs[gy*nx+gx]=bx;dys[gy*nx+gx]=by;
  }
  const out=Buffer.alloc(rgb.length);
  const blend=(a,x,y,fx,fy)=>(a[y*nx+x]*(1-fx)+a[y*nx+x+1]*fx)*(1-fy)+(a[(y+1)*nx+x]*(1-fx)+a[(y+1)*nx+x+1]*fx)*fy;
  for(let y=0;y<H;y++){
    const gy=Math.floor(y/step),fy=y/step-gy;
    for(let x=0;x<W;x++){
      const gx=Math.floor(x/step),fx=x/step-gx;
      const xx=Math.round(clamp(x+blend(dxs,gx,gy,fx,fy),0,W-1)), yy=Math.round(clamp(y+blend(dys,gx,gy,fx,fy),0,H-1));
      const i=(y*W+x)*3,j=(yy*W+xx)*3;
      out[i]=rgb[j];out[i+1]=rgb[j+1];out[i+2]=rgb[j+2];
    }
  }
  return out;
}
try{
  const base=readRGB(original,['-modulate','110,110,100','-sigmoidal-contrast','1.6x45%']);
  const art=alignArtwork(readRGB(painting,['-filter','Lanczos','-resize',W+'x'+H+'!']));
  const mask=Buffer.alloc(pixels,0), tileKind=Buffer.alloc(pixels,0);
  const counts={}, accepted={};
  // Source border is retained; paint inside the original flat-top hex grid.
  // Columns are staggered by exactly half a row.
  const ids={grass:1,water:2,forest:3,road:4,mountain:5,hill:6,feature:7};
  for(const t of map.sceneTiles.flat()){
    const x=10+54*t.x,y=36+72*t.y-36*(t.x%2),k=kind(t);
    const w=score(art,x,y,water),d=score(art,x,y,tan),f=score(art,x,y,tree),r=score(art,x,y,rock);
    let weight=0;
    if(k==='grass')weight=w>.09||r>.35||f>.55?0.08:0.94;
    if(k==='water')weight=w>.55?0.95:0.35;
    if(k==='road')weight=d>.5&&w<.05?0.65:0;
    if(k==='forest')weight=f>.5&&w<.06?0.85:0.05;
    if(k==='mountain')weight=r>.62&&w<.06?0.52:0;
    if(k==='hill')weight=w<.03&&f<.6?0.28:0;
    counts[k]=(counts[k]||0)+1;
    if(weight>.25)accepted[k]=(accepted[k]||0)+1;
    for(let dy=-36;dy<=36;dy++){
      const yy=y+dy;if(yy<0||yy>=H)continue;
      const half=36-Math.abs(dy)/2;
      for(let xx=Math.max(0,Math.ceil(x-half));xx<=Math.min(W-1,Math.floor(x+half));xx++){
        const i=yy*W+xx;
        mask[i]=Math.round(weight*255);
        tileKind[i]=ids[k];
      }
    }
  }
  const maskFile=path.join(tmp,'mask.pgm');
  fs.writeFileSync(maskFile,Buffer.concat([Buffer.from('P5\n'+W+' '+H+'\n255\n'),mask]));
  const smooth=magick([maskFile,'-blur','0x12','-depth','8','gray:-']);
  const result=Buffer.alloc(base.length);
  // Pixel guard: AI cannot turn original water into walkable land or vice
  // versa. Features keep their old shape; high-risk tile boundaries fade.
  let mean=0;
  for(let i=0;i<pixels;i++){
    const j=i*3, k=tileKind[i];
    let a=smooth[i]/255;
    const bw=water(base[j],base[j+1],base[j+2]), aw=water(art[j],art[j+1],art[j+2]);
    if(bw!==aw)a*=.05;
    if(k===7||k===0)a=0;
    if(k===4||k===5||k===6)a=Math.min(a,.60);
    if(k===3)a=Math.min(a,.85);
    if(k===1&&(aw||(!bw&&rock(art[j],art[j+1],art[j+2]))))a*=.12;
    mean+=a;
    for(let c=0;c<3;c++)result[j+c]=Math.round(base[j+c]*(1-a)+art[j+c]*a);
  }
  const registered=path.join(tmp,'registered.rgb');fs.writeFileSync(registered,result);
  const master=path.join(tmp,'master.miff');
  magick(['-size',W+'x'+H,'-depth','8','rgb:'+registered,master]);
  fs.mkdirSync(output,{recursive:true});fs.mkdirSync(path.dirname(fullOutput),{recursive:true});
  magick([master,'-quality','91',fullOutput]);
  for(const [key,x,y,w,h] of [['northwest',0,0,1763,1782],['northeast',1763,0,1764,1782],['southwest',0,1782,1763,1782],['southeast',1763,1782,1764,1782]]){
    magick([master,'-crop',w+'x'+h+'+'+x+'+'+y,'+repage','-quality','88',path.join(output,mapName+'-'+key+'.webp')]);
  }
  console.log(mapName,'source tile counts',counts,'AI-compatible tiles',accepted,'mean AI blend',Math.round(mean/pixels*100)+'%');
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
