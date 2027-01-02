// Remastered artwork is presentation only. Original image paths also serve
// as equipment doll layers, so never change InventoryItem.img itself.
const REMASTERED_ITEMS = new Set([
  'weapons/simplesword', 'weapons/sword_jagged', 'weapons/sword4', 'weapons/claymore',
  'weapons/axe', 'weapons/axe2', 'weapons/hammer', 'weapons/hammer2',
  'armor/boots_simple', 'armor/leather_boots', 'armor/leather_breastplate', 'armor/iron_breastplate',
  'armor/shield_wooden', 'armor/iron_shield', 'other/tarnishedring', 'other/amuletblue',
  'weapons/katana', 'weapons/battleaxe', 'weapons/bow', 'weapons/bow2',
  'weapons/crossbow', 'weapons/boltsplitter', 'armor/boots_reinforced', 'armor/boots_steeltoed',
  'armor/robe', 'armor/robe_tailored', 'armor/robe_magic', 'armor/steel_breastplate',
  'armor/furhat', 'armor/hat_floppy', 'armor/hat_magic', 'armor/iron_helmet2',
  'armor/steel_helmet', 'armor/crude_spike_shield', 'armor/steel_shield', 'armor/steel_shield_3',
  'armor/gloves1', 'armor/gloves2', 'armor/gloves3', 'armor/arms4',
  'armor/arms3', 'other/ring5', 'other/ring7', 'key',
  'tomes/scroll', 'tomes/tome', 'armor/breathing_helmet', 'weapons/enchanted_stick',
  'dragon/boots', 'dragon/head', 'dragon/body', 'dragon/sword',
  'dragon/gloves', 'dragon/neck', 'dragon/ring', 'dragon/shield',
  'dragon/arms', 'other/dragonember'
]);

export const HD_CHEST_CLOSED = '/images/items/hd/chests/closed.webp';
export const HD_CHEST_OPEN = '/images/items/hd/chests/open.webp';

export function itemArt(path, art) {
  if (art === 'classic' || typeof path !== 'string') return path;
  if (path === '/images/gem.png') return '/hd-armory/sapphire.webp';
  const matched = path.match(/^\/images\/items\/(.+)\.png$/);
  if (!matched || !REMASTERED_ITEMS.has(matched[1])) return path;
  return '/images/items/hd/' + matched[1] + '.webp';
}
