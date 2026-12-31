import { approach, sentinelLayout } from 'emberquest/utils/awakening-preview';
import { withGalleon } from 'emberquest/utils/pirate-bay';
import {module,test} from 'qunit';
import {guardianReview,giantShipPreview,PREVIEW_HOST,PREVIEW_SPAWN_DELAY,specialSpawnPreview,findPreviewSpawn,whirlpoolShipPreview,shipPreviewBootData} from 'emberquest/utils/spawn-preview';
module('Unit | Utility | spawn-preview',function(){
  test('river preview starts upstream and remaps just the three review positions',function(assert){
    const keeps=[[35,37],[34,38],[35,38],[33,39]].map(([x,y],i)=>({agentKey:'keep',uniqueId:i+1,x,y}));
    const roster=sentinelLayout(keeps);
    assert.deepEqual(roster.map(u=>[u.x,u.y]),[[35,37],[37,38],[33,39]]);
    assert.strictEqual(keeps.length,4);
    assert.strictEqual(keeps[2].x,35);
    assert.deepEqual(giantShipPreview(PREVIEW_HOST,'m10','river-giants','hd'),{x:26,y:38,transportId:1001});
    assert.deepEqual(approach[0],[27,38]);
    assert.deepEqual(approach[approach.length-1],[32,37]);
  });
  test('awakenings only run in the designated HD draft scenes',function(assert){
    const scene={mapname:'cave1',ember:{debug:{art:'hd'}}};
    const loc={hostname:PREVIEW_HOST,search:'?map=cave1&x=30&y=5&spawnpreview=amethyst-guardian'};
    assert.strictEqual(guardianReview(scene,loc).gx,33);
    assert.strictEqual(guardianReview(scene,{...loc,hostname:'example.org'}),null);
    assert.strictEqual(guardianReview(scene,{...loc,search:loc.search+'&art=classic'}),null);
    assert.strictEqual(guardianReview(scene,{...loc,search:loc.search.replace('30','29')}),null);
    assert.strictEqual(giantShipPreview(PREVIEW_HOST,'m10','river-giants','hd').transportId,1001);
    assert.strictEqual(giantShipPreview(PREVIEW_HOST,'m9','river-giants','hd'),null);
    assert.strictEqual(giantShipPreview(PREVIEW_HOST,'m10','river-giants','classic'),null);
  });
  test('deliberate spawn requires the exact preview host, designated map, HD and explicit choice',function(assert){
    assert.deepEqual(specialSpawnPreview(PREVIEW_HOST,'cemetery','skeleton','hd'),{agent:'skeleton',x:21,y:15,rate:4});
    assert.strictEqual(PREVIEW_SPAWN_DELAY,2500);
    assert.strictEqual(specialSpawnPreview('emberquest.netlify.app','cemetery','skeleton','hd'),null);
    assert.strictEqual(specialSpawnPreview(PREVIEW_HOST,'cemetery',null,'hd'),null);
    assert.strictEqual(specialSpawnPreview(PREVIEW_HOST,'m7','skeleton','hd'),null);
    assert.strictEqual(specialSpawnPreview(PREVIEW_HOST,'cemetery','skeleton','classic'),null);
  });
  test('whirlpool review chooses either real ship and is limited to explicit HD draft loads',function(assert){
    const galley=whirlpoolShipPreview(PREVIEW_HOST,'m9','whirlpool','hd',()=>0);
    const frigate=whirlpoolShipPreview(PREVIEW_HOST,'m9','whirlpool','hd',()=>.9);
    assert.deepEqual(galley,{x:54,y:20,transportId:901});
    assert.deepEqual(frigate,{x:54,y:20,transportId:902});
    assert.strictEqual(whirlpoolShipPreview('emberquest.netlify.app','m9','whirlpool','hd'),null);
    assert.strictEqual(whirlpoolShipPreview(PREVIEW_HOST,'m9',null,'hd'),null);
    assert.strictEqual(whirlpoolShipPreview(PREVIEW_HOST,'m9','whirlpool','classic'),null);
    assert.strictEqual(whirlpoolShipPreview(PREVIEW_HOST,'m8','whirlpool','hd'),null);
    const data={map:'m9',overrideMap:{x:9,y:9},storedPlayerAttrs:{inventory:[1],tF:2,boardedTransport:101},boarded:101};
    const next=shipPreviewBootData(data,galley,1);
    assert.deepEqual(next.storedPlayerTile,{x:54,y:20});
    assert.deepEqual(next.overrideMap,{map:'m9',x:54,y:20});
    assert.strictEqual(next.boarded,901);
    assert.deepEqual(next.storedPlayerAttrs,{inventory:[1],tF:1,boardedTransport:901});
    assert.deepEqual(next.spawnTile,{x:54,y:20});
    assert.strictEqual(data.boarded,101);
    assert.strictEqual(shipPreviewBootData(data,null,1),data);
  });
  test('Pirate Bay keeps its fleet cap and exposes one genuine galleon location',function(assert){
    const original={spawnLocations:{agents:[{limit:7,locations:[{x:10,y:15,pool:['ghost-ship']}]}]}};
    const map=withGalleon(original);
    assert.strictEqual(original.spawnLocations.agents[0].locations.length,1);
    assert.strictEqual(withGalleon(map),map);
    assert.strictEqual(map.spawnLocations.agents[0].limit,7);
    const preview=specialSpawnPreview(PREVIEW_HOST,'m12','pirate-galleon','hd');
    assert.deepEqual(preview,{agent:'pirate',x:8,y:23,rate:4});
    assert.strictEqual(findPreviewSpawn(map.spawnLocations.agents,preview).agent,'pirate');
    assert.strictEqual(specialSpawnPreview(PREVIEW_HOST,'m12',null,'hd'),null);
    assert.strictEqual(specialSpawnPreview(PREVIEW_HOST,'m9','pirate-galleon','hd'),null);
    assert.strictEqual(specialSpawnPreview('example.org','m12','pirate-galleon','hd'),null);
  });
  test('uses only an original spawn with an eligible enemy',function(assert){
    const location={x:21,y:15,pool:['skeleton','ghost']};
    const preview=specialSpawnPreview(PREVIEW_HOST,'cemetery','skeleton','hd');
    assert.deepEqual(findPreviewSpawn([{locations:[location]}],preview),{groupIndex:0,location,agent:'skeleton'});
    assert.strictEqual(findPreviewSpawn([{locations:[{...location,pool:['ghost']}]}],preview),null);
    assert.strictEqual(findPreviewSpawn(null,preview),null);
  });
});
