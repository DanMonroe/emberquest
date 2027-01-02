// Audit every map currently supported by MapService, including nested interiors.
// Run: node scripts/audit-map-portals.cjs
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const dir = path.join(root, 'node_modules/emberquest-map-data/tiledata');
const service = fs.readFileSync(path.join(root, 'app/services/map.js'), 'utf8');
const names = [...service.matchAll(/case '([^']+)':\s*\n\s*result = await import/g)].map(m => m[1]);
const constants = Function(fs.readFileSync(path.join(dir, 'constants.js'), 'utf8').replace(/export\s*\{\s*constants\s*\};?/, 'return constants;'))();
const maps = Object.fromEntries(names.map(name => [name, Function('constants', fs.readFileSync(path.join(dir, name + '.js'), 'utf8').replace(/^import[^\n]*\n/, '').replace('export default', 'return'))(constants)]));
const portals = {};
const errors = [];
const warnings = [];
const tileAt = (map, x, y) => map?.sceneTiles?.[y]?.[x];
const portalValue = constants.FLAGS.SPECIAL.PORTAL.value;
const cabinArt = Function(fs.readFileSync(path.join(root,"app/utils/cabin-art.js"),"utf8").replace(/export /g,"")+";return cabinArt")();
const land = constants.FLAGS.TRAVEL.LAND.value;
const sea = constants.FLAGS.TRAVEL.SEA.value;
const impassable = constants.FLAGS.TRAVEL.IMPASSABLE.value;
function reachable(map, start, goals, blocked = new Set(), mode = land) {
  const passable = t => !!t && !!(t.tF & mode) && !(t.tF & impassable);
  if (!passable(tileAt(map,start.x,start.y))) return false;
  const queue = [start], seen = new Set(), goalKeys = new Set(goals.map(t => t.x+','+t.y));
  for (let i=0; i<queue.length; i++) {
    const {x,y} = queue[i], key = x+','+y;
    if (seen.has(key) || blocked.has(key) || !passable(tileAt(map,x,y))) continue;
    seen.add(key);
    if (goalKeys.has(key)) return true;
    const dy = x%2 ? -1 : 1;
    queue.push({x,y:y-1},{x,y:y+1},{x:x-1,y},{x:x+1,y},{x:x-1,y:y+dy},{x:x+1,y:y+dy});
  }
  return false;
}
for (const [name,map] of Object.entries(maps)) {
  portals[name] = [];
  map.sceneTiles.forEach((row,y) => row.forEach((t,x) => {
    if (t.spcl?.value !== portalValue) return;
    const dest = t.spcl;
    portals[name].push({x,y,map:dest.map,toX:dest.x,toY:dest.y,requires:dest.requires});
    const target = tileAt(maps[dest.map],dest.x,dest.y);
    if (!target) errors.push(name+' '+x+','+y+' -> missing '+dest.map+' '+dest.x+','+dest.y);
    else if (target.tF & impassable) warnings.push(name+' '+x+','+y+' -> impassable '+dest.map+' '+dest.x+','+dest.y);
  }));
}
const interiorNames = new Set(names.filter(n => /cabin|cave|hut|igloo|cemetery|pyramid|castle|final/.test(n)));
const interiors = [];
for (const [name, list] of Object.entries(portals)) {
  for (const to of [...new Set(list.map(p => p.map))]) {
    if (!interiorNames.has(to) || name === to || interiorNames.has(name) && to === 'castle') continue;
    const incoming = list.filter(p => p.map === to);
    const exits = (portals[to] || []).filter(p => p.map === name);
    const targets = [...new Map(incoming.map(p=>[p.toX+','+p.toY,{x:p.toX,y:p.toY}])).values()];
    const blocked = new Set((cabinArt(to)?.blockedTiles || []).map(t=>t.x+','+t.y));
    const checked = exits.length > 0 && targets.every(t => [land,sea].some(mode => reachable(maps[to], t, exits, blocked, mode)));
    if(cabinArt(to)) {
      for(const chest of maps[to].chests || []) if(!targets.some(t=>reachable(maps[to],t,[chest],blocked))) errors.push(to+' chest '+chest.id+' inaccessible with HD furnishings');
      for(const p of exits) if(blocked.has(p.x+','+p.y)) errors.push(to+' HD fixture blocks portal '+p.x+','+p.y);
    }
    interiors.push({from:name,to, entrances:incoming.map(p=>[p.x,p.y]), arrivals:targets, exits:exits.map(p=>[p.x,p.y]), landOrSeaReturnReachable:checked});
    if (!checked) warnings.push(name+' -> '+to+' has no confirmed ungated land or sea return route (inspect requirements / transport)');
  }
}
console.log(JSON.stringify({maps:names.length,portalTiles:Object.values(portals).reduce((n,p)=>n+p.length,0),interiors,errors,warnings},null,2));
if (errors.length) process.exitCode=1;
