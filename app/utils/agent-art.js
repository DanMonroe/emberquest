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
const HD_ART = {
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
