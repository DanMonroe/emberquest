const fs=require('node:fs'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync('app/'+p+'.js','utf8');
const player=read('objects/agents/player'),container=read('phaser/agents/player/playerContainer');
const setup=Function('isMapTour','window','config',player.slice(player.indexOf('    // Gear fitting'),player.indexOf('  loadInventory()')).trimEnd().slice(0,-1));
const vision=read('utils/vision').replaceAll('export ','');
const Controller=Function(vision+'\nreturn class {night=false;previewTime="local";'+
  container.slice(container.indexOf('  setPreviewTime('),container.indexOf('  @tracked _boardedTransport'))+'}')();
function tour(search,active=true,saved=[]){
  const stock=[{id:16002,night:true,vision:3},{id:16004,sea:true,vision:4}].map(i=>({...i,bodypart:6,dropOnly:true}));
  const p={container:new Controller(),inventory:[],equippedInventory:[],equippedSlot:[],
    addInventory(i){this.inventory.push(i)},equipItem(i){this.equippedInventory.push(i)},
    ember:{inventory:{getInventoryItems:()=>stock}}};
  Object.assign(p.container,{agent:p,config:{sightRange:3,visiblePoints:5},ember:{constants:{FLAGS:{TRAVEL:{SEA:{value:1}}}}}});
  setup.call(p,()=>active,{location:{search}},{storedPlayerAttrs:{inventory:saved}});
  return p.container;
}
const q='?map=m2&gear=try&vision=try&kit=';
const moon=tour(q+'moon');
assert.equal(moon.sightRange,6);
moon.setPreviewTime('day');assert.equal(moon.sightRange,3);
moon.setPreviewTime('night');assert.equal(moon.sightRange,6);
moon.setPreviewTime('local');assert.equal(moon.previewTime,'local');
const spy=tour(q+'spyglass');
assert.equal(spy.sightRange,3);
spy.boardedTransport={agent:{playerConfig:{flagAttributes:{tF:1}}}};
assert.equal(spy.sightRange,7);
spy.boardedTransport=null;assert.equal(spy.sightRange,3);
for(const p of [tour(q+'moon',false),tour('?map=m2&gear=try&kit=moon')]){
  p.setPreviewTime('night');
  assert.equal(p.previewTime,'local');
  assert.equal(p.agent.equippedInventory.length,0);
}
assert.equal(tour(q+'moon',true,[{id:16004}]).agent.equippedInventory.length,0);
console.log('Vision tour kits, day/night, ship transitions, saved swaps and preview isolation passed');
