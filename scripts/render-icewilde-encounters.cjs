/* Assemble the supplied original EmberQuest HD sprite paintings into
   existing logical animation frame IDs. ImageMagick 7 required.
   Usage: node scripts/render-icewilde-encounters.cjs manifest.json
   manifest: array of {key,art,ids:[...],optional cells:[{x,y,w,h},...]}
   Set EQ_CLASSIC, EQ_POOL, EQ_OUTPUT, EQ_REGISTRY to stage elsewhere. */
const fs=require('fs'),path=require('path'),os=require('os'),assert=require('node:assert/strict'),{execFileSync}=require('child_process');
const root=path.resolve(__dirname,'..'),source=process.env.EQ_CLASSIC||path.join(root,'public/images/sprites'),poolPath=process.env.EQ_POOL||path.join(root,'app/services/agent-pool.js'),out=process.env.EQ_OUTPUT||path.join(root,'public/images/agents/hd'),registryPath=process.env.EQ_REGISTRY||path.join(root,'app/utils/icewilde-art.js'),manifestPath=process.argv[2];
if(!manifestPath)throw Error('Supply sheet manifest');const specs=JSON.parse(fs.readFileSync(manifestPath));
const classic=JSON.parse(fs.readFileSync(path.join(source,process.env.EQ_CLASSIC?'classic.json':'eq_sprites.json'),'utf8'));
const original=new Map(classic.textures.flatMap(t=>t.frames.map(f=>[f.filename,{...f,image:t.image}])));
const pool=fs.readFileSync(poolPath,'utf8').replace(/\/\/[^\n]*/g,'');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'eq-icewilde-agents-'));fs.mkdirSync(out,{recursive:true});let seq=0;const registry={};
const run=args=>execFileSync('magick',args,{maxBuffer:64*1024*1024}).toString().trim();
const dim=f=>run(['identify','-format','%w %h',f]).split(/\s+/).map(Number);
const alphaCache=new Map();
function classicBound(image,f){
 let a=alphaCache.get(image);if(!a){
  const file=path.join(source,image),[w,h]=dim(file),buf=execFileSync('magick',[file,'-alpha','extract','-depth','8','gray:-'],{maxBuffer:64*1024*1024});
  assert.equal(buf.length,w*h);a={buf,w,h};alphaCache.set(image,a);
 }
 let x0=f.w,y0=f.h,x1=-1,y1=-1;
 for(let y=0;y<f.h;y++)for(let x=0;x<f.w;x++)if(a.buf[(f.y+y)*a.w+f.x+x]>38){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
 return x1<0?{x:0,y:0,w:0,h:0}:{x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};
}
const bound=(f,clip,threshold='15%')=>{
 const s=run([f,...(clip?['-crop',clip,'+repage']:[]),'-alpha','extract','-threshold',threshold,'-format','%@','info:']);
 const m=s.match(/^(\d+)x(\d+)\+(\d+)\+(\d+)$/);if(!m)throw Error('Invalid alpha bounds: '+f+' '+s);
 return {w:+m[1],h:+m[2],x:+m[3],y:+m[4],geo:s};
};
const animations=id=>{
 const i=pool.indexOf("this.agentpool.set('"+id+"'"),j=pool.indexOf('this.agentpool.set(',i+5);
 assert.ok(i>=0,'Unknown agent '+id);
 const block=pool.slice(i,j<0?undefined:j);
 const a=[...block.matchAll(/(rest|attack|range|death|move):\s*\{[^{}]*?prefix:\s*'([^']+)',\s*start:\s*(\d+),\s*end:\s*(\d+)/g)].map(m=>({kind:m[1],frames:Array.from({length:+m[4]-+m[3]+1},(_,i)=>m[2]+(+m[3]+i)+'.png')}));
 assert.ok(a.length,'Missing animation '+id);return a;
};
function cropSheet(spec){
 const art=path.resolve(path.dirname(manifestPath),spec.art),n=spec.ids.length,cols=spec.columns||n,[W,H]=dim(art),arr=[];
 for(let r=0;r<3;r++)for(let c=0;c<n;c++){
  const x=Math.floor(c*W/cols),y=Math.floor(r*H/3),w=Math.floor((c+1)*W/cols)-x,h=Math.floor((r+1)*H/3)-y;
  const rect=spec.cells?.[r*n+c]||{x,y,w,h},id=spec.ids[c],f=path.join(tmp,'cell'+seq+++'.png');
  // Prefer clean silhouettes; lower the clipping threshold for flame/smoke.
  const magical=['ghost','elemental-wave'].includes(id);
  const level=magical?'18%,100%':'42%,100%';
  run([art,'-crop',rect.w+'x'+rect.h+'+'+rect.x+'+'+rect.y,'+repage','-channel','A','-level',level,'+channel',f]);
  const b=bound(f,null,magical?'8%':'15%');assert.ok(b.w>4&&b.h>4,'Empty pose '+id+' '+r);
  const dest=path.join(tmp,'pose'+seq+++'.png');run([f,'-crop',b.geo,'+repage',dest]);
  arr.push({file:dest,w:b.w,h:b.h});console.log(id,r,b.geo);
 }
 return arr;
}
function poseFor(id,a,i){
 const n=a.frames.length;if(a.kind==='death')return i<2?1:2;
 if(a.kind==='range')return i===0?0:2;
 if(a.kind==='rest'){
  if(n===1)return 0;
  if(['white-rabbit','great-owl','young-piranha','piranha','giant-piranha','young-cuttlefish','elemental-wave','ghost'].includes(id))return Math.round(Math.sin(i/(n-1)*Math.PI)*2);
  if(['kraken','icecrab'].includes(id))return i===0?0:2;
  return 0;
 }
 if(n===1)return 1;
 return i===0?0:i===n-1?(['skeleton','warmonger','ghost','elemental-wave'].includes(id)?1:2):1;
}
function renderFrame(name,pose,S,id,kind,i,n){
 const orig=original.get(name);assert.ok(orig,'Missing classic frame '+name);assert.ok(!orig.rotated&&!orig.trimmed,'Unsupported rotated/trimmed frame '+name);const f=orig.frame,b=classicBound(orig.image,f);
 const dest=path.join(tmp,'frame'+seq+++'.png');
 if(b.w<1||b.h<1)run(['-size',f.w*S+'x'+f.h*S,'xc:none',dest]);
 else{
  const scale=Math.min(b.w*S/pose.w,b.h*S/pose.h),w=Math.max(1,Math.round(pose.w*scale)),h=Math.max(1,Math.round(pose.h*scale)),x=Math.round(b.x*S+(b.w*S-w)/2),y=(b.y+b.h)*S-h;
  const fade=kind==='death'?Math.max(.05,1-i/(Math.max(1,n-1))*.92):1;
  run(['-size',f.w*S+'x'+f.h*S,'xc:none','(',pose.file,'-resize',w+'x'+h+'!',...(fade<1?['-channel','A','-evaluate','multiply',String(fade),'+channel']:[]),')','-geometry','+'+x+'+'+y,'-compose','Over','-composite',dest]);
 }
 return {name,file:dest,w:f.w*S,h:f.h*S};
}
function pack(frames){const MAX=2048,GAP=4;let x=GAP,y=GAP,row=0,W=0,H=0;
 const sorted=[...frames].sort((a,b)=>b.h-a.h||b.w-a.w);
 for(const f of sorted){if(x+f.w+GAP>MAX){x=GAP;y+=row+GAP;row=0;}
  f.x=x;f.y=y;x+=f.w+GAP;row=Math.max(row,f.h);W=Math.max(W,x);H=Math.max(H,y+f.h+GAP);
 }return {W,H,ok:W<=MAX&&H<=MAX};
}
function writeAtlas(name,frames){
 const {W,H,ok}=pack(frames);assert.ok(ok,'Atlas too large '+name+' '+W+'x'+H);
 let cmd=['-size',W+'x'+H,'xc:none'];for(const f of frames)cmd.push(f.file,'-geometry','+'+f.x+'+'+f.y,'-compose','Over','-composite');
 run([...cmd,'-quality','91',path.join(out,name+'.webp')]);
 const table=Object.fromEntries(frames.map(f=>[f.name,{frame:{x:f.x,y:f.y,w:f.w,h:f.h},rotated:false,trimmed:false,spriteSourceSize:{x:0,y:0,w:f.w,h:f.h},sourceSize:{w:f.w,h:f.h}}]));
 fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify({frames:table,meta:{image:name+'.webp',size:{w:W,h:H},scale:'1'}},null,2)+'\n');
 console.log('ATLAS',name,frames.length,W,H);
}
try{
 for(const spec of specs){
  const poses=cropSheet(spec),ids=spec.ids,n=ids.length;
  if(spec.coffin){
    const coffinPoses=cropSheet({...spec,ids:[...spec.ids,'coffin'],columns:4});
    const target=process.env.EQ_COFFIN_OUTPUT||path.join(root,'public/images/items/hd/chests');
    fs.mkdirSync(target,{recursive:true});
    for(let i=0;i<2;i++){
      const f=renderFrame('items/coffin'+(i+1)+'.png',coffinPoses[i*4+3],4,'coffin','rest',0,1);
      run([f.file,'-quality','93',path.join(target,'coffin-'+(i===0?'closed':'open')+'.webp')]);
    }
  }
 let packed=[],members=[],part=0;
  const flush=()=>{if(!packed.length)return;const name='icewilde-'+spec.key+'-'+(++part);writeAtlas(name,packed);for(const m of members)registry['hd-icewilde-'+m.id]={key:'hd-'+name,frames:m.frames.map(f=>f.name),scale:4};packed=[];members=[]};
  for(let c=0;c<n;c++){
   const id=ids[c],frames=new Map();
   for(const a of animations(id))for(let i=0;i<a.frames.length;i++){const name=a.frames[i];if(frames.has(name))continue;const row=poseFor(id,a,i);frames.set(name,renderFrame(name,poses[row*n+c],4,id,a.kind,i,a.frames.length));}
   const next=[...frames.values()];assert.ok(pack(next).ok,'single creature does not fit '+id);const names=new Set(packed.map(f=>f.name));
   if(next.some(f=>names.has(f.name))||!pack([...packed,...next]).ok)flush();
   packed.push(...next);members.push({id,frames:next});
  }
  flush();
 }
 fs.writeFileSync(registryPath,'// Original EmberQuest HD frame atlas registry; presentation only.\nexport const ICEWILDE_HD_ART = '+JSON.stringify(registry,null,2)+';\n');
 console.log(JSON.stringify({agents:Object.keys(registry).length,frames:Object.values(registry).reduce((a,r)=>a+r.frames.length,0)}));
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
