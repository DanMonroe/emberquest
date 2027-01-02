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
assert.equal(preview(steel).weapon.x,current.weapon.x+2);
assert.deepEqual(preview(steel).shield,current.shield);
assert.equal(preview(item(5,'weapons/simplesword')).weapon.src,'/hd-armory/item3.webp');
assert.equal(preview(item(4,'armor/shield_wooden')).shield.src,'/hd-armory/item0.webp');
assert.equal(preview({...steel,locked:true}),null);
assert.equal(preview({...steel,equipped:true}),null);
assert.equal(preview(item(9,'weapons/bow')),null);
assert.equal(appearance([item(0,'armor/robe')],parts),null);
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
assert.equal(preview(item(2,'armor/breathing_helmet')),null);
let cases=0;
for(const armor of [null,leather,steel,item(0,'dragon/body')])
for(const head of heads)
for(const boot of feet)
for(const glove of hands)
for(const hammer of weapons){
  const gear=Object.freeze([armor,item(2,head),item(1,boot),item(8,glove),shield].filter(Boolean));
  const look=appearance(gear,parts,item(5,hammer));
  assert.deepEqual(look,appearance([...gear,item(5,hammer)],parts));
  assert.equal(look.hat===null,head.includes('helmet'));
  assert(look.weapon.transform.startsWith('rotate(3') || look.weapon.transform.startsWith('rotate(4'));
  assert(look.weapon.y<297 && look.weapon.y+look.weapon.height>297);
  assert.equal(look.layers.slice(0,3).reduce((sum,l)=>sum+l.height,0),600);
  for(const layer of [...look.layers,look.hat,look.weapon,look.shield].filter(Boolean)){
    assert(fs.existsSync('public'+layer.src),layer.src);
  }
  cases++;
}
console.log(cases+' Journal combinations passed');
// Check each weapon rotates toward screen right around the closed fist.
for(const weapon of ['simplesword','claymore','axe','hammer','hammer2']){
  const w=preview(item(5,'weapons/'+weapon)).weapon;
  const [,degrees,pivot]=w.transform.match(/rotate\(([0-9]+) ([0-9]+)/);
  assert(+degrees>0 && +degrees<70);
  assert.equal(+pivot,w.fist.x+13);
  assert.equal(w.fist.src,current.body);
}
