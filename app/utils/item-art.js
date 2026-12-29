// Remastered artwork is presentation only. Original image paths also serve
// as equipment doll layers, so never change InventoryItem.img itself.
const REMASTERED_ITEMS = new Set([
  'weapons/simplesword', 'weapons/sword_jagged', 'weapons/sword4', 'weapons/claymore',
  'weapons/axe', 'weapons/axe2', 'weapons/hammer', 'weapons/hammer2',
  'armor/boots_simple', 'armor/leather_boots', 'armor/leather_breastplate', 'armor/iron_breastplate',
  'armor/shield_wooden', 'armor/iron_shield', 'other/tarnishedring', 'other/amuletblue'
]);

export const HD_CHEST_CLOSED = '/images/items/hd/chests/closed.webp';
export const HD_CHEST_OPEN = '/images/items/hd/chests/open.webp';

export function itemArt(path, art) {
  if (art === 'classic' || typeof path !== 'string') return path;
  const matched = path.match(/^\/images\/items\/(.+)\.png$/);
  if (!matched || !REMASTERED_ITEMS.has(matched[1])) return path;
  return '/images/items/hd/' + matched[1] + '.webp';
}
