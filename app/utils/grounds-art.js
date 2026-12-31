// All visual geography is registered to the original logical map pixels.
// No tile-data override, no obstacles, no portal or combat changes.
export const GROUNDS_HD_PATCHES = [
  { key: 'northwest', x: 0, y: 0, width: 576, height: 666 },
  { key: 'northeast', x: 576, y: 0, width: 576, height: 666 },
  { key: 'southwest', x: 0, y: 666, width: 576, height: 666 },
  { key: 'southeast', x: 576, y: 666, width: 576, height: 666 }
];

export const ISLAND_HD_PATCHES = [
  { key: 'northwest', x: 0, y: 0, width: 1170, height: 522 },
  { key: 'northeast', x: 1170, y: 0, width: 1170, height: 522 },
  { key: 'southwest', x: 0, y: 522, width: 1170, height: 522 },
  { key: 'southeast', x: 1170, y: 522, width: 1170, height: 522 }
];

// Native world-map resolution, divided into GPU-friendly quadrants.
export const WORLD_HD_PATCHES = [
  { key: 'northwest', x: 0, y: 0, width: 1763, height: 1782 },
  { key: 'northeast', x: 1763, y: 0, width: 1764, height: 1782 },
  { key: 'southwest', x: 0, y: 1782, width: 1763, height: 1782 },
  { key: 'southeast', x: 1763, y: 1782, width: 1764, height: 1782 }
];

export const MARAUDER_HD_PATCHES = Array.from({length:6},(_,i)=>({
  key: 'r'+Math.floor(i/2)+'c'+i%2, x: (i%2)*1332, y: Math.floor(i/2)*1572, width: 1332, height: 1572
}));

export const CEMETERY_HD_PATCHES = [
  { key: 'northwest', x: 0, y: 0, width: 1008, height: 990 },
  { key: 'northeast', x: 1008, y: 0, width: 1008, height: 990 },
  { key: 'southwest', x: 0, y: 990, width: 1008, height: 990 },
  { key: 'southeast', x: 1008, y: 990, width: 1008, height: 990 }
];

// Connected interiors keep their own native dimensions.
export function interiorHDPatches(width,height) {
  return Array.from({length:4},(_,i)=>{
    const col=i%2,row=Math.floor(i/2),x=Math.floor(col*width/2),y=Math.floor(row*height/2);
    return {key:(row?'south':'north')+(col?'east':'west'),x,y,width:Math.floor((col+1)*width/2)-x,height:Math.floor((row+1)*height/2)-y};
  });
}
const SUBMARINER_HD_PATCHES=interiorHDPatches(2556,2556);
const PYRAMID_HD_PATCHES=interiorHDPatches(2124,1836);
const ICE_CAVE_HD_PATCHES=interiorHDPatches(2340,1980);

const CABIN_HD_PATCHES = interiorHDPatches(1746, 1332);
const SECRET_CAVE_HD_PATCHES = interiorHDPatches(1422, 972);
const ARRRRGH_HD_PATCHES = interiorHDPatches(2124, 972);

export function outdoorHDPatches(mapName) {
  if (mapName === 'm3-hut') return CABIN_HD_PATCHES;
  if (mapName === 'm3-hut-cave') return SECRET_CAVE_HD_PATCHES;
  if (mapName === 'cave1') return ARRRRGH_HD_PATCHES;
  if(mapName==='m9-castle') return SUBMARINER_HD_PATCHES;
  if(mapName==='m2_pyramid') return PYRAMID_HD_PATCHES;
  if(mapName==='icecave') return ICE_CAVE_HD_PATCHES;
  if(mapName === 'cemetery') return CEMETERY_HD_PATCHES;
  if(mapName === 'intro2') return GROUNDS_HD_PATCHES;
  if(mapName === 'intro3') return ISLAND_HD_PATCHES;
  if(mapName === 'final') return MARAUDER_HD_PATCHES;
  if (['m1','m2','m3','m4','m5','m6','m7','m8','m9','m10','m11','m12','m13'].includes(mapName)) return WORLD_HD_PATCHES;
  return [];
}

export function groundsTextureKey(key, mapName = 'intro2') {
  const prefix = mapName === 'intro3' ? 'island_hd_' : mapName === 'intro2' ? 'grounds_hd_' : mapName + '_hd_';
  return prefix + key;
}

export function isGroundsWater(terrain) {
  return /^W(?:w|o)/.test(terrain || '') && !/\^B/.test(terrain || '');
}

export function isGroundsFoliage(terrain) {
  return /\^F/.test(terrain || '');
}

// Only genuine molten terrain receives animated lava highlights.
export function isGroundsLava(terrain) { return /^Ql/.test(terrain || '') && !/\^B/.test(terrain || ''); }

// Sea ice is distinct from snow and open water; bridge cells never fracture.
export function isGroundsIce(terrain) { return /^Ai(?:$|\^)/.test(terrain || '') && !/\^B/.test(terrain || ''); }


// Fill only contiguous ridge terrain behind a visible mountain face. Never
// add an actor, cache, wall, portal, or walkable tile to the gameplay FOV.
export function mountainView(keys, tiles) {
  const result = new Set(keys);
  const mountain = (x,y) => {
    const tile = tiles[y]?.[x];
    return tile?.tF === 4 && !tile.spcl && tile.w?.startsWith('M');
  };
  let front = [];
  for (const key of keys) {
    const [x,y] = key.split('_').map(Number);
    if (mountain(x,y)) front.push([x,y]);
  }
  for (let step=0; step<2; step++) {
    const next = [];
    for (const [x,y] of front) {
      const row = y + (x%2 ? -1 : 1);
      for (const [i,j] of [[x,y-1],[x,y+1],[x-1,y],[x+1,y],[x-1,row],[x+1,row]]) {
        const key = i+'_'+j;
        if (mountain(i,j) && !result.has(key)) {
          result.add(key);
          next.push([i,j]);
        }
      }
    }
    front = next;
  }
  return result;
}
