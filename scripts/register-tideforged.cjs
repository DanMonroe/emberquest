const fs=require('fs'),{execFileSync}=require('child_process');
const path=require('path'),root=path.resolve(__dirname,'..'),W=3527,H=3564,S=1.25, PW=Math.round(W*S),PH=Math.round(H*S);
const art=process.argv[2],world=process.argv[3],out=process.argv[4]||path.join(root,'tmp/m9-registration');fs.mkdirSync(out,{recursive:true});
if(!art||!world)throw Error('Usage: node scripts/register-tideforged.cjs approved-fortress.webp coast.webp output-dir');
const mapDir=path.join(root,'node_modules/emberquest-map-data/tiledata');
const constants=Function(fs.readFileSync(path.join(mapDir,'constants.js'),'utf8').replace(/export\s*\{\s*constants\s*\};?/, 'return constants;'))();
const m=Function('constants',fs.readFileSync(path.join(mapDir,'m9.js'),'utf8').replace(/^import.*\n/,'').replace('export default','return'))(constants),tiles=m.sceneTiles.flat();
const mag=(a)=>execFileSync('magick',a,{maxBuffer:100*1024*1024});
const rgb=(p,w,h)=>mag([p,'-resize',w+'x'+h+'!','-alpha','off','-depth','8','rgb:-']);
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const base=rgb(path.join(root,'public/images/maps/m9-min.png'),W,H), src=rgb(art,1191,1321), A=1191,B=1321;
const global=world?rgb(world,W,H):null;
const kind=t=>t.w==='TcYw'||t.w==='CmeZ'?1:t.w==='Km'?2:t.w==='Ds'?3:t.w.includes('^B')?4:t.w.startsWith('W')?0:5;
let mask=Buffer.alloc(W*H,0);
for(const t of tiles){let x=10+54*t.x,y=36+72*t.y-36*(t.x%2),k=kind(t);for(let dy=-36;dy<=36;dy++){let yy=y+dy;if(yy<0||yy>=H)continue;let half=36-Math.abs(dy)/2;for(let xx=Math.max(0,Math.ceil(x-half));xx<=Math.min(W-1,Math.floor(x+half));xx++)mask[yy*W+xx]=k;}}
const X=1890,Y=1835,AX=630,AY=515, N=720, maxR=1700, s=2320/1191;
const pix=(b,w,h,x,y)=>{x=clamp(Math.round(x),0,w-1);y=clamp(Math.round(y),0,h-1);let i=(y*w+x)*3;return [b[i],b[i+1],b[i+2]]};
const wet=(r,g,b)=>g>r*1.18&&b>r*1.17;
const warm=(r,g,b)=>r>g*.96&&r>b*1.12&&r>65;
// The inner wall is explicitly traced on the approved concept. Ring boundaries
// are sampled as continuous curves, not as per-tile repeated sprites.
const polyInner=[[805,515],[803,585],[790,642],[718,645],[655,630],[570,650],[480,655],[439,581],[440,512],[433,440],[455,398],[510,377],[570,369],[635,374],[700,387],[760,413],[796,458]];
const polyOuter=[[850,512],[850,610],[835,691],[793,735],[718,730],[655,710],[586,735],[488,740],[423,701],[399,621],[386,546],[378,469],[376,400],[397,347],[438,305],[500,291],[572,278],[640,303],[706,310],[771,338],[823,402],[848,456]];
function rayPolyAt(dx,dy,poly,cx,cy){let found=[];for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length],ex=b[0]-a[0],ey=b[1]-a[1],den=dx*ey-dy*ex;if(Math.abs(den)<1e-8)continue;let px=a[0]-cx,py=a[1]-cy,t=(px*ey-py*ex)/den,u=(px*dy-py*dx)/den;if(t>0&&u>=0&&u<=1)found.push(t);}return Math.min(...found)}
const targetInner=[[893,550],[891,708],[875,741],[765,695],[735,690],[704,695],[637,738],[533,743],[497,697],[490,610],[459,548],[451,477],[478,417],[543,407],[648,403],[753,421],[831,454],[887,478]].map(([x,y])=>[660+x*2320/1300,820+y*2570/1440]);
const targetOuter=[[932,490],[932,776],[900,803],[850,801],[757,736],[725,717],[685,729],[620,785],[540,800],[486,784],[482,650],[445,600],[425,506],[425,432],[427,395],[500,352],[535,330],[666,329],[770,353],[841,407],[931,452]].map(([x,y])=>[660+x*2320/1300,820+y*2570/1440]);
const rows=[];
for(let i=0;i<N;i++){
 let th=i*2*Math.PI/N,dx=Math.cos(th),dy=Math.sin(th),o=[],w=[],l=[];
 for(let r=0;r<maxR;r+=3){let x=Math.round(X+dx*r),y=Math.round(Y+dy*r);if(x<0||x>=W||y<0||y>=H)break;let k=mask[y*W+x];if(k===1)o.push(r);if(k===2)w.push(r);if(k===3&&r<620)l.push(r);}
 let ai=rayPolyAt(dx,dy,polyInner,AX,AY),ao=rayPolyAt(dx,dy,polyOuter,AX,AY);
 let tgtO=o.length?[o[0],o.at(-1)]:[0,0],tgtW=[rayPolyAt(dx,dy,targetInner,X,Y),rayPolyAt(dx,dy,targetOuter,X,Y)];
 let ar=[];let low=Math.max(ao+20,tgtO[0]/s-95),high=Math.min(900,tgtO[1]/s+100);
 for(let r=low;r<high;r+=2){let x=AX+dx*r,y=AY+dy*r;if(x<0||x>=A||y<0||y>=B)continue;if(warm(...pix(src,A,B,x,y)))ar.push(r);}
 let aO=ar.length>2?[ar[0]-10,ar.at(-1)+12]:[tgtO[0]/s,tgtO[1]/s];
 let targetShore=Math.min(tgtW[0]-30,l.length?l[0]:Math.max(25,tgtW[0]-100));
 // Find the first sandy shoreline in the source artwork at the central lagoon.
 let artShore=ai-65;for(let r=25;r<ai;r+=2){if(warm(...pix(src,A,B,AX+dx*r,AY+dy*r))){artShore=r;break}}
 rows.push({t:[targetShore,...tgtW,...tgtO],a:[artShore,ai,ao,...aO]});
}
function meanAt(i,k,j,radius){let z=0,n=0;for(let q=-radius;q<=radius;q++){let p=rows[(i+q+N)%N][k][j];if(p>0&&Number.isFinite(p)){let wt=radius+1-Math.abs(q);z+=p*wt;n+=wt;}}return n?z/n:0}
let bands=rows.map((_,i)=>({t:[0,...Array.from({length:5},(_,j)=>meanAt(i,'t',j,j===0?12:j<3?3:18)),1700],a:[0,...Array.from({length:5},(_,j)=>meanAt(i,'a',j,j<3?6:18)),1700/s]}));
for(let z of bands){for(let j=1;j<z.t.length;j++){z.t[j]=Math.max(z.t[j-1]+5,z.t[j]);z.a[j]=Math.max(z.a[j-1]+3,z.a[j]);}}
function warp(x,y){let dx=x-X,dy=y-Y,r=Math.hypot(dx,dy),ang=(Math.atan2(dy,dx)+Math.PI*2)%(Math.PI*2)*N/(Math.PI*2),i=Math.floor(ang),f=ang-i,z=bands[i],zz=bands[(i+1)%N];let t=z.t.map((v,j)=>v*(1-f)+zz.t[j]*f),a=z.a.map((v,j)=>v*(1-f)+zz.a[j]*f);let j=0;while(j<5&&r>t[j+1])j++;let rr=a[j]+(a[j+1]-a[j])*clamp((r-t[j])/(t[j+1]-t[j]));return [AX+dx/(r||1)*rr,AY+dy/(r||1)*rr,r,t[1],t[2],t[3],t[4]]}
function sample(b,w,h,x,y,c){x=clamp(x,0,w-1);y=clamp(y,0,h-1);let xx=Math.floor(x),yy=Math.floor(y),x2=Math.min(w-1,xx+1),y2=Math.min(h-1,yy+1),fx=x-xx,fy=y-yy;return (b[(yy*w+xx)*3+c]*(1-fx)+b[(yy*w+x2)*3+c]*fx)*(1-fy)+(b[(y2*w+xx)*3+c]*(1-fx)+b[(y2*w+x2)*3+c]*fx)*fy}
function pick(b,w,h,x,y){return [0,1,2].map(c=>sample(b,w,h,x,y,c))}
function mix(a,b,w){return a.map((v,c)=>v*(1-w)+b[c]*w)}
// Feather original logical masks but retain exact water/land at each tile center.
const maskFiles=[];for(let k of [1,2,3,4]){let p=out+'/mask'+k+'.pgm';let v=Buffer.alloc(W*H);for(let i=0;i<v.length;i++)v[i]=mask[i]===k?255:0;fs.writeFileSync(p,Buffer.concat([Buffer.from('P5\n'+W+' '+H+'\n255\n'),v]));maskFiles[k]=mag([p,'-blur','0x5','-depth','8','gray:-']);}
const output=Buffer.alloc(PW*PH*3);let paint=0,land=0;
for(let yy=0;yy<PH;yy++)for(let xx=0;xx<PW;xx++){
 let x=xx/S,y=yy/S,ix=Math.min(W-1,Math.round(x)),iy=Math.min(H-1,Math.round(y)),idx=iy*W+ix,k=mask[idx];let b=pick(base,W,H,x,y),v=b;
 // Global generated repaint is accepted only on compatible original land/water.
 if(global){let g=pick(global,W,H,x,y),bw=wet(...b),gw=wet(...g);let a=bw===gw?(k===0?.94:k===5?.88:k===3?.83:.6):0.04;if(k===4)a=.95;v=mix(b,g,a);}
 // The approved concept is projected onto the original rings via continuous
 // radial registration. The crop margin is feathered into the surrounding sea.
 if(x>660&&x<2980&&y>820&&y<3390){
  let [ax,ay,r,wi,wo,oi,oo]=warp(x,y),q=pick(src,A,B,ax,ay),edge=smooth(Math.min(x-660,2980-x,y-820,3390-y)/90);
  let outer=maskFiles[1][idx]/255,inner=maskFiles[2][idx]/255,sand=maskFiles[3][idx]/255,dock=maskFiles[4][idx]/255;
  let g=0;
  if(k===1||k===2){g=.99;land++;if(wet(...q)&&!warm(...q)){// choose nearest warm architectural detail instead of painting a water hole
      let best=null,dist=1e9;
      for(let d=4;d<=22;d+=6)for(let a=0;a<8;a++){let th=a*Math.PI/4,px=ax+d*Math.cos(th),py=ay+d*Math.sin(th),p=pick(src,A,B,px,py);if(warm(...p)&&d<dist){best=p;dist=d;}}
      if(best)q=mix(q,best,.68);else g=.45;
    }paint+=g;
  }else if(k===3){g=wet(...q)?.08:.80;}
  else if(k===0){g=wet(...q)&&Math.min(Math.abs(r-oi),Math.abs(r-oo))<55?.82:0.0;}
  else if(k===4){g=0;}
  // At boundaries blend smoothly; avoid hiding walkable sand or waterways.
  if(k===0)g*=1-Math.max(outer,inner)*.35;
  if(k===1)g*=.6+.4*outer;
  if(k===2)g*=.85+.15*inner;
  if(k===3)g*=.8+.2*sand;
  // Include the full original visible castle wall profile, which is wider than
  // the actual collision cells. Never cover a water pixel with the wall.
  const wallVisual=r>=wi-8&&r<=wo+14;
  if(wallVisual&&k!==4&&k!==0)g=.98;
  // Old castle towers project beyond their terrain hex. Replace those visual
  // silhouettes too, but keep real ocean tiles and the original open gate.
  const gray=b[2]>b[0]*.83&&Math.max(...b)-Math.min(...b)<65;
  if(r>wi-35&&r<wo+38&&gray&&k!==0)g=.99;
  if(k===0&&wet(...q)&&r>oi-55&&r<oo+55)g=Math.max(g,.8);
  if(k===0&&r>=oi-12&&r<=oo+12&&!wet(...q)&&gray)g=.78;
  v=mix(v,q,g*edge);
  // Register the ceremonial pier directly to the original dock coordinates.
  if(Math.abs(x-1954)<38&&Math.abs(y-2268)<70){
    let u=651+(x-1954)*.78,h=774+(y-2268)*.86,d=pick(src,A,B,u,h);
    let a=smooth((38-Math.abs(x-1954))/7)*smooth((70-Math.abs(y-2268))/9);
    if(k===4||!wet(...d))v=mix(v,d,a);
  }
 }
 if(global){
  for(const [cx,cy,dx,dy] of [[1090,396,0,0],[3304,648,-18,0]]){
    const d=Math.hypot(x-cx,y-cy);if(d<105)v=mix(v,pick(global,W,H,x+dx,y+dy),smooth((105-d)/32));
  }
 }
 if(global&&k===0&&x>1280&&x<1540&&y>1160&&y<1515){const a=clamp(Math.min(x-1280,1540-x,y-1160,1515-y)/20);v=mix(v,pick(global,W,H,x,y),a);}
 let j=(yy*PW+xx)*3;output[j]=Math.round(clamp(v[0],0,255));output[j+1]=Math.round(clamp(v[1],0,255));output[j+2]=Math.round(clamp(v[2],0,255));
}
fs.writeFileSync(out+'/master.rgb',output);
mag(['-size',PW+'x'+PH,'-depth','8','rgb:'+out+'/master.rgb','-quality','90',out+'/master.webp']);
console.log('Wall paint coverage',paint/land,'target pixels',land);
