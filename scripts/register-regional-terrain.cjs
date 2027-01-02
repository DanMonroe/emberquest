// Stitch overlapping AI-painted regions, registered against the original
// map's terrain. The result is split into nonoverlapping camera-streamed
// chunks. This script never edits map data.
// Usage: node scripts/register-regional-terrain.cjs m8 manifest.json base.webp full.webp
// Manifest is [{key,x,y,width,height,sx,sy,sw,sh,art},...]; optional extra
// artwork may be marked detail:true and is feathered over the mosaic.
const fs=require('fs'), path=require('path'), os=require('os'), {execFileSync}=require('child_process');
const [mapName,manifestPath,basePath,fullPath]=process.argv.slice(2);
if(!['m4','m5','m8'].includes(mapName)||!manifestPath||!basePath||!fullPath)throw Error('Specify map, manifest, previous full painting and output.');
const W=3527,H=3564,S=1.25, P=x=>Math.round(x*S), PW=P(W), PH=P(H);
const mapRoot=path.resolve(__dirname,'../public/images/maps'), original=path.join(mapRoot,mapName+'-min.png');
const output=path.join(mapRoot,'hd/regions',mapName);
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'eq-regions-'));
const magick=args=>execFileSync('magick',args,{maxBuffer:100*1024*1024});
const rgb=(file,args=[])=>magick([file,...args,'-alpha','off','-depth','8','rgb:-']);
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)), smooth=n=>{n=clamp(n);return n*n*(3-2*n)};
const water=(r,g,b)=>b>r*1.17&&g>r*1.07&&b>g*.8;
const tan=(r,g,b)=>r>g*.95&&g>b*1.12;
const lava=(r,g,b)=>r>105&&r>g*1.55&&r>b*1.7&&g>b*1.1;
const ash=(r,g,b)=>!lava(r,g,b)&&Math.max(r,g,b)-Math.min(r,g,b)<65&&r>45&&b>30;
const rock=(r,g,b)=>Math.min(r,g,b)>70&&Math.max(r,g,b)-Math.min(r,g,b)<55;
const tree=(r,g,b)=>g>r*.9&&g>b*1.01&&((g<99&&r<82)||(b>r*.92&&g<110));
const src=fs.readFileSync(path.resolve(__dirname,'../node_modules/emberquest-map-data/tiledata',mapName+'.js'),'utf8');
const constants=Function(fs.readFileSync(path.resolve(__dirname,'../node_modules/emberquest-map-data/tiledata/constants.js'),'utf8').replace(/export\s*\{\s*constants\s*\};?/, 'return constants;'))();
const map=Function('constants',src.replace(/^import.*\n/,'').replace('export default','return'))(constants);
function kind(w){
  if(mapName==='m5' && /^Ql/.test(w))return 'lava';
  if(mapName==='m5' && /^Z/.test(w))return 'ash';
  if(mapName==='m5' && /^S/.test(w))return 'swamp';
  if(w.includes('^B'))return 'bridge';
  if(/\^(?:V|L|Q|G)/.test(w))return 'feature';
  if(w.startsWith('W'))return 'water';
  if(w.includes('^F'))return 'forest';
  if(w.startsWith('R'))return 'road';
  if(w.startsWith('M')||w.startsWith('A'))return 'mountain';
  if(w.startsWith('H'))return 'hill';
  return 'grass';
}
const tiles=map.sceneTiles.flat().map(t=>({x:10+54*t.x,y:36+72*t.y-36*(t.x%2),k:kind(t.w)}));
const regions=JSON.parse(fs.readFileSync(manifestPath,'utf8'));
const cores=regions.filter(r=>!r.detail);
if(cores.length!==16||cores.reduce((s,r)=>s+r.width*r.height,0)!==W*H||new Set(cores.map(r=>r.key)).size!==16)throw Error('Expected sixteen covering regions.');
const source=rgb(original,['-resize',PW+'x'+PH+'!']);
const base=rgb(basePath,['-resize',PW+'x'+PH+'!']);
// Estimate bathymetry from the authoritative coastline, not the painting.
// Work on a coarse world-wide grid to ensure smooth depth across chunk seams.
const DEPTH_STEP=4, DW=Math.ceil(PW/DEPTH_STEP), DH=Math.ceil(PH/DEPTH_STEP);
const depth=new Float32Array(DW*DH);
for(let y=0;y<DH;y++)for(let x=0;x<DW;x++){
  const i=(Math.min(PH-1,y*DEPTH_STEP)*PW+Math.min(PW-1,x*DEPTH_STEP))*3;
  depth[y*DW+x]=water(source[i],source[i+1],source[i+2])?1e6:0;
}
// A two-pass chamfer transform with diagonal weights approximates distance
// from land without creating separate bands in narrow rivers.
for(let y=0;y<DH;y++)for(let x=0;x<DW;x++){
  const i=y*DW+x; let d=depth[i];
  if(x>0)d=Math.min(d,depth[i-1]+1);
  if(y>0){d=Math.min(d,depth[i-DW]+1);
    if(x>0)d=Math.min(d,depth[i-DW-1]+Math.SQRT2);
    if(x<DW-1)d=Math.min(d,depth[i-DW+1]+Math.SQRT2);}
  depth[i]=d;
}
for(let y=DH-1;y>=0;y--)for(let x=DW-1;x>=0;x--){
  const i=y*DW+x; let d=depth[i];
  if(x<DW-1)d=Math.min(d,depth[i+1]+1);
  if(y<DH-1){d=Math.min(d,depth[i+DW]+1);
    if(x>0)d=Math.min(d,depth[i+DW-1]+Math.SQRT2);
    if(x<DW-1)d=Math.min(d,depth[i+DW+1]+Math.SQRT2);}
  depth[i]=d;
}
function waterDepth(x,y){
  const fx=x/DEPTH_STEP,fy=y/DEPTH_STEP,ix=Math.min(DW-1,Math.floor(fx)),iy=Math.min(DH-1,Math.floor(fy));
  const jx=Math.min(DW-1,ix+1),jy=Math.min(DH-1,iy+1),a=fx-ix,b=fy-iy;
  return DEPTH_STEP/S*((depth[iy*DW+ix]*(1-a)+depth[iy*DW+jx]*a)*(1-b)+(depth[jy*DW+ix]*(1-a)+depth[jy*DW+jx]*a)*b);
}
function sample(buf,w,h,x,y,c){
  x=clamp(x,0,w-1);y=clamp(y,0,h-1);
  const xx=Math.floor(x),yy=Math.floor(y),x2=Math.min(w-1,xx+1),y2=Math.min(h-1,yy+1),fx=x-xx,fy=y-yy;
  return (buf[(yy*w+xx)*3+c]*(1-fx)+buf[(yy*w+x2)*3+c]*fx)*(1-fy)+(buf[(y2*w+xx)*3+c]*(1-fx)+buf[(y2*w+x2)*3+c]*fx)*fy;
}
function score(buf,w,h,x,y,predicate){
  let yes=0,n=0;
  for(let dy=-12;dy<=12;dy+=4)for(let dx=-12;dx<=12;dx+=4){
    if(x+dx<0||x+dx>=w||y+dy<0||y+dy>=h)continue;
    const i=((y+dy)*w+x+dx)*3;
    if(predicate(buf[i],buf[i+1],buf[i+2]))yes++;n++;
  }
  return n?yes/n:0;
}
function likelihood(k,r,g,b){
  const w=water(r,g,b),f=tree(r,g,b),d=tan(r,g,b),m=rock(r,g,b);
  if(k==='lava')return lava(r,g,b)?4:-5;
  if(k==='ash')return ash(r,g,b)&&!w?2:-3;
  if(k==='swamp')return !w&&d?1:-.5;
  if(k==='water')return w?3:-4;
  if(w)return -3;
  if(k==='forest')return f?1.5:-1;
  if(k==='mountain')return m?2:-1;
  if(k==='road'||k==='bridge')return d||m?1:-.5;
  if(k==='feature')return 0;
  return f||m?-.5:.65;
}
function align(r,low){
  const step=144,nx=Math.ceil(r.sw/step)+1,ny=Math.ceil(r.sh/step)+1;
  const dx=new Float32Array(nx*ny),dy=new Float32Array(nx*ny);
  const local=tiles.map(t=>({...t,x:t.x-r.sx,y:t.y-r.sy})).filter(t=>t.x>=38&&t.y>=38&&t.x<r.sw-38&&t.y<r.sh-38);
  for(let gy=0;gy<ny;gy++)for(let gx=0;gx<nx;gx++){
    const list=local.filter(t=>Math.abs(t.x-gx*step)<150&&Math.abs(t.y-gy*step)<150);
    let best=-Infinity,bx=0,by=0;
    for(let yy=-36;yy<=36;yy+=6)for(let xx=-36;xx<=36;xx+=6){
      let sum=-(Math.abs(xx)+Math.abs(yy))*.10;
      for(const t of list){const i=((t.y+yy)*r.sw+t.x+xx)*3;sum+=likelihood(t.k,low[i],low[i+1],low[i+2]);}
      if(sum>best){best=sum;bx=xx;by=yy;}
    }
    dx[gy*nx+gx]=bx;dy[gy*nx+gx]=by;
  }
  const blend=(a,x,y)=>{
    const x0=Math.min(nx-2,Math.floor(x/step)),y0=Math.min(ny-2,Math.floor(y/step)),fx=x/step-x0,fy=y/step-y0;
    return (a[y0*nx+x0]*(1-fx)+a[y0*nx+x0+1]*fx)*(1-fy)+(a[(y0+1)*nx+x0]*(1-fx)+a[(y0+1)*nx+x0+1]*fx)*fy;
  };
  return (x,y)=>[blend(dx,x,y),blend(dy,x,y)];
}
function register(r){
  const ox=P(r.sx),oy=P(r.sy),rw=P(r.sx+r.sw)-ox,rh=P(r.sy+r.sh)-oy;
  if(!r.art||!fs.existsSync(r.art))throw Error('Missing painting '+r.key);
  const low=rgb(r.art,['-resize',r.sw+'x'+r.sh+'!']);
  const offset=align(r,low);
  const art=rgb(r.art,['-resize',rw+'x'+rh+'!']);
  const weight=Buffer.alloc(r.sw*r.sh,180);
  let mismatches=0, total=0;
  for(const t of tiles){
    const x=t.x-r.sx,y=t.y-r.sy;if(x<-36||y<-36||x>r.sw+36||y>r.sh+36)continue;
    const [dx,dy]=offset(clamp(x,0,r.sw-1),clamp(y,0,r.sh-1)), a=Math.round(x+dx),b=Math.round(y+dy);
    const w=score(low,r.sw,r.sh,a,b,water),f=score(low,r.sw,r.sh,a,b,tree),d=score(low,r.sw,r.sh,a,b,tan),m=score(low,r.sw,r.sh,a,b,rock);
    let confidence=.95;
    if(t.k==='lava')confidence=score(low,r.sw,r.sh,a,b,lava)>.35?.85:.12;
    if(t.k==='ash')confidence=score(low,r.sw,r.sh,a,b,ash)>.5&&w<.1?.95:.25;
    if(t.k==='swamp')confidence=(d+f)>.3&&w<.1?.8:.2;
    if(t.k==='water')confidence=w>.5?1:.15;
    if(t.k==='grass')confidence=w>.15||m>.5||f>.65?.12:.98;
    if(t.k==='forest')confidence=f>.25&&w<.1?.95:.3;
    if(t.k==='road')confidence=(d+m)>.45&&w<.1?.95:.2;
    if(t.k==='mountain')confidence=m>.35&&w<.1?.92:.35;
    if(t.k==='feature')confidence=.35; // preserve fortification shapes
    if(t.k==='bridge')confidence=mapName==='m5'?.25:(d+m)>.35&&w<.45?.9:.15;
    if(t.k==='hill')confidence=w<.1&&f<.5?.9:.2;
    if(confidence<.4)mismatches++;total++;
    for(let j=-36;j<=36;j++){
      const yy=y+j;if(yy<0||yy>=r.sh)continue;
      const width=36-Math.abs(j)/2;
      for(let xx=Math.max(0,Math.ceil(x-width));xx<=Math.min(r.sw-1,Math.floor(x+width));xx++)weight[yy*r.sw+xx]=Math.round(confidence*255);
    }
  }
  const mask=path.join(tmp,r.key+'.pgm');fs.writeFileSync(mask,Buffer.concat([Buffer.from('P5\n'+r.sw+' '+r.sh+'\n255\n'),weight]));
  const feather=magick([mask,'-blur','0x8','-resize',rw+'x'+rh+'!','-depth','8','gray:-']);
  const out=Buffer.alloc(rw*rh*3);let sum=0;
  for(let y=0;y<rh;y++)for(let x=0;x<rw;x++){
    const [dx,dy]=offset(x/S,y/S),ax=x+dx*S,ay=y+dy*S;
    const i=y*rw+x,j=i*3,k=((oy+y)*PW+ox+x)*3;
    const ar=sample(art,rw,rh,ax,ay,0),ag=sample(art,rw,rh,ax,ay,1),ab=sample(art,rw,rh,ax,ay,2);
    let a=feather[i]/255;
    // The original raster shoreline has final authority. Preserve original
    // water/land correspondence rather than letting AI shift water hexes.
    if(water(source[k],source[k+1],source[k+2])!==water(ar,ag,ab))a*=.08;
    // Volcanic danger pixels must never appear on an originally safe tile.
    if(mapName==='m5' && lava(source[k],source[k+1],source[k+2])!==lava(ar,ag,ab))a=0;
    sum+=a;
    out[j]=Math.round(base[k]*(1-a)+ar*a);
    out[j+1]=Math.round(base[k+1]*(1-a)+ag*a);
    out[j+2]=Math.round(base[k+2]*(1-a)+ab*a);
  }
  console.log(mapName,r.key,'AI blend',Math.round(sum/(rw*rh)*100)+'%', 'low-confidence centers',mismatches+'/'+total);
  return {...r,ox,oy,rw,rh,rgb:out};
}
const regionWeight=(r,x,y)=>{
  if(x<r.ox||y<r.oy||x>=r.ox+r.rw||y>=r.oy+r.rh)return 0;
  const px=x/S,py=y/S;
  function axis(v,start,end,lo,hi){
    const margin=64;
    let a=1;
    if(start>lo)a*=smooth((v-start+margin)/(2*margin));
    if(end<hi)a*=smooth((end+margin-v)/(2*margin));
    return a;
  }
  if(r.detail)return smooth(Math.min(px-r.sx,py-r.sy,r.sx+r.sw-px,r.sy+r.sh-py)/48);
  return axis(px,r.x,r.x+r.width,0,W)*axis(py,r.y,r.y+r.height,0,H);
};
try{
  const registered=regions.map(register), normal=registered.filter(r=>!r.detail),details=registered.filter(r=>r.detail);
  const complete=Buffer.alloc(PW*PH*3);
  fs.mkdirSync(output,{recursive:true});
  for(const core of cores){
    const x=P(core.x),y=P(core.y),w=P(core.x+core.width)-x,h=P(core.y+core.height)-y;
    const chunk=Buffer.alloc(w*h*3);
    const neighbors=normal.filter(r=>r.ox<x+w&&r.oy<y+h&&r.ox+r.rw>x&&r.oy+r.rh>y);
    for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){
      const gx=x+xx,gy=y+yy,j=(yy*w+xx)*3,k=(gy*PW+gx)*3;
      let red=0,green=0,blue=0,sum=0;
      for(const r of neighbors){
        const a=regionWeight(r,gx,gy);if(!a)continue;
        const i=((gy-r.oy)*r.rw+gx-r.ox)*3;
        red+=a*r.rgb[i];green+=a*r.rgb[i+1];blue+=a*r.rgb[i+2];sum+=a;
      }
      if(sum>0){red/=sum;green/=sum;blue/=sum;}else{red=base[k];green=base[k+1];blue=base[k+2];}
      for(const r of details){
        const a=regionWeight(r,gx,gy);if(!a)continue;
        const i=((gy-r.oy)*r.rw+gx-r.ox)*3;
        red=red*(1-a)+r.rgb[i]*a;green=green*(1-a)+r.rgb[i+1]*a;blue=blue*(1-a)+r.rgb[i+2]*a;
      }
      // Water color is baked into each region but computed in global coordinates.
// Light aqua shelves and dark blue depths preserve original water boundaries
// and the texture of the painting. A soft ramp avoids banding.
      if(water(source[k],source[k+1],source[k+2]) && water(red,green,blue)){
        const d=waterDepth(gx,gy), shallow=1-smooth(d/80), deep=smooth((d-65)/160);
        red=red*(1-.18*deep)+12*shallow;
        green=green*(1-.37*deep)+39*shallow;
        blue=blue*(1-.13*deep)+30*shallow;
      }
      chunk[j]=complete[k]=Math.round(clamp(red,0,255));chunk[j+1]=complete[k+1]=Math.round(clamp(green,0,255));chunk[j+2]=complete[k+2]=Math.round(clamp(blue,0,255));
    }
    const raw=path.join(tmp,'chunk.rgb');fs.writeFileSync(raw,chunk);
    magick(['-size',w+'x'+h,'-depth','8','rgb:'+raw,'-quality','87',path.join(output,core.key+'.webp')]);
  }
  const raw=path.join(tmp,'complete.rgb');fs.writeFileSync(raw,complete);
  fs.mkdirSync(path.dirname(fullPath),{recursive:true});
  magick(['-size',PW+'x'+PH,'-depth','8','rgb:'+raw,'-quality','90',fullPath]);
  console.log('Completed',mapName,PW,PH,cores.length,'streamable chunks');
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
