/* Render original generated pose sheets to exact EmberQuest atlas frame IDs.
 * Inputs: <humanoids.png> <woodland.png> <volcanic.png> <ships.png> <elf-melee.png> <lava-ferry.png>
 * Run from repository root; optional EQ_SOURCE / EQ_OUTPUT for a staged audit.
 * ImageMagick 7 required. Atlas assembly only; no gameplay data changes.
 */
const fs=require('fs'), path=require('path'), os=require('os'), {execFileSync}=require('child_process');
const root=path.resolve(__dirname,'..');
const src=process.env.EQ_SOURCE||path.join(root,'public/images/sprites');
const poolDir=process.env.EQ_SOURCE||path.join(root,'app/services');
const out=process.env.EQ_OUTPUT||path.join(root,'public/images/agents/hd');
const args=process.argv.slice(2);
if(args.length!==6)throw Error('provide humanoids, woodland, volcanic, ships, elf melee, and lava ferry reference images');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'eq-hd-catchup-'));
const run=(args)=>execFileSync('magick',args,{maxBuffer:64*1024*1024}).toString().trim();
const dim=f=>run(['identify','-format','%w %h',f]).split(/\s+/).map(Number);
const bound=(f,clip)=>{let s=run([f,...(clip?['-crop',clip,'+repage']:[]),'-alpha','extract','-threshold','15%','-format','%@','info:']);let m=s.match(/^(\d+)x(\d+)\+(\d+)\+(\d+)$/);if(!m)throw Error('Sprite alpha invalid: '+f+' '+s);return {w:+m[1],h:+m[2],x:+m[3],y:+m[4],geo:s};};
const orig=JSON.parse(fs.readFileSync(path.join(src,process.env.EQ_SOURCE?'classic.json':'eq_sprites.json'),'utf8'));
const original=new Map(orig.textures.flatMap(t=>t.frames.map(f=>[f.filename,{...f,image:t.image}])));
const pool=fs.readFileSync(path.join(poolDir,'agent-pool.js'),'utf8');
const registry={};
let seq=0;
fs.mkdirSync(out,{recursive:true});
function cropSheets(file,cols,rows,expected=cols*rows,alphaLevel="65%,100%"){
  const [W,H]=dim(file);
  const report=run([file,'-alpha','extract','-threshold','82%','-define','connected-components:verbose=true','-define','connected-components:area-threshold=1000','-connected-components','8','null:']);
  const objects=[...report.matchAll(/\s+\d+: (\d+)x(\d+)\+(\d+)\+(\d+) ([\d.]+),([\d.]+) ([\de+.]+) srgb\(255,255,255\)/g)].map(m=>({w:+m[1],h:+m[2],x:+m[3],y:+m[4],cx:+m[5],cy:+m[6],area:+m[7]})).sort((a,b)=>b.area-a.area);
  if(objects.length<expected)throw Error('Not enough distinct sprites '+file+' '+objects.length+'/'+expected);
  let chosen=objects.slice(0,expected).sort((a,b)=>a.cy-b.cy);
  const groups=[];
  for(let i=0;i<rows;i++)groups.push(chosen.slice(i*cols,Math.min((i+1)*cols,expected)).sort((a,b)=>a.cx-b.cx));
  const ycuts=[0];
  for(let i=0;i<rows-1;i++){const lower=Math.max(...groups[i].map(b=>b.y+b.h)), upper=Math.min(...groups[i+1].map(b=>b.y));ycuts.push(Math.round((lower+upper)/2));}ycuts.push(H);
  const results=[];
  for(let r=0;r<rows;r++){
    const g=groups[r],xcuts=[0];
    for(let c=0;c<g.length-1;c++)xcuts.push(Math.round((g[c].x+g[c].w+g[c+1].x)/2));
    xcuts.push(r===rows-1&&g.length<cols?Math.min(W,Math.round(W*g.length/cols)):W);
    for(let c=0;c<g.length;c++){
      const x=xcuts[c],y=ycuts[r],w=xcuts[c+1]-x,h=ycuts[r+1]-y;
      if(w<=0||h<=0)throw Error('Invalid crop bounds '+file);
      const crop=w+'x'+h+'+'+x+'+'+y, candidate=path.join(tmp,'crop'+seq++ +'.png'), result=path.join(tmp,'pose'+seq++ +'.png');
      // Reduce faint AI-generated background haze, retain antialiased art.
      run([file,'-crop',crop,'+repage','-channel','A','-level',alphaLevel,'+channel',candidate]);
      const b=bound(candidate);
      run([candidate,'-crop',b.geo,'+repage',result]);
      results.push({file:result,w:b.w,h:b.h,cell:{x,y,w,h},component:g[c]});
    }
  }
  console.log(path.basename(file),results.map(p=>p.cell));
  return results;
}
function singlePose(file){
  const cleaned=path.join(tmp,'single'+seq++ +'.png');
  run([file,'-channel','A','-level','12%,98%','+channel',cleaned]);
  const b=bound(cleaned), result=path.join(tmp,'pose'+seq++ +'.png');
  run([cleaned,'-crop',b.geo,'+repage',result]);
  return {file:result,w:b.w,h:b.h};
}
function animations(id){
  const i=pool.indexOf("this.agentpool.set('"+id+"'");
  if(i<0)throw Error('Unknown agent '+id);
  const end=pool.indexOf('this.agentpool.set(',i+5), block=pool.slice(i,end<0?undefined:end);
  const anim=[...block.matchAll(/(rest|attack|range|death|move):\s*\{[^{}]*?prefix:\s*'([^']+)',\s*start:\s*(\d+),\s*end:\s*(\d+)/g)].map(m=>({kind:m[1],prefix:m[2],start:+m[3],end:+m[4]}));
  if(!anim.length)throw Error('Missing animations '+id);
  return anim;
}
function frameDef(x,y,w,h){return{frame:{x,y,w,h},rotated:false,trimmed:false,spriteSourceSize:{x:0,y:0,w,h},sourceSize:{w,h}};}
function renderEnemyFrame(name,pose){
  const origFrame=original.get(name);if(!origFrame)throw Error('Missing classic frame '+name);
  const f=origFrame.frame,b=bound(path.join(src,origFrame.image),f.w+'x'+f.h+'+'+f.x+'+'+f.y);
  const scale=Math.min(b.w*4/pose.w,b.h*4/pose.h);
  const w=Math.max(1,Math.round(pose.w*scale)),h=Math.max(1,Math.round(pose.h*scale));
  const x=Math.round(b.x*4+(b.w*4-w)/2),y=(b.y+b.h)*4-h;
  const file=path.join(tmp,'frame'+seq++ +'.png');
  run(['-size',f.w*4+'x'+f.h*4,'xc:none','(',pose.file,'-resize',w+'x'+h+'!',')','-geometry','+'+x+'+'+y,'-compose','Over','-composite',file]);
  return {name,file,w:f.w*4,h:f.h*4};
}
function writeAtlas(name,frames){
  const MAX=2048,GAP=4;
  let x=GAP,y=GAP,rowHeight=0,W=0,H=0;
  for(const f of frames){
    if(x+f.w+GAP>MAX){x=GAP;y+=rowHeight+GAP;rowHeight=0;}
    f.x=x;f.y=y;x+=f.w+GAP;rowHeight=Math.max(rowHeight,f.h);
    W=Math.max(W,x);H=Math.max(H,y+f.h+GAP);
  }
  if(W>MAX||H>MAX)throw Error('Atlas exceeds mobile texture limit '+name+' '+W+'x'+H);
  const dest=path.join(out,name+'.webp');
  let cmd=['-size',W+'x'+H,'xc:none'];
  for(const f of frames)cmd.push(f.file,'-geometry','+'+f.x+'+'+f.y,'-compose','Over','-composite');
  run([...cmd,'-quality','92',dest]);
  const map=Object.fromEntries(frames.map(f=>[f.name,frameDef(f.x,f.y,f.w,f.h)]));
  fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify({frames:map,meta:{image:name+'.webp',size:{w:W,h:H},scale:'1'}},null,2)+'\n');
  console.log(name,frames.length,W,H);
}
function poseFor(kind,n,i){
  if(n===1)return kind==='rest'?0:2;
  if(kind==='rest'){
    if(n===2)return i===0?0:1;
    return Math.round(Math.sin(i/(n-1)*Math.PI)*2);
  }
  if(n===2)return 1+i;
  return Math.round(i*2/(n-1));
}
function enemyAtlas(name,ids,poses,melee){
  const frames=[];
  for(let ci=0;ci<ids.length;ci++){
    const id=ids[ci], byName=new Map();
    for(const a of animations(id)){
      for(let j=a.start;j<=a.end;j++){
        const frame=a.prefix+j+'.png';
        if(byName.has(frame))continue;
        let row=poseFor(a.kind,a.end-a.start+1,j-a.start);
        const pose=id==='elf-archer'&&a.kind==='attack'?melee[row]:poses[row*ids.length+ci];
        byName.set(frame,renderEnemyFrame(frame,pose));
      }
    }
    frames.push(...byName.values());
    registry['hd-catchup-'+id]={key:'hd-'+name,frames:[...byName.keys()],scale:4};
  }
  writeAtlas(name,frames);
}
function renderShipFrame(name,pose,width,height,limitW,limitH){
  // A separate visual canvas controls stature; container geometry, travel flags,
  // actual transport scale, speed, health and cannon stats remain unchanged.
  const sw=width*4,sh=height*4,maxW=limitW*4,maxH=limitH*4;
  const scale=Math.min(maxW/pose.w,maxH/pose.h);
  const w=Math.round(pose.w*scale),h=Math.round(pose.h*scale);
  const x=Math.round((sw-w)/2),y=Math.round((sh-h)/2);
  const file=path.join(tmp,'ship'+seq++ +'.png');
  run(['-size',sw+'x'+sh,'xc:none','(',pose.file,'-resize',w+'x'+h+'!',')','-geometry','+'+x+'+'+y,'-compose','Over','-composite',file]);
  return{name,file,w:sw,h:sh};
}
try{
  const humanoids=cropSheets(args[0],6,3), woodland=cropSheets(args[1],4,3),volcanic=cropSheets(args[2],5,3,15,"82%,98%"),ships=cropSheets(args[3],4,4,15,"82%,98%"),melee=cropSheets(args[4],3,1);
  enemyAtlas('catchup-humanoids',['humanoid_peasant','humanoid_bandit','humanoid_outlaw','humanoid_footpad','elf-archer','elf-fighter'],humanoids,melee);
  enemyAtlas('catchup-creatures',['spider','mutant-rat','owl','youngcyclop'],woodland);
  enemyAtlas('catchup-volcanic',['elemental-firewisp','elemental-golem','hellhound','mudcrawler','myriapod'],volcanic);
  // Logical sprite canvases; only visible art dimensions change. At existing
  // config.scale, 3-damage small boats/cutters < 5-damage craft < 10-damage
  // frigates < 20-damage galleons. Icebreaker is broad and armored, not an
  // upgraded cannon. Lava boat retains the unusual classic 0.45 scale.
  const specs=[
    ['boat',0,42,36,38,32],
    // Cutter already has approved HD art and shares it globally.
    ['sailboat',2,56,66,52,62],['corvette',3,70,65,66,61],
    ['caravel',4,72,68,68,64],['galley',5,78,60,74,56],
    ['gunboat',6,72,64,68,60],['swampboat',7,62,48,58,44],
    ['barque',8,64,64,60,60],['frigate',9,94,88,90,84],
    ['galleon',10,96,90,92,86],['lava_boat',11,300,250,292,242],
    ['rhinoreme',12,88,82,84,78],
  ];
  const normal=[],heavy=[],lavaFerry=singlePose(args[5]);
  for(const [id,index,w,h,lw,lh] of specs){
    const n=id==='rhinoreme'?3:1,pack=['frigate','galleon','lava_boat','rhinoreme'].includes(id)?heavy:normal;
    const key=pack===heavy?'hd-catchup-heavy-ships':'hd-catchup-ships';
    const frames=[];
    for(let i=0;i<n;i++){
      const name='ships/'+id+(id==='rhinoreme'?'-':'')+(i+1)+'.png';
      if(!original.has(name))throw Error('Unknown classic ship frame '+name);
      frames.push(name);pack.push(renderShipFrame(name,id==='lava_boat'?lavaFerry:ships[index+i],w,h,lw,lh));
    }
    registry['hd-ship-'+id]={key,frames,scale:4};
  }
  writeAtlas('catchup-ships',normal);writeAtlas('catchup-heavy-ships',heavy);
  if(process.env.EQ_OUTPUT){
    fs.writeFileSync(path.join(out,'catchup-registry.json'),JSON.stringify(registry,null,2)+'\n');
  }else{
    fs.writeFileSync(path.join(root,'app/utils/catchup-art.js'),'// Generated atlas registry: original animation frame names; presentation only.\nexport const CATCHUP_HD_ART = '+JSON.stringify(registry,null,2)+';\n');
  }
}finally{fs.rmSync(tmp,{force:true,recursive:true});}
