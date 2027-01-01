import { stairReview } from './spawn-preview';
// Heights are logical pixels above the painted floor, keyed by board hex.
// Add another map here without changing the tile data or the physics grid.
export const relief = {
  // Highlands, Desolate Mountains and Scarstone. Blend every land entry.
  // The two desert decks sit at different offsets from their hex centers.
  m1: {
    heights: {
      '24_6':29, '23_6':26, '24_7':26, '25_7':26,
      '21_13':29, '20_12':26, '22_12':26, '20_13':26, '21_14':26,
      '56_13':29, '55_14':26, '56_14':26,
      '52_20':29, '52_19':26, '51_20':26, '51_21':26, '53_21':26,
      '23_24':29, '24_23':26, '22_24':26, '23_25':26,
      '19_36':29, '20_36':26
    }
  },
  m2: {
    heights: {
      '15_8':19, '16_8':26, '15_9':26,
      '21_46':35, '21_45':26, '22_45':26, '22_46':26
    }
  },
  m3: {
    heights: {
      '27_42':29, '27_41':26, '28_41':26, '28_42':26
    }
  },
  // Red timber wharf and the two land approaches to its boarding hex.
  m9: {
    berth: {id:901,x:20,y:6,dy:-34},
    heights: {
      '20_4':26, '21_5':26, '20_5':36,
      // Blue pennant pier and the narrow central island walkway.
      '62_9':26, '61_9':29,
      '36_30':26, '36_31':29
    }
  },
  // Ember Forest: align the actor's foot anchor with the painted deck.
  // Blend up on the road before reaching the water.
  m11: {
    berth: {id:1101,x:45,y:4,dy:24},
    heights: {
      '45_6':26, '45_5':29,
      '44_13':26, '45_13':29,
      '33_15':26, '34_14':29,
      '51_39':26, '52_38':29,
      // Stone arch: six extra pixels at the crown above the normal foot offset.
      '35_8':26, '36_7':35, '37_7':26,
      '30_22':26, '31_22':29, '32_21':26,
      '5_27':26, '6_27':29, '7_28':26,
      '22_34':26, '23_35':29, '24_35':26,
      '7_37':26, '8_37':29, '9_38':26,
      '12_41':26, '12_40':29, '12_39':26
    }
  },
  // Icewilde: blend from each road onto the flat timber decks.
  m7: {
    heights: {
      '54_8':26, '55_9':29,
      '39_32':26, '39_33':29,
      '53_44':26, '52_44':29,
      '54_44':26, '55_45':29, '56_45':29, '57_46':26
    }
  },
  m2_pyramid: {
    heights: {
      // Arched bridge
      '16_12':8, '17_12':14, '17_13':10, '18_12':8,
      // Southwest staircase, then the twelve carpet cells
      '21_10':15, '22_10':8,
      '22_8':30, '23_8':30, '24_8':30,
      '21_9':30, '22_9':30, '23_9':30, '24_9':30, '25_9':30, '26_9':30,
      '23_10':30, '24_10':30, '25_10':30,
      // Throne stairs and upper landing
      '24_6':6, '25_6':12, '26_6':6,
      '23_5':18, '24_5':28, '25_5':36, '26_5':24
    },
    items: { 'chest:1': { facing:'sw' } }
  }
};

export function itemFacing(map,kind,item) {
  return item.spriteConfig?.facing ?? relief[map]?.items?.[kind+':'+item.id]?.facing;
}

// Split each strip between staggered columns into triangles. Sampling the
// current world position also handles reversed moves and tour teleports.
export function surface(board,heights) {
  const center=(x,y)=>{const p=board.tileXYToWorldXY(x,y);return {x:p.x,y:p.y};};
  const a=center(0,0), b=center(1,0), c=center(0,1);
  const dx=b.x-a.x, dy=c.y-a.y;
  const height=(x,y)=>heights[x+'_'+y] ?? 0;
  return (px,py)=>{
    const column=(px-a.x)/dx, x=Math.floor(column), u=column-x;
    const y0=x%2 ? b.y : a.y, y1=x%2 ? a.y : b.y;
    const row=(py-y0)/dy, y=Math.round(row), v=row-y;
    const bottom=Math.round((y0-y1)/dy+y+.5);
    if(Math.abs(v)*2<=u) {
      return (1-u)*height(x,y)+(u*.5-v)*height(x+1,bottom-1)+(u*.5+v)*height(x+1,bottom);
    }
    const w=Math.abs(v)-u*.5;
    return (1-u-w)*height(x,y)+w*height(x,y+Math.sign(v))+u*height(x+1,v>0?bottom:bottom-1);
  };
}

export function installElevation(scene) {
  const config=relief[scene.mapname];
  if(!config || !scene.useGroundsHDArt()) return;
  const sample=surface(scene.board,config.heights);
  scene.floorLift=sample;
  const shadows=scene.add.graphics();
  const moved=new Map();
  function shift(view,lift){
    if(!view || moved.has(view)) return;
    moved.set(view,view.y);
    view.y-=lift;
  }
  function restore(){
    for(const [view,y] of moved) view.y=y;
    moved.clear();
  }
  function draw(actor,isChest=false){
    if(!actor?.active || !actor.visible || actor.alpha<=0) return;
    const lift=sample(actor.x,actor.y);
    if(lift<=0) return;
    const feet=actor.y-lift+(isChest?31:29);
    const shade=actor.alpha*Math.min(1,lift/6);
    shadows.fillStyle(0x23130c,.24*shade).fillEllipse(actor.x,feet,isChest?68:40,isChest?17:12);
    shadows.fillStyle(0x23130c,.28*shade).fillEllipse(actor.x,feet-1,isChest?52:28,7);
    if(isChest) shift(actor,lift);
    else {
      // Move children only. Camera, movement and collisions track their parent.
      for(const child of actor.list) shift(child,lift);
      shift(actor.healthBar,lift);
      shift(actor.powerBar,lift);
    }
  }
  function before(){
    restore();
    shadows.clear();
    // Close the gap between the hull and the wharf during rendering.
    // Keep the ship's physics position and the boarding hex unchanged.
    if(config.berth){
      const {id,x,y,dy}=config.berth;
      const ship=scene.transports?.getChildren().find(s=>s.active && s.config?.id===id);
      if(ship){
        const berth=scene.board.tileXYToWorldXY(x,y);
        const distance=Math.hypot(ship.x-berth.x,ship.y-berth.y);
        const drop=dy*Math.max(0,1-distance/60);
        if(drop!==0) for(const child of ship.list) shift(child,-drop);
      }
    }
    draw(scene.player?.container);
    for(const agent of scene.agents.getChildren()) draw(agent);
    for(const chest of scene.chests.getChildren()) draw(chest,true);
  }
  // Only the render pass sees the offsets. No accumulation in animation tweens.
  // Run after movement, even on builds without a scene prerender event.
  scene.events.on('preupdate',restore);
  scene.events.on('postupdate',before);
  if(stairReview(scene)) startStairReview(scene);
  scene.events.on('render',restore);
  scene.events.once('shutdown',()=>{
    restore();
    scene.events.off('preupdate',restore);
    scene.events.off('postupdate',before);
    scene.events.off('render',restore);
    scene.floorLift=null;
  });
}

// Opt-in draft review. Drive the normal move plugin, stopping short of the cache.
function startStairReview(scene) {
  scene.time.delayedCall(1000,()=>{
    const actor=scene.player?.container, move=actor?.moveToObject;
    if(!move || !actor.active) return;
    const camera=scene.cameras.main;
    const speed=move.speed;
    const center=scene.board.tileXYToWorldXY(21,10);
    // Follow a stationary point so viewport changes preserve the framing.
    const zoom=camera.zoom;
    const focus={x:center.x,y:center.y-20};
    camera.startFollow(focus);
    function frame() {
      camera.setZoom(Math.min(zoom,camera.height/280,camera.width/340));
    }
    frame();
    scene.scale.on('resize',frame);
    const meter=scene.add.text(center.x+65,center.y+80,'',{
      fontFamily:'sans-serif',fontSize:'15px',color:'#ffe19a',
      backgroundColor:'#1e1610',padding:{x:10,y:5}
    }).setOrigin(.5).setDepth(1000);
    const route=[[21,10],[22,9],[21,10],[20,10]];
    let step=0, wait=850, moving=false, previous=-1;
    function tick(time,delta) {
      const height=Math.round(scene.floorLift(actor.x,actor.y));
      if(height!==previous) {
        meter.setText('Elevation  +'+height+' px');
        previous=height;
      }
      if(move.isRunning) return;
      if(moving){
        moving=false;
        wait=step%2===0?1350:90;
      }
      wait-=delta;
      if(wait>0)return;
      const [x,y]=route[step];
      move.setSpeed(56);
      move.moveTo(x,y);
      step=(step+1)%route.length;
      moving=true;
    }
    function stop(){
      scene.events.off('update',tick);
      scene.input.off('pointerdown',stop);
      scene.input.keyboard.off('keydown',stop);
      scene.scale.off('resize',frame);
      camera.setZoom(zoom);
      meter.destroy();
      move.setSpeed(speed || 400);
      camera.startFollow(actor);
    }
    scene.events.on('update',tick);
    scene.input.once('pointerdown',stop);
    scene.input.keyboard.once('keydown',stop);
    scene.events.once('shutdown',()=>{
      scene.events.off('update',tick);
      scene.scale.off('resize',frame);
    });
  });
}
