// Run from the repo root after pnpm install. Writes the audit as JSON to stdout.
const fs = require('node:fs');
const read = p => fs.readFileSync(p, 'utf8');
const clean = s => s.replace(/\/\*[^]*?\*\/|\/\/[^\n]*/g, '');
const val = (s, key) => s.match(new RegExp('\\b'+key+'\\s*:\\s*[\\x27"]([^\\x27"]+)'))?.[1];
const transports = {};
const groups = {};
const maps = [];
const encounters = [];
async function audit() {
  // Resolve Ember's extensionless relative imports in a standalone Node process.
  const moduleURL = path => 'data:text/javascript;charset=utf-8,' + encodeURIComponent(
    read(path).replace(/from '\.\/([\w-]+)'/g, (_,name) => 'from "'+moduleURL('app/utils/'+name+'.js')+'"')
  );
  const {getHDArt} = await import(moduleURL('app/utils/agent-art.js'));
  const textures = {
    exists: key => fs.existsSync('public/images/agents/hd/'+key.slice(3)+'.json'),
    get(key) {
      const {frames} = JSON.parse(read('public/images/agents/hd/'+key.slice(3)+'.json'));
      return {has: name => Object.hasOwn(frames,name)};
    }
  };
  for (const block of clean(read('app/services/agent-pool.js')).split(/this\.agentpool\.set\('/).slice(1)) {
    const key = block.split("'")[0];
    const hdArt = val(block,'hdArt');
    const asset = getHDArt(textures,{hdArt},'hd');
    const role = /^whirlpool/.test(key) ? 'Hazard' : /^(desert_)?keep$/.test(key) ? 'Structure' : 'Character';
    const frames = {}, missing = [];
    for(const [,kind,s] of block.matchAll(/\b(rest|attack|range|ranged|death)\s*:\s*\{([^}]+)\}/g)) {
      const start=Number(s.match(/start:\s*(\d+)/)?.[1]), end=Number(s.match(/end:\s*(\d+)/)?.[1]);
      if(Number.isFinite(start+end)) frames[kind]=end-start+1;
      if(asset && !asset.rotationPeriodMs)for(let n=start;n<=end;n++){
        const frame=val(s,'prefix')+n+'.png';
        if(!textures.get(asset.key).has(frame)) missing.push(frame);
      }
    }
    groups[key]={key,missing,name:val(block,'name')||key,role,art:missing.length?'Check':asset?'HD':hdArt?'Check':'Classic',hdArt,atlas:asset?.key,frames,maps:[]};
  }
  // Mounts and rescue transports live outside the enemy spawn pool.
  for (const block of clean(read("app/services/transport-pool.js")).split("this.transportpool.set('").slice(1)) {
    const key = block.split("'")[0];
    const hdArt = val(block,"hdArt");
    const asset = getHDArt(textures,{hdArt},"hd");
    const missing = [];
    for(const [,prefix,start,end] of block.matchAll(/prefix: '([^']+)', start: (\d+), end: (\d+)/g)) {
      for(let n=Number(start);n<=Number(end);n++) {
        const frame=prefix+n+".png";
        if(!asset || !textures.get(asset.key).has(frame))missing.push(frame);
      }
    }
    transports[key]={hdArt,art:!hdArt?"Classic":!asset||missing.length?"Check":"HD",missing};
  }
  const {GALLEON} = await import(moduleURL('app/utils/pirate-bay.js'));
  const ids = [...new Set(Array.from(read('app/services/map.js').matchAll(/tiledata\/([\w-]+)'/g),m=>m[1]))];
  for(const id of ids) {
    const source=clean(read('node_modules/emberquest-map-data/tiledata/'+id+'.js').split('sceneTiles:')[0]);
    const name=val(source,'mapDisplayName')||id;
    const keys=new Set();
    const objectGroup=/agents\s*:\s*\{/.test(source);
    for(const line of source.split('\n')) {
      const fixed=val(line,'agentKey');
      const pool=line.match(/\bpool\s*:\s*\[([^\]]*)\]/);
      if(!fixed&&!pool)continue;
      const xy=line.match(/\bx:\s*(\d+),\s*y:\s*(\d+)/);
      if(!xy && objectGroup && line.includes('globaloverride'))continue;
      if(!xy)throw Error('Inspect location '+id+' '+line);
      for(const key of new Set(fixed?[fixed]:Array.from(pool[1].matchAll(/'([^']+)'/g),m=>m[1]))) {
        if(!groups[key])throw Error('Missing actor '+id+' '+key);
        encounters.push({id,key,x:+xy[1],y:+xy[2],type:fixed?'Unique':'Pool',aggression:line.match(/aggressionScale:\s*(-?[\d.]+)/)?.[1]});
        keys.add(key);
      }
    }
    if (id === 'm12') {
      const {x,y,pool:[key]} = GALLEON;
      encounters.push({id,key,x,y,type:'Pool'});
      keys.add(key);
    }
    for(const key of keys)if(!objectGroup)groups[key].maps.push(id);
    maps.push({id,name,keys:[...keys].sort(),objectGroup});
  }
  console.log(JSON.stringify({groups,maps,encounters,transports},null,2));
}
audit().catch(e=>{console.error(e);process.exitCode=1;});
