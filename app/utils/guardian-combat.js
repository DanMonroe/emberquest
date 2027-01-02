import { guardians } from './spawn-preview';
import { sceneReviewCombat } from './review-combat';

// Use the existing population budget. Match the spawn hex, never a wandering
// monster's current position. A retry or respawn always gets a fresh clock.
const dens = {
  m8: [62,17,'hd-catchup-youngcyclop','scree-eye'],
  m5: [14,23,'hd-wose-elder','rootwarden'],
  m2_pyramid: [22,9,'hd-expedition-sunfollower','sun-guardian'],
  m12: [10,15,'hd-expedition-ghost-ship','drowned-frigate']
};
export function guardianConfig(scene,agent){
  const c=agent.objectConfig;
  if(scene.ember.debug?.art==='classic')return c;
  const den=dens[scene.mapname];
  let kind;
  if(scene.mapname==='m2'&&c.uniqueId===1&&c.hdArt==='hd-catchup-elemental-golem')kind='dune-bastion';
  if(scene.mapname==='m10'&&c.hdArt==='hd-expedition-keep'&&scene.textures.exists('awakening-river-giant'))kind='sentinel-boss';
  if(den&&agent.x===den[0]&&agent.y===den[1]&&c.hdArt===den[2])kind=den[3];
  const profile=guardians.find(g=>g.kind===kind && g.map===scene.mapname);
  return profile?{...c,name:profile.name,guardian:kind}:c;
}

function displace(enemy,p,pull){
  const scene=enemy.scene,move=p.moveToObject;
  if(!move||move.isRunning||p.boardedTransport)return;
  const tile=p.rexChess.tileXYZ;
  let best=null,score=0;
  for(let x=tile.x-1;x<=tile.x+1;x++)for(let y=tile.y-1;y<=tile.y+1;y++){
    const data=scene.mapData.sceneTiles[y]?.[x];
    if(!data||data.spcl||!(data.tF&2)||!scene.board.areNeighbors(tile,{x,y})||
      !scene.lastSeenTiles?.has(x+'_'+y)||scene.board.tileXYToChessArray(x,y).some(a=>a.rexChess?.blocker))continue;
    const center=scene.board.tileXYToWorldXY(x,y);
    const dot=((center.x-p.x)*(p.x-enemy.x)+(center.y-p.y)*(p.y-enemy.y))*(pull?-1:1);
    if(dot>score){best={x,y};score=dot;}
  }
  if(best)move.moveTo(best.x,best.y);
}

// Called inside the enemy's cancellable attack task. A special replaces
// a regular swing or volley, using its power cost, hit roll and cooldown.
export function beginCast(enemy){
  const scene=enemy.scene,p=enemy.ember.playerContainer;
  const profile=guardians.find(g=>g.kind===enemy.config.guardian);
  if(!profile || enemy.sentinelSleeping || !p?.active || enemy.alpha<=0 ||
     !p.fov.isInLOS(enemy.rexChess.tileXYZ,p.visiblePoints))return null;
  const n=enemy.castCount||0;
  enemy.castCount=n+1;
  if(n%2)return null;
  const slot=(n/2)%2,r=profile.radii[slot],x=p.x,y=p.y;
  const duration=profile.windups[slot]*(enemy.agent.health<enemy.agent.maxHealth/2 ? .75 : 1);
  const ring=scene.add.graphics().setDepth(4);
  const title=scene.add.text(x,y-r-8,profile.attacks[slot],{
    fontFamily:'Georgia',fontSize:'14px',color:'#fff3cb',stroke:'#261811',strokeThickness:4
  }).setOrigin(.5,1).setDepth(5);
  const reduced=enemy.ember.gameManager.effectPreferences?.reducedMotion;
  let elapsed=0,closed=false;
  function valid(){
    return !closed && enemy.active && enemy.scene===scene && !enemy.deathInProgress &&
      !enemy.sentinelSleeping && enemy.alpha>0 && p.active && p.scene===scene &&
      !p.deathInProgress && p===enemy.ember.playerContainer &&
      p.fov.isInLOS(enemy.rexChess.tileXYZ,p.visiblePoints);
  }
  function close(){
    if(closed)return;
    closed=true;
    scene.events.off('update',update);
    scene.events.off('shutdown',close);
    enemy.off('destroy',close);
    ring.destroy();title.destroy();
  }
  function update(time,delta){
    if(!valid()){close();return;}
    if(enemy.ember.gameManager.gamePaused)return;
    elapsed+=Math.min(100,delta);
    ring.clear().fillStyle(profile.dark,.22).fillCircle(x,y,r)
      .lineStyle(2,profile.light,.95).strokeCircle(x,y,r);
    if(!reduced)ring.lineStyle(3,profile.light,.75).strokeCircle(x,y,r*Math.min(1,elapsed/duration));
  }
  scene.events.on('update',update);
  scene.events.once('shutdown',close);
  enemy.once('destroy',close);
  update(0,0);
  return {
    close,
    pending:()=>!closed && (elapsed<duration||enemy.ember.gameManager.gamePaused),
    resolve(weapon,ranged){
      if(!valid()||enemy.ember.gameManager.gamePaused||elapsed<duration)return;
      const manager=enemy.ember.gameManager;
      const inside=Math.hypot(p.x-x,p.y-y)<r;
      const hit=inside&&manager.didAttackHit(weapon,p.agent,enemy.agent);
      enemy.giantThrow?.();
      enemy.playAnimation(enemy.ember.constants.ANIMATION.KEY[ranged?'RANGE':'ATTACK']);
      enemy.playSound((ranged?weapon.audioRanged:weapon.audioMelee)||{});
      scene.combatScore?.fight(enemy);
      if(!inside)return;
      const damage=ranged?enemy.agent.rangedAttackDamageDuringCombat(enemy.agent.rangedAttackDamage):enemy.agent.attackDamageDuringCombat;
      if(hit&&slot&&!sceneReviewCombat(scene)){
        if(profile.kind==='rootwarden')p.snaredUntil=scene.time.now+1250;
        else if(['dune-bastion','scree-eye','drowned-frigate','sentinel-boss'].includes(profile.kind))
          displace(enemy,p,profile.kind==='drowned-frigate');
      }
      p.takeDamage({baseDamage:hit?damage:0,agentTakingDamage:p.agent,agentAttacking:enemy.agent,
        weaponDoingDamage:weapon,awardExperience:false,killedBy:profile.name});
    }
  };
}
