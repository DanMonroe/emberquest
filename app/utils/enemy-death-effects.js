import { motionSheet } from './creature-motion';
import { sceneReviewCombat } from './review-combat';

// Effects are display-only; no rexBoard object, physics body, loot or collision.
export function deathStyle(config={}) {
  const id=(config.hdArt || config.name || '').toLowerCase();
  if (/ghost-ship|expedition-pirate/.test(id)) return 'ship';
  if (/dustdevil/.test(id)) return 'sand';
  if (/keep/.test(id)) return 'rubble';
  if (/skeleton/.test(id)) return 'bones';
  if (/fireghost|firewisp|demon|fireslicer|hellhound|flapper|blasphemist/.test(id)) return 'embers';
  if (/eyestalk|ghost|wraith|shadow|lich/.test(id)) return 'mist';
  if (/wose|vine-beast/.test(id)) return 'wood';
  if (/icecrab|ice.elemental|frost.elemental/.test(id)) return 'ice';
  if (/merfolk|kraken|piranha|cuttlefish|elemental.wave|sea.serpent|shark/.test(id)) return 'water';
  if (/golem|mudcrawler/.test(id)) return 'rubble';
  return 'fall';
}
export const DEATH_DURATION = 1150;
const REVIEW_DURATION = 2200;

// Render at the enemy's last world location, using its actual current frame
// and world scale. In particular, a large enemy remains a large death effect.
export function playEnemyDeath(enemy, scene) {
  const src=enemy.phaserAgentSprite;
  if (!enemy.visible || scene.ember.debug?.art==='classic' || !src?.frame || enemy.alpha<=0) return false;
  const tile=enemy.rexChess?.tileXYZ;
  if (!tile) return false;
  const position={x:tile.x,y:tile.y};
  const style=deathStyle(enemy.config);
  const duration=sceneReviewCombat(scene) ? REVIEW_DURATION : DEATH_DURATION;
  const reduced=scene.ember.gameManager.effectPreferences?.reducedMotion;
  const ms=reduced ? 280 : duration;
  let root;
  let updateVisibility;
  const cleanup=()=>{
    if (updateVisibility) scene.events.off('update',updateVisibility);
    if (root?.scene) root.destroy();
  };
  try {
    const m=src.getWorldTransformMatrix();
    const sx=m.scaleX, sy=m.scaleY;
    const unit=Math.max(0.7,Math.min(2.0,src.frame.realHeight*Math.abs(sy)/72));
    root=scene.add.container(m.tx,m.ty).setDepth(scene.ember.constants.TILEZ_AGENTS);
    const makeImage=(key=src.texture.key,frame=src.frame.name)=>{
      const im=scene.add.image(0,0,key,frame).setOrigin(src.originX,src.originY)
        .setScale(sx,sy).setRotation(m.rotation).setFlip(src.flipX,src.flipY);
      root.add(im);
      return im;
    };
    const tween=(targets,props)=>scene.tweens.add({targets,...props});
    const particle=(x,y,shape,color,size,tx,ty,turn,delay=0)=>{
      const g=scene.add.graphics({x:x*unit,y:y*unit});
      root.add(g);
      g.fillStyle(color,0.92);
      if(shape==='bone'){
        g.fillRoundedRect(-size,-size*.23,size*2,size*.46,size*.16);
        for(const side of [-1,1]){
          g.fillCircle(side*size,-size*.25,size*.36);g.fillCircle(side*size,size*.25,size*.36);
        }
      }else if(shape==='shard'){
        g.fillTriangle(-size,size*.7,size*.7,size*.4,size*.1,-size);
        g.lineStyle(1,0xf0ffff,0.75);g.lineBetween(-size,size*.7,size*.1,-size);
      }else if(shape==='leaf'){
        g.fillEllipse(0,0,size*2,size*.9);
        g.lineStyle(1,0x313823,0.65);g.lineBetween(-size*.7,0,size*.7,0);
      }else if(shape==='mist'){
        g.fillStyle(color,.10);g.fillCircle(0,0,size*1.6);
        g.fillStyle(color,.16);g.fillCircle(0,0,size);
      }else{
        g.fillCircle(0,0,size);
      }
      g.angle=turn*.2;
      tween(g,{x:tx*unit,y:ty*unit,angle:turn,alpha:shape==='bone'?.9:0,scale:shape==='mist'?2.2:0.75,
        ease:'Cubic.Out',duration:ms*.72,delay:ms*delay});
      if(shape==='bone') tween(g,{alpha:0,duration:ms*.25,delay:ms*.72});
      return g;
    };
    const burst=(count,shape,colors,range,lift)=>{
      for(let i=0;i<count;i++){
        const a=i*2.399963, r=range*(.45+.55*(i%4)/3);
        particle(Math.cos(a)*5,6+Math.sin(a)*6,shape,colors[i%colors.length],
          shape==='mist'?6+i%3:2+i%3,Math.cos(a)*r,10+Math.sin(a)*r*.55-lift,
          (i%2?1:-1)*(70+i*19),i%3*.025);
      }
    };
    const ring=(color,delay=0)=>{
      const g=scene.add.graphics({x:0,y:15*unit});
      g.lineStyle(1.5,color,.75);g.strokeEllipse(0,0,27*unit,12*unit);
      root.add(g);
      tween(g,{scale:2.5,alpha:0,duration:ms*.65,delay:ms*delay,ease:'Sine.Out'});
    };
    const sheet=motionSheet(enemy);
    if (reduced) {
      tween(makeImage(),{alpha:0,duration:ms*.9});
    } else if(sheet){
      const im=makeImage(sheet,4);
      scene.time.delayedCall(ms*.28,()=>{
        if(im.scene)im.setFrame(5);
      });
      tween(im,{alpha:0,duration:ms*.32,delay:ms*.65});
      burst(6,'dot',[0xb7a178,0x745239],16,-4);
    } else if(enemy.config.hdArt==='hd-volcanic-elemental-fireghost' && enemy.hdEnemyArt){
      // Keep the authored six-frame fade alive after the real actor leaves the board.
      const death=enemy.config.animeframes.death;
      const im=makeImage(enemy.hdEnemyArt.key,death.prefix+death.start+'.png');
      for(let i=death.start+1;i<=death.end;i++){
        scene.time.delayedCall((i-death.start)*1000/death.rate,()=>{
          if(im.scene)im.setFrame(death.prefix+i+'.png');
        });
      }
      burst(18,'dot',[0xffd557,0xff773b,0xffefc5],29,28);
      tween(im,{alpha:0,delay:ms*.7,duration:ms*.25});
    } else if(style==='ship'){
      const hull=makeImage();
      tween(hull,{angle:src.flipX?-19:19,y:22*unit,duration:ms*.8,ease:'Quad.In'});
      tween(hull,{alpha:0,delay:ms*.43,duration:ms*.5});
      burst(16,'dot',[0x97dbea,0xedffff,0x5187a0],31,-11);
      burst(7,'shard',[0x996037,0x59432c],23,-6);
    } else if(style==='sand'){
      const vortex=makeImage();
      tween(vortex,{y:-16*unit,alpha:0,duration:ms*.7});
      burst(23,'dot',[0x97623f,0xd9ac71,0xffdd96],37,-24);
    } else if(style==='bones' && enemy.hdEnemyArt?.key==='hd-icewilde-undead-1') {
      // Anatomical pieces of the existing 288px skeleton: axe, skull,
      // shoulders/torso, left boot and right boot, then a fading bone pile.
      const key=enemy.hdEnemyArt.key, frame=enemy.hdEnemyArt.frames[0];
      const pieces=[
        [24,49,94,126,-24,11,-55],
        [118,49,74,63,5,16,80],
        [118,112,96,65,8,15,57],
        [68,175,75,79,-16,0,-62],
        [143,177,71,75,20,1,48]
      ];
      for(let i=0;i<pieces.length;i++){
        const [x,y,w,h,dx,dy,angle]=pieces[i];
        const im=makeImage(key,frame).setCrop(x,y,w,h);
        tween(im,{x:dx*unit,y:dy*unit,angle,scaleX:sx*.78,scaleY:sy*.42,
          duration:ms*.48,ease:'Cubic.Out'});
        tween(im,{alpha:0,duration:ms*.40,delay:ms*.58});
      }
      burst(9,'bone',[0xe2d7b5,0xc9b997,0xf5e6c8],23,-8);
    } else {
      const im=makeImage();
      if(style==='mist'){
        tween(im,{y:-28*unit,scaleX:sx*1.12,scaleY:sy*1.22,alpha:0,duration:ms*.76,ease:'Sine.Out'});
        burst(13,'mist',[0x9ccacc,0xcbe3de,0x789caf],22,22);
      } else if(style==='embers'){
        im.setTint(0xffb06d);
        tween(im,{scaleX:sx*.5,scaleY:sy*.3,y:13*unit,alpha:0,duration:ms*.64,ease:'Cubic.In'});
        burst(18,'dot',[0xffc451,0xed6a28,0xad3c20,0x786058],34,26);
      } else if(style==='ice'){
        tween(im,{alpha:0,scaleX:sx*.8,scaleY:sy*.55,duration:ms*.24,ease:'Cubic.Out'});
        burst(15,'shard',[0xceeffe,0x94cbdc,0x699db9],31,-2);
      } else if(style==='water'){
        tween(im,{y:16*unit,scaleY:sy*.24,alpha:0,duration:ms*.7,ease:'Sine.In'});
        ring(0xaad4d9);ring(0x7ea8ba,.17);
        burst(10,'dot',[0x9bc9d2,0xcbe8e9,0x477f98],24,0);
      } else if(style==='wood'){
        tween(im,{angle:-77,x:-11*unit,y:12*unit,scaleY:sy*.75,duration:ms*.47,ease:'Cubic.In'});
        tween(im,{alpha:0,duration:ms*.38,delay:ms*.56});
        burst(14,'leaf',[0x899369,0x485c3b,0x8d7146,0x53402e],28,-1);
      } else if(style==='rubble'){
        tween(im,{y:12*unit,scaleY:sy*.25,alpha:0,duration:ms*.52,ease:'Cubic.In'});
        burst(14,'shard',[0x887963,0x665d50,0xbaaa8b],24,-3);
      } else if(style==='bones'){
        tween(im,{angle:70,y:11*unit,scaleY:sy*.4,alpha:0,duration:ms*.6});
        burst(9,'bone',[0xe2d7b5,0xc9b997],24,-4);
      } else {
        tween(im,{angle:68,x:9*unit,y:12*unit,scaleY:sy*.65,duration:ms*.48,ease:'Cubic.In'});
        tween(im,{alpha:0,duration:ms*.36,delay:ms*.58});
        burst(6,'dot',[0x9f8a6b,0x6d6455],15,-3);
      }
    }
    // Respect changing LOS while the player moves, even though the ghost
    // display object deliberately isn't registered as a game-board agent.
    updateVisibility=()=>{
      const p=scene.ember.playerContainer;
      root.setVisible(!!p?.fov?.isInLOS(position,p.visiblePoints));
    };
    scene.events.on('update',updateVisibility);
    root.once('destroy',()=>scene.events.off('update',updateVisibility));
    scene.time.delayedCall(ms+40,cleanup);
    return true;
  }catch(error){
    cleanup();
    console.warn('Death effect unavailable; using normal removal',error);
    return false;
  }
}
