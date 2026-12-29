// HD enemy assets are presentation-only. Keep the same logical 72px
// sprites, animation timing, combat logic and collision container.
export const OGRE_HD_TEXTURE = 'hd-young-ogre';
export const OGRE_HD_SCALE = 4;
export const OGRE_HD_FRAMES = [
  ...Array.from({length:4},(_,i)=>'ogres/young-ogre-idle-'+(i+1)+'.png'),
  ...Array.from({length:5},(_,i)=>'ogres/young-ogre-attack'+(i+1)+'.png')
];

export function hasOgreHDArt(textures, config, art) {
  if (art === 'classic' || config.hdArt !== OGRE_HD_TEXTURE || !textures.exists(OGRE_HD_TEXTURE)) return false;
  const texture = textures.get(OGRE_HD_TEXTURE);
  return OGRE_HD_FRAMES.every(name=>texture.has(name));
}

export function enemyAnimation(config, hd) {
  return hd ? { ...config, key: 'hd-'+config.key } : config;
}
