// The inventory owns equipment. These views never call equip or modify an item.
const root='/hd-armory/';
const looks=new Map([
  ['armor/furhat','fur'],['armor/hat_floppy','felt'],['armor/hat_magic','magic'],
  ['armor/iron_helmet2','steel'],['armor/steel_helmet','steel'],['dragon/head','scale'],
  ['armor/boots_simple',3],['armor/leather_boots',0],['armor/boots_reinforced',0],
  ['armor/boots_steeltoed',1],['dragon/boots',2],
  ['armor/gloves1',0],['armor/gloves2',0],['armor/gloves3',1],['dragon/gloves',2],
  ['weapons/hammer',3],['weapons/hammer2',4],
  ['armor/leather_breastplate',0],['armor/iron_breastplate',1],
  ['armor/steel_breastplate',1],['dragon/body',2],
  ['weapons/simplesword',0],['weapons/sword_jagged',0],
  ['weapons/sword4',1],['weapons/claymore',1],['weapons/katana',1],
  ['dragon/sword',1],['weapons/axe',2],['weapons/axe2',2],['weapons/battleaxe',2],
  ['armor/shield_wooden',0],['armor/iron_shield',1],['armor/steel_shield',1],
  ['armor/steel_shield_3',1],['dragon/shield',2]
]);
export function look(item){
  const cloak=item?.img?.match(/^[/]hd-armory[/]cloak([0-9])[.]webp$/);
  if(cloak)return Number(cloak[1])+1;
  return looks.get(item?.img?.match(/^[/]images[/]items[/](.+)[.]png$/)?.[1]);
}

export function journalAppearance(items,parts,candidate=null){
  const {BODY,RIGHT_HAND,LEFT_HAND,HEAD,FEET,GLOVES}=parts;
  const slots=[BODY,RIGHT_HAND,LEFT_HAND,HEAD,FEET,GLOVES,parts.CLOAK??10];
  const ring=parts.FINGERS??7,neck=parts.NECK??6;
  const jewelry=candidate?.enchantment && [ring,neck].includes(candidate.bodypart);
  const aura=part=>(candidate?.bodypart===part?candidate:items.find(i=>i.bodypart===part))?.enchantment;
  if(candidate && (candidate.locked || candidate.equipped ||
     (!jewelry && (!slots.includes(candidate.bodypart) || look(candidate)===undefined))))return null;
  const gear=slots.map(part=>candidate?.bodypart===part?candidate:items.find(item=>item.bodypart===part));
  // Keep the existing doll when an occupied slot has no suitable silhouette.
  if(gear.slice(0,3).some(item=>item?.img && look(item)===undefined))return null;
  const [body,weapon,shield,hat,boots,gloves]=gear.map(look);
  const base=body===undefined?3:body;
  const height=[240,283,212,186,203][weapon];
  const x=[116,118,117,116][base];
  const size=[215,278,273][shield];
  // Register the four painted poses on the same wrist and ankle coordinates.
  const bodySrc=i=>root+['body0','body1','body2','tunic'][i]+'.webp';
  const left=i=>[29,48,67,29][i];
  const head=hat==='steel'?1:(base===1?0:base);
  const crown={
    fur:[148,14,88,94],scale:[157,6,74,96],
    felt:[136,-34,146,118],magic:[136,-38,137,120]
  }[hat];
  const upright=weapon>=3;
  const width=height*[90,98,152,127,156][weapon]/360;
  const offset=weapon===2?23*height/360:0;
  const hand=gloves??base;
  const angle=[38,34,41,38,40][weapon];
  const layers=[];
  function region(i,x,y,width,height){
    layers.push({src:bodySrc(i),x,y,width,height,dx:left(i)-x,dy:-y});
  }
  region(head,0,0,400,94);
  region(base,0,94,400,326);
  layers[1].aura=aura(neck)||aura(BODY);
  region(boots??3,0,420,400,180);
  if(boots===3)layers[2].filter='brightness(1.5) saturate(1.45)';
  if(gloves!==undefined && gloves!==base){
    region(gloves,95,258,43,54);
    region(gloves,269,258,39,54);
  }
  return {
    body:bodySrc(base),layers,cloak:gear[6]?.img||null,
    hat:crown?{src:root+hat+'.webp',x:crown[0],y:crown[1],width:crown[2],height:crown[3]}:null,
    weapon:height?{
      aura:aura(ring)||aura(RIGHT_HAND),
      src:root+(['item3','item4','item5','mallet','hammer'][weapon])+'.webp',
      width,
      fist:{src:bodySrc(hand),x:x-13,dx:left(hand)-x+13},
      x:x+offset-width*(weapon===4?0.44:0.5),y:297-height*(upright?0.875:weapon===0?0.145:0.125),height,
      transform:upright?'rotate('+angle+' '+x+' 297)':'translate(0 297) rotate('+angle+' '+x+' 0) scale(1 -1) translate(0 -297)'
    }:null,
    shield:size?{src:root+'item'+shield+'.webp',y:298-size/2,height:size}:null
  };
}

