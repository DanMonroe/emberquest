// Align original ImageGen repaint to existing igloo or cemetery map, with
// the classic terrain/fence/gate geometry authoritative. No gameplay changes.
// Usage: node scripts/register-icewilde-interior.cjs igloo|cemetery painting.png
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict'),{execFileSync}=require('child_process');
const [name,artPath]=process.argv.slice(2),specs={igloo:[1314,1260,'igloo.png'],cemetery:[2016,1980,'cemetery-min.png']};assert.ok(specs[name]&&artPath);
const [W,H,file]=specs[name],S=1.25,P=n=>Math.round(n*S),PW=P(W),PH=P(H),root=path.resolve(__dirname,'..'),mapRoot=path.join(root,'public/images/maps');
const src=process.env.EQ_MAP_SOURCE||path.join(mapRoot,file),dir=process.env.EQ_TILE_DATA||path.join(root,'node_modules/emberquest-map-data/tiledata'),dest=process.env.EQ_FALLBACK_OUTPUT||path.join(mapRoot,'hd'),review=process.env.EQ_REVIEW_OUTPUT||path.join(root,'docs/images/'+name+'-review.webp');
const magick=args=>execFileSync('magick',args,{maxBuffer:100*1024*1024});
const rgb=(f,w,h)=>magick([f,'-resize',w+'x'+h+'!','-alpha','off','-depth','8','rgb:-']);
const C=(n,a,b)=>Math.max(a,Math.min(b,n));
const luma=(r,g,b)=>.299*r+.587*g+.114*b;
function type(r,g,b){
 const l=luma(r,g,b);
 if(l<18)return 0;
 if(name==='igloo'){
  if(l>180&&b>r*.94)return 1; // white snow/ice
  if(b>r*1.15&&b>g*.98)return l>85?2:3; // blue ice wall and dark floor
  return 4; // gate/stone
 }
 return g>b*1.16&&g>r*.96?1:Math.max(r,g,b)-Math.min(r,g,b)<40?2:3; // vegetation, gray stone/tree, earth
}
const constants=Function(fs.readFileSync(path.join(dir,'constants.js'),'utf8').replace(/export\s*\{\s*constants\s*\};?/,'return constants;'))(),map=Function('constants',fs.readFileSync(path.join(dir,name+'.js'),'utf8').replace(/^import.*\n/,'').replace('export default','return'))(constants);
const protect=Buffer.alloc(W*H);
for(const t of map.sceneTiles.flat()){
 const feature=(t.spcl?.value===2||map.chests.some(c=>c.x===t.x&&c.y===t.y)||/\^P|\^E|\^X/.test(t.w)||((t.tF&8)&&!/^X/.test(t.w)));
 if(!feature)continue;
 const x=10+54*t.x,y=36+72*t.y-36*(t.x%2);
 for(let j=Math.max(0,y-36);j<=Math.min(H-1,y+36);j++){const dx=36-Math.abs(j-y)/2;
  for(let i=Math.max(0,Math.ceil(x-dx));i<=Math.min(W-1,Math.floor(x+dx));i++)protect[j*W+i]=1;
 }
}
const original=rgb(src,W,H),artLow=rgb(artPath,W,H),source=rgb(src,PW,PH),art=rgb(artPath,PW,PH);
const a=Buffer.alloc(W*H),b=Buffer.alloc(W*H);for(let i=0;i<W*H;i++){let k=i*3;a[i]=type(original[k],original[k+1],original[k+2]);b[i]=type(artLow[k],artLow[k+1],artLow[k+2]);}
const step=120,nx=Math.ceil(W/step)+1,ny=Math.ceil(H/step)+1,dx=new Float32Array(nx*ny),dy=new Float32Array(nx*ny);
for(let gy=0;gy<ny;gy++)for(let gx=0;gx<nx;gx++){
 let best=-Infinity,bx=0,by=0;
 for(let yy=-36;yy<=36;yy+=6)for(let xx=-36;xx<=36;xx+=6){
  let score=-(Math.abs(xx)+Math.abs(yy))*.12;
  for(let y=Math.max(0,gy*step-80);y<Math.min(H,gy*step+80);y+=12)for(let x=Math.max(0,gx*step-80);x<Math.min(W,gx*step+80);x+=12){
   const ax=x+xx,ay=y+yy;if(ax<0||ay<0||ax>=W||ay>=H){score-=1;continue}
   const v=a[y*W+x],z=b[ay*W+ax];score+=v===z?3:v===0||z===0?-6:-1.1;
  }
  if(score>best){best=score;bx=xx;by=yy}
 }
 dx[gy*nx+gx]=bx;dy[gy*nx+gx]=by;
}
const sample=(arr,x,y)=>{const xx=C(Math.floor(x/step),0,nx-2),yy=C(Math.floor(y/step),0,ny-2),u=C(x/step-xx,0,1),v=C(y/step-yy,0,1);return(arr[yy*nx+xx]*(1-u)+arr[yy*nx+xx+1]*u)*(1-v)+(arr[(yy+1)*nx+xx]*(1-u)+arr[(yy+1)*nx+xx+1]*u)*v;};
const output=Buffer.alloc(source.length);let blend=0,painted=0;
for(let y=0;y<PH;y++)for(let x=0;x<PW;x++){
 const j=(y*PW+x)*3,lx=x/S,ly=y/S,ix=C(Math.round(lx),0,W-1),iy=C(Math.round(ly),0,H-1);
 const ax=C(Math.round(x+sample(dx,lx,ly)*S),0,PW-1),ay=C(Math.round(y+sample(dy,lx,ly)*S),0,PH-1),k=(ay*PW+ax)*3;
 const sc=type(source[j],source[j+1],source[j+2]),ac=type(art[k],art[k+1],art[k+2]);
 // Keep exact black void and classic fence/gates, portal and cache area.
 // Do not paint new dark void in a walkable area, nor new ground into void.
 let alpha=sc===0||ac===0||protect[iy*W+ix]?0:sc===ac?(name==='igloo'?.86:.81):name==='igloo'?.08:.15;
 if(name==='igloo'&&sc===4)alpha*=.25;
 if(name==='cemetery'&&sc===2)alpha*=.5;
 for(let c=0;c<3;c++)output[j+c]=Math.round(source[j+c]*(1-alpha)+art[k+c]*alpha);
 blend+=alpha;if(alpha>.05)painted++;
}
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'eq-ice-interior-'));
try{fs.mkdirSync(dest,{recursive:true});fs.mkdirSync(path.dirname(review),{recursive:true});const raw=path.join(tmp,'registered.rgb'),image=path.join(tmp,'registered.miff');fs.writeFileSync(raw,output);
 magick(['-size',PW+'x'+PH,'-depth','8','rgb:'+raw,image]);
 if(name==='igloo')magick([image,'-quality','88',path.join(dest,'igloo.webp')]);
 else for(const [key,x,y,w,h] of [['northwest',0,0,1008,990],['northeast',1008,0,1008,990],['southwest',0,990,1008,990],['southeast',1008,990,1008,990]])magick([image,'-crop',(P(x+w)-P(x))+'x'+(P(y+h)-P(y))+'+'+P(x)+'+'+P(y),'+repage','-quality','87',path.join(dest,'cemetery-'+key+'.webp')]);
 magick([image,'-resize','1440x1440','-quality','86',review]);
 console.log(JSON.stringify({map:name,tiles:map.sceneTiles.flat().length,dimensions:[PW,PH],averageBlend:Math.round(blend/(PW*PH)*100),painted,originalMapDataChanged:false}));
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
