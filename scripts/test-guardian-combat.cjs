const assert=require('node:assert/strict'), Events=require('node:events'),fs=require('fs');
const read=file=>fs.readFileSync('app/utils/'+file+'.js','utf8');
const profiles=Function('return '+read('spawn-preview').split('const guardians = ')[1].split(';')[0])();
let review=false;
const {beginCast,guardianConfig}=Function('guardians','sceneReviewCombat',
  read('guardian-combat').replace(/^import .*$/gm,'').replaceAll('export function','function')+'\nreturn {beginCast,guardianConfig}')(profiles,()=>review);
for(const [mapname,x,y,hdArt,kind] of [
  ['m2',15,21,'hd-catchup-elemental-golem','dune-bastion'],
  ['m8',62,17,'hd-catchup-youngcyclop','scree-eye'],
  ['m5',14,23,'hd-wose-elder','rootwarden'],
  ['m2_pyramid',22,9,'hd-expedition-sunfollower','sun-guardian'],
  ['m12',10,15,'hd-expedition-ghost-ship','drowned-frigate'],
  ['m10',35,37,'hd-expedition-keep','sentinel-boss']
]){
  let health=100,visible=true,removed=0;
  const pen={destroy(){removed++}};
  for(const fn of ['setDepth','setOrigin','clear','fillStyle','fillCircle','lineStyle','strokeCircle'])pen[fn]=()=>pen;
  const scene={mapname,ember:{debug:{}},textures:{exists:()=>true},events:new Events(),
    add:{graphics:()=>pen,text:()=>pen},time:{now:10}};
  const agent={x,y,objectConfig:Object.freeze({hdArt,uniqueId:1})};
  scene.ember.debug.art='classic';
  assert.equal(guardianConfig(scene,agent),agent.objectConfig);
  scene.ember.debug.art='hd';
  const config=guardianConfig(scene,agent);
  assert.equal(config.guardian,kind);
  const p={x:0,y:0,active:true,scene,fov:{isInLOS:()=>visible},agent:{},takeDamage(o){health-=o.baseDamage}};
  const manager={didAttackHit:()=>true};
  const enemy=Object.assign(new Events(),{scene,alpha:1,active:true,config,rexChess:{tileXYZ:{}},
    ember:{gameManager:manager,playerContainer:p,constants:{ANIMATION:{KEY:{}}}},
    agent:{health:10,maxHealth:10,attackDamageDuringCombat:5,rangedAttackDamageDuringCombat:()=>5},
    playAnimation(){},playSound(){}});
  function advance(){for(let i=0;i<30;i++)scene.events.emit('update',0,100);}
  let cast=beginCast(enemy);
  manager.gamePaused=true;advance();assert(cast.pending());
  manager.gamePaused=false;advance();assert(!cast.pending());
  p.x=120;cast.resolve({},false);cast.close();assert.equal(health,100);
  assert.equal(beginCast(enemy),null);
  cast=beginCast(enemy);advance();cast.resolve({},mapname==='m12');cast.close();
  assert.equal(health,95);
  if(mapname==='m5')assert.equal(p.snaredUntil,1260);
  for(const trigger of ['fog','death','shutdown','destroy']){
    assert.equal(beginCast(enemy),null);
    cast=beginCast(enemy);
    if(trigger==='fog')visible=false;
    if(trigger==='death')enemy.deathInProgress=true;
    if(trigger==='shutdown')scene.events.emit('shutdown');
    if(trigger==='destroy')enemy.emit('destroy');
    advance();cast.resolve({},false);cast.close();assert.equal(health,95);
    visible=true;enemy.deathInProgress=false;
    assert.equal(scene.events.listenerCount('update'),0);
    assert.equal(scene.events.listenerCount('shutdown'),0);
    assert.equal(enemy.listenerCount('destroy'),0);
  }
  assert.equal(removed,12);
}
console.log('Six guardian profiles passed, including pause, dodge, impact and cleanup');
