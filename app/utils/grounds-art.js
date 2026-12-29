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

export function outdoorHDPatches(mapName) {
  if(mapName === 'intro2') return GROUNDS_HD_PATCHES;
  if(mapName === 'intro3') return ISLAND_HD_PATCHES;
  return [];
}

export function groundsTextureKey(key, mapName = 'intro2') {
  return (mapName === 'intro3' ? 'island_hd_' : 'grounds_hd_') + key;
}

export function isGroundsWater(terrain) {
  return /^W(?:w|o)/.test(terrain || '') && !/\^B/.test(terrain || '');
}

export function isGroundsFoliage(terrain) {
  return /\^F/.test(terrain || '');
}
