// Higher-resolution terrain is only a visual layer. Original scene tiles,
// travel costs, sight costs, spawn points and terrain effects are untouched.
const WORLD_WIDTH = 3527;
const WORLD_HEIGHT = 3564;
const GRID = 4;
export const REGION_LIMIT = 9;
export const REGION_LOAD_LIMIT = 2;

export function regionalPatches(mapName) {
  if (!['m4','m5','m6','m7','m8','m9','m10','m11','final'].includes(mapName)) return [];
  const mapWidth=mapName==='final'?2664:WORLD_WIDTH, mapHeight=mapName==='final'?4716:WORLD_HEIGHT;
  return Array.from({length: GRID * GRID}, (_, i) => {
    const col = i % GRID, row = Math.floor(i / GRID);
    const x = Math.floor(col*mapWidth / GRID);
    const y = Math.floor(row*mapHeight / GRID);
    return {
      key: 'r' + row + 'c' + col, x, y,
      width: Math.floor((col+1)*mapWidth/GRID)-x,
      height: Math.floor((row+1)*mapHeight/GRID)-y
    };
  });
}

// Prefer visible regions to the surrounding preload margin, then choose the
// closest to the camera. This bounds texture memory on small mobile devices.
export function selectRegionalPatches(patches, view, zoom, limit=REGION_LIMIT) {
  if (!view || !Number.isFinite(view.x) || !Number.isFinite(view.y) ||
      view.width <= 0 || view.height <= 0 || zoom < .5) return [];
  const intersects = (p, margin) => p.x < view.x+view.width+margin &&
    p.x+p.width > view.x-margin && p.y < view.y+view.height+margin && p.y+p.height > view.y-margin;
  const centerX=view.x+view.width/2,centerY=view.y+view.height/2;
  const distance = p => (p.x+p.width/2-centerX)**2+(p.y+p.height/2-centerY)**2;
  return patches.filter(p=>intersects(p,160)).sort((a,b)=>
    Number(intersects(b,0))-Number(intersects(a,0))||distance(a)-distance(b)).slice(0,limit);
}

export default class RegionalTerrain {
  constructor(scene, mapName) {
    this.scene=scene;
    this.mapName=mapName;
    this.patches=regionalPatches(mapName);
    this.layer=scene.add.container(0,0);
    this.loaded=new Map();
    this.pending=new Map();
    this.failed=new Set();
    this.active=true;
    this.wanted=new Set();
    this.nextUpdate=0;
    scene.events.once('shutdown',()=>this.destroy());
  }

  textureKey(patch) { return 'regional_' + this.mapName + '_' + patch.key; }

  evict(key) {
    const item=this.loaded.get(key);
    if (!item) return;
    if(item.sprite.scene) item.sprite.destroy();
    if(this.scene.textures.exists(item.textureKey)) this.scene.textures.remove(item.textureKey);
    this.loaded.delete(key);
  }

  load(patch) {
    const textureKey=this.textureKey(patch), img=new Image();
    this.pending.set(patch.key,img);
    img.onload=()=>{
      this.pending.delete(patch.key);
      img.onload=img.onerror=null;
      if(!this.active || !this.wanted.has(patch.key)) return;
      try {
        if(!this.scene.textures.exists(textureKey)) this.scene.textures.addImage(textureKey,img);
        if(!this.scene.textures.exists(textureKey)) throw Error('regional terrain texture unavailable');
        const sprite=this.scene.make.image({x:patch.x,y:patch.y,key:textureKey,add:false});
        sprite.setOrigin(0,0).setDisplaySize(patch.width,patch.height);
        this.layer.add(sprite);
        this.loaded.set(patch.key,{sprite,textureKey});
      } catch(error) {
        if(this.scene.textures.exists(textureKey)) this.scene.textures.remove(textureKey);
        this.failed.add(patch.key);
        console.warn('Regional terrain unavailable; using base map',patch.key,error);
      }
    };
    img.onerror=()=>{
      this.pending.delete(patch.key);
      this.failed.add(patch.key);
      img.onload=img.onerror=null;
    };
    img.src='/images/maps/hd/regions/'+this.mapName+'/'+patch.key+'.webp';
  }

  update(time) {
    if(!this.active || time<this.nextUpdate) return;
    this.nextUpdate=time+150;
    const camera=this.scene.cameras.main;
    const desired=selectRegionalPatches(this.patches,camera.worldView,camera.zoom);
    this.wanted=new Set(desired.map(p=>p.key));
    for(const key of this.loaded.keys()) if(!this.wanted.has(key)) this.evict(key);
    for(const [key,img] of this.pending) if(!this.wanted.has(key)){
      img.onload=img.onerror=null;
      img.removeAttribute('src');
      this.pending.delete(key);
    }
    for(const patch of desired){
      if(this.pending.size>=REGION_LOAD_LIMIT) break;
      if(!this.loaded.has(patch.key)&&!this.pending.has(patch.key)&&!this.failed.has(patch.key)) this.load(patch);
    }
  }

  destroy() {
    this.active=false;
    for(const img of this.pending.values()){
      img.onload=img.onerror=null;
      img.removeAttribute('src');
    }
    this.pending.clear();
    for(const key of this.loaded.keys()) this.evict(key);
    if(this.layer.scene) this.layer.destroy();
  }
}


