// Additional HD artwork is optional. Keep the original atlas as the fallback.
export function motionSheet(enemy){
  if(enemy.config?.forestSheet)return enemy.config.forestSheet;
  const id=enemy.config?.animeframes?.rest?.key;
  if(!enemy.hdEnemyArt || (id!=='bear' && id!=='crab'))return null;
  const key='hd-'+id+'-motion';
  const textures=enemy.scene.textures;
  if(!textures.exists(key))return null;
  const sheet=textures.get(key);
  return [0,1,2,3,4,5].every(i=>sheet.has(i))?key:null;
}

export function playCreaturePose(enemy,action){
  const keys=enemy.ember.constants.ANIMATION.KEY;
  if(action!==keys.REST && action!==keys.ATTACK)return false;
  const texture=motionSheet(enemy);
  if(!texture || enemy.ember.gameManager?.effectPreferences?.reducedMotion)return false;
  const manager=enemy.scene.anims;
  const sprite=enemy.phaserAgentSprite;
  const idle=texture+'-idle',attack=texture+'-strike';
  const register=(key,frames,frameRate,repeat)=>{
    if(!manager.exists(key))manager.create({key,frames,frameRate,repeat});
  };
  const pose=frame=>({key:texture,frame});
  const neutral={key:enemy.hdEnemyArt.key,frame:enemy.config.animeframes.rest.prefix+'1.png'};
  register(idle,[neutral,pose(0),neutral,pose(1)],1.4,-1);
  register(attack,[pose(2),pose(3),pose(2),neutral],9,0);
  if(action===keys.ATTACK){
    sprite.anims.chain();
    sprite.anims.play(attack);
    sprite.anims.chain(idle);
  }else if(sprite.anims.currentAnim?.key!==attack || !sprite.anims.isPlaying){
    sprite.anims.play(idle,true);
  }
  return true;
}

// These temporary particles inherit the same fog visibility as their parent.
export function entrance(enemy){
  if(!enemy.hdEnemyArt || enemy.ember.gameManager?.effectPreferences?.reducedMotion)return;
  const id=enemy.config.hdArt;
  const sea=id==='hd-expedition-pirate' || id==='hd-expedition-ghost-ship';
  const ice=id==='hd-icewilde-icecrab';
  const sand=id==='hd-expedition-dustdevil';
  if(!sea && !ice && !sand && !motionSheet(enemy))return;
  const scene=enemy.scene;
  const g=scene.add.graphics();
  enemy.addAt(g,0);
  const forest=enemy.config.forestSheet;
  const tint=forest==='awakening-wisp'?0x91ffeb:forest==='awakening-morel'?0xffdf72:sea?0xb9f3ff:ice?0xc6edff:sand?0xf0c67e:0xb69b66;
  const draw=t=>{
    if(!g.scene)return;
    g.clear();
    if(sea){
      g.lineStyle(2,tint,1-t).strokeEllipse(0,15,38+54*t,9+19*t);
      g.lineStyle(1,tint,1-t).strokeEllipse(0,16,22+44*t,5+12*t);
    }else{
      for(let i=0;i<14;i++){
        const angle=i*2.4+(sand?7*t:0);
        const x=Math.cos(angle)*(sand?25*(1-t):10+24*t);
        const y=19+Math.sin(angle)*6-(sand?42*t:Math.sin(t*Math.PI)*(4+i%9));
        g.fillStyle(tint,1-t);
        if(ice)g.fillTriangle(x-2,y,x+2,y,x,y-8);
        else g.fillCircle(x,y,1+i%3);
      }
    }
  };
  scene.tweens.addCounter({from:0,to:1,duration:sand?900:550,
    onUpdate:tween=>draw(tween.getValue()),onComplete:()=>{if(g.scene)g.destroy();}});
}
