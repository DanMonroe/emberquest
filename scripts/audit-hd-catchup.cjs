// Static acceptance: exact configured frame names, intact gameplay config,
// actual atlas dimensions, frame extents and classic fallback.
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const root=path.resolve(__dirname,'..');
const stage=process.env.EQ_STAGE;
const app=stage?path.join(stage,'code/app'):path.join(root,'app');
const assets=stage?path.join(stage,'out'):path.join(root,'public/images/agents/hd');
const classic=stage?path.join(stage,'src/classic.json'):path.join(root,'public/images/sprites/eq_sprites.json');
const get=f=>fs.readFileSync(f,'utf8');
const reg=Function(get(path.join(app,'utils/catchup-art.js')).replace('export const','const')+';return CATCHUP_HD_ART;')();
const art=Function('CATCHUP_HD_ART',get(path.join(app,'utils/agent-art.js')).replace(/^import[^\n]+\n/,'').replace(/export /g,'')+';return {getHDArt,enemyAnimation};')(reg);
const orig=new Map(JSON.parse(get(classic)).textures.flatMap(t=>t.frames.map(f=>[f.filename,f])));
const atlas={};let frameCount=0,configurationCount=0;
for(const key of new Set(Object.values(reg).map(v=>v.key))){
  const n=key.slice(3),json=JSON.parse(get(path.join(assets,n+'.json')));
  const png=path.join(assets,n+'.webp');
  const [w,h,opaque]=execFileSync('magick',['identify','-format','%w %h %[opaque]',png],{encoding:'utf8'}).trim().split(/\s+/);
  assert.equal(+w,json.meta.size.w);assert.equal(+h,json.meta.size.h);assert.ok(+w<=2048&&+h<=2048);assert.equal(opaque,'False');
  const names=Object.keys(json.frames);
  for(const name of names){
    assert.ok(orig.has(name),name+' classic frame exists');
    const f=json.frames[name].frame;
    assert.ok(f.w>0&&f.h>0&&f.x>=0&&f.y>=0&&f.x+f.w<=+w&&f.y+f.h<=+h,name+' in bounds');
    if(!name.startsWith('ships/')){
      assert.equal(f.w,orig.get(name).frame.w*4,name+' width');
      assert.equal(f.h,orig.get(name).frame.h*4,name+' height');
    }
    assert.ok(names.filter(other=>other!==name).every(other=>{const g=json.frames[other].frame;return f.x+f.w<=g.x||g.x+g.w<=f.x||f.y+f.h<=g.y||g.y+g.h<=f.y;}),name+' nonoverlapping');
    const alpha=execFileSync('magick',[png,'-crop',f.w+'x'+f.h+'+'+f.x+'+'+f.y,'+repage','-alpha','extract','-format','%[fx:mean]','info:'],{encoding:'utf8'});
    assert.ok(+alpha>0.005&&+alpha<0.92,name+' nonempty transparent image');
  }
  frameCount+=names.length;atlas[key]=json;
}
for(const [id,a] of Object.entries(reg)){
  const names=Object.keys(atlas[a.key].frames);assert.ok(a.frames.every(n=>names.includes(n)),id+' all frames');
  assert.equal(a.scale,4);
  const textures={exists:key=>key===a.key,get:()=>({has:name=>names.includes(name)})};
  assert.deepEqual(art.getHDArt(textures,{hdArt:id},'hd'),a);
  assert.equal(art.getHDArt(textures,{hdArt:id},'classic'),null);
  assert.equal(art.getHDArt({...textures,get:()=>({has:name=>name!==a.frames[0]})},{hdArt:id},'hd'),null);
}
for(const [file,pool] of [['agent-pool.js','agentpool'],['transport-pool.js','transportpool']]){
  const source=get(path.join(app,'services',file));
  if(stage){
    const original=get(path.join(stage,'src',file));
    const stripped=source.replace(/\n        hdArt: 'hd-(?:catchup-|ship-)[^']+',/g,'').replace(/\n        hdArt: 'hd-cutter',/g,'');
    assert.equal(stripped,original.replace(/\n        hdArt: 'hd-cutter',/g,''),file+' only HD art properties changed');
  }
  const blocks=[...source.matchAll(new RegExp("this\\."+pool+"\\.set\\('([^']+)'([\\s\\S]*?)(?=this\\."+pool+"\\.set\\('|$)","g"))];
  for(const b of blocks){
    const id=b[1],key=b[2].match(/hdArt: '([^']+)'/)?.[1];
    const animations=[...b[2].matchAll(/(rest|attack|range|death|move):\s*\{[^{}]*?prefix:\s*'([^']+)',\s*start:\s*(\d+),\s*end:\s*(\d+)/g)];
    const expected=[...new Set(animations.flatMap(m=>Array.from({length:+m[4]-+m[3]+1},(_,i)=>m[2]+(i+ +m[3])+'.png')))];
    if(pool==='transportpool'&&expected.some(n=>n.startsWith('ships/')))assert.ok(key,id+' has registered HD vessel');
    if(!reg[key])continue;
    assert.deepEqual(reg[key].frames,expected,id+' exact animation frames');
    if(key==='hd-ship-rhinoreme')assert.match(b[2],/tF:\s*17\b/,id+' original sea/ice flags');
    configurationCount++;
  }
}
assert.equal(Object.keys(reg).length,27);
assert.equal(frameCount,108);
assert.equal(configurationCount,47); // 15 agents + 32 new-registry ship configs (cutter separate)
console.log(JSON.stringify({registeredTypes:Object.keys(reg).length,frames:frameCount,atlases:Object.keys(atlas).length,configurations:configurationCount,classicFallback:'pass',gameplayConfig:'unchanged',icebreakerFlags:'pass'},null,2));
