// These appearances share their host's normal attacks, drops and spawn budget.
// The named duel previews own their special combat rules separately.
const wildlife={
  dog:{name:'Thorn Wolf',theme:'thornwolf'},
  'wose-sapling':{name:'Coppercap',theme:'morel'},
  'elemental-firewisp':{name:'Lantern Wisp',theme:'wisp'}
};

export function loadSilverwood(scene){
  if(scene.mapname!=='m5' || scene.ember.debug?.art==='classic')return;
  for(const {theme} of Object.values(wildlife)){
    const key='awakening-'+theme;
    if(!scene.textures.exists(key)){
      scene.load.spritesheet(key,'/images/agents/hd/'+theme+'.webp',{frameWidth:288,frameHeight:256});
    }
  }
}

export function silverwoodSpawn(scene,agentKey,config,random=Math.random){
  const copy={...config};
  if(scene.mapname!=='m5' || scene.ember.debug?.art==='classic' || !Object.hasOwn(wildlife,agentKey))return copy;
  const {name,theme}=wildlife[agentKey];
  const sheet='awakening-'+theme;
  if(!scene.textures.exists(sheet))return copy;
  const texture=scene.textures.get(sheet);
  if(![0,1,2,3,4,5].every(i=>texture.has(i)) || random()>=1/3)return copy;
  return {...copy,name,forestSheet:sheet};
}

export function forestPose(enemy,action){
  const sheet=enemy.config.forestSheet;
  if(!sheet)return false;
  const sprite=enemy.phaserAgentSprite;
  const keys=enemy.ember.constants.ANIMATION.KEY;
  const attacking=action===keys.ATTACK || action===keys.RANGE;
  if(enemy.ember.gameManager?.effectPreferences?.reducedMotion){
    sprite.anims.stop();
    sprite.setTexture(sheet,1);
    return true;
  }
  const manager=enemy.scene.anims;
  const idle=sheet+'-idle', strike=sheet+'-strike';
  const frames=items=>items.map(frame=>({key:sheet,frame}));
  if(!manager.exists(idle))manager.create({key:idle,frames:frames([0,1,1,1,1]),frameRate:2,repeat:-1});
  if(!manager.exists(strike))manager.create({key:strike,frames:frames([2,2,3,3,1]),frameRate:10,repeat:0});
  if(attacking){
    sprite.setFlipX(enemy.ember.playerContainer?.x<enemy.x);
    sprite.anims.chain();
    sprite.anims.play(strike);
    sprite.anims.chain(idle);
  }else if(sprite.anims.currentAnim?.key!==strike || !sprite.anims.isPlaying){
    sprite.anims.play(idle,true);
  }
  return true;
}
