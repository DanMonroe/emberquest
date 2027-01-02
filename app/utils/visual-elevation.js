import { stairReview } from './spawn-preview';

// Feet are 29 px below the actor origin. Ease onto each deck from dry land.
// The two lists are deck centers and adjacent walkable banks, respectively.
function crossingRelief(decks,banks) {
  const heights={};
  for(const key of banks) heights[key]=26;
  for(const key of decks) heights[key]=29;
  return {heights};
}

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
      '15_8':29, '16_8':26, '15_9':26,
      '21_46':35, '21_45':26, '22_45':26, '22_46':26
    }
  },
  m3: {
    heights: {
      '27_42':29, '27_41':26, '28_41':26, '28_42':26
    }
  },
  m4: crossingRelief([
      '58_44'
    ], [
      '57_44', '59_44', '57_45', '58_45'
    ]),
  m5: crossingRelief([
      '29_2', '38_5', '63_5', '47_9', '32_20', '59_25', '19_30', '19_31', '19_32'
    ], [
      '28_1', '29_1', '30_1', '63_4', '39_5', '37_6', '38_6', '47_8', '48_8', '46_9', '47_10',
      '32_19', '31_20', '60_25', '59_26', '18_29', '19_29', '20_29', '19_33'
    ]),
  m6: crossingRelief([
      '40_3', '10_8', '44_13', '61_15', '17_21', '41_23', '29_28', '54_28', '51_31', '56_31', '19_33',
      '31_38', '13_40', '15_40', '40_40'
    ], [
      '40_2', '39_3', '39_4', '41_4', '11_8', '10_9', '11_9', '43_13', '45_13', '43_14', '44_14',
      '60_14', '61_14', '60_15', '17_20', '18_20', '16_21', '17_22', '40_22', '42_23', '29_27', '54_27',
      '28_28', '30_28', '29_29', '53_29', '54_29', '55_29', '50_30', '51_30', '50_31', '52_31', '57_31',
      '18_32', '19_32', '55_32', '56_32', '20_33', '19_34', '30_37', '31_37', '30_38', '32_38', '14_39',
      '16_39', '16_40', '39_40', '41_40', '15_41', '39_41', '40_41'
    ]),
  m8: crossingRelief([
      '50_7', '40_30', '56_32', '20_41'
    ], [
      '50_6', '51_7', '49_8', '50_8', '39_30', '39_31', '41_31', '57_32', '55_33', '56_33', '20_40',
      '19_41', '20_42', '21_42'
    ]),
  m10: crossingRelief([
      '11_21', '56_23', '47_34', '25_37', '38_40', '48_43', '14_44', '52_46'
    ], [
      '12_20', '10_21', '12_21', '11_22', '55_24', '56_24', '57_24', '48_33', '48_34', '25_36', '26_36',
      '24_37', '37_41', '38_41', '39_41', '48_42', '49_43', '13_44', '15_44', '48_44', '49_44', '15_45',
      '52_45', '51_46', '51_47'
    ]),
  // Pirate Bay: the boardwalk bends south at the walkable corner (20,19).
  m12: crossingRelief([
      '19_19', '20_19', '20_20', '20_21',
      '35_8', '6_13', '38_19', '47_19', '5_22', '25_23', '32_27', '30_37', '23_39'
    ], [
      '18_18', '19_18', '18_19', '19_22', '20_22',
      '35_7', '36_7', '6_12', '5_13', '7_13', '38_18', '39_19', '48_19', '39_20', '47_20', '4_21',
      '26_22', '26_23', '31_28', '32_28', '33_28', '29_37', '29_38', '30_38', '31_38', '24_39', '23_40'
    ]),
  m13: crossingRelief([
      '17_5', '33_5', '12_7', '30_7', '52_7', '59_7', '56_8', '15_11', '33_11', '39_12', '48_13',
      '60_13', '13_14', '29_15', '39_15', '12_16', '33_16', '60_17', '25_18', '31_18', '35_20', '36_20',
      '57_20', '59_20', '20_21', '47_22', '58_22', '60_22', '18_23', '24_23', '62_23', '13_25', '19_26',
      '29_26', '44_26', '42_27', '18_28', '37_28', '53_28', '8_29', '40_29', '12_30', '18_30', '44_31',
      '62_31', '37_32', '14_33', '60_34', '19_35', '29_35', '37_37', '51_37', '14_38', '17_38', '24_38',
      '55_39', '16_40', '29_40', '30_40', '37_40', '31_41', '50_41', '54_41', '30_43', '34_43', '36_43',
      '25_46'
    ], [
      '16_4', '18_4', '32_4', '16_5', '34_5', '12_6', '17_6', '59_6', '13_7', '29_7', '31_7',
      '53_7', '31_8', '55_8', '59_8', '14_10', '32_10', '33_10', '14_11', '34_11', '38_11', '33_12',
      '40_12', '60_12', '12_13', '39_13', '49_13', '12_14', '28_14', '29_14', '40_14', '47_14', '60_14',
      '12_15', '40_15', '13_16', '29_16', '32_16', '12_17', '24_17', '26_17', '30_17', '31_17', '59_17',
      '24_18', '26_18', '60_18', '61_18', '31_19', '34_19', '56_19', '59_19', '58_20', '60_20', '36_21',
      '37_21', '46_21', '58_21', '59_21', '60_21', '19_22', '20_22', '21_22', '48_22', '61_22', '62_22',
      '17_23', '47_23', '58_23', '63_23', '12_24', '19_24', '25_24', '62_24', '14_25', '19_25', '28_25',
      '29_25', '30_25', '44_25', '13_26', '19_27', '29_27', '37_27', '38_27', '41_27', '44_27', '52_27',
      '53_27', '19_28', '36_28', '38_28', '40_28', '43_28', '54_28', '7_29', '12_29', '17_29', '18_29',
      '9_30', '13_30', '40_30', '62_30', '11_31', '18_31', '38_31', '45_31', '43_32', '61_32', '62_32',
      '13_33', '60_33', '13_34', '15_34', '18_34', '28_34', '29_34', '61_34', '18_35', '30_35', '59_35',
      '60_35', '36_36', '50_36', '51_36', '14_37', '16_37', '17_37', '18_37', '24_37', '38_37', '52_37',
      '37_38', '54_38', '55_38', '14_39', '15_39', '17_39', '24_39', '28_39', '36_39', '38_39', '56_39',
      '15_40', '38_40', '50_40', '54_40', '55_40', '17_41', '32_41', '37_41', '49_41', '51_41', '30_42',
      '31_43', '33_43', '37_43', '30_44', '34_44', '35_44', '37_44', '25_45', '26_45', '26_46', '25_47'
    ]),
  cave1: crossingRelief([
      '22_6', '4_7', '23_7', '24_7', '5_8', '8_9', '10_9', '12_9'
    ], [
      '22_5', '4_6', '21_6', '3_7', '21_7', '3_8', '4_8', '6_8', '10_8', '5_9', '7_9',
      '9_9', '11_9', '7_10', '8_10', '9_10', '10_10', '11_10', '12_10', '13_10'
    ]),
  final: crossingRelief([
      '18_3', '19_3', '16_4', '17_4', '42_8', '41_9', '48_12', '48_13', '48_14', '48_15', '48_16',
      '40_24', '38_25', '39_25', '20_26', '36_32', '34_33', '35_33', '23_36', '25_37', '14_41', '11_46',
      '20_49', '39_60'
    ], [
      '18_2', '19_2', '20_2', '16_3', '17_3', '18_4', '19_4', '15_5', '17_5', '40_8', '41_8',
      '43_8', '40_9', '42_9', '43_9', '41_10', '48_11', '48_17', '41_24', '20_25', '19_26', '21_26',
      '37_26', '19_27', '20_27', '21_27', '36_31', '34_32', '35_32', '37_32', '33_33', '36_33', '37_33',
      '33_34', '34_34', '35_34', '22_35', '23_35', '24_36', '25_36', '24_37', '26_37', '14_40', '13_41',
      '15_41', '13_42', '14_42', '15_42', '10_45', '11_45', '12_45', '10_46', '12_46', '11_47', '20_48',
      '19_49', '21_49', '19_50', '20_50', '21_50', '38_59', '39_59', '40_59', '38_60', '40_60', '39_61'
    ]),
  intro2: crossingRelief([
      '13_3', '13_13'
    ], [
      '13_2', '13_4', '13_12', '14_12', '12_13', '13_14'
    ]),
  intro3: crossingRelief([
      '6_7', '34_8', '18_9'
    ], [
      '6_6', '5_7', '17_9', '34_9'
    ]),
  castle: crossingRelief([
      '32_1', '32_2', '52_17', '53_18', '54_18'
    ], [
      '32_0', '32_3', '51_17', '54_19', '55_19'
    ]),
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
  if(!config) return;
  const hd=scene.mapname==='castle' ? scene.useCastleHDArt() : scene.useGroundsHDArt();
  if(!hd) return;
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
