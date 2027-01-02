import { sceneSpawnPreview } from './spawn-preview';

// Presentation-only entrance for the existing cemetery skeleton. The real
// agent stays on its original spawn tile and retains its original combat data.
export const CEMETERY_EMERGENCE_TEXTURE = 'hd-cemetery-emergence';
export const CEMETERY_EMERGENCE_KEY = 'hd-cemetery-skeleton-emerge';
export const CEMETERY_EMERGENCE_RATE = 8;
export const CEMETERY_EMERGENCE_POSES = Array.from({length:6},(_,i)=>'skeleton/emerge-'+(i+1)+'.png');
// Six painted poses plus one exact original HD idle frame.
export const CEMETERY_EMERGENCE_MS = Math.ceil((CEMETERY_EMERGENCE_POSES.length+1)*1000/CEMETERY_EMERGENCE_RATE);

export function cemeteryEmergenceFrames(mapName, art, config, hdArt, textures) {
  if (mapName !== 'cemetery' || art === 'classic' ||
      config?.hdArt !== 'hd-icewilde-skeleton' || !hdArt?.key ||
      !textures.exists(CEMETERY_EMERGENCE_TEXTURE)) return null;
  const atlas=textures.get(CEMETERY_EMERGENCE_TEXTURE);
  if (!CEMETERY_EMERGENCE_POSES.every(frame=>atlas.has(frame))) return null;
  return [...CEMETERY_EMERGENCE_POSES.map(frame=>({key:CEMETERY_EMERGENCE_TEXTURE,frame})),
    {key:hdArt.key,frame:hdArt.frames[0]}];
}

export function startCemeteryEmergence(agent, startPatrol) {
  const scene=agent.scene, sprite=agent.phaserAgentSprite;
  const frames=cemeteryEmergenceFrames(scene.mapname,agent.ember.debug?.art,agent.config,agent.hdEnemyArt,scene.textures);
  if (!frames || !sprite?.anims) return false;
  const idle=agent.ember.constants.AGENTSTATE.IDLE;
  const rest=agent.ember.constants.ANIMATION.KEY.REST;
  const preview=sceneSpawnPreview(scene);
  const key=preview?.agent==='skeleton' ? CEMETERY_EMERGENCE_KEY+'-preview' : CEMETERY_EMERGENCE_KEY;
  const rate=preview?.agent==='skeleton' ? preview.rate : CEMETERY_EMERGENCE_RATE;
  const duration=Math.ceil(frames.length*1000/rate);
  const event='animationcomplete-'+key;
  const restore=()=>{
    if (agent.active && sprite.scene && sprite.anims.currentAnim?.key===key) agent.playAnimation(rest);
  };
  try {
    if (!scene.anims.exists(key)) {
      if (!scene.anims.create({key,frames,frameRate:rate,repeat:0})) return false;
    }
    sprite.once(event,restore);
    sprite.anims.play(key);
    // Keep a stationary ground contact while this short entrance plays.
    // The normal combat system can immediately replace the animation; do
    // not override a pursuit, attack or death with the delayed patrol.
    scene.time.delayedCall(duration,()=>{
      sprite.off(event,restore);
      if (!agent.active || agent.scene!==scene || !sprite.scene) return;
      restore();
      if (agent.agentState===idle) startPatrol();
    });
    return true;
  } catch(error) {
    sprite.off(event,restore);
    restore();
    console.warn('Cemetery emergence unavailable; using normal spawn',error);
    return false;
  }
}
