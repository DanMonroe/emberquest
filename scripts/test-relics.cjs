const assert=require('node:assert/strict'),fs=require('node:fs');
const read=name=>fs.readFileSync('app/'+name+'.js','utf8');
const constants=Function(read('services/constants').replace('export {constants};','return constants;'))();
const relicSource=read('utils/relics').replaceAll('export ','');
const {jewels,jewelryDrop,grade}=Function(relicSource+'\nreturn {jewels,jewelryDrop,grade}')();
for(const [id,,,,,tier,map] of jewels){
  const chance={Uncommon:.04,Rare:.02,Epic:.01}[tier];
  assert.equal(jewelryDrop(map,new Set(),()=>chance-.0001),id);
  assert.equal(jewelryDrop(map,new Set(),()=>chance),null);
  assert.equal(jewelryDrop(map,new Set([id]),()=>0),null);
}
assert.equal(jewelryDrop('m1',new Set(),()=>0),null);
assert.deepEqual([1,3,6,10].map(requiredLevel=>grade({bodypart:0,requiredLevel})),['Common','Uncommon','Rare','Epic']);
assert.equal(grade({img:'/images/items/dragon/sword.png'}),'Legendary');
console.log('Regional rolls, duplicates and rarity passed');
const appearance=Function(read('utils/journal-appearance').replaceAll('export ','')+'\nreturn journalAppearance')();
const parts=constants.INVENTORY.BODYPART;
const sword={bodypart:parts.RIGHT_HAND,img:'/images/items/weapons/katana.png'};
const equipped=[sword,{bodypart:parts.NECK,enchantment:'Legendary'}];
const view=appearance(equipped,parts,{bodypart:parts.FINGERS,enchantment:'Rare'});
assert.equal(view.weapon.aura,'Rare');
assert.equal(view.layers[1].aura,'Legendary');
assert.equal(appearance(equipped,parts).weapon.aura,undefined);
console.log('Separate weapon and armor enchantment previews passed');
const compare=Function(read('utils/compare-gear').replace('export function','return function'))();
const old={...sword,name:'Old sword',attackSpeed:1000,powerUse:12,stats:[{type:0,value:5}]};
const next={...old,attackSpeed:750,powerUse:15,stats:[{type:0,value:10}]};
assert.deepEqual(compare(next,[old],null,constants).rows.map(r=>[r.value,r.better]),
  [['+5',true],['+3',false],['-250 ms',true]]);
assert.equal(compare({...next,equipped:true},[old],null,constants),null);
const ward=value=>({resistance:[{type:0,value}]});
assert.equal(compare({...ward(25),bodypart:10},[{...ward(95),bodypart:1}],null,constants).rows[0].value,'+5 pts');
assert.equal(compare({bodypart:10,cloakKey:'phoenix'},[{bodypart:10,cloakKey:'shadow'}],null,constants).rows.length,2);
console.log('Slot comparisons, cooldown direction, resistance caps and cloak traits passed');
const {guardianReward,trophies}=Function(relicSource+'\nreturn {guardianReward,trophies}')();
const profiles=Function('return '+read('utils/spawn-preview').split('const guardians = ')[1].split(';')[0])();
assert.equal(trophies.length,6);
assert.equal(guardianReward(undefined,new Set()),null);
for(const t of trophies){
  assert(profiles.some(p=>p.kind===t[6]));
  assert.equal(guardianReward(t[6],new Set()),t[0]);
  assert.equal(guardianReward(t[6],new Set([t[0]])),null);
}
class Item{constructor(data){Object.assign(this,{showEquipButton:true},data)}}
const catalog=Function('constants','Stat','InventoryItem','Resistance',relicSource+'\n'+
  read('utils/vision').replaceAll('export ','')+'\n'+
  read('utils/cloaks').replaceAll('export ','')+'\n'+
  read('models/data/inventory').replace(/^import .*$/gm,'').replace('export class','class')+
  '\nreturn new InventoryItems().data')(constants,Item,Item,Item);
for(const [id] of [...jewels,...trophies]){
  const matches=catalog.filter(i=>i.id===id);
  assert.equal(matches.length,1);
  const [item]=matches;
  assert(item.dropOnly && item.enchantment && !item.price && item.display);
  assert(fs.existsSync('public'+item.img));
  assert([...item.stats,...item.resistance].every(s=>Number.isInteger(s.type)));
}
const manager=read('services/game-manager');
const resolve=Function('visionDrop','guardianReward','cloakDrop','jewelryDrop','review','shouldAwardExperience','player','scene','enemy',
  manager.slice(manager.indexOf('    const loot=[];'),manager.indexOf('    const experienceAwarded = enemy'))+'\nreturn loot.map(i=>i.id)');
const kill=(review,award,isPlayer)=>resolve(()=>16001,guardianReward,()=>14007,()=>15004,review,award,
  {container:{isPlayer},inventory:[]},{mapname:'m2',ember:{inventory:{getItemById:id=>catalog.find(i=>i.id===id)}}},
  {config:{guardian:'dune-bastion'}});
assert.deepEqual(kill(false,true,true),[15007,14007,15004,16001]);
for(const flags of [[true,true,true],[false,false,true],[false,true,false]])assert.deepEqual(kill(...flags),[]);
console.log('All six unique rewards, catalog IDs, icons, simultaneous rolls and kill eligibility passed');
const playerSource=read('objects/agents/player');
const borrow=Function('isMapTour','window',playerSource.slice(playerSource.indexOf('    // Gear fitting'),playerSource.indexOf('  loadInventory()')).trimEnd().slice(0,-1));
for(const [active,search,count] of [[false,'?gear=try',0],[true,'?gear=try',26],[true,'?cloaks=try',10],[true,'?review=normal',0]]){
  const bag=[];
  borrow.call({ember:{inventory:{getInventoryItems:()=>catalog.map(i=>({...i}))}},addInventory:i=>bag.push(i)},()=>active,{location:{search}});
  assert.equal(bag.length,count);
}
console.log('Fitting tour borrowing and no grants on normal routes passed');
