// Coordinates in the original untrimmed 268 x 251 atlas, before westward mirroring.
// [shield bounds, breastplate bounds]. Keep the weapon, face and cloak outside.
const regions = {
  attack1:[[19,132,75,203],[76,133,111,201]],
  attack2:[[20,124,76,202],[77,138,110,204]],
  attack3:[[19,119,76,200],[77,142,111,205]],
  attack4:[[15,114,75,199],[76,145,111,206]],
  e1:[[33,130,96,204],[97,142,124,194]],
  e2:[[33,125,96,201],[97,137,124,192]],
  e3:[[33,129,96,203],[97,140,124,194]],
  n1:[[157,114,193,189],[74,133,119,186]],
  n2:[[157,110,193,185],[74,129,119,182]],
  n3:[[157,118,193,193],[74,137,119,190]],
  s1:[[22,123,71,207],[73,142,119,195]],
  s2:[[22,119,71,204],[73,139,119,192]],
  s3:[[22,128,71,211],[73,147,119,200]]
};

const materials = {
  'armor/shield_wooden':'wood', 'armor/iron_shield':'iron',
  'armor/steel_shield':'steel', 'armor/steel_shield_3':'gilt',
  'armor/crude_spike_shield':'iron', 'dragon/shield':'dragon',
  'armor/leather_breastplate':'leather', 'armor/iron_breastplate':'iron',
  'armor/steel_breastplate':'steel', 'dragon/body':'dragon'
};
const colors = {
  wood:[187,117,57], leather:[169,91,47], iron:[126,134,151],
  steel:[151,194,240], gilt:[236,182,75], dragon:[210,55,39]
};

export function equipmentMaterial(item) {
  const match = item?.img?.match(/^\/images\/items\/((?:armor|dragon)\/\w+)\.png$/);
  return match ? materials[match[1]] : undefined;
}

export function paintEquipment(ctx, frame, pose, slot, material) {
  const [x,y,right,bottom] = regions[pose][slot];
  const w=right-x, h=bottom-y;
  ctx.drawImage(frame.source.image,frame.cutX+x,frame.cutY+y,w,h,0,0,w,h);
  const pixels=ctx.getImageData(0,0,w,h);
  const data=pixels.data;
  const tint=colors[material];
  for(let i=0;i<data.length;i+=4){
    const r=data[i], g=data[i+1], b=data[i+2];
    // Preserve outlines and skip warm skin, hair and green cloak pixels.
    if(g<52 || g<r+3 || b<g-7 || b>g+33 || data[i+3]<240){
      data[i+3]=0;
      continue;
    }
    const u=(i/4)%w, v=Math.floor(i/4/w);
    let light=g/170;
    if(material==='wood') light*=((u+Math.floor(v/8))%13===0) ? 0.63:1;
    if(material==='dragon') light*=((v+Math.round(3*Math.cos(u*.48)))%8===0) ? 0.58:1;
    for(let c=0;c<3;c++) data[i+c]=tint[c]*light;
  }
  ctx.putImageData(pixels,0,0);
}

function textureFor(textures, frame, pose, slot, material) {
  const key='eq-wear-'+pose+'-'+slot+'-'+material;
  if(!textures.exists(key)){
    const [x,y,right,bottom]=regions[pose][slot];
    const texture=textures.createCanvas(key,right-x,bottom-y);
    paintEquipment(texture.getContext(),frame,pose,slot,material);
    texture.refresh();
  }
  return key;
}

// Only the original sprite owns animation, physics and visibility.
export function attachEquipment(player) {
  const {scene,ember,phaserAgentSprite:base}=player;
  if(ember.debug?.art==='classic') return;
  const {LEFT_HAND,BODY}=ember.constants.INVENTORY.BODYPART;
  const layers=[LEFT_HAND,BODY].map(part=>{
    const image=scene.add.image(0,0,'__DEFAULT').setVisible(false);
    player.add(image);
    return {part,image};
  });
  // Ordinary HD play still uses the original atlas. Anchor the mantle
  // behind the shoulders, or over the back for the north-facing frames.
  let mantle,glints;
  const hues={Uncommon:0x6fffac,Rare:0x69dfff,Epic:0xd091ff,Legendary:0xffbd48};
  const sync=()=>{
    const frame=base.frame;
    const pose=/^avatar\/avatar_(attack[1-4]|[nes][1-3])\.png$/.exec(frame?.name)?.[1];
    const gear=player.agent?.equippedInventory;
    const prefs=ember.gameManager?.effectPreferences;
    const aura=part=>hues[gear?.find(i=>i.bodypart===part)?.enchantment];
    const {FINGERS,NECK,RIGHT_HAND}=ember.constants.INVENTORY.BODYPART;
    const blade=aura(FINGERS)||aura(RIGHT_HAND),armor=aura(NECK)||aura(BODY);
    if(glints)glints.clear();
    if((blade||armor)&&base.alpha && base.visible && pose && !player.boardedTransport &&
       prefs?.lighting!==false && !prefs?.reducedMotion && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
      if(!glints){glints=scene.add.graphics();player.add(glints);}
      const [x,y,r,b]=regions[pose][1];
      const pulse=(Math.sin(scene.time.now*.003)+1)/2;
      const spark=(color,u,v)=>{
        if(!color)return;
        const px=base.x+(u-base.originX*268)*base.scaleX*(base.flipX?-1:1);
        const py=base.y+(v-base.originY*251)*base.scaleY;
        glints.fillStyle(color,.16*base.alpha).fillCircle(px,py,3+2*pulse);
        glints.fillStyle(color,(.4+.6*pulse)*base.alpha).fillCircle(px,py,1.4);
      };
      spark(armor,(x+r)/2,y+8);
      spark(blade,pose.startsWith('n')?x-12:r+10,(y+b)/2);
    }
    const cloak=gear?.find(item=>item.cloakKey);
    const texture='cloak-'+cloak?.cloakKey;
    if(cloak && pose && base.visible && !player.boardedTransport && scene.textures.exists(texture)){
      if(!mantle){
        mantle=scene.add.image(0,0,texture).setOrigin(.5,0);
        player.addAt(mantle,0);
      }
      const back=pose.startsWith('n'),side=pose.startsWith('e')||pose.startsWith('attack');
      const shift=side?(base.flipX?10:-10):0;
      const index=back?player.list.length-1:0;
      if(player.list[index]!==mantle){
        if(back)player.bringToTop(mantle);
        else player.sendToBack(mantle);
      }
      mantle.setTexture(texture).setDisplaySize(side?20:26,26)
        .setPosition(base.x-8*(base.flipX?-1:1)+shift,base.y-5+(pose.endsWith('2')?1:0))
        .setAngle(side?(base.flipX?-12:12):0).setAlpha(base.alpha).setVisible(true);
    }else if(mantle)mantle.setVisible(false);
    layers.forEach(({part,image},slot)=>{
      const material=equipmentMaterial(gear?.find(item=>item.bodypart===part));
      const visible=!!(base.visible && pose && material && frame.cutWidth===268 &&
        frame.cutHeight===251 && !frame.rotated && ember.debug?.art!=='classic');
      image.setVisible(visible);
      if(!visible) return;
      const key=textureFor(scene.textures,frame,pose,slot,material);
      if(image.texture.key!==key) image.setTexture(key);
      const [x,y,right,bottom]=regions[pose][slot];
      const dx=(x+right)/2-base.originX*268;
      const dy=(y+bottom)/2-base.originY*251;
      image.setPosition(base.x+dx*base.scaleX*(base.flipX?-1:1),
        base.y+dy*base.scaleY*(base.flipY?-1:1)).setScale(base.scaleX,base.scaleY)
        .setOrigin(0.5,0.5).setFlip(base.flipX,base.flipY)
        .setRotation(base.rotation).setAlpha(base.alpha);
    });
  };
  scene.events.on('postupdate',sync);
  player.once('destroy',()=>scene.events.off('postupdate',sync));
}
