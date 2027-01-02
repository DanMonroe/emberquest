const assert=require('node:assert/strict'),fs=require('node:fs');
const read=name=>fs.readFileSync('app/'+name+'.js','utf8');
const {cloakDrop,visionDrop,jewelryDrop,wornCloak,guardianReward,trophies}=Function(
  ['cloaks','vision','relics'].map(n=>read('utils/'+n).replaceAll('export ','')).join('\n')+
  '\nreturn {cloakDrop,visionDrop,jewelryDrop,wornCloak,guardianReward,trophies}')();
const owned=new Set();
function sweep(drop,expected){
  const counts={};
  for(let i=0;i<10000;i++){
    const id=drop(()=>(i+.5)/10000);
    if(id) counts[id]=(counts[id]||0)+1;
  }
  assert.deepEqual(counts,expected);
}
sweep(r=>cloakDrop('m5',{},owned,12,r),{14002:500});
sweep(r=>jewelryDrop('m5',owned,r),{15003:400});
sweep(r=>visionDrop('m5',owned,false,r),{16001:200,16005:100});
sweep(r=>visionDrop('m2',owned,true,r),{16001:200,16002:100});
sweep(r=>cloakDrop('m6',{hdArt:'hd-volcanic-wyvern-green'},owned,19,r),{14003:100,14005:100,14008:25});
for(const [id,,,,,,kind] of trophies){
  assert.equal(guardianReward(kind,owned),id);
  assert.equal(guardianReward(kind,new Set([id])),null);
}
function method(file,name){
  const source=read(file),start=source.indexOf('\n  '+name+'(');
  assert(start>=0);
  return Function('wornCloak','constants','return ({'+source.slice(start,source.indexOf('\n  }',start)+4)+'})')(wornCloak,{})[name];
}
const hit=method('services/game-manager','didAttackHit');
const player={agent:{level:5,container:{isPlayer:true}},rexChess:{tileXYZ:{x:4,y:4}}};
for(const [cloakKey,level,expected] of [['',5,70],['shadow',5,60],['darkness',5,55],['',100,99],['',-50,1]]){
  player.agent.equippedInventory=[{cloakKey}];
  let hits=0;
  for(let roll=1;roll<=100;roll++){
    const ember={randomIntFromInterval(a,b){assert.deepEqual([a,b],[1,100]);return roll}};
    if(hit.call({ember},{accuracy:5},player.agent,{level,container:{}}))hits++;
  }
  assert.equal(hits,expected);
}
const enemy={agent:{level:5,aggressionScale:5,health:10,maxHealth:10},config:{sightRange:3},
  ember:{playerContainer:player},rexChess:{tileXYZ:{x:7,y:4}},
  checkAggression:method('phaser/agents/base-phaser-agent-container','checkAggression'),
  transitionToPursuit(){this.state='chase'},transitionToMelee(){this.state='melee'}};
const check=method('services/game','checkForAgents');
function move(x,y,cloakKey){
  player.agent.equippedInventory=[{cloakKey}];
  enemy.rexChess.tileXYZ={x,y};
  enemy.state='patrol';
  const board={areNeighbors:()=>x===5&&y===4};
  check.call({map:{getGameObjectsAtTileXY:()=>[enemy]}},player,{scene:{board}},[enemy.rexChess.tileXYZ]);
  return enemy.state;
}
assert.equal(move(8,4),'patrol');
assert.equal(move(7,4),'chase');
assert.equal(move(7,4,'ranger'),'patrol');
assert.equal(move(6,4,'ranger'),'chase');
assert.equal(move(6,7,'ranger'),'patrol');
assert.equal(move(6,7),'chase');
assert.equal(move(5,4,'ranger'),'melee');
enemy.agent.aggressionScale=0;
assert.equal(move(6,4),'patrol');
console.log('Drop frequencies, unique trophies, hit chances and pursuit passed');
