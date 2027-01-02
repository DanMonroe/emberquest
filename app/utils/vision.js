// Extra open-ground hexes, independent of the map's base radius and terrain costs.
export const MAX_VISION_BONUS=4;
export const visionGear=[
  {id:16001,name:'Ring of Sight',slot:'FINGERS',vision:1,rarity:'Rare',chance:.02,
    source:'any region',power:'+1 vision.'},
  {id:16002,name:'Moonstone Pendant',slot:'NECK',vision:3,night:true,rarity:'Epic',chance:.01,
    source:'any region at night',power:'+3 vision from 6 pm to 6 am local time.'},
  {id:16003,name:'Eye of the Oracle',slot:'NECK',vision:3,reveal:true,rarity:'Legendary',chance:.01,
    maps:['m2_pyramid'],source:'the pyramid',power:'+3 vision. Reveals hidden enemies within line of sight.'},
  {id:16004,name:'Captain’s Spyglass',slot:'NECK',vision:4,sea:true,rarity:'Legendary',chance:.01,
    maps:['m12','m9'],source:'Pirate Bay or M9',power:'+4 vision aboard a ship.'},
  {id:16005,name:'Scout’s Cloak',cloakKey:'scout',art:8,vision:2,rarity:'Epic',chance:.01,
    maps:['m5','m11'],source:'Silverwood or Ember Forest',power:'+2 vision.'},
  {id:16006,name:'Cloak of Darkness',cloakKey:'darkness',art:9,vision:-1,rarity:'Epic',chance:.01,
    maps:['cemetery','m6'],source:'the cemetery or Island of Death',
    power:'Cursed · −1 vision. +5 melee damage and −15 percentage points to enemy hit chance.'}
];

export function visionItems({INVENTORY:I},InventoryItem,Stat,cloakSlot){
  return visionGear.map(item=>new InventoryItem({
    ...item,dropOnly:true,display:true,requiredLevel:1,
    type:item.cloakKey?I.TYPE.ARMOR:I.TYPE.OTHER,
    bodypart:item.cloakKey?cloakSlot.part:I.BODYPART[item.slot],
    cssClazz:item.cloakKey?'cloak':'relic',
    img:'/hd-armory/'+(item.cloakKey?'cloak'+item.art:'relic'+item.id)+'.webp',
    stats:item.cloakKey==='darkness'?[new Stat({type:I.STATS.DAMAGE,value:5})]:[],
    description:(item.cloakKey?'Cloak':item.slot==='FINGERS'?'Ring':'Necklace')+
      ' · '+item.power+' '+item.chance*100+'% from enemies in '+item.source+'.'
  }));
}

export function atNight(hour=new Date().getHours()){
  return hour>=18 || hour<6;
}
export function visionDrop(map,owned,night=atNight(),random=Math.random){
  let roll=random();
  for(const item of visionGear){
    if(owned.has(item.id) || (item.night&&!night) || (item.maps&&!item.maps.includes(map)))continue;
    if(roll<item.chance)return item.id;
    roll-=item.chance;
  }
  return null;
}

export function visionFor(items,base,night,aboard){
  let total=0,reveal=false;
  for(const item of items){
    if(!item.vision || (item.night&&!night) || (item.sea&&!aboard))continue;
    total+=item.vision;
    if(item.reveal)reveal=true;
  }
  const range=Math.max(1,base+Math.min(MAX_VISION_BONUS,total));
  return {range,bonus:range-base,reveal,capped:total>MAX_VISION_BONUS};
}

export function compareVision(diff,item,player){
  if(!diff)return diff;
  const current=player.vision;
  const worn=player.agent.equippedInventory.filter(i=>i.bodypart!==item.bodypart);
  const previous=player.agent.equippedInventory.find(i=>i.bodypart===item.bodypart);
  if(previous?.cloakKey==="darkness")diff.rows.push({label:"Evasion",value:"−15 pts",better:false});
  if(item.cloakKey==="darkness")diff.rows.push({label:"Evasion",value:"+15 pts",better:true});
  const next=player.visionWith([...worn,item]);
  const delta=next.range-current.range;
  if(delta)diff.rows.push({label:'Vision',value:(delta>0?'+':'')+delta+' hex',better:delta>0});
  if(next.reveal!==current.reveal)diff.rows.push({label:'Reveal enemies',value:next.reveal?'Gain':'Lose',better:next.reveal});
  return diff;
}
