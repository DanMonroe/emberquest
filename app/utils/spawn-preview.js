// Deliberate review scenarios are opt-in and restricted to the HD draft deploy.
export const PREVIEW_HOST='deploy-preview-42--eager-shaw-5f97a8.netlify.app';
export const PREVIEW_SPAWN_DELAY=2500;
export function specialSpawnPreview(hostname,map,kind,art){
  if(hostname!==PREVIEW_HOST||art==='classic')return null;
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
