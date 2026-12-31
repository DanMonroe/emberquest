import { EXPEDITION_HD_ART } from './expedition-art';
import { ICEWILDE_HD_ART } from './icewilde-art';
import { VOLCANIC_HD_ART } from './volcanic-art';
import { CATCHUP_HD_ART } from './catchup-art';
// HD enemy assets are presentation-only. Keep the same logical 72px
// sprites, animation timing, combat logic and collision container.
export const OGRE_HD_TEXTURE = 'hd-young-ogre';
export const OGRE_HD_SCALE = 4;
export const OGRE_HD_FRAMES = [
  ...Array.from({length:4},(_,i)=>'ogres/young-ogre-idle-'+(i+1)+'.png'),
  ...Array.from({length:5},(_,i)=>'ogres/young-ogre-attack'+(i+1)+'.png')
];

export const DOG_HD_TEXTURE = 'hd-dog';
export const DOG_HD_FRAMES = Array.from({length:5},(_,i)=>'dog/dog-'+i+'.png');
export const CUTTER_HD_TEXTURE = 'hd-cutter';
export const CUTTER_HD_FRAMES = ['ships/cutter1.png'];
export const WOODLAND_HD_TEXTURE = 'hd-woodland-animals';
export const WOODLAND_HD_FRAMES = ['animals/bear1.png', ...Array.from({length:3},(_,i)=>'animals/rabbit-attack'+(i+1)+'.png')];
export const WOSE_HD_TEXTURE = 'hd-woses';
export const WOSE_HD_ART = {
  'hd-wose-sapling': ['wose-sapling1','wose-sapling2','wose-sapling3'],
  'hd-wose-elder': ['wose-elder1','wose-elder-attack-1','wose-elder-attack-2'],
  'hd-wose-shaman': ['wose-shaman1','wose-shaman-attack-1','wose-shaman-attack-2','wose-shaman-ranged-1','wose-shaman-ranged-2']
};
// The Abyss is a continuously rotating environmental hazard, not a
// frame-based creature. Its larger visual diameter does not change its tile.
export const WHIRLPOOL_HD_TEXTURE = 'hd-whirlpool';
export const WHIRLPOOL_HD_FRAMES = ['items/whirlpool1.png'];
export const WHIRLPOOL_ROTATION_MS = 3000;
export function whirlpoolAngle(time, period = WHIRLPOOL_ROTATION_MS) {
  return -((time % period) / period) * 360;
}
const HD_ART = {
  'hd-forest-sea-serpent': {key:'hd-forest',scale:4,frames:["sea/seaserpent-old1.png","sea/seaserpent-old-attack1.png","sea/seaserpent-old-attack2.png"]},
  'hd-forest-young-eyestalk': {key:'hd-forest',scale:4,frames:["eyestalks/young-eyestalk/young-eyestalk1.png","eyestalks/young-eyestalk/young-eyestalk-attack-1.png","eyestalks/young-eyestalk/young-eyestalk-attack-2.png"]},
  'hd-forest-eyestalk': {key:'hd-forest',scale:4,frames:["eyestalks/eyestalk/full-grown-eyestalk1.png","eyestalks/eyestalk/full-grown-eyestalk-attack-1.png","eyestalks/eyestalk/full-grown-eyestalk-attack-2.png"]},
  'hd-forest-vine-beast': {key:'hd-forest',scale:4,frames:["elementals/vine-beast/vine-beast1.png","elementals/vine-beast/vine-beast2.png","elementals/vine-beast/vine-beast-attack1.png"]},
  'hd-merfolk-siren': {key:'hd-merfolk',scale:4,frames:["merfolk/siren/siren1.png","merfolk/siren/siren-magic-1.png","merfolk/siren/siren-magic-2.png"]},
  'hd-merfolk-fighter': {key:'hd-merfolk',scale:4,frames:["merfolk/fighter/fighter1.png","merfolk/fighter/fighter-attack-1.png","merfolk/fighter/fighter-attack-2.png","merfolk/fighter/fighter-attack-3.png","merfolk/fighter/fighter-attack-4.png","merfolk/fighter/fighter-attack-5.png","merfolk/fighter/fighter-attack-6.png"]},
  [WHIRLPOOL_HD_TEXTURE]: {key:WHIRLPOOL_HD_TEXTURE,frames:WHIRLPOOL_HD_FRAMES,scale:2.5,rotationPeriodMs:WHIRLPOOL_ROTATION_MS},
  ...EXPEDITION_HD_ART,
  ...CATCHUP_HD_ART,
  ...VOLCANIC_HD_ART,
  ...ICEWILDE_HD_ART,
  ...Object.fromEntries(Object.entries(WOSE_HD_ART).map(([name,frames])=>[
    name,{key:WOSE_HD_TEXTURE,frames:frames.map(frame=>'woses/'+frame+'.png'),scale:4}
  ])),
  [WOODLAND_HD_TEXTURE]: {key:WOODLAND_HD_TEXTURE,frames:WOODLAND_HD_FRAMES,scale:4},
  [OGRE_HD_TEXTURE]: {key:OGRE_HD_TEXTURE,frames:OGRE_HD_FRAMES,scale:4},
  [DOG_HD_TEXTURE]: {key:DOG_HD_TEXTURE,frames:DOG_HD_FRAMES,scale:4},
  [CUTTER_HD_TEXTURE]: {key:CUTTER_HD_TEXTURE,frames:CUTTER_HD_FRAMES,scale:4}
};

export function getHDArt(textures, config, art) {
  const asset=HD_ART[config.hdArt];
  if (art === 'classic' || !asset || !textures.exists(asset.key)) return null;
  const texture=textures.get(asset.key);
  return asset.frames.every(name=>texture.has(name)) ? asset : null;
}

export function hasOgreHDArt(textures, config, art) {
  return config.hdArt === OGRE_HD_TEXTURE && !!getHDArt(textures,config,art);
}

export function enemyAnimation(config, hd) {
  return hd ? { ...config, key: 'hd-'+config.key } : config;
}
