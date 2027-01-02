const assert=require('node:assert/strict'),fs=require('node:fs');
const read=p=>fs.readFileSync('app/'+p+'.js','utf8');
const constants=Function(read('services/constants').replace('export {constants};','return constants;'))();
const source=read('utils/vision').replaceAll('export ','');
const {visionFor,atNight,visionDrop,visionItems,compareVision}=Function(source+
  '\nreturn {visionFor,atNight,visionDrop,visionItems,compareVision}')();
class Item{constructor(cfg){Object.assign(this,cfg)}}
const gear=visionItems(constants,Item,Item,{part:10});
const [ring,moon,eye,glass,scout,dark]=gear;
assert.deepEqual(gear.map(i=>i.bodypart),[7,6,6,6,10,10]);
assert.deepEqual([5,6,17,18].map(atNight),[true,false,false,true]);
assert.equal(dark.stats[0].value,5);
const range=(items,night=false,sea=false)=>visionFor(items,3,night,sea).range;
assert.equal(range([]),3);
assert.equal(range([ring,moon],false),4);
assert.equal(range([ring,moon],true),7);
assert.equal(range([ring,scout,eye]),7);
assert.equal(range([glass]),3);
assert.equal(range([glass],false,true),7);
assert.equal(range([dark]),2);
assert.equal(range([glass,dark],false,true),6);
assert.equal(visionFor([dark],1).range,1);
const look=Function(read('utils/journal-appearance').replaceAll('export ','')+'\nreturn look')();
assert.deepEqual([scout,dark].map(look),[9,10]);
for(const i of gear){
  assert(i.dropOnly && i.display && fs.existsSync('public'+i.img));
  const owned=new Set(gear.filter(t=>t!==i).map(t=>t.id));
  const map=i.maps?.[0]||'m2';
  assert.equal(visionDrop(map,owned,true,()=>i.chance-.0001),i.id);
  assert.equal(visionDrop(map,owned,true,()=>i.chance),null);
  if(i.maps)assert.equal(visionDrop('m2',owned,true,()=>0),null);
  if(i.night)assert.equal(visionDrop(map,owned,false,()=>0),null);
  owned.add(i.id);
  assert.equal(visionDrop(map,owned,true,()=>0),null);
}
const src=read('phaser/agents/player/playerContainer');
const player=Function('visionFor','return ({'+src.slice(src.indexOf('  visionWith('),src.indexOf('  @tracked _boardedTransport')).replaceAll('}\n  get','},\n  get').replace('}\n\n  refreshVision','},\n\n  refreshVision')+'})')(visionFor);
const mapSrc=read('services/map');
const map=Function('return ({'+mapSrc.slice(mapSrc.indexOf('  findAgentFieldOfView('),mapSrc.indexOf('  // get a list of specific types'))+'})')();
const fog={type:constants.SHAPE_TYPE_POLYGON};
const enemy={containerType:constants.SHAPE_TYPE_AGENT,config:{hidden:true},getData(){},setAlpha(a){this.alpha=a}};
const secret={...enemy,containerType:'Chest'};
map.constants=constants;
map.getGameObjectsAtTileXY=(b,t)=>Number(t.x)===6?[fog,enemy,secret]:[];
const scene={lastSeenTiles:new Set(),allSeenTiles:new Set()};
const board={scene,tileZToChessArray:()=>[]};
Object.assign(player,{scene,config:{sightRange:3,visiblePoints:5},agent:{equippedInventory:[eye]},
  ember:{constants,map},rexChess:{board,tileXYZ:{x:0,y:0}},
  fov:{findFOV(points){assert.equal(points,player.sightRange+2);return player.sightRange>=6?[{x:6,y:0}]:[]}}});
player.refreshVision();
assert.equal(enemy.alpha,constants.ALPHA_OBJECT_VISIBLE_TO_PLAYER);
assert.equal(secret.alpha,undefined);
assert.equal(scene.allSeenTiles.has('6_0'),true);
player.night=true;
player.agent.equippedInventory=[moon];
player.refreshVision();
assert.equal(enemy.alpha,constants.ALPHA_OBJECT_HIDDEN_TO_PLAYER);
player.night=false;
player.refreshVision();
assert.equal(fog.fillAlpha,constants.ALPHA_PREVIOUSLY_SEEN);
assert(scene.allSeenTiles.has('6_0')&&!scene.lastSeenTiles.has('6_0'));
player.agent.equippedInventory=[glass];
player.boardedTransport={agent:{playerConfig:{flagAttributes:{tF:4}}}};
assert.equal(player.sightRange,3);
player.boardedTransport.agent.playerConfig.flagAttributes.tF=1;
assert.equal(player.sightRange,7);
assert.equal(compareVision({rows:[]},moon,player).rows[0].value,'-4 hex');
console.log('Vision cap, curse, time, boarding, drops, art, comparisons, hidden agents and explored terrain passed');
