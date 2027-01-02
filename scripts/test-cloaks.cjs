const assert=require('node:assert/strict'),fs=require('node:fs');
const read=p=>fs.readFileSync('app/'+p+'.js','utf8');
const constants=Function(read('services/constants').replace('export {constants};','return constants;'))();
const {cloakItems,cloakDrop,incomingDamage}=Function(read('utils/cloaks').replaceAll('export ','')+
  '\nreturn {cloakItems,cloakDrop,incomingDamage}')();
const {look,journalAppearance}=Function(read('utils/journal-appearance').replaceAll('export ','')+
  '\nreturn {look,journalAppearance}')();
class Item{constructor(cfg){Object.assign(this,cfg)}}
const items=cloakItems(constants,Item,Item),parts=constants.INVENTORY.BODYPART;
assert.equal(new Set(items.map(i=>i.id)).size,8);
assert.deepEqual(items.filter(i=>i.price).map(i=>i.price),[5]);
for(const [i,item] of items.entries()){
  assert.equal(item.bodypart,10);
  assert(!Object.values(parts).includes(item.bodypart));
  assert.equal(look(item),i+1);
  assert.equal(journalAppearance([],parts,item).cloak,item.img);
  assert(fs.existsSync('public'+item.img));
}
const drop=(map,enemy,hour,roll,owned=[])=>cloakDrop(map,enemy,new Set(owned),hour,()=>roll);
const boss={guardian:true},dragon={hdArt:'hd-volcanic-wyvern-green'};
for(const [map,enemy,hour,id,chance] of [
  ['m5',{},12,14002,.05],['m11',{},12,14002,.05],['m6',{},12,14003,.01],
  ['m7',{},12,14004,.01],['m10',{},12,14004,.01],['m2',{},18,14005,.01],
  ['m12',{},12,14006,.01],['m2',boss,12,14007,.02],['m2',dragon,12,14008,.0025]
]){
  assert.equal(drop(map,enemy,hour,chance-.00001),id);
  assert.equal(drop(map,enemy,hour,chance),null);
  assert.equal(drop(map,enemy,hour,0,[id]),null);
}
assert.equal(drop('m2',{},6,0),null);
assert.equal(drop('m2',boss,5,.015),14007);
assert.equal(drop('m2',boss,5,0,[14005]),14007);
const agent={health:8},player={agent,ember:{constants}};
function hit(key,hdArt,now=100){
  agent.equippedInventory=items.filter(i=>i.cloakKey===key);
  return incomingDamage(player,hdArt?{playerConfig:{hdArt}}:null,20,now);
}
assert.equal(hit('ember','fireghost').damage,15);
assert.equal(hit('ember',null).damage,20);
assert.equal(hit('frost','icecrab').damage,15);
assert.equal(hit('dragon','hellhound').damage,16);
player.boardedTransport={agent:{playerConfig:{flagAttributes:{tF:4}}}};
assert.equal(hit('tide','pirate').damage,20);
player.boardedTransport.agent.playerConfig.flagAttributes.tF=1;
assert.equal(hit('tide','pirate').damage,16);
assert.deepEqual(hit('phoenix',null),{damage:7,revived:true});
assert.equal(agent.phoenixReadyAt,600100);
hit('travel',null);
assert.equal(hit('phoenix','wolf',600099).damage,20);
assert.equal(hit('phoenix','wolf',600100).revived,true);
const load=Function('return ({'+read('objects/agents/player').split('  loadInventory() {')[1].split('  loadStats() {')[0].replace(/^/,'loadInventory(){')+'})')();
const list=a=>Object.assign(a,{findBy(k,v){return this.find(i=>i[k]===v)},pushObject(i){this.push(i)}});
Object.assign(load,{ember:{inventory:{getInventoryItems:()=>list(items)}},inventory:list([]),
  playerConfig:{storedPlayerAttrs:{inventory:[{id:14007,eq:true}]}},equipItem(i){i.equipped=true}});
load.loadInventory();
assert.equal(load.inventory[0].cloakKey,'phoenix');
assert(load.inventory[0].equipped);
load.playerConfig.storedPlayerAttrs={};
load.loadInventory();
assert(items.every(i=>!i.owned&&!i.equipped));
console.log('Cloak art, fitting, drops, resistances, vessel flags, revival and inventory restore passed');
