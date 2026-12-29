// All visual geography is registered to intro2's original logical pixels.
// No tile-data override, no obstacles, no portal or combat changes.
export const GROUNDS_HD_PATCHES = [
  { key: 'northwest', x: 0, y: 0, width: 576, height: 666 },
  { key: 'northeast', x: 576, y: 0, width: 576, height: 666 },
  { key: 'southwest', x: 0, y: 666, width: 576, height: 666 },
  { key: 'southeast', x: 576, y: 666, width: 576, height: 666 }
];

export function groundsTextureKey(key) {
  return 'grounds_hd_' + key;
}

export function isGroundsWater(terrain) {
  return /^Ww(?:t|g)?$/.test(terrain || '');
}

export function isGroundsFoliage(terrain) {
  return /\^F/.test(terrain || '');
}
