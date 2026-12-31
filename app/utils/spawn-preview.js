import { GALLEON } from './pirate-bay';
// Deliberate review scenarios are opt-in and restricted to the HD draft deploy.
export const PREVIEW_HOST='deploy-preview-42--eager-shaw-5f97a8.netlify.app';
export const PREVIEW_SPAWN_DELAY=2500;

// The M9 map has two genuine sea transports, 901 (galley) and 902
// (frigate). Hex (54,20) is non-portal open water, two tiles from the
// outer whirlpool at (54,22). Use the ordinary saved-boarding path.
export function whirlpoolShipPreview(hostname,map,kind,art,random=Math.random){
  if(hostname!==PREVIEW_HOST||map!=='m9'||kind!=='whirlpool'||art==='classic')return null;
  return {x:54,y:20,transportId:random()<.5?901:902};
}
export function shipPreviewBootData(data,preview,seaFlag){
  if(!preview)return data;
  const {x,y,transportId}=preview;
  return {
    ...data,
    overrideMap:{...data.overrideMap,map:data.map,x,y},
    storedPlayerTile:{x,y},
    storedPlayerAttrs:{...data.storedPlayerAttrs,boardedTransport:transportId,tF:seaFlag},
    boarded:transportId,
    spawnTile:{x,y}
  };
}
export function specialSpawnPreview(hostname,map,kind,art){
  if(hostname!==PREVIEW_HOST||art==='classic')return null;
  if(map==='m4' && kind==='spider')return {agent:'spider',x:12,y:6,rate:4};
  if(map==='m12' && kind==='pirate-galleon')return {agent:GALLEON.pool[0],x:GALLEON.x,y:GALLEON.y,rate:4};
  if(map==='m9-castle'&&['merfolk-fighter','merfolk-siren','elemental-wave'].includes(kind))return {agent:kind,x:36,y:17,rate:4};
  if(map==='m11'&&['elemental-vine-beast','eyestalk','young-eyestalk'].includes(kind))return {agent:kind,x:11,y:7,rate:4};
  if(map==='cemetery'&&['skeleton','ghost','zombie-wose'].includes(kind))return {agent:kind,x:21,y:15,rate:4};
  return null;
}
export function sceneSpawnPreview(scene){
  const host=typeof window==='undefined'?'':window.location.hostname;
  // Query-param fallback also covers the route's initial boot/render timing.
  const query=host===PREVIEW_HOST ? new URLSearchParams(window.location.search) : null;
  return specialSpawnPreview(host,scene.mapname,scene.ember?.debug?.spawnpreview || query?.get('spawnpreview'),scene.ember?.debug?.art || query?.get('art'));
}
// Never fabricate a location or an enemy not in the original encounter pool.
export function findPreviewSpawn(groups,preview){
  if(!preview||!Array.isArray(groups))return null;
  for(let i=0;i<groups.length;i++){
    const location=groups[i].locations?.find(p=>p.x===preview.x&&p.y===preview.y&&(p.pool||groups[i].globalPool||[]).includes(preview.agent));
    if(location)return {groupIndex:i,location,agent:preview.agent};
  }
  return null;
}


// All direct draft map links are tours. The regular play route still uses its save.
export function isMapTour(location = typeof window === 'undefined' ? null : window.location) {
  return location?.hostname === PREVIEW_HOST && !!new URLSearchParams(location.search).get('map');
}

export function stairReview(scene,location=typeof window==='undefined'?null:window.location) {
  if(!isMapTour(location) || scene.mapname!=='m2_pyramid' || scene.ember.debug?.art==='classic') return false;
  const q=new URLSearchParams(location.search);
  return q.get('stairs')==='1' && q.get('x')==='20' && q.get('y')==='10';
}

const guardians = [
  { map:'cave1', kind:'crystal-boss', boss:true, x:30, y:5, gx:33, gy:5, theme:'amethyst', name:'Amethyst Sovereign', light:0xf3bdff, dark:0x9842e2 },
  { map:'m3-hut-cave', kind:'frost-guardian', x:13, y:8, gx:16, gy:7, theme:'frost', name:'Frost Guardian', light:0x84f4ff, dark:0x2172cf },
  { map:'cave1', kind:'amethyst-guardian', x:30, y:5, gx:33, gy:5, theme:'amethyst', name:'Amethyst Guardian', light:0xf3bdff, dark:0x9842e2 }
];

export function guardianReview(scene, location=typeof window==='undefined'?null:window.location) {
  if(!isMapTour(location) || scene.ember.debug?.art==='classic') return null;
  const q=new URLSearchParams(location.search);
  if(q.get('art')==='classic' || q.get('map')!==scene.mapname) return null;
  return guardians.find(g=>g.map===scene.mapname && q.get('spawnpreview')===g.kind &&
    q.get('x')===String(g.x) && q.get('y')===String(g.y)) || null;
}

export function giantShipPreview(host,map,kind,art) {
  if(host!==PREVIEW_HOST || map!=='m10' || kind!=='river-giants' || art==='classic') return null;
  return {x:26,y:37,transportId:1001};
}

export function giantReview(scene, location=typeof window==='undefined'?null:window.location) {
  if(!isMapTour(location)) return null;
  const q=new URLSearchParams(location.search);
  return giantShipPreview(location.hostname,scene.mapname,q.get('spawnpreview'),scene.ember.debug?.art || q.get('art'));
}
