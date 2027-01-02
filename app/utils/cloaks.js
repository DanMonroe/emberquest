export const cloakSlot={name:'cloak',part:10,text:'Cloak',tooltipSide:'right'};
// IDs are part of the save format. Never derive them from shop ordering.
export const cloaks = [
  {id:14001,key:'travel',name:'Traveler’s Cloak',price:5,
    description:'Common · A warm wool cloak with a brass clasp. Cosmetic. Available here for 5 gems.'},
  {id:14002,key:'ranger',name:'Ranger’s Cloak',chance:.05,
    description:'Common · Reduces enemy pursuit by one hex beyond melee range. 5% from Silverwood and Ember Forest enemies.'},
  {id:14003,key:'ember',name:'Emberweave Cloak',chance:.01,resists:{FIRE:25},
    description:'Rare · Protects against lava and fire creatures. 1% from Island of Death enemies.'},
  {id:14004,key:'frost',name:'Frostweave Cloak',chance:.01,resists:{COLD:25},
    description:'Rare · Protects against frost creatures. 1% from Icewilde and Frostwood enemies.'},
  {id:14005,key:'shadow',name:'Cloak of Shadows',chance:.01,
    description:'Rare · Enemy hit chance falls by 10 percentage points. 1% from foes defeated between 6 pm and 6 am local time.'},
  {id:14006,key:'tide',name:'Cloak of the Tide',chance:.01,
    description:'Rare · Take 20% less combat damage aboard a vessel. 1% from Pirate Bay enemies.'},
  {id:14007,key:'phoenix',name:'Phoenix Mantle',chance:.02,
    description:'Legendary · Survive a lethal blow with 1 health once every 10 minutes. 2% from regional guardians.'},
  {id:14008,key:'dragon',name:'Dragonscale Mantle',chance:.0025,resists:{FIRE:20,COLD:20,WATER:20},
    description:'Epic · Resists three elements. 0.25% from Black and Green Wyverns.'}
];

export function cloakItems({INVENTORY},InventoryItem,Resistance){
  return cloaks.map(({id,key,name,description,price,resists},index)=>new InventoryItem({
    id,name,description,price,cloakKey:key,requiredLevel:1,display:true,stats:[],
    type:INVENTORY.TYPE.ARMOR,bodypart:cloakSlot.part,
    img:'/hd-armory/cloak'+index+'.webp',cssClazz:'cloak',
    resistance:Object.entries(resists||{}).map(([element,value])=>new Resistance({
      type:INVENTORY.RESISTANCE[element],value
    }))
  }));
}

// A single roll uses disjoint intervals so overlapping pools never pay twice.
export function rollEquipment(table,eligible,owned,random=Math.random){
  const roll=random();
  let end=0;
  for(const item of table){
    if(!item.chance || !eligible.has(item.key) || owned.has(item.id))continue;
    end+=item.chance;
    if(roll<end)return item.id;
  }
  return null;
}
export function cloakDrop(map,enemy,owned,hour=new Date().getHours(),random=Math.random){
  const eligible=new Set();
  if(map==='m5'||map==='m11')eligible.add('ranger');
  if(map==='m6')eligible.add('ember');
  if(map==='m7'||map==='m10')eligible.add('frost');
  if(map==='m12')eligible.add('tide');
  if(hour>=18||hour<6)eligible.add('shadow');
  if(enemy.guardian)eligible.add('phoenix');
  if(/^hd-volcanic-wyvern-(black|green)$/.test(enemy.hdArt))eligible.add('dragon');
  return rollEquipment(cloaks,eligible,owned,random);
}

export function wornCloak(agent){
  return agent?.equippedInventory?.find(item=>item.cloakKey);
}
export function incomingDamage(player,attacker,damage,now=Date.now()){
  const agent=player.agent,cloak=wornCloak(agent);
  if(!(damage>0))return {damage};
  // Environmental damage has already gone through the terrain resistance pass.
  if(attacker){
    const art=attacker.playerConfig?.hdArt||'';
    const element=/icecrab|direwolf|great-owl/.test(art)?'COLD':
      /fireghost|fireslicer|firewisp|hellhound|red-salamander|wyvern/.test(art)?'FIRE':
      art==='hd-icewilde-elemental-wave'?'WATER':null;
    const resistance=element ? agent.getResistance(player.ember.constants.INVENTORY.RESISTANCE[element]) : 0;
    damage*=1-resistance/100;
    const travel=player.boardedTransport?.agent?.playerConfig?.flagAttributes?.tF;
    if(cloak?.cloakKey==='tide' && (travel & player.ember.constants.FLAGS.TRAVEL.SEA.value))damage*=.8;
  }
  if(cloak?.cloakKey==='phoenix' && agent.health>0 && damage>=agent.health &&
    !(agent.phoenixReadyAt>now)){
    agent.phoenixReadyAt=now+600000;
    return {damage:Math.max(0,agent.health-1),revived:true};
  }
  return {damage};
}
