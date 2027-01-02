import { isMapTour } from './spawn-preview';
import { look } from './journal-appearance';

// Coordinates match the 192 × 256 Armory cells. Keep the full wrist swing.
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
// Cell coordinates at half resolution. Columns are wind-up, extension,
// raised guard and recoil. Rear views keep the shield on the far side.
const fists=[
  [[30,21,69,65],[49,45,68,56],[31,62,64,30],[22,61,74,61]],
  [[31,18,71,65],[78,39,58,57],[35,61,62,33],[32,62,75,60]],
  [[31,19,74,61],[87,33,27,55],[55,62,67,31],[56,61,67,57]],
  [[63,17,20,63],[77,30,28,56],[64,29,28,61],[78,60,18,63]]
];
const passing=[
  [[40,57,68,67],[43,56,69,68],[46,58,70,67],[44,56,68,68]],
  [[25,68,71,58],[49,54,70,65],[59,58,71,66],[53,58,72,65]],
  [[73,54,23,62],[73,54,28,60],[38,67,65,52],[73,56,26,61]],
  [[67,57,24,65],[67,56,29,63],[66,57,29,63],[66,57,28,63]]
];
const clips={
  strike:[0,0,0,1,1,1,2,2],
  block:[2,2,2,2,2,2],
  hit:[3,3,3,2]
};
const angles={strike:[20,5,-15,44,69,86,54,41],block:[40,34,28,24,30,38],hit:[55,68,62,39]};
const hats=['','steel','scale','fur','felt','magic'];
// Use the painted material's shading and silhouette for rigged cloth,
// gauntlets and footwear. Cache only the current costume.
const materials=[null,[1.02,.73,.49],[1.18,1.23,1.29],[1.4,.58,.49],[.42,.78,1.15],[.56,.98,.64]];
let costumeKey='';
const layers=new Map();
function dress(body,source,gear,cell,x,y,sx,sy,top){
  const [armor,,,hat=0,boots=0,gloves=0,cloak=0]=gear;
  if(!hat&&!boots&&!gloves&&!cloak)return body;
  const key=[armor,hat,boots,gloves,cloak].join('/');
  if(costumeKey!==key){layers.clear();costumeKey=key;}
  const id=[source,...cell,x,y,sx,sy].join('/');
  if(layers.has(id))return layers.get(id);
  const idle=source==='body';
  const head=hat===1 ? 1 : armor===1 && hat ? 0 : armor;
  const hair=image(source+head);
  const cap=hat>1 && hat<6 ? image(hats[hat]):null;
  if([hair,cap].some(img=>img&&(!img.complete||!img.naturalWidth)))return null;
  const mantle=cloak?image('cloak'+(cloak-1)):null;
  if(mantle&&(!mantle.complete||!mantle.naturalWidth))return null;
  const canvas=document.createElement('canvas');
  canvas.width=192;canvas.height=256;
  const c=canvas.getContext('2d',{willReadFrequently:true});
  function pose(img,i){
    if(idle)c.drawImage(img,([29,48,67][i]-200)*.4+96,10,120,240);
    else c.drawImage(img,...cell,192,256,0,0,192,256);
  }
  pose(body,armor);
  // Swap the corresponding head from the matching pose on the other sheet.
  if(head!==armor){
    c.clearRect(64,0,72,top+34);
    c.save();c.beginPath();c.rect(64,0,72,top+35);c.clip();pose(hair,head);c.restore();
  }
  // Fit the woven pattern into the painted garment as it turns and swings.
  const pixels=c.getImageData(0,0,192,256),p=pixels.data;
  let pattern;
  const row=idle?0:cell[1]/256;
  const drift=idle?0:[-3,0,4,1][cell[0]/192];
  const left=row===2?10:row===1?22:40;
  const width=row===2?104:112;
  if(mantle){
    c.clearRect(0,0,192,256);
    c.drawImage(mantle,left+drift,top+28,width,143);
    pattern=c.getImageData(0,0,192,256).data;
  }
  let center=0,count=0;
  for(let k=0;k<p.length;k+=4){
    if(!p[k+3])continue;
    const u=(k/4)%192,v=Math.floor(k/768);
    if(v>=top+7&&v<top+24&&u>57&&u<140){center+=u;count++;}
    const cloth=v>top+30 && v<192 && p[k+1]>p[k+2]*1.08 && p[k]<p[k+1]*1.15;
    const hand=(u-x)**2+(v-y)**2<165 || (u-sx)**2+(v-sy)**2<165;
    if(cloth && !hand && pattern){
      const sample=pattern[k+3]>100?k:((Math.min(167,v)*192+left+54)*4);
      const shade=.45+p[k+1]/150;
      for(let j=0;j<3;j++)p[k+j]=pattern[sample+j]*shade;
      continue;
    }
    const dye=materials[hand?gloves:v>189?boots:0];
    if(!dye)continue;
    const light=(p[k]*.3+p[k+1]*.55+p[k+2]*.15);
    for(let j=0;j<3;j++)p[k+j]=light*dye[j];
  }
  c.putImageData(pixels,0,0);
  if(mantle){
    c.save();
    c.globalCompositeOperation='destination-over';
    c.drawImage(mantle,left+drift,top+28,width,143);
    c.restore();
    if(row<2)c.drawImage(mantle,124,22,72,48,row===0?81:94,top+34,30,16);
  }
  if(cap){
    const w=hat>=4?55:33;
    c.drawImage(cap,(count?center/count:96)-w/2,top+(hat>=4?-10:0),w,hat>=4?38:34);
  }
  layers.set(id,canvas);
  return canvas;
}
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

function paint(ctx,gear,action,frame,left,direction='SE',magic={}){
  const [armor,weapon,shield]=gear;
  const idle=action==='idle', walking=action==='walk';
  const row=rows[direction];
  const col=walking?frame>>1:clips[action]?.[frame]??0;
  const between=walking && frame%2===1;
  const source=idle?'body':walking?(between?'step':'hex'):'duel';
  const cell=[col*192,row*256];
  const body=image(source+armor);
  const blade=image(weapons[weapon]), guard=image(shields[shield]);
  if([body,blade,guard].some(img=>img && (!img.complete || !img.naturalWidth)))return false;
  let x,y,sx,sy,angle;
  if(idle){
    x=96+([116,118,117][armor]-200)*.4; y=129; sx=131; sy=129;
    angle=[38,34,41,38,40][weapon]??38;
  }else if(walking){
    const point=between?passing[row][col]:grips[armor][row][col];
    [x,y,sx,sy]=point.map(v=>v*(between?2:4/3));
    angle=row===0?38:row===3?20:Math.max(18,65-(x-46)*.5);
  }else{
    [x,y,sx,sy]=fists[row][col].map(v=>2*v);
    if(row===3 && col===0 && armor){x=154;y=134;sx=62;sy=36;}
    if(row===2 && col===0 && armor===1){x=154;y=130;sx=66;sy=32;}
    if(row===2 && col===0 && armor===2){x=140;y=128;sx=62;sy=36;}
    if(row===3&&col===2){x=128;y=58;sx=42;sy=126;}
    if(row===2&&col===2&&armor===1){x=99;y=124;}
    if(row===0&&col===0&&armor===2){x=64;y=50;}
    angle=angles[action][frame];
    if(action==='strike'&&col===1)angle=[150,angle,angle-36,10][row];
    if(action==='block')sy-=[0,6,11,12,8,1][frame];
  }
  const top=idle||walking?12:[16,33,20,26][col];
  const dressed=dress(body,source,gear,cell,x,y,sx,sy,top);
  if(!dressed)return false;
  ctx.clearRect(0,0,384,384);
  ctx.save();
  ctx.translate(192,344);
  if(idle?left:direction.endsWith('W'))ctx.scale(-1,1);
  const reach=action==='block'?[0,3,6,6,4,1][frame]:action==='strike'?[0,2,3,7,10,7,3,0][frame]:
    action==='hit'?[-5,-10,-5,0][frame]:0;
  ctx.translate(-96+(row===1||row===2?reach:0),-244+(row<2?reach:-reach)*.5);
  function drawBody(){
    if(dressed!==body)ctx.drawImage(dressed,0,0);
    else if(idle)ctx.drawImage(body,([29,48,67][armor]-200)*.4+96,10,120,240);
    else ctx.drawImage(body,...cell,192,256,0,0,192,256);
  }
  function drawShield(){
    if(!guard)return;
    const h=[88,111,114][shield];
    const w=walking?60:Math.min(70,h*guard.naturalWidth/guard.naturalHeight);
    ctx.drawImage(guard,sx-w/2,sy-h/2,w,h);
  }
  const front=idle||row===0||(!walking && row===3 && col===0&&armor);
  const blocking=action==='block'&&row<2;
  if(!front && !blocking)drawShield();
  ctx.save();
  if(magic.armor){ctx.shadowBlur=magic.blur;ctx.shadowColor=magic.armor;}
  drawBody();
  ctx.restore();
  if(front&&!blocking)drawShield();
  if(blade){
    const h=[94,112,106,84,91][weapon]*(action==='strike'&&col===1&&(row===0||row===3) ? .65 : 1);
    const w=h*blade.naturalWidth/blade.naturalHeight;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle*Math.PI/180);
    if(weapon<3)ctx.scale(1,-1);
    const offset=weapon===2?23*h/360:weapon===4?w*.06:0;
    if(magic.blade){ctx.shadowBlur=magic.blur;ctx.shadowColor=magic.blade;}
    ctx.drawImage(blade,-w/2+offset,-h*(weapon>=3 ? .875 : idle ? (weapon===0 ? .145 : .125) : weapon===2 ? .085 : .13),w,h);
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.arc(x,y,5.5,0,Math.PI*2);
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
  const details=document.createElement('details');
  const more=document.createElement('summary');
  more.textContent='Head, boots, gloves & cloak';
  more.style.cssText='cursor:pointer;margin-top:7px;font-size:14px';
  details.append(more);
  panel.append(details);
  const accessories=row();
  details.append(accessories);
  const selects=[['Leather','Steel','Dragonscale'],['Sword','Longsword','Axe','Mallet','Hammer','Unarmed'],['Oak','Gilt','Dragon','No shield'],['Suit head','Steel helm','Scale helm','Fur','Felt','Magic','Bare head'],['Suit boots','Leather boots','Steel boots','Scale boots'],['Suit gloves','Leather gloves','Steel gloves','Scale gloves'],['No cloak','Traveler’s Cloak','Ranger’s Cloak','Emberweave Cloak','Frostweave Cloak','Cloak of Shadows','Cloak of the Tide','Phoenix Mantle','Dragonscale Mantle','Scout’s Cloak','Cloak of Darkness']].map((names,i)=>{
    const select=document.createElement('select');
    select.setAttribute('aria-label',['Armor','Weapon','Shield','Head','Boots','Gloves','Cloak'][i]);
    select.style.cssText=style;
    select.onchange=()=>select.blur();
    for(const name of names)select.add(new Option(name));
    (i<3?choices:accessories).append(select);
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
    if(directions.includes(name))summary.textContent='HD avatar · Facing '+name;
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
  // Each walk button also selects the heading for subsequent combat samples.
  const extra=row();
  extra.style.cssText='display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-top:7px';
  for(const dir of directions){
    const b=button('Walk '+dir,()=>sample(dir));
    b.title='Walk and face '+dir;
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
    summary.textContent='HD avatar';
    repeat=false;
    loop.textContent='Repeat off';
    stop();
  }
  panel.addEventListener('toggle',()=>{if(!panel.open)cancel()});
  const query=new URLSearchParams(window.location.search);
  let equipped=query.get('cloaks')==='try'||query.get('gear')==='try';
  if(equipped){
    mode.textContent='Use costume';
    selects.forEach(s=>s.disabled=true);
  }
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
  const {BODY,RIGHT_HAND,LEFT_HAND,HEAD,FEET,GLOVES,CLOAK=10}=ember.constants.INVENTORY.BODYPART;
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
  player.faceOpponent=target=>{
    if(!target || !Number.isFinite(target.x+target.y))return;
    const dx=target.x-player.x,dy=target.y-player.y;
    if(dx||dy)direction=heading(dx,dy);
    left=direction.endsWith('W');
  };
  const attack=anim=>{
    if(anim.key==='avatar-attack'){
      left=direction.endsWith('W');
      play('strike');
    }
  };
  base.on('animationstart',attack);
  player.previewReaction=(damage,target)=>{player.faceOpponent(target);play(damage>0?'hit':'block');};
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
    if(moving&&!action){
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
    const equipped=part=>look(items.find(item=>item.bodypart===part));
    const costume=ui.read();
    const gear=costume||[equipped(BODY)??0,equipped(RIGHT_HAND)??5,equipped(LEFT_HAND)??3,
      hats.includes(equipped(HEAD))?hats.indexOf(equipped(HEAD)):6,
      (equipped(FEET)??0)+1,(equipped(GLOVES)??0)+1,equipped(CLOAK)??0];
    if(suit!==gear[0]){
      suit=gear[0];
      // Request the visible pose before queueing all the motion frames.
      image('body'+suit);
      image(weapons[gear[1]]);
      image(shields[gear[2]]);
      image('hex'+suit);
      image('step'+suit);
      image('duel'+suit);
    }
    let frame=Math.floor((now-start)/({strike:85,block:115,hit:135,walk:70}[action]||1));
    if(action){
      const count=action==='walk'?8:clips[action].length;
      if(sampleActive && ui.repeating())frame%=count;
      else if(frame>=count){
        action='';
        sampleActive=false;
      }
    }
    if(moving)walkTime+=scene.game.loop.delta;
    const pose=action||(moving?'walk':'idle');
    if(!action)frame=moving?Math.floor(walkTime/70)%8:0;
    const effects=ember.gameManager?.effectPreferences;
    const shine=!effects?.reducedMotion && effects?.lighting!==false &&
      !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const colors={Uncommon:'#6fffac',Rare:'#69dfff',Epic:'#d091ff',Legendary:'#ffbd48'};
    const aura=part=>colors[items.find(i=>i.bodypart===part)?.enchantment];
    const magic=!costume && shine ? {
      blade:aura(7)||aura(RIGHT_HAND),armor:aura(6)||aura(BODY)
    }:{};
    if(magic.blade||magic.armor)magic.blur=12+Math.round(6*Math.sin(now*.003));
    const gleam=gear[6]>1&&shine?
      Math.round(3+3*Math.sin(now*.003)):0;
    const stamp=[...gear,pose,frame,left,direction,gleam,magic.blade,magic.armor,magic.blur].join('/');
    if(stamp!==last){
      if(!paint(texture.getContext(),gear,pose,frame,left,direction,magic))return;
      if(gleam){
        const ctx=texture.getContext();
        const rear=pose!=='idle'&&direction.startsWith('N');
        const side=left?-1:1;
        ctx.save();
        ctx.globalAlpha=gleam*.09;
        ctx.fillStyle=['','','#c7ff90','#ff9934','#bdeaff','#c990ff','#5eeaff','#ffd341','#ff734e','#84e084','#b488fc'][gear[6]];
        ctx.beginPath();
        ctx.arc(192+(rear?-15:5)*side,rear?244:157,gleam*.45,0,2*Math.PI);
        ctx.fill();ctx.restore();
      }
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
    delete player.faceOpponent;
    layers.clear();
    if(scene.textures?.exists(key))scene.textures.remove(key);
  });
  return true;
}
