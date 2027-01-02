// The inventory owns equipment. These views never call equip or modify an item.
const root='/hd-armory/';
const looks=new Map([
  ['armor/leather_breastplate',0],['armor/iron_breastplate',1],
  ['armor/steel_breastplate',1],['dragon/body',2],
  ['weapons/simplesword',0],['weapons/sword_jagged',0],
  ['weapons/sword4',1],['weapons/claymore',1],['weapons/katana',1],
  ['dragon/sword',1],['weapons/axe',2],['weapons/axe2',2],['weapons/battleaxe',2],
  ['armor/shield_wooden',0],['armor/iron_shield',1],['armor/steel_shield',1],
  ['armor/steel_shield_3',1],['dragon/shield',2]
]);
function look(item){
  return looks.get(item?.img?.match(/^[/]images[/]items[/](.+)[.]png$/)?.[1]);
}

export function journalAppearance(items,parts,candidate=null){
  const {BODY,RIGHT_HAND,LEFT_HAND}=parts;
  const slots=[BODY,RIGHT_HAND,LEFT_HAND];
  if(candidate && (candidate.locked || candidate.equipped ||
     !slots.includes(candidate.bodypart) || look(candidate)===undefined))return null;
  const gear=slots.map(part=>candidate?.bodypart===part?candidate:items.find(item=>item.bodypart===part));
  // Keep the existing doll when an occupied slot has no suitable silhouette.
  if(gear.some(item=>item?.img && look(item)===undefined))return null;
  const [body,weapon,shield]=gear.map(look);
  const base=body===undefined?3:body;
  const height=[240,283,212][weapon];
  const x=[116,118,117,116][base]+(weapon===2?9:0);
  const size=[215,278,273][shield];
  return {
    body:root+['body0','body1','body2','tunic'][base]+'.webp',
    left:[29,48,67,29][base],
    weapon:height?{
      src:root+'item'+(weapon+3)+'.webp',x:x-75,y:297-height/8,height,
      transform:'translate(0 297) rotate(-21 '+x+' 0) scale(1 -1) translate(0 -297)'
    }:null,
    shield:size?{src:root+'item'+shield+'.webp',y:298-size/2,height:size}:null
  };
}
