// Elevation is purely visual. The original Arcade body resolves hits and range.
const height={arrow:.14,spear:.22,axe:.34,stone:.42,bola:.28,web:.14,fire:.12,bolt:0};
export function shotKind(weapon,actor) {
  const id=Number(weapon?.id);
  if(id===5103 && /wizard|summoner/i.test(actor?.config?.name||'')) return 'bolt';
  return ({5101:'stone',5102:'fire',5103:'arrow',5104:'axe',5105:'spear',5106:'web',5107:'bola',2400:'fire'})[id]
    || ({missile:'arrow',flamerange:'fire',hatchet:'axe',spear:'spear',web:'web',bola:'bola'})[weapon?.animeframes?.[0]?.key];
}
export function trajectory(kind,length,t,angle,reduced) {
  const h=reduced?0:Math.min(72,height[kind]*length);
  return {lift:4*h*t*(1-t),rotation:Math.atan2(length*Math.sin(angle)-4*h*(1-2*t),length*Math.cos(angle))};
}
function net(g,r,a) {
  for(let i=0;i<8;i++){
    const u=i*Math.PI/4,v=u+Math.PI/4;
    const x=Math.cos(u)*r,y=Math.sin(u)*r;
    g.lineStyle(1.6,0xfffdfa,a).lineBetween(0,0,x,y);
    for(const f of [.43,.82]) g.lineStyle(1.2,0xc9eeff,a).lineBetween(x*f,y*f,Math.cos(v)*r*f,Math.sin(v)*r*f);
  }
}
function render(g,k,t,reduced) {
  if(k==='web') net(g,8+t*7,1);
  if(k==='stone'){
    g.fillStyle(0x271f21).fillCircle(0,0,11);
    g.fillStyle(0x847364).fillCircle(-1,-1,9);
    g.fillStyle(0xc6b59b).fillTriangle(-8,-3,-2,-9,5,-4);
  }
  if(k==='fire'||k==='bolt'){
    const fire=k==='fire';
    if(!reduced)for(let i=1;i<11;i++)g.fillStyle(fire?0xff5914:0x998aff,1-i*.09).fillCircle(-i*3,Math.sin(i+t*21)*i*.45,9-i*.7);
    g.fillStyle(fire?0xff9d1b:0x55caff,.5).fillCircle(0,0,13);
    g.fillStyle(fire?0xfff6ac:0xedfbff).fillCircle(0,0,6);
  }
  if(k==='bola'){
    g.lineStyle(2,0xf6d48a).lineBetween(-13,0,13,0);
    for(const x of [-13,13])g.fillStyle(0x28202b).fillCircle(x,0,5).fillStyle(0xa0b2be).fillCircle(x,-1,3);
  }
  if(['arrow','spear','axe'].includes(k)){
    const r=k==='spear'?22:14;
    g.lineStyle(k==='arrow'?4:6,0x301b15).lineBetween(-r,0,r,0);
    g.lineStyle(2,0xeab470).lineBetween(-r,0,r,0);
    if(k==='axe'){
      g.fillStyle(0x546078).fillTriangle(4,0,1,-12,17,-11);
      g.fillStyle(0xe1f8ff).fillTriangle(1,-12,17,-11,10,-15);
      g.fillStyle(0xd5ddec).fillTriangle(4,0,14,0,12,7);
    }else{
      g.fillStyle(0x334256).fillTriangle(r+7,0,r-4,-5,r-4,5);
      g.fillStyle(0xedfcff).fillTriangle(r+6,0,r-4,-4,r-4,1);
      if(k==='arrow')g.fillStyle(0xffecb3).fillTriangle(-r+6,0,-r-2,-4,-r-2,4);
    }
  }
}
export function startRanged(scene,start,target,angle,hit,kind,preview=false) {
  const end=scene.board.tileXYToWorldXY(target.x,target.y,true);
  const length=Math.max(1,Math.hypot(end.x-start.x,end.y-start.y)-20);
  const reduced=scene.ember.gameManager.effectPreferences?.reducedMotion;
  const startLift=scene.floorLift?.(start.x,start.y) || 0;
  const endLift=scene.floorLift?.(end.x,end.y) || 0;
  const g=scene.add.graphics().setDepth(2), tail=scene.add.graphics().setDepth(1);
  const visible=(x,y)=>{
    const p=scene.board.worldXYToTileXY(x,y,true);
    return preview || (p && scene.lastSeenTiles.has(p.x+'_'+p.y));
  };
  return {
    draw(x,y){
      g.clear();tail.clear();
      if(!visible(x,y))return;
      const t=Math.min(1,Math.hypot(x-start.x,y-start.y)/length);
      const {lift,rotation}=trajectory(kind,length,t,angle,reduced);
      const spin=!reduced && ['axe','bola'].includes(kind);
      g.setPosition(x,y-lift-startLift*(1-t)-endLift*t).setRotation(spin?angle+t*4*Math.PI:rotation);
      if(lift)tail.fillStyle(0x161421,.29).fillEllipse(x,y+4-(scene.floorLift?.(x,y)||0),12,4);
      if(kind==='web' && !reduced){
        for(const dy of [-3,2])tail.lineStyle(1.4,0xe4faff,.8).lineBetween(start.x,start.y+dy-startLift,x,y-lift-startLift*(1-t)-endLift*t);
      }
      render(g,kind,t,reduced);
    },
    finish(x,y,collision){
      tail.destroy();g.destroy();
      if(!collision || !hit || !visible(x,y))return;
      const fx=scene.add.graphics().setPosition(x,y-endLift).setDepth(2);
      scene.tweens.addCounter({from:0,to:1,duration:reduced?160:kind==='web'?800:380,
        onUpdate:tw=>{
          const t=tw.getValue(), a=1-t;
          fx.clear();
          if(kind==='web')return net(fx,reduced?21:12+26*Math.min(1,t*4),a);
          const color=kind==='fire'?0xff8525:kind==='bolt'?0x81edff:kind==='stone'?0xbf9665:0xffdd8e;
          fx.fillStyle(color,.6*a).fillCircle(0,0,(kind==='fire'?26:12)*a);
          if(!reduced)for(let i=0;i<11;i++){
            const r=(12+i*2)*t;
            fx.fillStyle(color,a).fillCircle(Math.cos(i*2.4)*r,Math.sin(i*2.4)*r+12*t*t,kind==='stone'?5:2);
          }
        },onComplete:()=>fx.destroy()});
    }
  };
}
export function previewWeb(scene,spider){
  let web=true;
  scene.webPreviewActor=spider;
  function launch(){
    const player=scene.player?.container;
    if(!spider.active || spider.deathInProgress || !player?.active || scene.webPreviewActor!==spider)return;
    scene.combatScore?.fight(spider);
    const a=web?spider:player,b=web?player:spider;
    const start={x:a.x,y:a.y},dx=b.x-a.x,dy=b.y-a.y;
    const shot=startRanged(scene,start,b.rexChess.tileXYZ,Math.atan2(dy,dx),true,web?'web':'arrow',true);
    scene.tweens.addCounter({from:0,to:1,duration:900,
      onUpdate:tw=>shot.draw(start.x+dx*tw.getValue(),start.y+dy*tw.getValue()),
      onComplete:()=>shot.finish(start.x+dx,start.y+dy,true)});
    web=!web;
    scene.time.delayedCall(2300,launch);
  }
  scene.time.delayedCall(650,launch);
}
