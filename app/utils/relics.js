// Stable item IDs are saved. Names and art can change without invalidating saves.
export const jewels=[
  [15001,'Cinder Signet','FINGERS',{DAMAGE:2},{FIRE:10},'Rare','m6','Island of Death'],
  [15002,'Rime Band','FINGERS',{HEALTH:12},{COLD:20},'Rare','m7','Icewilde'],
  [15003,'Briar Loop','FINGERS',{HEALINGSPEEDADJ:.2},{},'Uncommon','m5','Silverwood'],
  [15004,'Starfall Ring','FINGERS',{RANGEDDAMAGE:4,MOVESPEED:.1},{},'Epic','m2','Desolate Mountains'],
  [15005,'Sea Glass Pendant','NECK',{HEALTH:15},{WATER:20},'Rare','m12','Pirate Bay'],
  [15006,'Heart of Ash','NECK',{HEALINGPOWERADJ:.25,HEALTH:20},{},'Epic','m11','Ember Forest']
];
// One unique item per guardian kind, even where several keeps share a profile.
export const trophies=[
  [15007,'Bastion Seal','NECK',{HEALTH:35},{FIRE:15},'Legendary','dune-bastion','Walking Bastion'],
  [15008,'Heartwood Charm','NECK',{HEALINGSPEEDADJ:.25,HEALINGPOWERADJ:.25},{},'Legendary','rootwarden','Silverwood Rootwarden'],
  [15009,'Eye of the Scree','FINGERS',{RANGEDDAMAGE:6,DAMAGE:2},{},'Legendary','scree-eye','Scree-Eye'],
  [15010,'Drowned Anchor','NECK',{HEALTH:20,ENERGIZESPEEDADJ:.25},{WATER:40},'Legendary','drowned-frigate','Drowned Frigate'],
  [15011,'Noonstar','NECK',{DAMAGE:4},{FIRE:30},'Legendary','sun-guardian','Keeper of the Noon Sun'],
  [15012,'Sentinel Rune','FINGERS',{HEALTH:25,ENERGIZEPOWERADJ:.25},{COLD:25},'Legendary','sentinel-boss','Sleeping Sentinels']
];

export function guardianReward(kind,owned){
  const item=trophies.find(t=>t[6]===kind);
  return item && !owned.has(item[0]) ? item[0] : null;
}
const chances={Uncommon:.04,Rare:.02,Epic:.01};

export function jewelryDrop(map,owned,random=Math.random){
  const jewel=jewels.find(j=>j[6]===map);
  return jewel && !owned.has(jewel[0]) && random()<chances[jewel[5]] ? jewel[0] : null;
}

export function relicItems({INVENTORY:I},InventoryItem,Stat,Resistance){
  return [...jewels,...trophies].map(([id,name,slot,stats,resists,rarity,,region])=>new InventoryItem({
    id,name,rarity,dropOnly:true,display:true,requiredLevel:1,cssClazz:'relic',
    type:I.TYPE.OTHER,bodypart:I.BODYPART[slot],img:'/hd-armory/relic'+id+'.webp',
    description:(slot==='NECK'?'Necklace':'Ring')+' · '+(rarity==='Legendary'
      ? 'Unique reward for defeating '+region+'.'
      : (100*chances[rarity])+'% from enemies in '+region+'.'),
    stats:Object.entries(stats).map(([k,value])=>new Stat({type:I.STATS[k],value})),
    resistance:Object.entries(resists).map(([k,value])=>new Resistance({type:I.RESISTANCE[k],value}))
  }));
}

// Explicit tiers win. Use progression bands for the original store catalog.
export function grade(item){
  if(item.rarity)return item.rarity;
  if(item.cloakKey)return item.description.split(' · ')[0];
  if(item.img?.includes('/dragon/'))return 'Legendary';
  if(item.bodypart==null || item.showEquipButton===false)return null;
  const level=item.requiredLevel;
  return level>=10?'Epic':level>=6?'Rare':level>=3?'Uncommon':'Common';
}
