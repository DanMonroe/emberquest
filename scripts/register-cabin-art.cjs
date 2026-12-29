// Register generated cabin repaint against the original map silhouette.
// Usage: node scripts/register-cabin-art.cjs m4-cabin repaint.png
const {execFileSync} = require('child_process');
const fs = require('fs'), path = require('path');
const [name, art] = process.argv.slice(2);
const config = {'m4-cabin':['m4-cabin-min.png',1368,900], 'm8-cabin':['m8-cabin.png',1476,1188]}[name];
if (!config || !art) throw Error('Specify cabin name and generated repaint.');
const [original,w,h] = config, W=Math.round(w*1.25), H=Math.round(h*1.25);
const root=path.resolve(__dirname,'../public/images/maps');
const magick=(args,input)=>execFileSync('magick',args,{input,maxBuffer:30*1024*1024});
const read=p=>magick([p,'-resize',W+'x'+H+'!','-alpha','off','-depth','8','rgb:-']);
const src=read(path.join(root,original)), ai=read(art), out=Buffer.alloc(src.length);
const value=(buf,i)=>Math.max(buf[i],buf[i+1],buf[i+2]);
const smooth=(x)=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
// Preserve source silhouette, including every edge of the walls and portal
// walkway. Keep the source in any area the repaint mistakenly made black.
let painted=0;
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=(y*W+x)*3;
  let confidence=smooth((value(src,i)-9)/24)*smooth((value(ai,i)-8)/22);
  // At nonmatching silhouettes, feather back to the original instead of
  // inventing floor pixels or erasing the original passable geometry.
  for(const [dx,dy] of [[-4,0],[4,0],[0,-4],[0,4]]) {
    const px=Math.max(0,Math.min(W-1,x+dx)), py=Math.max(0,Math.min(H-1,y+dy));
    const j=(py*W+px)*3;
    if((value(src,j)>18)!==(value(ai,j)>18)) confidence*=0.72;
  }
  if (x<8||y<8||x>=W-8||y>=H-8)confidence*=.5;
  for(let c=0;c<3;c++)out[i+c]=Math.round(src[i+c]*(1-confidence)+ai[i+c]*confidence);
  if(confidence>.5)painted++;
}
const output=path.join(root,'hd',name+'.webp');
fs.writeFileSync(output,magick(['-size',W+'x'+H,'-depth','8','rgb:-','-quality','88','webp:-'],out));
console.log(output,W,H,Math.round(painted/(W*H)*100)+'% of full canvas repainted (void remains original)');
