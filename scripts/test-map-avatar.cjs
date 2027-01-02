const fs=require('fs'),assert=require('node:assert/strict'),Events=require('node:events');
const root='app/utils/';
let ready=true;
class Art {
  get complete(){return ready}
  set src(url){
    assert(fs.existsSync('public'+url),url);
    this.url=url;
    this.naturalWidth=100;
    this.naturalHeight=200;
  }
}
let draws=[],cssButtons=[],selects=[],removed=false;
const ctx={drawImage(img,...args){assert(args.every(Number.isFinite));draws.push(img.url)}};
for(const key of ['clearRect','save','restore','translate','scale','rotate','beginPath','arc','clip']){
  ctx[key]=(...args)=>assert(args.every(Number.isFinite));
}
const document={body:{append(){}},createElement(tag){
  const el={style:{},selectedIndex:0,append(){},add(){},addEventListener(){},setAttribute(){},remove(){removed=true}};
  if(tag==='button')cssButtons.push(el);
  if(tag==='select')selects.push(el);
  return el;
}};
const location={search:'?map=m2&avatar=hd'};
const source=fs.readFileSync(root+'map-avatar.js','utf8').replace(/^import .*$/gm,'').replace('export function','function');
const journal=fs.readFileSync(root+'journal-appearance.js','utf8').replaceAll('export function','function');
const {paint,attach}=Function('Image','document','window','Option','isMapTour',journal+'\n'+source+'\nreturn {paint,attach:attachMapAvatar}')(
  Art,document,{location},function(){},()=>location.search.includes('map='));
let cases=0;
for(let a=0;a<3;a++)for(let w=0;w<6;w++)for(let s=0;s<4;s++)for(const left of [true,false]){
  for(const [pose,n] of Object.entries({idle:1,walk:8,strike:8,block:6,hit:4})){
    for(let i=0;i<n;i++){
      draws=[];
      assert(paint(ctx,[a,w,s],pose,i,left));
      assert(draws.length>0);
      cases++;
    }
  }
}
const sprite={setVisible(v){this.visible=v;return this},setAlpha(a){this.alpha=a;return this},setOrigin(){return this},setScale(){return this}};
const scene={textures:{createCanvas:()=>({getContext:()=>ctx,refresh(){}}),exists:()=>true,remove(){}},
  add:{image:()=>sprite},events:new Events(),game:{loop:{delta:80}},time:{now:0}};
const base=Object.assign(new Events(),{alpha:1,visible:true,scene,setAlpha:sprite.setAlpha});
const player=Object.assign(new Events(),{x:1,y:0,scene,phaserAgentSprite:base,add(){},agent:{equippedInventory:[]},
  ember:{debug:{art:'classic'},constants:{INVENTORY:{BODYPART:{BODY:0,LEFT_HAND:4,RIGHT_HAND:5}}}}});
assert.equal(attach(player),false);
player.ember.debug.art='hd';
location.search='?avatar=hd';
assert.equal(attach(player),false);
location.search='?map=m2';
assert.equal(attach(player),false);
location.search+='&avatar=hd';
assert(attach(player));
const tick=()=>{draws=[];scene.events.emit('postupdate');return draws.join(' ')};
ready=false;
assert.equal(tick(),'');
assert(!sprite.visible && base.alpha===1);
ready=true;
assert.match(tick(),/body0/);
assert.equal(base.alpha,0);
player.x--;
assert.match(tick(),/walk1/);
selects[0].selectedIndex=1;
assert.match(tick(),/body1/);
base.emit('animationstart',{key:'avatar-attack'});
assert.match(tick(),/steel-combat0/);
assert.equal(player.statusBarOffsetY,-20);
player.previewReaction(0);
assert.match(tick(),/steel-combat2/);
assert.equal(player.statusBarOffsetY,0);
player.previewReaction(1);
assert.match(tick(),/steel-combat3/);
player.boardedTransport={};
tick();
assert(!sprite.visible && base.alpha===1);
player.boardedTransport=null;
scene.time.now=1000;
cssButtons[3].onclick();
player.agent.equippedInventory=[{bodypart:0,img:'/images/items/dragon/body.png'}];
assert.match(tick(),/body2/);
assert(sprite.visible);
const tap=label=>cssButtons.find(b=>b.textContent===label).onclick();
tap("Walk left");
assert.match(tick(),/dragon0/);
tap("Repeat off");
scene.time.now+=608*3+152;
assert.match(tick(),/dragon2/);
tap("Block");
scene.time.now+=115*7;
assert.match(tick(),/dragon-combat2/);
tap("Take hit");
scene.time.now+=135*9;
assert.match(tick(),/dragon-combat3/);
tap("Attack");
scene.time.now+=85*18;
assert.match(tick(),/dragon-combat0/);
player.x++;
assert.match(tick(),/dragon[0-7]/);
assert(cssButtons.some(b=>b.textContent==="Repeat off"));
assert.match(tick(),/body2/);
player.emit('destroy');
assert(removed && !scene.events.listenerCount('postupdate') && !base.listenerCount('animationstart'));
console.log(cases+' map poses and preview lifecycle passed');
