import { isGroundsWater } from './grounds-art';

export function isShipCannon(weapon) {
  return [5100,5300,5301,5302,5303].includes(Number(weapon?.id));
}

// Keep the arcade body on its original trajectory. Only its drawing rises.
export function flightPoint(start, end, progress, reduced=false) {
  const t=Math.min(1,Math.max(0,progress));
  const dx=end.x-start.x, dy=end.y-start.y;
  const lift=reduced ? 0 : Math.min(62,Math.hypot(dx,dy)*0.39)*4*t*(1-t);
  return {x:start.x+dx*t,y:start.y+dy*t-lift,lift};
}

function waterAt(scene,x,y) {
  const p=scene.board.worldXYToTileXY(x,y,true);
  return !!p && isGroundsWater(scene.data.get('tileAttributes')?.[p.y]?.[p.x]?.w);
}

function drawn(scene,x,y) {
  const p=scene.board.worldXYToTileXY(x,y,true);
  return !!p && (scene.lastSeenTiles?.has(p.x+'_'+p.y) || scene.cannonReviewShip?.active);
}

export function burst(g,kind,t,reduced) {
  g.clear();
  const a=1-t, splash=kind==='splash', dust=kind==='dust', fire=kind==='hit';
  const primary=splash?0xc7fbff:dust?0xe5bf87:0xffad32;
  const radius=fire?48:splash?33:24;
  if (splash) {
    for (let j=0;j<2;j++) {
      const r=8+(t+j*.24)*36;
      g.lineStyle(2-j,0xc4ffff,a*.88).strokeEllipse(0,0,r*2,r*.72);
    }
  } else {
    g.fillStyle(primary,.26*a).fillCircle(0,0,radius*(.5+t));
    g.fillStyle(0xffedab,.96*a*a).fillCircle(0,0,radius*.59);
  }
  if(reduced)return;
  for(let j=0;j<(fire?22:14);j++) {
    const angle=j*2.39996, v=.56+.44*Math.sin(j*53)**2;
    const r=radius*v*(.18+1.48*t);
    const x=Math.cos(angle)*r, y=splash?-(29+44*v)*4*t*a+Math.sin(angle)*r*.24:Math.sin(angle)*r+20*t*t;
    if(splash){
      g.lineStyle(3*a+.4,0x81eafa,.65*a).lineBetween(x*.72,y*.63,x,y);
      g.fillStyle(0xffffff,a).fillCircle(x,y,1+2*v*a);
      g.fillStyle(0xeaffff,a*.45).fillCircle(x*.42,y*.26,6*a);
    }else{
      const smoke=dust?0xbb986d:fire?0x41383b:0xadaaa2;
      g.fillStyle(smoke,.32*a).fillCircle(x*.72,y*.65-24*t,5+10*t);
      if (!dust) {
        g.fillStyle(j%2?0xff6a16:0xffce57,.94*a*a).fillCircle(x*.56,y*.56,10*a);
        g.lineStyle(1.9*a+.3,j%3?0xffec93:0x7b3e20,a).lineBetween(x*.72,y*.72,x,y);
      }
    }
  }
}

function emit(scene,x,y,kind,reduced) {
  if(!drawn(scene,x,y))return;
  const g=scene.add.graphics().setDepth(2).setPosition(x,y);
  burst(g,kind,0,reduced);
  scene.tweens.addCounter({from:0,to:1,duration:reduced?180:kind==='flash'?340:590,
    onUpdate: tween=>{if(g.scene)burst(g,kind,tween.getValue(),reduced);},
    onComplete:()=>{if(g.scene)g.destroy();}
  });
}

export function startCannon(scene,start,target,radians,hit) {
  const reduced=!!scene.ember.gameManager.effectPreferences?.reducedMotion;
  const end=scene.board.tileXYToWorldXY(target.x,target.y,true);
  const length=Math.max(1,Math.hypot(end.x-start.x,end.y-start.y)-23);
  const g=scene.add.graphics().setDepth(2);
  const ux=Math.cos(radians),uy=Math.sin(radians);
  const muzzle=Math.min(32,length*.55);
  emit(scene,start.x+ux*muzzle,start.y+uy*muzzle,'flash',reduced);
  return {
    draw(x,y) {
      g.clear();
      if(!drawn(scene,x,y))return;
      const distance=Math.hypot(x-start.x,y-start.y);
      const p=flightPoint(start,{x:start.x+length*ux,y:start.y+length*uy},distance/length,reduced);
      const lift=p.lift;
      g.fillStyle(0x071320,.36).fillEllipse(x,y+5,13,5);
      if(!reduced)for(let i=5;i>0;i--){
        const d=distance-4*i;
        if(d<0)continue;
        const h=flightPoint(start,{x:start.x+length*ux,y:start.y+length*uy},d/length).lift;
        g.fillStyle(0xffcb69,.46-i*.075).fillCircle(start.x+d*ux,start.y+d*uy-h,5-i*.6);
      }
      g.fillStyle(0xffb342,.68).fillCircle(x,y-lift,7);
      g.fillStyle(0x121621).fillCircle(x,y-lift,5.8);
      g.fillStyle(0xbacada).fillCircle(x-1.8,y-lift-2,1.7);
    },
    finish(x,y,collision) {
      g.destroy();
      if(collision && hit)emit(scene,x,y,'hit',reduced);
      else {
        // A missed shot clears the hull. Prefer a nearby water landing at shore.
        const options=[[-ux,-uy],[-uy,ux],[uy,-ux],[ux,uy]];
        for(const [dx,dy] of options){
          const sx=x+dx*28,sy=y+dy*28;
          if(drawn(scene,sx,sy)&&waterAt(scene,sx,sy)){
            emit(scene,sx,sy,'splash',reduced);
            return;
          }
        }
        emit(scene,x,y,waterAt(scene,x,y)?'splash':'dust',reduced);
      }
    }
  };
}

// Called only by the draft Pirate Bay galleon scenario. Use the same renderer
// without making attacks, consuming ammo, or changing either actor's health.
export function previewBroadside(scene, ship) {
  scene.cannonReviewShip=ship;
  let hit=false;
  function launch() {
    if(!ship.active || ship.deathInProgress || scene.cannonReviewShip!==ship) return;
    const player=scene.player?.container;
    if(!player?.active) return;
    scene.combatScore?.naval();
    const from=hit?player:ship, to=hit?ship:player;
    const start={x:from.x,y:from.y};
    const angle=Math.atan2(to.y-from.y,to.x-from.x);
    const distance=Math.max(1,Math.hypot(to.x-from.x,to.y-from.y)-23);
    const shot=startCannon(scene,start,to.rexChess.tileXYZ,angle,hit);
    const direct=hit;
    const dx=distance*Math.cos(angle),dy=distance*Math.sin(angle);
    scene.tweens.addCounter({
      from:0,to:1,duration:970,
      onUpdate:tween=>{
        const t=tween.getValue();
        shot.draw(start.x+t*dx,start.y+t*dy);
      },
      onComplete:()=>shot.finish(start.x+dx,start.y+dy,direct)
    });
    hit=!hit;
    scene.time.delayedCall(2200,launch);
  }
  scene.time.delayedCall(650,launch);
}
