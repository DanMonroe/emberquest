import { staticArtwork } from 'emberquest/utils/effect-preferences';
// Tile coordinates are registered to the 3527 x 3564 painted landscape.
export const CROWN='frozen-crown';

export function northernRoute(map,name){
  const [x,y,destination]=name==='m7' ? [45,5,[32,46]] : [17,3,[52,9]];
  const sceneTiles=map.sceneTiles.slice();
  const row=sceneTiles[y]=sceneTiles[y].slice();
  const tile=row[x];
  row[x]={...tile,spcl:{...tile.spcl,map:CROWN,x:destination[0],y:destination[1]}};
  return {...map,sceneTiles};
}

function terrain(x,y){
  const pass=y>=41 && Math.abs(x-32)<=Math.max(1,45-y);
  const mountains=y<3 || x<2 || x>63 || (y>=42 && !pass) ||
    (y<7 && (x<19 || (x>=36 && x<=44))) ||
    (x<6 && y>31) || (x>57 && y>35) || (x>=47 && x<=53 && y===38);
  const lake=((x-32)/15)**2+((y-26)/7.4)**2<1 ||
    ((x-7)/5)**2+((y-22)/2.5)**2<1;
  if(mountains)return {w:'Ms',sC:128,tF:4,spdC:.3};
  if(lake)return {w:'Ai',sC:1,tF:22,spdC:.7};
  return {w:'Aa',sC:1,tF:6,spdC:.8};
}

function pack(key,sites,offset){
  return {spawnInterval:6400,limit:2,locations:sites.map(([x,y],i)=>({
    id:offset+i,x,y,pool:[key],override:{levelRange:5},patrol:{method:'wander'}
  }))};
}

export function frozenCrown(portal){
  const sceneTiles=Array.from({length:50},(_,y)=>Array.from({length:66},(_,x)=>({
    x,y,sF:0,spcl:0,...terrain(x,y)
  })));
  sceneTiles[48][32].spcl={value:portal,map:'m7',x:45,y:6};
  Object.assign(sceneTiles[8][52],{w:'Aa^Vaa',spcl:{value:portal,map:'igloo',x:16,y:3}});
  return {
    mapDisplayName:'The Frozen Crown',showMapDisplayName:true,
    mapUrl:'/images/maps/hd/crown.webp',player:{startX:32,startY:46},
    sceneTiles,chests:[],signs:[],
    spawnLocations:{players:[{x:32,y:46}],transports:[],agents:[
      pack('bear',[[19,29],[43,24],[30,20],[9,25]],1),
      pack('dog',[[21,36],[48,33],[33,14],[56,20]],5)
    ]}
  };
}

export const king={
  kind:'northking',theme:'northking',name:'King of the North',forest:true,boss:true,
  gx:14,gy:10,hp:108,light:0xb3f6ff,dark:0x214865,
  attacks:['Glacial charge','Icebreaker'],radii:[52,86],windups:[1550,2150],
  sounds:['howl','bite','goliathtree','punch'],trophy:'Frost Fang'
};

export function northernSpawn(key,config){
  const bear=key==='bear';
  return {...config,name:bear?'Polar Bear':'Arctic Wolf',
    forestSheet:'awakening-'+(bear?'polar':'arctic')};
}

export function loadNorth(scene){
  if(scene.mapname!==CROWN)return;
  for(const sheet of ['polar','arctic','northking']){
    const key='awakening-'+sheet;
    if(!scene.textures.exists(key))scene.load.spritesheet(key,'/images/agents/hd/'+sheet+'.webp',
      {frameWidth:288,frameHeight:256});
  }
}

// Anchor glints to lake tiles, so they stay on the ice during camera pans.
export function crownLights(scene, layer, t, prefs){
  if (prefs.lighting === false) return;
  const seen = scene.lastSeenTiles;
  if (seen?.has('52_8')) {
    const door = scene.board.tileXYToWorldXY(52,8);
    const pulse = .95 + .05*Math.sin(t*2.1);
    for(let radius=32;radius>=4;radius-=4){
      layer.fillStyle(0xffaf42,.085*pulse).fillEllipse(door.x,door.y+5,radius*2,radius*.9);
    }
  }
  if (prefs.water === false || !seen) return;
  for(const key of seen){
    const [x,y]=key.split('_').map(Number);
    if(scene.mapData.sceneTiles[y]?.[x]?.w!=='Ai')continue;
    const phase = t*1.35+x*3.7+y*4.3;
    const glow = Math.sin(phase);
    if(glow<.89)continue;
    const p=scene.board.tileXYToWorldXY(x,y);
    const dx=13*Math.cos(x*7+y),dy=15*Math.sin(y*3+x);
    layer.fillStyle(0xdfffff,(glow-.89)*4)
      .fillEllipse(p.x+dx,p.y+dy,6+14*(glow-.89),1.6)
      .fillEllipse(p.x+dx-3,p.y+dy+3,4,1);
  }
}

export function northernEffects(scene){
  const crown=scene.mapname===CROWN;
  if(!crown && scene.mapname!=='m7')return;
  const [x,y,label]=crown?[32,48,'↓ Icewilde']:[45,5,'↑ Frozen Crown'];
  const pos=scene.board.tileXYToWorldXY(x,y);
  const sign=scene.add.text(pos.x,pos.y-28,label,{
    fontFamily:'serif',fontSize:'15px',color:'#fff4c9',stroke:'#102843',strokeThickness:4
  }).setOrigin(.5,1).setDepth(3).setVisible(false);
  const sky=crown && scene.add.graphics().setDepth(6);
  const light=crown && scene.add.graphics().setDepth(1);
  const motion=typeof window==='undefined' ? null : window.matchMedia('(prefers-reduced-motion: reduce)');
  function draw(time){
    sign.setVisible(!!scene.lastSeenTiles?.has(x+'_'+y));
    if(!sky)return;
    sky.clear();
    light.clear();
    const prefs=scene.ember.gameManager.effectPreferences || {};
    if(staticArtwork(prefs) || motion?.matches)return;
    crownLights(scene,light,time/1000,prefs);
    const {x:left,y:top,width,height}=scene.cameras.main.worldView;
    const t=time/1000;
    for(let i=0;i<80;i++){
      const u=i/80;
      const h=height*(.085+.03*Math.sin(11*u+t*.4)+.025*Math.sin(19*u-t*.34));
      if(prefs.lighting!==false)sky.fillStyle(i<42?0x59ffcf:0x9988ff,.06+.045*Math.sin(7*u+t*.6))
        .fillTriangle(left+width*u,top,left+width*(u+.035),top,left+width*u-12,top+h);
      sky.fillStyle(0xffffff,.68).fillCircle(left+(i*173+t*13)%width,
        top+(i*97+t*(19+i%23))%height,1+i%3*.42);
    }
  }
  scene.events.on('update',draw);
  scene.events.once('shutdown',()=>scene.events.off('update',draw));
}
