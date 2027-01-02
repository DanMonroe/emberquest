// Register an ImageGen repaint to prior Icewilde HD artwork. The base art and
// original tile data are authoritative for silhouette, doors, cache and fences.
// Usage: node scripts/register-icewilde-polish.cjs igloo|cemetery painting.png previous-hd.png
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict'),{execFileSync}=require('child_process');
const [name,artPath,basePath]=process.argv.slice(2);
const dims={igloo:[1314,1260],cemetery:[2016,1980]};assert.ok(dims[name]&&artPath&&basePath);
const [W,H]=dims[name],S=1.25,P=n=>Math.round(n*S),PW=P(W),PH=P(H),root=path.resolve(__dirname,'..');
const dir=process.env.EQ_TILE_DATA||path.join(root,'node_modules/emberquest-map-data/tiledata'),dest=process.env.EQ_FALLBACK_OUTPUT||path.join(root,'public/images/maps/hd'),review=process.env.EQ_REVIEW_OUTPUT||path.join(root,'docs/images/'+name+'-review.webp');
const magick=args=>execFileSync('magick',args,{maxBuffer:100*1024*1024});
const rgb=(f,w,h)=>magick([f,'-resize',w+'x'+h+'!','-alpha','off','-depth','8','rgb:-']);
const C=(n,a,b)=>Math.max(a,Math.min(b,n)),luma=(r,g,b)=>.299*r+.587*g+.114*b;
const map=Function('constants',fs.readFileSync(path.join(dir,name+'.js'),'utf8').replace(/^import.*\n/,'').replace('export default','return'))(Function(fs.readFileSync(path.join(dir,'constants.js'),'utf8').replace(/export\s*\{\s*constants\s*\};?/,'return constants;'))());
const protectedTile=Buffer.alloc(W*H);
for(const t of map.sceneTiles.flat()){
 const isFeature=t.spcl?.value===2||map.chests.some(c=>c.x===t.x&&c.y===t.y)||
  (name==='igloo'?/\^P/.test(t.w):/\^X|\^E/.test(t.w)||((t.tF&8)&&!/^X/.test(t.w))||/^R[pr]/.test(t.w));
 if(!isFeature)continue;
 const cx=10+54*t.x,cy=36+72*t.y-36*(t.x%2);
 for(let y=Math.max(0,cy-44);y<=Math.min(H-1,cy+44);y++)for(let x=Math.max(0,cx-44);x<=Math.min(W-1,cx+44);x++){
  const e=Math.max(Math.abs(y-cy)-36,Math.abs(x-cx)+Math.abs(y-cy)/2-36),p=Math.round(255*C((8-e)/8,0,1)),i=y*W+x;
  protectedTile[i]=Math.max(protectedTile[i],p);
 }
}
const base=rgb(basePath,PW,PH),art=rgb(artPath,PW,PH),baseLow=rgb(basePath,W,H),artLow=rgb(artPath,W,H);
const type=(r,g,b)=>{
 const l=luma(r,g,b);
 if(l<18)return 0;
 if(name==='igloo'){
  if(l>180&&b>r*.94)return 1;
  if(b>r*1.15&&b>g*.98)return l>85?2:3;
  return 4;
 }return 1;
};
const a=Buffer.alloc(W*H),b=Buffer.alloc(W*H);
for(let i=0;i<W*H;i++){const k=i*3;a[i]=type(baseLow[k],baseLow[k+1],baseLow[k+2]);b[i]=type(artLow[k],artLow[k+1],artLow[k+2]);}
// Small local registration only; never move doors or other protected features.
const step=120,nx=Math.ceil(W/step)+1,ny=Math.ceil(H/step)+1,dx=new Float32Array(nx*ny),dy=new Float32Array(nx*ny);
for(let gy=0;gy<ny;gy++)for(let gx=0;gx<nx;gx++){
 let best=-Infinity,bx=0,by=0;const limit=name==='igloo'?30:12;
 for(let yy=-limit;yy<=limit;yy+=6)for(let xx=-limit;xx<=limit;xx+=6){
  let score=-(Math.abs(xx)+Math.abs(yy))*.22;
  for(let y=Math.max(0,gy*step-80);y<Math.min(H,gy*step+80);y+=12)for(let x=Math.max(0,gx*step-80);x<Math.min(W,gx*step+80);x+=12){
   const ax=x+xx,ay=y+yy;if(ax<0||ay<0||ax>=W||ay>=H){score-=1;continue}
   const v=a[y*W+x],z=b[ay*W+ax];
   score+=v===z?2.5:v===0||z===0?-6:-.4;
  }
  if(score>best){best=score;bx=xx;by=yy}
 }
 dx[gy*nx+gx]=bx;dy[gy*nx+gx]=by;
}
const sample=(arr,x,y)=>{const xx=C(Math.floor(x/step),0,nx-2),yy=C(Math.floor(y/step),0,ny-2),u=C(x/step-xx,0,1),v=C(y/step-yy,0,1);return(arr[yy*nx+xx]*(1-u)+arr[yy*nx+xx+1]*u)*(1-v)+(arr[(yy+1)*nx+xx]*(1-u)+arr[(yy+1)*nx+xx+1]*u)*v;};
const output=Buffer.alloc(base.length);let painted=0,blend=0;
for(let y=0;y<PH;y++)for(let x=0;x<PW;x++){
 const j=(y*PW+x)*3,lx=x/S,ly=y/S,ix=C(Math.round(lx),0,W-1),iy=C(Math.round(ly),0,H-1);
 const ax=C(Math.round(x+sample(dx,lx,ly)*S),0,PW-1),ay=C(Math.round(y+sample(dy,lx,ly)*S),0,PH-1),k=(ay*PW+ax)*3;
 const sc=type(base[j],base[j+1],base[j+2]),ac=type(art[k],art[k+1],art[k+2]),p=protectedTile[iy*W+ix]/255;
 let alpha=0;
 if(sc!==0&&ac!==0){
  if(name==='igloo'){
    // In the floor, accept warm-coloured new furnishings even though the
    // previous floor was blue. Keep the ice/snow boundary and original gate.
    alpha=(sc===3||sc===4&&ac!==1)?0.96:sc===ac?.88:sc===2&&ac===4?.65:.06;
  }else{
    // Atmosphere intentionally changes the palette, so it is not a
    // same-colour blend. Retain critical silhouettes under matched toning.
    alpha=.92;
  }
 }
 alpha*=1-p;
 for(let c=0;c<3;c++){
  let v=base[j+c];
  if(name==='cemetery'&&sc!==0){
   // Match the existing protected stone and path detail to the palette of
   // the repaint rather than leaving green patches around the preserved features.
   const l=luma(base[j],base[j+1],base[j+2]),tint=[.78,.83,.87][c];
   v=(l*.82+base[j+c]*.18)*tint;
  }
  output[j+c]=Math.round(C(v*(1-alpha)+art[k+c]*alpha,0,255));
 }
 blend+=alpha;if(alpha>.05)painted++;
}
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'eq-ice-polish-'));
try{fs.mkdirSync(dest,{recursive:true});fs.mkdirSync(path.dirname(review),{recursive:true});const raw=path.join(tmp,'registered.rgb'),image=path.join(tmp,'registered.miff');fs.writeFileSync(raw,output);
 magick(['-size',PW+'x'+PH,'-depth','8','rgb:'+raw,image]);
 if(name==='igloo')magick([image,'-quality','91',path.join(dest,'igloo.webp')]);
 else for(const [key,x,y,w,h] of [['northwest',0,0,1008,990],['northeast',1008,0,1008,990],['southwest',0,990,1008,990],['southeast',1008,990,1008,990]])magick([image,'-crop',(P(x+w)-P(x))+'x'+(P(y+h)-P(y))+'+'+P(x)+'+'+P(y),'+repage','-quality','90',path.join(dest,'cemetery-'+key+'.webp')]);
 magick([image,'-resize','1440x1440','-quality','89',review]);
 console.log(JSON.stringify({map:name,tiles:map.sceneTiles.flat().length,dimensions:[PW,PH],averageBlend:Math.round(blend/(PW*PH)*100),painted,originalMapDataChanged:false}));
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
