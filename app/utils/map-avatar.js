import { isMapTour } from './spawn-preview';
import { look } from './journal-appearance';

// Coordinates match the 192 × 256 Armory cells. Keep the full wrist swing.
const prefixes=['walk','steel','dragon'];
// Four rows in each sheet: toward, toward-right, away-right, away.
// Mirror only the diagonals. Normalize displacement so a tiny horizontal
// rounding error on a vertical path cannot flip the character.
const directions=['NW','N','NE','SW','S','SE'];
function heading(dx,dy){
  if(Math.abs(dx)<Math.abs(dy)*.5)return dy<0?'N':'S';
  return (dy<0?'N':'S')+(dx<0?'W':'E');
}
const rows={S:0,SE:1,SW:1,NE:2,NW:2,N:3};
// Fist and shield centers measured in a 144 x 192 inspection grid.
const grips=[
  [
    [[44,100,98,91],[43,101,97,91],[66,86,103,99],[53,98,102,99]],
    [[37,99,106,87],[43,102,101,88],[86,86,101,98],[69,94,102,99]],
    [[106,81,35,95],[107,89,40,95],[53,99,91,74],[107,86,42,96]],
    [[101,94,44,89],[99,87,42,99],[92,79,45,95],[91,81,44,96]]
  ],[
    [[42,100,97,84],[42,101,99,84],[54,85,99,95],[51,92,99,95]],
    [[36,98,107,84],[37,99,106,87],[78,84,98,89],[67,91,101,94]],
    [[105,81,36,92],[104,80,41,92],[55,98,92,76],[102,92,45,90]],
    [[100,91,42,91],[97,83,43,98],[94,85,43,99],[98,95,41,90]]
  ],[
    [[60,84,100,98],[44,97,99,85],[60,78,99,96],[46,95,97,86]],
    [[70,80,96,92],[42,99,104,91],[72,81,97,95],[43,98,101,90]],
    [[105,78,42,93],[103,96,45,90],[53,99,91,75],[101,91,42,90]],
    [[101,92,45,88],[95,85,45,95],[101,91,46,88],[95,83,45,96]]
  ]
];
const poses=[
  [124,70,23,128,103,231],[85,36,-30,126,93,231],
  [74,9,-66,128,93,231],[117,9,-49,116,93,231],
  [153,29,-4,114,96,225],[174,58,76,109,103,225],
  [159,116,122,105,112,225],[112,70,30,115,100,226],
  [81,123,42,132,122,234],[76,123,41,153,56,234],
  [64,136,51,161,66,228],[89,128,49,139,55,231],
  [68,119,46,143,84,234],[48,116,57,148,99,234],
  [69,133,62,111,79,232],[88,131,41,150,80,232]
];
// Per-costume fist centers and sole baselines. Angles are shared.
const armorAnchors=[null,[
  [122,73,127,104,244],[69,39,125,96,244],[65,9,126,96,244],[115,9,120,96,244],
  [146,28,114,100,242],[165,58,105,105,242],[153,115,100,106,242],[118,68,121,100,242],
  [79,123,132,122,235],[58,123,136,54,233],[48,137,145,65,227],[89,129,139,54,231],
  [67,120,143,84,233],[48,115,149,98,232],[54,133,96,80,231],[87,130,150,80,231]
],[
  [122,71,127,102,231],[71,36,115,94,231],[59,9,115,93,231],[104,9,104,93,231],
  [152,30,114,96,225],[163,59,105,102,224],[141,116,86,110,224],[102,70,107,101,226],
  [80,122,133,122,235],[61,122,140,55,234],[52,136,150,66,229],[78,129,131,53,231],
  [67,120,142,84,233],[48,115,148,97,233],[58,134,102,81,232],[77,130,142,80,232]
]];
// Each armored strip stores four poses, in the same order as leather.
function combatFile(armor,index){
  return armor===0?'combat'+index+'.webp':prefixes[armor]+'-combat'+Math.floor(index/4)+'.webp';
}
const clips={
  strike:[0,1,2,3,4,5,6,7],
  block:[8,9,10,11,10,9],
  hit:[12,13,14,15]
};
const weapons=['item3','item4','item5','mallet','hammer'];
const shields=['item0','item1','item2'];
const images=new Map();
function image(name){
  if(!name)return null;
  if(!images.has(name)){
    const img=new Image();
    img.src='/hd-armory/'+name+'.webp';
    images.set(name,img);
  }
  return images.get(name);
}

function paint(ctx,gear,action,frame,left,direction='SE'){
  const [armor,weapon,shield]=gear;
  const idle=action==='idle', walking=action==='walk';
  const row=rows[direction];
  const index=clips[action]?.[frame];
  const body=image(idle?'body'+armor:walking?'hex'+armor:
    combatFile(armor,index).slice(0,-5));
  const blade=image(weapons[weapon]), guard=image(shields[shield]);
  if([body,blade,guard].some(img=>img && (!img.complete || !img.naturalWidth)))return false;
  ctx.clearRect(0,0,384,384);
  ctx.save();
  ctx.translate(192,344);
  if(walking?direction.endsWith('W'):left)ctx.scale(-1,1);
  let x,y,sx,sy,angle;
  if(idle){
    // Match each standing silhouette to the 232-pixel walk height.
    const scale=232/(armor?578:576);
    ctx.scale(scale,scale);
    ctx.translate(-200,-585);
    x=[116,118,117][armor]; y=297; sx=288; sy=298; angle=[38,34,41,38,40][weapon]??38;
  }else if(walking){
    [x,y,sx,sy]=grips[armor][row][frame].map(v=>v*4/3);
    angle=row===0?38:row===3?20:Math.max(18,65-(x-46)*.5);
    ctx.translate(-96,-244);
  }else{
    const [wx,wy,a,gx,gy,base]=poses[index];
    let foot;
    [x,y,sx,sy,foot]=armor?armorAnchors[armor][index]:[wx,wy,gx,gy,base];
    angle=a;
    ctx.translate(-96,-foot);
  }
  function drawBody(){
    if(idle)ctx.drawImage(body,[29,48,67][armor],0,300,600);
    else if(walking)ctx.drawImage(body,frame*192,row*256,192,256,0,0,192,256);
    else if(armor)ctx.drawImage(body,(index%4)*240+4,0,227,320,3,0,182,256);
    else ctx.drawImage(body,0,0,192,256);
  }
  function drawShield(){
    if(!guard)return;
    const h=(idle?[215,278,273]:[88,113,119])[shield];
    const w=walking?60:Math.min(idle?220:70,h*guard.naturalWidth/guard.naturalHeight);
    ctx.drawImage(guard,sx-w/2,sy-h/2,w,h);
  }
  const front=idle||(walking && row===0);
  const blocking=action==='block'&&index!==8;
  if(!front && !blocking)drawShield();
  drawBody();
  if(front)drawShield();
  if(blade){
    const h=(idle?[240,283,212,186,203]:[94,112,106,84,91])[weapon];
    const w=h*blade.naturalWidth/blade.naturalHeight;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle*Math.PI/180);
    if(weapon<3)ctx.scale(1,-1);
    const offset=weapon===2?23*h/360:weapon===4?w*.06:0;
    ctx.drawImage(blade,-w/2+offset,-h*(weapon>=3 ? .875 : idle ? (weapon===0 ? .145 : .125) : weapon===2 ? .085 : .13),w,h);
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.arc(x,y,idle?13:5.5,0,Math.PI*2);
    ctx.clip();
    drawBody();
    ctx.restore();
  }
  if(blocking)drawShield();
  ctx.restore();
  return true;
}

// Temporary costume choices never change the inventory or combat results.
function controls(play,stop){
  const panel=document.createElement('details');
  panel.style.cssText='position:fixed;right:max(12px,env(safe-area-inset-right));bottom:calc(70px + env(safe-area-inset-bottom));z-index:20;background:#101d29f5;color:#ffe0a4;padding:9px;border:1px solid #b99354;border-radius:9px;font:16px Georgia;box-sizing:border-box;max-width:min(340px,calc(100vw - 196px - env(safe-area-inset-left) - env(safe-area-inset-right)));max-height:58vh;overflow:auto';
  const summary=document.createElement('summary');
  summary.textContent='HD avatar';
  summary.style.cursor='pointer';
  panel.append(summary);
  function row(){
    const line=document.createElement('div');
    line.style.cssText='display:flex;flex-wrap:wrap;gap:5px;margin-top:7px';
    panel.append(line);
    return line;
  }
  const style='background:#22394c;color:#fff1cf;border:1px solid #af905c;border-radius:5px;padding:6px;cursor:pointer;font:14px Georgia';
  const choices=row();
  const selects=[['Leather','Steel','Dragonscale'],['Sword','Longsword','Axe','Mallet','Hammer','Unarmed'],['Oak','Gilt','Dragon','No shield']].map((names,i)=>{
    const select=document.createElement('select');
    select.setAttribute('aria-label',['Armor','Weapon','Shield'][i]);
    select.style.cssText=style;
    select.onchange=()=>select.blur();
    for(const name of names)select.add(new Option(name));
    choices.append(select);
    return select;
  });
  const buttons=row();
  function button(label,fn){
    const b=document.createElement('button');
    b.type='button';
    b.style.cssText=style;
    b.textContent=label;
    b.onclick=()=>{fn();b.blur?.()};
    buttons.append(b);
    return b;
  }
  let lastSample='strike',repeat=false;
  function sample(name){
    lastSample=name;
    play(name,true);
  }
  button('Attack',()=>sample('strike'));
  button('Block',()=>sample('block'));
  button('Take hit',()=>sample('hit'));
  const mode=button('Use equipped',()=>{
    equipped=!equipped;
    mode.textContent=equipped?'Use costume':'Use equipped';
    selects.forEach(s=>s.disabled=equipped);
  });
  const extra=row();
  extra.style.cssText='display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-top:7px';
  for(const dir of directions){
    const b=button('Walk '+dir,()=>sample(dir));
    b.title='Walk '+dir;
    extra.append(b);
  }
  const loop=button('Repeat off',()=>{
    repeat=!repeat;
    loop.textContent=repeat?'Repeat on':'Repeat off';
    if(repeat)sample(lastSample);
    else stop();
  });
  loop.style.gridColumn='1 / -1';
  extra.append(loop);
  function cancel(){
    repeat=false;
    loop.textContent='Repeat off';
    stop();
  }
  panel.addEventListener('toggle',()=>{if(!panel.open)cancel()});
  let equipped=false;
  for(const event of ['pointerdown','mousedown','touchstart','click'])panel.addEventListener(event,e=>e.stopPropagation());
  document.body.append(panel);
  return {panel,cancel,repeating:()=>repeat,read:()=>equipped?null:selects.map(s=>s.selectedIndex)};
}

let serial=0;
export function attachMapAvatar(player){
  const {scene,ember,phaserAgentSprite:base}=player;
  if(!isMapTour() || ember.debug?.art==='classic' ||
     new URLSearchParams(window.location.search).get('avatar')!=='hd')return false;
  const key='eq-map-avatar-'+(++serial);
  const texture=scene.textures.createCanvas(key,384,384);
  if(!texture)return false;
  const sprite=scene.add.image(0,25,key).setOrigin(.5,344/384).setScale(.22).setVisible(false);
  // The map uses nearest-neighbor sampling for tiles. Smooth only the HD figure.
  texture.setFilter?.(0);
  player.add(sprite);
  const {BODY,RIGHT_HAND,LEFT_HAND}=ember.constants.INVENTORY.BODYPART;
  let action='',start=0,last='',left=false,oldX,oldY,walkTime=0;
  let suit=-1,direction='SE';
  let active=false,alpha=base.alpha;
  let sampleActive=false;
  function play(name,sample=false){
    if(!sample && sampleActive)ui.cancel();
    sampleActive=sample;
    if(directions.includes(name)){
      direction=name;
      left=name.endsWith('W');
      name='walk';
    }
    action=name;
    start=scene.time.now;
  }
  const ui=controls(play,()=>{
    if(sampleActive)action='';
    sampleActive=false;
  });
  const attack=anim=>{
    if(anim.key==='avatar-attack'){
      left=base.flipX;
      play('strike');
    }
  };
  base.on('animationstart',attack);
  player.previewReaction=damage=>play(damage>0?'hit':'block');
  function liftBars(raised){
    // Boarding owns its own offset.
    if(player.boardedTransport)return;
    const offset=raised?-20:0;
    if((player.statusBarOffsetY||0)===offset)return;
    player.statusBarOffsetY=offset;
    if(player.powerBar)player.updateHealthBar();
  }
  function restore(){
    liftBars(false);
    if(active)base.setAlpha(alpha);
    active=false;
    last='';
    sprite.setVisible(false);
  }
  function sync(){
    const now=scene.time.now;
    const moving=oldX!==undefined && (oldX!==player.x || oldY!==player.y);
    if(moving && sampleActive)ui.cancel();
    if(moving){
      direction=heading(player.x-oldX,player.y-oldY);
      left=direction.endsWith('W');
    }
    oldX=player.x;
    oldY=player.y;
    if(!base.visible || player.boardedTransport || ember.debug?.art==='classic'){
      if(sampleActive)ui.cancel();
      restore();
      return;
    }
    const items=player.agent.equippedInventory||[];
    const gear=ui.read()||[BODY,RIGHT_HAND,LEFT_HAND].map((part,i)=>
      look(items.find(item=>item.bodypart===part))??[0,5,3][i]);
    if(suit!==gear[0]){
      suit=gear[0];
      // Request the visible pose before queueing all the motion frames.
      image('body'+suit);
      image(weapons[gear[1]]);
      image(shields[gear[2]]);
      image('hex'+suit);
      for(let i=0;i<16;i++)image(combatFile(suit,i).slice(0,-5));
    }
    let frame=Math.floor((now-start)/({strike:85,block:115,hit:135,walk:140}[action]||1));
    if(action){
      const count=action==='walk'?4:clips[action].length;
      if(sampleActive && ui.repeating())frame%=count;
      else if(frame>=count){
        action='';
        sampleActive=false;
      }
    }
    if(moving)walkTime+=scene.game.loop.delta;
    const pose=action||(moving?'walk':'idle');
    if(!action)frame=moving?Math.floor(walkTime/140)%4:0;
    const stamp=[...gear,pose,frame,left,direction].join('/');
    if(stamp!==last){
      if(!paint(texture.getContext(),gear,pose,frame,left,direction))return;
      texture.refresh();
      liftBars(pose==='strike');
      last=stamp;
    }
    if(!active){
      alpha=base.alpha;
      base.setAlpha(0);
      sprite.setVisible(true).setAlpha(alpha);
      active=true;
    }
  }
  scene.events.on('postupdate',sync);
  player.once('destroy',()=>{
    scene.events.off('postupdate',sync);
    if(base.scene)base.off('animationstart',attack);
    ui.panel.remove();
    delete player.previewReaction;
    if(scene.textures?.exists(key))scene.textures.remove(key);
  });
  return true;
}
