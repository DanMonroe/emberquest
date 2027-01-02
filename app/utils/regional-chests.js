// Theme follows the map. A cache code can occur on more than one map.
const themes = {
  castle:'regalia', intro2:'regalia', intro3:'mariner',
  m1:'highland', m2:'sunvault', m2_pyramid:'scarab',
  cave1:'amethyst', 'm3-hut-cave':'glacier',
  m4:'greenwood', 'm4-cabin':'greenwood', smallcabin:'greenwood',
  icecave:'glacier', igloo:'glacier', m8:'amethyst',
  m9:'mariner', 'm9-castle':'mariner', m10:'glacier',
  m11:'cinder', m12:'corsair', m13:'mariner', final:'cinder'
};

export function chestTheme(mapName) {
  return Object.hasOwn(themes,mapName) ? themes[mapName] : null;
}

// At the default .3 sprite scale these give roughly 47–49 visible world
// pixels. Retain the existing larger Highlands and Pyramid silhouettes.
export function chestArtScale(theme){
  if(theme==='scarab')return 2.5;
  if(theme==='highland')return 2;
  if(theme==='corsair')return 2.15;
  if(theme==='mariner')return 1.85;
  return theme?1.9:1;
}

export function rewardImage(theme,reducedMotion){
  if(!theme || !Object.values(themes).includes(theme))return null;
  const base='/images/items/hd/chests/'+theme;
  if(reducedMotion || theme==='scarab' || theme==='highland')return base+'-c3.webp';
  return base+(theme==='corsair' || theme==='mariner'?'-reward.gif':'-reward.webp');
}
