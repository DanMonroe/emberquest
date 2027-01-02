import { CROWN, king, loadNorth, northernEffects } from './frozen-crown';
import { loadSilverwood } from './silverwood';
import { chestArtScale } from './regional-chests';
import { getHDArt } from './agent-art';
import { advanceDuel, crystalDuel, strike } from './crystal-duel';
import { guardianReview, giantReview } from './spawn-preview';
import { trajectory } from './ranged-art';

const clamp = t => Math.min(1, Math.max(0,t));
const mix = (a,b,t) => a+(b-a)*t;
const key = theme => 'awakening-'+theme;

export function loadAwakenings(scene) {
  loadNorth(scene);
  loadSilverwood(scene);
  if((giantReview(scene) || guardianReview(scene)?.stages) && !scene.textures.exists('sentinel-pass')) {
    scene.load.image('sentinel-pass','/images/maps/hd/sentinel-pass.webp');
  }
  const theme = guardianReview(scene)?.theme || (scene.mapname==='m10' && scene.ember.debug?.art!=='classic' && 'river-giant');
  if(theme && !scene.textures.exists(key(theme))) {
    if(guardianReview(scene)?.forest)return;
    if(theme==='mimic'){
      scene.load.spritesheet(key(theme),'/images/agents/hd/mimic.webp',{frameWidth:288,frameHeight:224});
      return;
    }
    scene.load.spritesheet(key(theme), '/images/agents/hd/'+(theme==='river-giant'?'sentinels':theme)+'.webp', {frameWidth:320,frameHeight:320});
  }
}

// Only the named Frostwood review remaps the duplicate water keep.
export function sentinelLayout(uniques) {
  return uniques.filter(u=>u.agentKey!=='keep' || u.uniqueId!==2)
    .map(u=>u.agentKey==='keep' && u.uniqueId===3 ? {...u,x:37,y:38} : u);
}

export const approach=[[27,38],[28,37],[29,38],[30,37],[31,37],[32,37]];
export function installPass(scene) {
  if(!(giantReview(scene) || guardianReview(scene)?.stages) || !scene.textures.exists('sentinel-pass')) return;
  // Native coordinates shared by regional and fallback terrain.
  scene.add.image(1411,2342,'sentinel-pass').setOrigin(0);
}

// Phaser smooths out long frames. Keep a slow device from stretching
// the entire review while still displaying each stage after a pause.
function reviewClock(){
  let last;
  return (time,delta)=>{
    const elapsed=last===undefined?delta:Math.min(300,Math.max(delta,time-last));
    last=time;
    return elapsed;
  };
}

export function sailToPass(scene) {
  if(!giantReview(scene)) return;
  const player=scene.player?.container, move=player?.moveToObject;
  if(!player?.boardedTransport || !move) return;
  // Map tours move the transport's board position on arrival. Keep the
  // hull and its crew with the player between hexes, even under manual control.
  function followHull(){
    const ship=player.boardedTransport;
    if(player.active && ship?.active)ship.setPosition(player.x,player.y);
  }
  scene.events.on('postupdate',followHull);
  scene.events.once('shutdown',()=>scene.events.off('postupdate',followHull));
  const camera=scene.cameras.main, oldZoom=camera.zoom, oldSpeed=move.speed;
  const focus={x:1725,y:2698};
  const frame=()=>camera.setZoom(Math.min(oldZoom,camera.width/815,camera.height/420));
  camera.startFollow(focus);
  frame();
  let next=0,wait=3000,stopped=false;
  function cancel(){
    if(stopped)return;
    stopped=true;
    scene.events.off('update',sail);
    scene.input.off('pointerdown',cancel);
    scene.input.keyboard.off('keydown',cancel);
    scene.scale.off('resize',frame);
    move.setSpeed(oldSpeed || 400);
    camera.setZoom(oldZoom);
    camera.startFollow(player);
  }
  const elapsed=reviewClock();
  function sail(time,delta) {
    const step=elapsed(time,delta);
    if(scene.game.paused || !player.active)return;
    if(move.isRunning){
      move.setSpeed(60*step/Math.max(1,delta));
      return;
    }
    if(!player.boardedTransport)return cancel();
    wait-=step;
    if(wait>0)return;
    if(next===approach.length)return cancel();
    const [x,y]=approach[next++];
    move.setSpeed(60);
    move.moveTo(x,y);
    wait=next===approach.length?5400:260;
  }
  scene.events.on('update',sail);
  scene.input.once('pointerdown',cancel);
  scene.input.keyboard.once('keydown',cancel);
  scene.scale.on('resize',frame);
  scene.events.once('shutdown',()=>{
    scene.events.off('update',sail);
    scene.scale.off('resize',frame);
    scene.input.off('pointerdown',cancel);
    scene.input.keyboard.off('keydown',cancel);
  });
}

// The ridge and island are part of the painting. Only expose the giants
// as the galley approaches, then let the existing keep combat take over.
export function dressKeep(scene,actor) {
  if((!giantReview(scene) && actor.config?.guardian!=='sentinel-boss') || actor.config?.hdArt!=='hd-expedition-keep' ||
    !scene.textures.exists(key('river-giant'))) return;
  const review=giantReview(scene);
  const column=actor.rexChess.tileXYZ.x;
  const river=column===37, south=column===33;
  const variant=river?2:south?1:0;
  const radius=river?282:south?228:237;
  const reduced=scene.ember.gameManager.effectPreferences?.reducedMotion;
  const ground=scene.add.graphics(), spray=scene.add.graphics();
  const sprite=scene.add.image(0,26,key('river-giant'),2).setOrigin(.5,.945);
  // The fog toggle reveals terrain without expanding combat sight. Draw
  // the static terrain reveal separately so it can follow that toggle too.
  const reveal=scene.add.container(actor.x,actor.y,[ground,sprite,spray]);
  reveal.setDepth(actor.depth+1);
  actor.phaserAgentSprite.setVisible(false);
  actor.levelIndicator?.setVisible(false);
  actor.statusBarOffsetY=river?-75:-49;
  actor.sentinelSleeping=true;
  actor.healthBar?.setVisible(false);
  sprite.setVisible(false);
  let rise=0,shot=0,delay=0,triggered=false;
  actor.giantThrow=()=>{shot=800;};
  const elapsed=reviewClock();
  function animate(time,delta){
    delta=elapsed(time,delta);
    const p=scene.player?.container;
    reveal.setVisible(!!actor.active && !actor.deathInProgress);
    reveal.setAlpha(!review || scene.ember.map?.previewFog ? actor.alpha : 1);
    if(!p || !actor.active || actor.deathInProgress || scene.game.paused)return;
    const d=Math.hypot(p.x-actor.x,p.y-actor.y);
    const near=(p.boardedTransport || !review) && d<radius+(triggered?85:0);
    if(!triggered && near)delay=river?1800:south?0:620;
    triggered=!!near;
    delay=Math.max(0,delay-delta);
    rise=clamp(rise+(near && !delay?1:-1)*delta/(reduced?1:2150));
    actor.sentinelSleeping=rise<1;
    actor.healthBar?.setVisible(rise===1);
    shot=Math.max(0,shot-delta);
    ground.clear();
    spray.clear();
    sprite.setVisible(rise>.28);
    if(!triggered && !rise)return;
    const t=time/1000,stage=clamp((rise-.28)/.72);
    const h=stage*stage*(3-2*stage);
    const surge=Math.sin(Math.PI*rise);
    const foot=river?17:24;
    ground.fillStyle(0x10212a,.42*h).fillEllipse(0,foot,river?132:109,32);
    const size=river ? .665:.552;
    const buried=Math.round(278*(1-h));
    sprite.setFrame(variant+(shot>0?3:0))
      .setFlipX(p.x>actor.x).setAlpha(clamp(stage*4))
      .setScale(size).setCrop(0,0,320,320-buried);
    sprite.y=foot+buried*size;
    sprite.angle=reduced?0:(p.x>actor.x?1:-1)*5*Math.sin(Math.PI*shot/800);
    if(rise<.55){
      for(const side of [-1,1]){
        const x=side*9,y=-21-rise*34;
        ground.fillStyle(0xff7d19,.24).fillCircle(x,y,9);
        ground.fillStyle(0xffea91,.94).fillEllipse(x,y,8,4);
      }
    }
    if(river){
      for(let i=0;i<3;i++){
        const f=reduced ? .5:(t*.65+i/3)%1;
        ground.lineStyle(2,0xb3eeff,(1-f)*.68).strokeEllipse(0,foot,98+95*f,31+34*f);
      }
      if(!reduced)for(let i=0;i<36;i++){
        const f=(t*1.6+i*.618)%1;
        const x=(i%2?1:-1)*(27+(i*17%39)+f*7);
        const y=foot-(1-f*f)*92*h;
        spray.lineStyle(1+i%3,0xbfeeff,(.14+surge*.47)*(1-f)*h)
          .lineBetween(x,y,x+2,y+7+9*f);
        spray.fillStyle(0xe5ffff,.55*h).fillCircle(x,foot+Math.sin(i+f*6)*7,1+i%3);
      }
    }
    if(!reduced && surge>.01)for(let i=0;i<36;i++){
      const f=(t*1.3+i*.618)%1, x=(i%2?1:-1)*(20+f*(24+i%32));
      const y=foot+Math.cos(i)*12-(23+i%29)*4*f*(1-f);
      spray.fillStyle(river?0xc9f6ff:i%3?0x938473:0x584c42,surge*(1-f))
        .fillCircle(x,y,1+i%5);
    }
  }
  scene.events.on('update',animate);
  const detach=()=>{
    scene.events.off('update',animate);
    if(reveal.scene)reveal.destroy();
  };
  actor.once('destroy',detach);
  scene.events.once('shutdown',detach);
}

function facet(g,x,y,size,angle,palette,alpha=1) {
  const dx=Math.cos(angle)*size, dy=Math.sin(angle)*size;
  g.fillStyle(palette.dark,alpha).fillTriangle(x+dx,y+dy,x-dx,y-dy,x-dy*.39,y+dx*.39);
  g.fillStyle(palette.light,alpha).fillTriangle(x+dx,y+dy,x-dx,y-dy,x+dy*.36,y-dx*.36);
  g.lineStyle(1,0xffffff,alpha*.8).lineBetween(x+dx,y+dy,x,y);
}

function debris(g,p,t,c,count,radius,reverse=false) {
  if(t<0 || t>=1) return;
  const f=reverse?1-t:t;
  for(let i=0;i<count;i++){
    const theta=i*2.39996;
    const r=radius*f*(.35+(i%13)/19);
    const x=p.x+Math.cos(theta)*r;
    const y=p.y+Math.sin(theta)*r*.54-54*(1-f)-(40+i%8*9)*4*f*(1-f);
    facet(g,x,y,3+i%8,theta+f*6,c,clamp((1-f)*3));
  }
}

// A local sparring actor. All damage, barriers and frost are cosmetic.
export function installGuardian(scene) {
  northernEffects(scene);
  const c=scene.mapname===CROWN ? king : guardianReview(scene);
  if(!c)return;
  if(c.hdArt){
    const art=getHDArt(scene.textures,c,'hd');
    if(art)installGuardianDuel(scene,c,art);
    return;
  }
  if(!scene.textures.exists(key(c.theme)))return;
  if(c.boss)return installGuardianDuel(scene,c);
  const pos=scene.board.tileXYToWorldXY(c.gx,c.gy);
  const home={x:pos.x,y:pos.y+22};
  const reduced=scene.ember.gameManager.effectPreferences?.reducedMotion;
  const frost=c.theme==='frost';
  const shade=scene.add.graphics().setDepth(2);
  const body=scene.add.image(home.x,home.y,key(c.theme),0).setDepth(4).setOrigin(.5,.947);
  const fx=scene.add.graphics().setDepth(5);
  const label=scene.add.text(home.x,home.y-133,c.name,{
    fontFamily:'sans-serif',fontSize:'15px',color:frost?'#c2faff':'#f5d8ff',
    stroke:'#141226',strokeThickness:4
  }).setDepth(6).setOrigin(.5,1);
  label.setVisible(false);
  let previousTime=null;
  let elapsed=0,death=null,aim=null,landing=null,impact=null;
  const point=p=>({x:p.x,y:p.y});
  function defeat(player) {
    death={time:elapsed,source:point(player),target:point(body)};
  }
  scene.guardianTap=(pointer)=>{
    if(death || elapsed<3400) return false;
    const p=scene.cameras.main.getWorldPoint(pointer.x,pointer.y);
    if(Math.abs(p.x-body.x)>72 || p.y<body.y-140 || p.y>body.y+22) return false;
    defeat(scene.player.container);
    return true;
  };
  function tick(time) {
    const player=scene.player?.container;
    // Smoothed Phaser deltas can stretch the review on low-frame-rate displays.
    const now=Number.isFinite(time)?time:performance.now();
    const dt=previousTime===null?0:Math.max(0,now-previousTime);
    previousTime=now;
    if(!player?.active || scene.game.paused) return;
    elapsed+=Math.min(dt,500);
    const t=elapsed;
    fx.clear();
    shade.clear();
    if(!death && t>=13700) defeat(player);
    if(death) {
      const age=t-death.time, a=death.source, b=death.target;
      const f=clamp(age/530);
      if(f<1) {
        const x=mix(a.x,b.x,f),y=mix(a.y,b.y-53,f)-60*f*(1-f);
        fx.lineStyle(3,0xffe8a9,1).lineBetween(x,y,x+(a.x-b.x)*.13,y+(a.y-b.y+53)*.13);
        fx.fillStyle(0xffffff).fillCircle(x,y,4);
        return;
      }
      const shatter=(age-530)/1650;
      label.setVisible(false);
      body.setTintFill(0xffffff).setAlpha(clamp(1-shatter*5));
      if(!reduced) debris(fx,b,shatter,c,128,150);
      if(age>4200) {
        elapsed=0; death=aim=landing=impact=null;
        body.clearTint().setAlpha(1).setPosition(home.x,home.y).setFrame(0);
      }
      return;
    }

    const awake=clamp((t-2200)/1750);
    let pose=t<2940?0:t<3680?1:2;
    let x=home.x,y=home.y;
    const lift=reduced?0:Math.sin(t/370)*2.1;
    if(!reduced) debris(fx,home,(t-2200)/1600,c,32,119,true);
    if(t>=4650 && t<7100) {
      pose=5;
      const charge=clamp((t-4650)/1000);
      fx.fillStyle(c.light,.22).fillCircle(x-7,y-57,6+charge*25);
      if(t>=5650) {
        if(!aim) aim=point(player);
        const dx=aim.x-x, dy=aim.y-(y-55);
        const length=Math.hypot(dx,dy);
        for(let i=-1;i<=1;i++){
          const u=(t-5650-(i+1)*140)/1030;
          if(u<0 || u>1) continue;
          const arc=trajectory(frost?'spear':'stone',length,u,Math.atan2(dy,dx),reduced);
          const px=x+dx*u,py=y-55+dy*u-arc.lift+i*19*Math.sin(Math.PI*u);
          shade.fillStyle(0x151024,.32).fillEllipse(px,y+u*(aim.y+24-y),15,6);
          facet(fx,px,py,frost?18:13,arc.rotation,c);
        }
      }
    }
    if(aim && t>=6680 && t<8950){
      const u=(t-6680)/2270;
      const a=clamp((1-u)*4);
      shade.lineStyle(3,c.light,a).strokeEllipse(aim.x,aim.y+20,112,55);
      if(!reduced) debris(fx,aim,u*2,c,24,68);
      for(let i=0;i<7;i++){
        const angle=i*Math.PI/6;
        facet(fx,aim.x+Math.cos(angle)*54,aim.y+Math.sin(angle)*21+(frost?17:-6),
          (frost?10:29)*Math.min(1,u*6),frost?angle:-1.48,c,a);
      }
    }
    if(t>=8450 && t<12450){
      if(!landing){
        const d=Math.max(1,Math.hypot(player.x-x,player.y+24-y));
        const f=clamp((d-71)/d);
        landing={x:mix(x,player.x,f),y:mix(y,player.y+24,f)};
        impact={x:player.x,y:player.y+24};
      }
      const f=Math.min(clamp((t-8450)/1050),clamp((12450-t)/1100));
      x=mix(x,landing.x,f); y=mix(y,landing.y,f);
      pose=t<10000?3:t<11350?4:2;
      if(!reduced) y-=Math.sin(Math.PI*f)*41;
      if(t>=10000 && t<11350){
        const u=(t-10000)/1350;
        fx.lineStyle(4,c.light,1-u).strokeEllipse(impact.x,impact.y,165*u,80*u);
        if(!reduced) debris(fx,impact,u,c,35,90);
        for(let i=0;i<9;i++){
          const angle=i*.698;
          const r=65*Math.min(1,4*u);
          fx.lineStyle(2,c.light,1-u).lineBetween(impact.x,impact.y,impact.x+r*Math.cos(angle),impact.y+r*.56*Math.sin(angle));
        }
      }
    }
    shade.fillStyle(0x100824,.42).fillEllipse(x,landing && t>=8450 && t<12450 ? mix(home.y,landing.y,Math.min(clamp((t-8450)/1050),clamp((12450-t)/1100))) : y,100,28);
    shade.fillStyle(c.dark,.18*awake).fillEllipse(x,y,146,48);
    body.setPosition(x,y+lift*awake).setFrame(pose).setFlipX(player.x>x).setScale(.38+.098*awake);
    label.setVisible(awake===1).setPosition(x,y-139);
    if(awake===1 && pose===2 && !reduced){
      for(let i=0;i<5;i++){
        const angle=t/630+i*1.257;
        facet(fx,x+Math.cos(angle)*65,y-54+Math.sin(angle)*19,7,angle,c,.9);
      }
    }
  }
  scene.events.on('update',tick);
  scene.events.once('shutdown',()=>{
    scene.events.off('update',tick);
    scene.guardianTap=null;
  });
}

// A separate, opt-in encounter. Only the six poses and particle art are shared
// with the automatic guardian demonstration.
// Review-only trophy labels. No inventory or progression writes.
const trophies={
  'corsair-mimic':'False Doubloon',
  'crystal-boss':'Prism Bow',
  'frost-boss':'Rimeguard',
  'sentinel-boss':'Riverstone Keel',
  'rootwarden':'Briar Knot',
  'sun-guardian':'Sun Disc',
  'scree-eye':'Crag Boots',
  'drowned-frigate':'Ghost Anchor',
  'dune-bastion':'Sandglass'
};

const duelSounds={
  'corsair-mimic':['castle_door_lock_02','throwknife','bite','goliathtree'],
  'crystal-boss':['chink','throwknife','punch','chink'],
  'frost-boss':['chink','arrow','chink','flamestrike'],
  'sentinel-boss':['roar','smallcannon','cannon2','oceanlap'],
  rootwarden:['goliathtree','throwknife','goliathtree','punch'],
  'sun-guardian':['castle_door_lock_02','fireball','flamestrike','chink'],
  'scree-eye':['roar','throwknife','punch','goliathtree'],
  'drowned-frigate':['oceanlap','cannon1','cannon2','smallcannon'],
  'dune-bastion':['open_door_1','fireball','punch','castle_door_lock_02']
};

function installGuardianDuel(scene,c,art){
  const sound=key=>{
    const manager=scene.ember.gameManager;
    if(key && manager.soundEffects)manager.playSound({key});
  };
  const camera=scene.cameras.main;
  const at=(x,y)=>{
    const p=scene.board.tileXYToWorldXY(x,y);
    return {x:p.x,y:p.y};
  };
  const mimic=c.kind==='corsair-mimic';
  if(mimic && (scene.mapname!=='m12' || !scene.textures.exists('corsair-c0')))return;
  const naval=!!c.stages || c.kind==='drowned-frigate';
  const stages=c.stages || [[c.gx,c.gy]];
  let stage=0,home=at(c.gx,c.gy);
  const nextStage=()=>stage+1<stages.length;
  if(naval){
    const follow=()=>{
      const p=scene.player?.container;
      if(p?.active && p.boardedTransport?.active)p.boardedTransport.setPosition(p.x,p.y);
    };
    scene.events.on('postupdate',follow);
    scene.events.once('shutdown',()=>scene.events.off('postupdate',follow));
  }
  const reduced=scene.ember.gameManager.effectPreferences?.reducedMotion;
  const floor=scene.add.graphics().setDepth(2);
  const keep=c.kind==='dune-bastion' && getHDArt(scene.textures,{hdArt:'hd-expedition-desert_keep'},'hd');
  const facade=keep && scene.add.image(home.x,home.y+24,keep.key,keep.frames[0])
    .setOrigin(.5,.94).setDisplaySize(112,112).setDepth(3);
  const body=scene.add.image(home.x,home.y+24,art?.key || key(c.theme),art?.frames[0] || 0).setOrigin(.5,.947).setDepth(4);
  // Pure scenery, never registered as a collectible or board object.
  const bait=mimic && scene.add.image(home.x,home.y,'corsair-c0').setScale(.075*chestArtScale('corsair')).setDepth(4);
  if(bait || c.forest)body.setVisible(false);
  const fx=scene.add.graphics().setDepth(5);
  const text=(color,size)=>scene.add.text(0,0,'',{fontFamily:'sans-serif',fontSize:size+'px',
    fontStyle:'bold',color,stroke:'#100b1e',strokeThickness:5,align:'center'}).setOrigin(.5).setDepth(6);
  const title=text('#fbe7ff',17);
  const hint=text('#ffdf92',16);
  const guard=text('#ffffff',15);
  const zoom=camera.zoom;
  const fit=()=>camera.setZoom(Math.min(zoom,camera.height/480,camera.width/660));
  if(c!==king){
    fit();
    scene.scale.on('resize',fit);
  }
  let d=crystalDuel(c),last=null,origin=null,foot=home,interval=960;
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const done=()=>d.phase==='won'||d.phase==='lost';
  scene.guardianTap=pointer=>{
    const player=scene.player?.container;
    if(!player?.active || scene.game.paused)return true;
    const p=camera.getWorldPoint(pointer.x,pointer.y);
    if(c===king && (d.phase==='ready' || done() || !scene.lastSeenTiles?.has(c.gx+'_'+c.gy)))return false;
    if(done()){
      if(d.phase==='won' && nextStage())return true;
      if(d.age>1500){
        stage=0;
        home=at(c.gx,c.gy);
        d=crystalDuel(c);
        foot=home;
        last=null;
      }
      return true;
    }
    if(mimic && d.phase==='ready' && distance(p,home)<22)return true;
    if(!((mimic || c.forest) && d.phase==='ready') && Math.abs(p.x-foot.x)<(c.forest?46:76) && p.y>foot.y-(c.forest?79:162) && p.y<foot.y+35){
      const before=d.shot;
      strike(d,distance(player,foot));
      if(!before && d.shot){
        sound(naval?'smallcannon':d.shot.melee?'sword_miss':'arrow');
        interval=d.cooldown;
        origin={x:player.x,y:player.y-12};
      }
      return true;
    }
    if(c===king)return false;
    if(!d.rooted)step(player,p,false);
    return true;
  };
  function step(player,p,forced){
    const move=player.moveToObject;
    if(!move || move.isRunning || distance(p,player)<22)return true;
    const tile=player.rexChess.tileXYZ;
    let best=null,score=-Infinity;
    for(let x=tile.x-1;x<=tile.x+1;x++){
      for(let y=tile.y-1;y<=tile.y+1;y++){
        const data=scene.mapData.sceneTiles[y]?.[x];
        if(!data || !scene.board.areNeighbors(tile,{x,y}))continue;
        if(forced && (data.spcl || !(data.tF & (naval?1:2)) ||
          !scene.lastSeenTiles?.has(x+'_'+y) || scene.board.tileXYToChessArray(x,y).some(actor=>actor.rexChess?.blocker)))continue;
        const center=at(x,y);
        if(distance(center,home)<36)continue;
        const dot=((center.x-player.x)*(p.x-player.x)+(center.y-player.y)*(p.y-player.y))/distance(center,player);
        if(dot>score){best={x,y};score=dot;}
      }
    }
    if(best && score>0)move.moveTo(best.x,best.y);
  }
  function tick(time){
    const p=scene.player?.container;
    const dt=last===null?0:Math.min(250,Math.max(0,time-last));
    last=time;
    if(!p?.active || scene.game.paused)return;
    if(d.phase==='won' && nextStage() && d.age>=1100){
      const hearts=d.hearts;
      stage++;
      home=at(...stages[stage].slice(0,2));
      foot=home;
      d=crystalDuel(c);
      d.hearts=hearts;
    }
    const [gx,gy,variant]=stages[stage];
    // lastSeenTiles is the current field of view. Explored tiles alone do not count.
    const previous=d.phase;
    const inSight=scene.lastSeenTiles?.has(`${gx}_${gy}`);
    if(c.forest){
      body.setVisible(!!inSight);
      if(c===king && done() && d.age>1600){
        body.setVisible(false);
        floor.clear();
        fx.clear();
        for(const label of [title,guard,hint])label.setVisible(false);
        return;
      }
      if(!inSight && !done()){
        if(d.phase!=='ready'){
          const {hp,hearts}=d;
          d=Object.assign(crystalDuel(c),{hp,hearts});
        }
        foot=home;
        floor.clear();
        fx.clear();
        for(const label of [title,guard,hint])label.setVisible(false);
        return;
      }
    }
    advanceDuel(d,dt,p,home,inSight);
    const {phase,age,target,volley}=d;
    if(previous!==phase){
      const cues=c.sounds || duelSounds[c.kind];
      if(phase==='rise')sound(cues[0]);
      if(phase==='warn')sound(cues[volley?1:2]);
      if(phase==='impact' && d.hit){
        sound('punch');
        if(volley && mimic)step(p,home,true);
        if(!volley && c.kind==='drowned-frigate')step(p,home,true);
        if(!volley && (c.stages || c.kind==='scree-eye' || c.kind==='dune-bastion')){
          step(p,{x:2*p.x-home.x,y:2*p.y-home.y},true);
        }
      }
      if(phase==='won')sound(cues[3]);
    }
    const warning=phase==='warn',impact=phase==='impact',won=phase==='won';
    const wake=phase==='ready'?0:phase==='rise'?clamp(age/1500):1;
    const charge=warning?age/d.windup:0;
    const blast=impact?age/850:0;
    fx.clear();
    floor.clear();
    let pose=wake<.4?0:wake<1?1:2;
    foot=home;
    if(warning || impact){
      const color=c.kind==='wisp' && warning && charge<.45?c.light:d.enraged?0xff614e:0xffac50;
      const x=target.x,y=target.y+21;
      if(warning){
        if(d.innerRadius){
          floor.lineStyle(d.radius-d.innerRadius,color,.18).strokeCircle(x,y,(d.radius+d.innerRadius)/2);
          floor.lineStyle(2,0xb8f790,1).strokeCircle(x,y,d.innerRadius);
        }else floor.fillStyle(color,.18).fillCircle(x,y,d.radius);
        floor.lineStyle(2,color,1).strokeCircle(x,y,d.radius);
        floor.lineStyle(3,0xfff0ba,.9).strokeCircle(x,y,d.radius*(1-charge)+(d.innerRadius||0)*charge);
      }else{
        fx.lineStyle(4,c.light,1-blast).strokeCircle(x,y,d.radius*clamp(blast*3));
        if(!reduced)debris(fx,{x,y},blast,c,28,d.radius);
      }
      if(c.forest){
        if(c.kind==='wisp'){
          pose=warning && charge<.75?2:3;
          const u=warning?clamp((charge-.45)/.55):1;
          const tx=mix(home.x,x,u),ty=mix(home.y-50,y,u);
          for(let i=0;i<5;i++){
            const theta=(reduced?0:time/220)+i*2*Math.PI/5;
            const r=(1-u)*21+3;
            fx.fillStyle(c.light,warning ? .8:1-blast).fillCircle(tx+r*Math.cos(theta),ty+r*Math.sin(theta),3);
          }
          fx.fillStyle(0xffe781,warning?1:1-blast).fillCircle(tx,ty,6);
        }else if(c.kind==='morel'){
          pose=warning && charge<.8?2:3;
          const r=d.innerRadius||0;
          for(let i=0;i<24;i++){
            const a=i*2.4+(reduced?0:charge);
            const radius=r+(d.radius-r)*(i%7+1)/8;
            fx.fillStyle(c.light,warning ? .7:1-blast).fillCircle(x+radius*Math.cos(a),
              y+radius*Math.sin(a)-(impact&&!reduced?blast*28:0),2+i%3);
          }
        }else if(c.kind==='thornwolf' || (c===king && volley)){
          const u=warning?clamp((charge-.62)/.38):1-clamp(blast/.65);
          const stride=reduced?0:u*clamp(1-36/Math.max(1,distance(home,target)));
          foot={x:mix(home.x,target.x,stride),y:mix(home.y,target.y,stride)};
          pose=u>.36?3:2;
          if(!reduced)foot.y-=Math.sin(u*Math.PI)*23;
        }
      }else if(mimic && volley){
        const reach=warning?clamp((charge-.6)/.4):1-clamp(blast*3);
        if(reach>0){
          const tx=mix(home.x,x,reach),ty=mix(home.y-26,y,reach);
          fx.lineStyle(9,0x702653,1).lineBetween(home.x,home.y-26,tx,ty);
          fx.lineStyle(4,0xe07594,1).lineBetween(home.x,home.y-28,tx,ty-2);
        }
      }else if(art){
        pose=warning?3:4;
        regionalAttack(fx,c,home,{x,y},d,warning?charge:blast,warning,reduced);
      }else if(volley){
        pose=5;
        for(let i=-1;i<=1;i++){
          const u=clamp((charge-.24-.06*Math.abs(i))/.7);
          if(warning){
            const dx=mix(home.x+i*28,x,u);
            const dy=mix(home.y-58,y,u)-(reduced?0:Math.sin(Math.PI*u)*51);
            facet(fx,dx,dy,17,Math.atan2(y-home.y+58,x-home.x),c);
          }
        }
      }else{
        const f=warning?clamp((charge-.52)/.48):1-clamp((blast-.32)/.68);
        const step=f*clamp(1-62/Math.max(1,distance(home,target)));
        foot={x:mix(home.x,target.x,step),y:mix(home.y,target.y,step)};
        pose=warning?3:4;
      }
    }
    const {x,y}=foot;
    if(c.forest && !won)floor.fillStyle(0x111b11,.34).fillEllipse(x,y+15,61,16);
    else if(!won && (!(c.stages || mimic) || wake))floor.fillStyle(0x110c1e,.48).fillEllipse(x,y+20,125,32);
    if(c.forest){
      if(!reduced && phase==='rest' && c.kind!=='wisp'){
        const breath=Math.sin(age*Math.PI/1100);
        if(c.kind==='morel'){
          for(let i=-1;i<=1;i++)fx.fillStyle(c.light,breath*.65).fillCircle(x+22*i,y-51-breath*(12+i*5),2);
        }else{
          fx.fillStyle(c.light,breath*.7).fillEllipse(x,y+15,54,4);
        }
      }
      const frame=won?(age<380?4:5):phase==='ready'||(phase==='rise' && wake<.33)?0:
        warning||impact?pose:1;
      const hover=c.kind==='wisp' && wake && !won ? 17+(reduced?0:5*Math.sin(time/280)):0;
      body.clearTint().setFrame(frame).setPosition(x,y+16-hover).setScale(c===king ? .49 : .36)
        .setFlipX(p.x<x).setAlpha(won?clamp((1550-age)/620):1);
    }else if(mimic){
      const asleep=phase==='ready';
      bait.setVisible(asleep);
      const frame=won?(age<400?4:5):phase==='rise'?(wake<.42?0:1):
        warning?(charge<.75?2:3):impact?(volley?3:2):1;
      const size=phase==='rise' && !reduced?mix(.25,.48,clamp(wake*1.7)):.48;
      body.clearTint().setVisible(!asleep).setPosition(x,y+14).setFrame(frame)
        .setScale(size).setFlipX(p.x>x).setAlpha(won?clamp((1600-age)/600):1);
    }else if(c.stages){
      const h=reduced?Number(wake>0):wake;
      const cover=Math.round(280*(1-h));
      body.clearTint().setPosition(x,y+24+cover*.55).setScale(.55)
        .setFrame(variant+(warning||impact?3:0)).setCrop(0,0,320,320-cover)
        .setFlipX(p.x>x).setAlpha(won?clamp(1-age/550):clamp(h*4));
    }else if(art){
      const frame=pose===3?1:pose===4?art.frames.length-1:0;
      body.clearTint().setFrame(art.frames[frame]).setPosition(x,y+24)
        .setDisplaySize(155,155).setFlipX(p.x>x).setAlpha(won?clamp(1-age/350):wake);
      if(facade)facade.setAlpha(1-wake);
      if(wake<1)regionalRest(floor,c,x,y+20,1-wake);
    }else body.clearTint().setPosition(x,y+24).setFrame(pose).setScale(.43+.13*wake)
      .setFlipX(p.x>x).setAlpha(won?clamp(1-age/240):1);
    if(!reduced && art){
      const fall=won?clamp(age/350):0;
      const direction=p.x>x?1:-1;
      const sway=c.kind==='drowned-frigate'?Math.sin(time/450)*3:0;
      body.setAngle(sway+direction*(won?fall*(naval?17:45):warning?charge*-7:0));
      body.y+=fall*(naval?62:25)+(1-wake)*32;
    }
    if(d.flash && !reduced)body.setTintFill(0xffedfc);
    else if(d.enraged)body.setTint(0xffadba);
    else if(facade)body.setTint(0xffcf8b);
    if(!reduced){
      if(phase==='rise' || won){
        const progress=won?age/1200:wake;
        if(!art && !c.stages && !mimic && !c.forest)debris(fx,body,progress,c,won?110:40,135,!won);
        else if(!mimic && !c.forest)transitionEffect(fx,c,x,y,progress,won);
      }
    }
    if(d.shot){
      const u=d.shot.age/d.shot.duration;
      const tx=mix(origin.x,x,u),ty=mix(origin.y,y-47,u);
      if(d.shot.melee){
        fx.lineStyle(5,0xffdf90,1).lineBetween(x-43,y-78,x-43+86*u,y-78+71*u);
      }else{
        fx.lineStyle(3,0xffdc83,.9).lineBetween(tx,ty,mix(origin.x,x,u-.14),mix(origin.y,y-47,u-.14));
        fx.fillStyle(0xffffff).fillCircle(tx,ty,5);
      }
    }
    const waiting=phase==='ready';
    title.setPosition(x,y-(c.forest?112:151)).setVisible(!waiting && !done())
      .setText(c.name+(c.stages?' '+(stage+1)+'/3':'')+(d.enraged?'  •  Fury':''));
    if(!waiting && !done()){
      fx.fillStyle(0x160e22,1).fillRect(x-74,y-(c.forest?100:139),148,10);
      fx.fillStyle(d.enraged?0xff6857:c.attacks?c.light:0xdb82ff,1).fillRect(x-72,y-(c.forest?98:137),144*d.hp/(c.hp ?? (c.stages?45:120)),6);
    }
    const range=distance(p,foot);
    if(d.rooted>0){
      for(let i=0;i<3;i++)fx.lineStyle(4,c.dark,1).strokeEllipse(p.x,p.y+12-i*6,48-i*4,16);
    }
    if(d.frozen>0){
      for(let i=-2;i<=2;i++)facet(fx,p.x+i*12,p.y+12,10+4*(i%2===0),-1.5,c,clamp(d.frozen/300));
    }
    const action=d.frozen?'Frozen':range>315?'Move closer':naval?(range<=98?'Ram':'Cannon'):range<=98?'Blade':'Bow';
    guard.setVisible(!waiting && !done()).setPosition(p.x,p.y+49)
      .setColor(d.hurt?'#ff897e':'#fff4d3').setText('♥ '+d.hearts+' / 4   '+action);
    if(!waiting && !done()){
      fx.fillStyle(0x120e19,1).fillRect(p.x-43,p.y+61,86,6);
      fx.fillStyle(0x86e6db,1).fillRect(p.x-42,p.y+62,84*(1-d.cooldown/interval),4);
    }
    const message=won && nextStage()?'Sentinel down  •  Sail east':done()?(won?'Victory  •  '+(c.trophy || trophies[c.kind]):'Defeated')+(c!==king && age>1500?'\nTap to retry':''):
      waiting?(stage===1?'Sail northeast':stage===2?'Sail southeast':''):d.rooted?'Entangled  •  You can still attack':d.frozen?'Weapon frozen  •  Keep moving':phase==='rise'?(c.attacks?'Awakening…':'Wait for the crown to rise'):
      warning && c.kind==='wisp' && charge<.45?'Tracking  •  Wait for orange':
      warning && d.innerRadius?'Fairy ring  •  Stay in the green center':
      warning?(c.attacks?c.attacks[volley?0:1]+'  •  Dodge':volley?'Shard volley  •  Dodge':'Ground slam  •  Move clear'):
      impact?(d.hit?'Hit!':'Clear'):naval?'Tap ship to fire  •  Water to sail':'Tap boss to attack  •  Floor to step';
    hint.setVisible(!waiting || stage>0).setText(message).setPosition(p.x,p.y+(done()?60:83));
  }
  scene.events.on('update',tick);
  scene.events.once('shutdown',()=>{
    scene.events.off('update',tick);
    scene.scale.off('resize',fit);
    scene.guardianTap=null;
  });
}

function regionalRest(g,c,x,y,a){
  if(c.kind==="sun-guardian"){
    for(let i=0;i<3;i++){
      g.fillStyle(0x84542b,a).fillRect(x-38+i*6,y-10-i*8,76-i*12,11);
      g.fillStyle(0xd6ac62,a).fillRect(x-38+i*6,y-10-i*8,76-i*12,4);
    }
    g.fillStyle(0x453735,a).fillCircle(x,y-54,31);
    g.lineStyle(5,0xd4a352,a).strokeCircle(x,y-54,28);
    for(let i=0;i<12;i++){
      const r=i*Math.PI/6;
      facet(g,x+18*Math.cos(r),y-54+18*Math.sin(r),6,r,c,a);
    }
    g.fillStyle(0xd5a34e,a).fillCircle(x,y-54,9);
    return;
  }
  if(c.kind==="scree-eye"){
    for(const [dx,h,w] of [[16,86,42],[-20,54,33],[38,38,24],[-44,25,16]]){
      g.fillStyle(0x514942,a).fillTriangle(x+dx-w,y,x+dx,y-h,x+dx+w,y);
      g.fillStyle(0x9c8873,a).fillTriangle(x+dx-w,y,x+dx,y-h,x+dx-6,y-9);
      g.fillStyle(0xcdbda4,a).fillTriangle(x+dx-w*.44,y-h*.6,x+dx,y-h,x+dx+7,y-h*.7);
    }
    return;
  }
  if(c.kind==="drowned-frigate"){
    g.lineStyle(2,0xb5f9e8,a*.6).strokeEllipse(x,y,123,24);
    for(let i=-3;i<=3;i++){
      const u=x+i*14,v=y-Math.abs(i)*3;
      g.lineStyle(7,0x513827,a).lineBetween(u-9,v,u+12,v-4);
      g.lineStyle(2,0xb18657,a).lineBetween(u-9,v-3,u+12,v-7);
    }
    g.lineStyle(6,0x613f2b,a).lineBetween(x+12,y,x-26,y-58);
    g.fillStyle(0xc2b99a,a*.84).fillTriangle(x-22,y-50,x+18,y-17,x-5,y-22);
    return;
  }
  if(c.kind==="dune-bastion"){
    g.fillStyle(0xbe8348,.35*a).fillEllipse(x,y,115,23);
    return;
  }
  // ROOTS
  for(let i=0;i<7;i++){
    const dx=(i-3)*13;
    g.fillStyle(i%2?0x444939:0x545b46,a).fillEllipse(x+dx,y-17+Math.abs(dx)*.3,35,39-Math.abs(dx)*.5);
    g.fillStyle(i%2?0x638036:0x83944a,a).fillEllipse(x+dx-2,y-32+Math.abs(dx)*.5,29,11);
    const end=x+dx*1.7;
    g.lineStyle(6,c.dark,a).lineBetween(x+dx,y-23,end,y+6);
    g.lineStyle(2,0xc79e62,a).lineBetween(x+dx-2,y-23,end,y+6);
  }
}

function regionalAttack(g,c,home,p,d,t,warn,reduced){
  const a=warn?1:1-t;
  const f=warn&&!reduced?t:1;
  const {x,y}=p;
  if(c.kind==="sun-guardian"){
    if(d.volley){
      const u=mix(home.x,x,f),v=mix(home.y-75,y,f);
      g.lineStyle(9,c.dark,.6*a).lineBetween(home.x,home.y-75,u,v);
      g.lineStyle(3,c.light,a).lineBetween(home.x,home.y-75,u,v);
      g.fillStyle(0xfff7c2,a).fillCircle(u,v,7);
    }else{
      const radius=d.radius*(1-.8*f);
      g.fillStyle(0x251632,.45*a).fillCircle(x,y,radius);
      g.lineStyle(5,c.light,a).strokeCircle(x,y,radius);
    }
    return;
  }
  if(c.kind==="scree-eye"){
    const n=d.volley?5:1;
    for(let i=0;i<n;i++){
      const u=clamp(f*(1+i*.08)-i*.08);
      const dx=mix(home.x,x+(i-(n-1)/2)*17,u);
      const dy=mix(home.y-68,y,u)-(reduced?0:Math.sin(u*Math.PI)*92);
      const r=d.volley?8:25;
      g.fillStyle(c.dark,a).fillCircle(dx,dy,r);
      g.fillStyle(c.light,a).fillTriangle(dx-r,dy,dx,dy-r,dx+r*.5,dy-r*.4);
    }
    return;
  }
  if(c.kind==="drowned-frigate"){
    if(d.volley){
      for(let i=-1;i<=1;i++){
        const u=mix(home.x,x+i*24,f),v=mix(home.y-30,y,f);
        g.fillStyle(c.light,a*.35).fillCircle(u,v,13);
        g.fillStyle(c.dark,a).fillCircle(u,v,7);
      }
    }else{
      for(let i=0;i<22;i++){
        const theta=i*.54+f*5,r=4+i*3;
        facet(g,x+r*Math.cos(theta),y+r*Math.sin(theta),7,theta+1.57,c,a);
      }
    }
    return;
  }
  if(c.kind==="dune-bastion"){
    if(d.volley){
      for(let i=0;i<10;i++){
        const u=clamp(f-i*.038);
        facet(g,mix(home.x,x,u),mix(home.y-46,y,u),13-i,Math.atan2(y-home.y+46,x-home.x),c,a);
      }
    }else{
      for(let i=0;i<3;i++){
        g.lineStyle(4-i,c.light,a*.8).strokeCircle(x,y,Math.max(1,d.radius*f-i*13));
      }
    }
    return;
  }
  // ROOT STRIKE
  for(let i=0;i<9;i++){
    const theta=i*2*Math.PI/9;
    const dx=Math.cos(theta)*d.radius,dy=Math.sin(theta)*d.radius;
    const u=x+dx*(1-f),v=y+dy*(1-f);
    g.lineStyle(5,c.dark,a).lineBetween(x+dx,y+dy,u,v);
    g.lineStyle(2,c.light,a).lineBetween(x+dx,y+dy-2,u,v-2);
    facet(g,u,v,8,theta,c,a);
  }
}

function transitionEffect(g,c,x,y,t,fall){
  if(t>=1)return;
  const alpha=Math.sin(t*Math.PI);
  const water=c.stages || c.kind==='drowned-frigate';
  const sun=c.kind==='sun-guardian';
  if(water)g.lineStyle(3,c.light,alpha).strokeEllipse(x,y+18,170*t+35,14+42*t);
  for(let i=0;i<24;i++){
    const theta=i*2.4,r=15+(i%6)*12;
    const u=x+Math.cos(theta)*r*(fall?1+t:1-t*.6);
    const v=y+16-(fall?1-t:t)*(32+(i%7)*17);
    if(sun){
      const size=fall?96*t:88*(1-t);
      facet(g,x+Math.cos(theta)*size,y-55+Math.sin(theta)*size,11,theta,c,alpha);
    }else if(water){
      g.fillStyle(c.light,alpha).fillEllipse(u,y+15-Math.sin(t*Math.PI)*r,4,9);
    }else if(c.kind==='rootwarden'){
      facet(g,u,v,8,theta+t*5,c,alpha);
    }else{
      const size=c.kind==='scree-eye'?7:3;
      g.fillStyle(i%2?c.light:c.dark,alpha).fillRect(u,v,size,size);
    }
  }
}
