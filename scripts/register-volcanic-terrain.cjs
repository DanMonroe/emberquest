// Register existing ImageGen paintings to the original Island of Death map.
// This is a visual asset build, not a terrain generator. It preserves the
// classic raster's water/lava boundaries and the source hex/puzzle geometry.
// Usage: node scripts/register-volcanic-terrain.cjs m6 manifest.json
// Environment: EQ_MAP_SOURCE, EQ_TILE_DATA, EQ_REGION_OUTPUT,
// EQ_FALLBACK_OUTPUT, EQ_REVIEW_OUTPUT for a staged build.
const fs=require('fs'),path=require('path'),os=require('os'),assert=require('node:assert/strict');
const {execFileSync}=require('child_process');
const [mapName,manifestPath]=process.argv.slice(2);
if(mapName!=='m6'||!manifestPath)throw Error('Specify m6 and an overlapping painting manifest');
const root=path.resolve(__dirname,'..'),W=3527,H=3564,S=1.25,P=x=>Math.round(x*S),PW=P(W),PH=P(H);
const mapRoot=path.join(root,'public/images/maps'),sourcePath=process.env.EQ_MAP_SOURCE||path.join(mapRoot,'m6-min.png');
const tileDir=process.env.EQ_TILE_DATA||path.join(root,'node_modules/emberquest-map-data/tiledata');
const regionalOut=process.env.EQ_REGION_OUTPUT||path.join(mapRoot,'hd/regions/m6');
const fallbackOut=process.env.EQ_FALLBACK_OUTPUT||path.join(mapRoot,'hd');
const review=process.env.EQ_REVIEW_OUTPUT||path.join(root,'docs/images/island-of-death-review.webp');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'eq-volcanic-art-'));
const magick=args=>execFileSync('magick',args,{maxBuffer:100*1024*1024});
const rgb=(file,args=[])=>magick([file,...args,'+repage','-alpha','off','-depth','8','rgb:-']);
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const luma=(r,g,b)=>.299*r+.587*g+.114*b;
const ocean=(r,g,b)=>b>r*1.25&&g>r*1.12&&b>g*.88;
const hot=(r,g,b)=>r>47&&r>g*1.3&&r>b*1.55;
const constants=Function(fs.readFileSync(path.join(tileDir,'constants.js'),'utf8').replace(/export\s*\{\s*constants\s*\};?/, 'return constants;'))();
const map=Function('constants',fs.readFileSync(path.join(tileDir,'m6.js'),'utf8').replace(/^import.*\n/,'').replace('export default','return'))(constants);
const tiles=map.sceneTiles.flat();
const list=JSON.parse(fs.readFileSync(manifestPath)).filter(r=>r.map==='m6').map(r=>({...r,art:path.resolve(path.dirname(manifestPath),r.art||'')}));
assert.equal(list.length,4);assert.equal(list.reduce((a,r)=>a+r.w*r.h,0),W*H);
assert.equal(new Set(list.map(r=>r.key)).size,4);
for(const r of list)assert.ok(fs.existsSync(r.art)&&fs.statSync(r.art).isFile(),'painting required '+r.key);
const klass=Buffer.alloc(W*H);
const FEATURE=4,STRONGHOLD=5,MOUNTAIN=3,ROAD=6;
function kind(w){
 if(w.startsWith('CydY')||w==='Rrc')return STRONGHOLD;
 if(/\^B|\^D|\^E|\^X/.test(w)||/^U/.test(w))return FEATURE;
 if(/^M/.test(w))return MOUNTAIN;
 if(/^R/.test(w))return ROAD;
 if(/^W/.test(w))return 1;
 if(/^Q/.test(w))return 2;
 return 0;
}
for(const t of tiles){const c=kind(t.w),x=10+54*t.x,y=36+72*t.y-36*(t.x%2);
 for(let j=Math.max(0,y-36);j<=Math.min(H-1,y+36);j++){
 const hw=36-Math.abs(j-y)/2;
 for(let i=Math.max(0,Math.ceil(x-hw));i<=Math.min(W-1,Math.floor(x+hw));i++)klass[j*W+i]=c;
 }}
const srcLow=rgb(sourcePath),source=rgb(sourcePath,['-resize',PW+'x'+PH+'!']);
assert.equal(srcLow.length,W*H*3);assert.equal(source.length,PW*PH*3);
const srcClass=Buffer.alloc(W*H);
for(let i=0;i<klass.length;i++){const k=i*3,r=srcLow[k],g=srcLow[k+1],b=srcLow[k+2];srcClass[i]=ocean(r,g,b)&&klass[i]!==MOUNTAIN&&klass[i]!==STRONGHOLD?1:hot(r,g,b)?2:0;}
const waterDepthStep=4,DW=Math.ceil(W/waterDepthStep),DH=Math.ceil(H/waterDepthStep),depth=new Float32Array(DW*DH);
for(let y=0;y<DH;y++)for(let x=0;x<DW;x++)depth[y*DW+x]=srcClass[Math.min(H-1,y*4)*W+Math.min(W-1,x*4)]===1?1e6:0;
for(let y=0;y<DH;y++)for(let x=0;x<DW;x++){let i=y*DW+x,d=depth[i];if(x)d=Math.min(d,depth[i-1]+1);if(y){d=Math.min(d,depth[i-DW]+1);if(x)d=Math.min(d,depth[i-DW-1]+Math.SQRT2);if(x<DW-1)d=Math.min(d,depth[i-DW+1]+Math.SQRT2);}depth[i]=d;}
for(let y=DH-1;y>=0;y--)for(let x=DW-1;x>=0;x--){let i=y*DW+x,d=depth[i];if(x<DW-1)d=Math.min(d,depth[i+1]+1);if(y<DH-1){d=Math.min(d,depth[i+DW]+1);if(x)d=Math.min(d,depth[i+DW-1]+Math.SQRT2);if(x<DW-1)d=Math.min(d,depth[i+DW+1]+Math.SQRT2);}depth[i]=d;}
function waterDistance(x,y){const fx=x/4,fy=y/4,xx=clamp(Math.floor(fx),0,DW-1),yy=clamp(Math.floor(fy),0,DH-1),xx2=Math.min(xx+1,DW-1),yy2=Math.min(yy+1,DH-1),a=fx-xx,b=fy-yy;return 4*((depth[yy*DW+xx]*(1-a)+depth[yy*DW+xx2]*a)*(1-b)+(depth[yy2*DW+xx]*(1-a)+depth[yy2*DW+xx2]*a)*b);}
function pix(buf,w,h,x,y){x=clamp(Math.round(x),0,w-1);y=clamp(Math.round(y),0,h-1);let i=(y*w+x)*3;return i;}
function detail(buf,w,h,x,y){
 const at=(a,b)=>{let i=pix(buf,w,h,a,b);return luma(buf[i],buf[i+1],buf[i+2])};
 const a=at(x-9,y),b=at(x+9,y),c=at(x,y-9),d=at(x,y+9);
 return Math.max(a,b,c,d)-Math.min(a,b,c,d);
}
function align(r,low){
 const {sw:w,sh:h,sx,sy}=r,step=144,nx=Math.ceil(w/step)+1,ny=Math.ceil(h/step)+1,dx=new Float32Array(nx*ny),dy=new Float32Array(nx*ny);
 const candidate=Buffer.alloc(w*h);for(let i=0;i<candidate.length;i++){let k=i*3;candidate[i]=ocean(low[k],low[k+1],low[k+2])?1:hot(low[k],low[k+1],low[k+2])?2:0;}
 for(let gy=0;gy<ny;gy++)for(let gx=0;gx<nx;gx++){
  const samples=[];
  for(let y=Math.max(0,gy*step-96);y<Math.min(h,gy*step+96);y+=14)for(let x=Math.max(0,gx*step-96);x<Math.min(w,gx*step+96);x+=14){
   let k=(y+sy)*W+x+sx,s=srcClass[k];
   samples.push({x,y,s,m:klass[k]===MOUNTAIN});
  }
  let best=-Infinity,bx=0,by=0;
  for(let yy=-48;yy<=48;yy+=8)for(let xx=-48;xx<=48;xx+=8){
   let score=-(Math.abs(xx)+Math.abs(yy))*.11;
   for(const t of samples){const x=t.x+xx,y=t.y+yy;if(x<0||y<0||x>=w||y>=h){score-=.8;continue;}
    let n=candidate[y*w+x];
    if(t.s===n)score+=t.s?4:1.0;else score-=t.s===1||n===1?5:3;
    if(!n&&!t.s&&t.m)score+=Math.min(1.5,detail(low,w,h,x,y)/35);
   }
   if(score>best){best=score;bx=xx;by=yy}
  }
  dx[gy*nx+gx]=bx;dy[gy*nx+gx]=by;
 }
 const get=(a,x,y)=>{const x0=clamp(Math.floor(x/step),0,nx-2),y0=clamp(Math.floor(y/step),0,ny-2),fx=clamp(x/step-x0),fy=clamp(y/step-y0);return (a[y0*nx+x0]*(1-fx)+a[y0*nx+x0+1]*fx)*(1-fy)+(a[(y0+1)*nx+x0]*(1-fx)+a[(y0+1)*nx+x0+1]*fx)*fy;};
 return (x,y)=>[get(dx,x,y),get(dy,x,y)];
}
const reg=list.map(r=>{
 const W=P(r.sx+r.sw)-P(r.sx),H=P(r.sy+r.sh)-P(r.sy);
 const low=rgb(r.art,['-resize',r.sw+'x'+r.sh+'!']);
 const art=rgb(r.art,['-resize',W+'x'+H+'!']);
 console.log('Registered',r.key,W,H);
 return {...r,low,art,aw:W,ah:H,ox:P(r.sx),oy:P(r.sy),shift:align(r,low)};
});
function weight(r,x,y){
 if(x<r.sx||x>=r.sx+r.sw||y<r.sy||y>=r.sy+r.sh)return 0;
 function axis(v,start,end,edge){let n=1;if(start>0)n*=smooth((v-start+100)/200);if(end<edge)n*=smooth((end+100-v)/200);return n}
 return axis(x,r.x,r.x+r.w,W)*axis(y,r.y,r.y+r.h,H);
}
function sourceColor(r,g,b,k,ss,x,y){
 const l=luma(r,g,b);
 if(ss===1){let d=waterDistance(x,y),t=smooth(d/100),near=1-smooth(d/45);
  // Keep actual source shoreline; water depth colors are global, not per crop.
  const v=(l-72)*.26;
  return [Math.round(12+9*near-5*t+v),Math.round(66+41*near-31*t+v),Math.round(94+20*near-35*t+v)];
 }
 if(ss===2){if(k===2||k===MOUNTAIN)return [clamp(r*1.40+8,0,255),clamp(g*1.62+8,0,255),clamp(b*.72+2,0,255)];return [r,g,b];}
 if(k===FEATURE||k===STRONGHOLD||k===ROAD)return [r,g,b];
 if(k===MOUNTAIN)return [l*.74+16,l*.70+10,l*.68+8];
 return [l*.80+8,l*.76+6,l*.74+4];
}
const out=Buffer.alloc(source.length);let count=0,alphaSum=0,classes=[0,0,0],accepted=[0,0,0];
try{
 for(let y=0;y<PH;y++){
  const ly=y/S,iy=clamp(Math.round(ly),0,H-1);
  for(let x=0;x<PW;x++){
   const lx=x/S,ix=clamp(Math.round(lx),0,W-1),j=(y*PW+x)*3,cat=klass[iy*W+ix];
   const sr=source[j],sg=source[j+1],sb=source[j+2],ss=ocean(sr,sg,sb)&&cat!==MOUNTAIN&&cat!==STRONGHOLD?1:hot(sr,sg,sb)?2:0;
   const base=sourceColor(sr,sg,sb,cat,ss,lx,ly);
   let aTotal=0,wr=0,wg=0,wb=0,weightSum=0;
   classes[ss]++;
   for(const r of reg){
    const w=weight(r,lx,ly);if(w<=0)continue;weightSum+=w;
    const rx=lx-r.sx,ry=ly-r.sy,[dx,dy]=r.shift(rx,ry);
    const ax=(rx+dx)*S,ay=(ry+dy)*S,k=pix(r.art,r.aw,r.ah,ax,ay);
    const ar=r.art[k],ag=r.art[k+1],ab=r.art[k+2],aa=ocean(ar,ag,ab)?1:hot(ar,ag,ab)?2:0,L=luma(ar,ag,ab);
    let a=0;
    if(ss===aa){
     if(ss===1){a=.88;}else if(ss===2){a=(cat===2||cat===MOUNTAIN)? .85 : .06;}
     else if(cat===STRONGHOLD){a=.58;}
     else if(cat===FEATURE||cat===ROAD){a=.12;}
     else if(cat===MOUNTAIN){a=.84;}
     else{a=.54*(1-.75*smooth((L-110)/45)) * (1-.75*smooth((32-L)/23));}
    }
    // Keep the precise classic bridge/road details and prevent generated
    // architecture from becoming a false landmark near the source SE lava.
    if(cat===FEATURE)a*=.16;
    if(r.reject?.some(q=>lx>=q.x&&lx<q.x+q.width&&ly>=q.y&&ly<q.y+q.height))a=0;
    if(ss===2&&cat===STRONGHOLD)a=.06;
    aTotal+=w*a;wr+=w*a*ar;wg+=w*a*ag;wb+=w*a*ab;
   }
   if(weightSum){aTotal/=weightSum;wr/=weightSum;wg/=weightSum;wb/=weightSum;}
   if(aTotal>.05)accepted[ss]++;
   out[j]=Math.round(clamp(base[0]*(1-aTotal)+wr,0,255));
   out[j+1]=Math.round(clamp(base[1]*(1-aTotal)+wg,0,255));
   out[j+2]=Math.round(clamp(base[2]*(1-aTotal)+wb,0,255));
   alphaSum+=aTotal;count++;
  }
 }
 fs.mkdirSync(regionalOut,{recursive:true});fs.mkdirSync(fallbackOut,{recursive:true});fs.mkdirSync(path.dirname(review),{recursive:true});
 const raw=path.join(tmp,'complete.rgb');fs.writeFileSync(raw,out);
 const bounds=(n,i)=>P(Math.floor(n*i/4));
 for(let row=0;row<4;row++)for(let col=0;col<4;col++){
  const x=bounds(W,col),y=bounds(H,row),w=bounds(W,col+1)-x,h=bounds(H,row+1)-y,buf=Buffer.alloc(w*h*3);
  for(let j=0;j<h;j++)out.copy(buf,j*w*3,((y+j)*PW+x)*3,((y+j)*PW+x+w)*3);
  const chunk=path.join(tmp,'chunk.rgb');fs.writeFileSync(chunk,buf);
  magick(['-size',w+'x'+h,'-depth','8','rgb:'+chunk,'-quality','86',path.join(regionalOut,'r'+row+'c'+col+'.webp')]);
 }
 const native=path.join(tmp,'native.miff');
 magick(['-size',PW+'x'+PH,'-depth','8','rgb:'+raw,'-resize',W+'x'+H+'!',native]);
 for(const [key,x,y,w,h] of [['northwest',0,0,1763,1782],['northeast',1763,0,1764,1782],['southwest',0,1782,1763,1782],['southeast',1763,1782,1764,1782]])magick([native,'-crop',w+'x'+h+'+'+x+'+'+y,'+repage','-quality','84',path.join(fallbackOut,mapName+'-'+key+'.webp')]);
 magick(['-size',PW+'x'+PH,'-depth','8','rgb:'+raw,'-resize','1440x1440','-quality','86',review]);
 console.log(JSON.stringify({map:mapName,tiles:tiles.length,dimensions:[PW,PH],regionalChunks:16,fallbackQuadrants:4,averagePaintingBlend:Math.round(100*alphaSum/count),acceptedPaintPixelsByClass:accepted,sourcePixelsByClass:classes,originalMapDataChanged:false},null,2));
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
