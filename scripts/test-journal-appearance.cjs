const fs=require('fs');
const assert=require('node:assert/strict');
const appearance=Function(fs.readFileSync('app/utils/journal-appearance.js','utf8')
  .replace('export function look','function look')
  .replace('export function journalAppearance','return function journalAppearance'))();
const parts={BODY:0,HEAD:2,FEET:1,GLOVES:8,LEFT_HAND:4,RIGHT_HAND:5};
const item=(bodypart,name)=>Object.freeze({bodypart,img:'/images/items/'+name+'.png'});
const leather=item(0,'armor/leather_breastplate');
const steel=item(0,'armor/steel_breastplate');
const axe=item(5,'weapons/axe');
const shield=item(4,'dragon/shield');
const worn=Object.freeze([leather,axe,shield]);
const preview=candidate=>appearance(worn,parts,candidate);
const current=preview();
assert.equal(current.body,'/hd-armory/body0.webp');
assert.equal(preview(steel).body,'/hd-armory/body1.webp');
assert.equal(preview(item(0,'dragon/body')).body,'/hd-armory/body2.webp');
assert.equal(preview(steel).weapon.src,current.weapon.src);
assert.equal(preview(steel).weapon.fist.x,current.weapon.fist.x+2);
assert.deepEqual(preview(steel).shield,current.shield);
assert.equal(preview(item(5,'weapons/simplesword')).weapon.src,'/images/items/hd/weapons/simplesword.webp');
assert.equal(preview(item(4,'armor/shield_wooden')).shield.src,'/images/items/hd/armor/shield_wooden.webp');
assert.equal(preview({...steel,locked:true}),null);
assert.deepEqual(preview({...steel,equipped:true}),preview(steel));
assert.match(preview(item(9,'weapons/bow')).back[0].src,/bow.webp/);
assert.equal(appearance([item(0,'armor/robe')],parts).front[0].cut,'robe');
assert.deepEqual(preview(),current);
const empty=appearance([],parts);
assert.equal(empty.body,'/hd-armory/tunic.webp');
assert(!empty.weapon&&!empty.shield);
for(const path of [current.body,current.weapon.src,current.shield.src,empty.body])assert(fs.existsSync('public'+path));

const heads=['armor/furhat','armor/hat_floppy','armor/hat_magic','dragon/head','armor/iron_helmet2','armor/steel_helmet'];
const feet=['armor/boots_simple','armor/leather_boots','armor/boots_reinforced','armor/boots_steeltoed','dragon/boots'];
const hands=['armor/gloves1','armor/gloves2','armor/gloves3','dragon/gloves'];
const weapons=['weapons/hammer','weapons/hammer2'];
assert.equal(preview(steel).layers[0].src,current.body);
assert.equal(preview(item(2,heads[5])).layers[0].src,preview(steel).body);
assert.notDeepEqual(appearance([],parts,item(1,feet[0])),empty);
assert.match(preview(item(2,'armor/breathing_helmet')).hat.src,/breathing_helmet/);
let cases=0;
for(const armor of [null,leather,steel,item(0,'dragon/body')])
for(const head of heads)
for(const boot of feet)
for(const glove of hands)
for(const hammer of weapons){
  const gear=Object.freeze([armor,item(2,head),item(1,boot),item(8,glove),shield].filter(Boolean));
  const look=appearance(gear,parts,item(5,hammer));
  assert.deepEqual(look,appearance([...gear,item(5,hammer)],parts));
  assert.equal(look.hat===null,head==='armor/steel_helmet');
  assert(look.weapon.transform.includes('rotate('));
  assert(-look.weapon.y < look.weapon.height && look.weapon.y<0);
  assert.equal(look.layers.slice(0,3).reduce((sum,l)=>sum+l.height,0),600);
  for(const layer of [...look.layers,look.hat,look.weapon,look.shield].filter(Boolean)){
    assert(fs.existsSync('public'+layer.src),layer.src);
  }
  cases++;
}
console.log(cases+' Journal combinations passed');
// Verify the actual catalog, including hidden rewards and the smaller headpieces.
const read=name=>fs.readFileSync('app/'+name+'.js','utf8');
const constants=Function(read('services/constants').replace('export {constants};','return constants;'))();
class Item{constructor(data){Object.assign(this,data)}}
const catalog=Function('constants','Stat','InventoryItem','Resistance',
  ['utils/relics','utils/vision','utils/cloaks','models/data/inventory'].map(name=>
    read(name).replace(/^import .*$/gm,'').replaceAll('export ','')).join('\n')+
  '\nreturn new InventoryItems().data')(constants,Item,Item,Item);
const equipment=catalog.filter(i=>i.img&&i.bodypart!=null);
assert.equal(equipment.length,80);
const B=constants.INVENTORY.BODYPART;
const melee=new Set();
for(const gear of equipment){
  const view=appearance([],B,Object.freeze(gear));
  assert.deepEqual(view,appearance([gear],B),gear.name);
  assert.notDeepEqual(view,empty,gear.name);
  assert.equal(appearance([],B,{...gear,locked:true}),null);
  for(const piece of [...view.front,...view.back,view.hat,view.shield,view.ring,view.weapon].filter(Boolean)){
    assert(fs.existsSync('public'+piece.src),piece.src);
  }
  if(view.cloak)assert(view.back.length&&view.front.some(p=>p.cut==='mantle'));
  if(view.hat)assert(view.hat.width<=112);
  if(gear.bodypart===B.RIGHT_HAND){
    const w=view.weapon;
    melee.add(w.src);
    const [,pivot,y,angle,scale]=w.transform.match(/^translate\((\d+) (\d+)\) rotate\((\d+)\) scale\(-([.\d]+)/);
    assert.equal(+pivot,w.fist.x+13);
    assert.equal(+y,296);
    assert(+angle>0&&+angle<40&&+scale>1);
    assert(w.x<0&&w.x>-120&&w.y<0&&w.y>-120);
    assert.equal(w.fist.src,empty.body);
  }
}
assert.equal(melee.size,11);
console.log('80 equipment previews, 11 separate grips and all referenced images passed');
const template=fs.readFileSync('app/components/journal-avatar.hbs','utf8');
const fist=template.match(/<svg x={{@look\.weapon\.fist\.x}}[^>]*>/)[0];
assert.match(fist,/width="26" height="23" overflow="hidden"/);
assert.doesNotMatch(fist,/clip-path/);
assert(template.indexOf(fist)>template.indexOf('href={{@look.weapon.src}}'));
// HD currency keeps the original URL as the Classic fallback in both surfaces.
const selectArt=Function(read('utils/item-art').replaceAll('export ','')+';return itemArt')();
assert.equal(selectArt('/images/gem.png','classic'),'/images/gem.png');
assert.equal(selectArt('/images/gem.png','hd'),'/hd-armory/sapphire.webp');
assert(fs.existsSync('public'+selectArt('/images/gem.png')));
for(const name of ['gameboard','inventory-dialog']){
  assert(fs.readFileSync('app/components/'+name+'.hbs','utf8').includes('item-art "/images/gem.png"'));
}
for(const [part,paths] of [[B.GLOVES,['gloves1','gloves2','gloves3']],
  [B.FEET,['boots_simple','boots_reinforced','boots_steeltoed']]]){
  const images=new Set();
  for(const path of paths){
    const view=appearance([axe,item(part,'armor/'+path)],B);
    const [near,far]=view.front;
    assert.equal(near.src,far.src);
    images.add(near.src);
    if(part===B.GLOVES){
      assert.equal(view.weapon.fist.src,near.src);
      assert.equal(view.weapon.fist.x+view.weapon.fist.dx,near.x);
      assert.equal(284+view.weapon.fist.dy,near.y);
    }
  }
  assert.equal(images.size,3);
}
assert.match(preview(item(0,'armor/iron_breastplate')).front[0].src,/iron-cuirass/);
assert.match(preview(item(2,'armor/iron_helmet2')).hat.src,/iron-helm/);
console.log('HD gem, Classic fallback, fitted iron, boots and grip overlays passed');
