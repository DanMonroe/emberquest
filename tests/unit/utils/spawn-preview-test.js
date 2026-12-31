import { advanceDuel, crystalDuel, strike } from 'emberquest/utils/crystal-duel';
import { approach, sentinelLayout } from 'emberquest/utils/awakening-preview';
import { withGalleon } from 'emberquest/utils/pirate-bay';
import {module,test} from 'qunit';
import {guardianReview,giantShipPreview,PREVIEW_HOST,PREVIEW_SPAWN_DELAY,specialSpawnPreview,findPreviewSpawn,whirlpoolShipPreview,shipPreviewBootData} from 'emberquest/utils/spawn-preview';
module('Unit | Utility | spawn-preview',function(){
  test('Silverwood animals require the named HD draft and current sight',function(assert){
    for(const [kind,x,y] of [['thornwolf',14,10],['morel',23,26],['wisp',48,32]]){
      const scene={mapname:'m5',ember:{}};
      const loc={hostname:PREVIEW_HOST,search:'?map=m5&x='+x+'&y='+y+'&spawnpreview='+kind};
      const c=guardianReview(scene,loc);
      assert.ok(c.forest);
      assert.strictEqual(guardianReview(scene,{...loc,hostname:'example.org'}),null);
      assert.strictEqual(guardianReview(scene,{...loc,search:loc.search+'&art=classic'}),null);
      assert.strictEqual(guardianReview({...scene,mapname:'castle'},loc),null);
      const d=crystalDuel(c),p={x:0,y:0},home={x:100,y:0};
      assert.strictEqual(d.hp,c.hp);
      advanceDuel(d,50,p,home,false);
      assert.strictEqual(d.phase,'ready');
      advanceDuel(d,50,p,home,true);
      assert.strictEqual(d.phase,'rise');
    }
  });
  test('Coppercap ring leaves both its center and its exterior safe',function(assert){
    for(const [x,hit] of [[0,false],[31,false],[32,true],[95,true],[96,false]]){
      const d=crystalDuel({kind:'morel',radii:[49,96]});
      Object.assign(d,{phase:'rest',volley:false});
      advanceDuel(d,1100,{x:0,y:0});
      advanceDuel(d,d.windup,{x,y:0});
      assert.strictEqual(d.hit,hit);
    }
  });
  test('the wisp tracks early and locks before impact',function(assert){
    const d=crystalDuel({kind:'wisp',windups:[2000,2000]});
    d.phase='rest';
    advanceDuel(d,1100,{x:0,y:0});
    advanceDuel(d,800,{x:54,y:0});
    advanceDuel(d,100,{x:108,y:0});
    assert.strictEqual(d.target.x,54);
    advanceDuel(d,1100,{x:108,y:0});
    assert.strictEqual(d.hit,false);
  });
  test('Corsair Mimic only appears on its Pirate Bay HD approach',function(assert){
    const scene={mapname:'m12',ember:{}};
    const loc={hostname:PREVIEW_HOST,search:'?map=m12&x=29&y=13&spawnpreview=corsair-mimic'};
    const c=guardianReview(scene,loc);
    assert.deepEqual([c.gx,c.gy],[32,13]);
    assert.strictEqual(guardianReview(scene,{...loc,hostname:'example.org'}),null);
    assert.strictEqual(guardianReview(scene,{...loc,search:loc.search+'&art=classic'}),null);
    assert.strictEqual(guardianReview(scene,{...loc,search:'?map=m12&x=29&y=13'}),null);
    assert.strictEqual(guardianReview({...scene,mapname:'castle'},{...loc,search:loc.search.replace('m12','castle')}),null);
    const d=crystalDuel(c),p={x:0,y:0},home={x:140,y:0};
    strike(d,140);
    advanceDuel(d,100,p,home,false);
    assert.strictEqual(d.phase,'ready');
    advanceDuel(d,100,p,home,true);
    assert.strictEqual(d.phase,'rise');
    for(const ms of [1500,1100])advanceDuel(d,ms,p);
    p.x=60;
    advanceDuel(d,d.windup,p);
    assert.strictEqual(d.hearts,4);
    advanceDuel(d,850,p);
    assert.strictEqual(d.volley,false);
  });
  test('the wreck uses a draft frigate only on its designated approach',function(assert){
    const scene={mapname:'m12',ember:{debug:{art:'hd'}}};
    const loc={hostname:PREVIEW_HOST,search:'?map=m12&x=9&y=25&spawnpreview=drowned-frigate'};
    const wreck=guardianReview(scene,loc);
    assert.strictEqual(wreck.kind,'drowned-frigate');
    assert.strictEqual(guardianReview(scene,{...loc,search:loc.search+'&art=classic'}),null);
    assert.strictEqual(guardianReview(scene,{...loc,hostname:'example.org'}),null);
    assert.strictEqual(guardianReview(scene,{...loc,search:loc.search.replace('x=9','x=8')}),null);
    const data=shipPreviewBootData({map:'m12'},{x:wreck.x,y:wreck.y,transportId:1202},1);
    assert.strictEqual(data.boarded,1202);
    assert.deepEqual(data.spawnTile,{x:9,y:25});
  });
  test('only proximity starts the full rise and movement cannot rewrite an impact',function(assert){
    const d=crystalDuel(), p={x:0,y:0};
    const home={x:141,y:0};
    advanceDuel(d,5000,p,home,true);
    strike(d,141);
    assert.strictEqual(d.phase,'ready');
    assert.strictEqual(d.shot,null);
    p.x=1;
    advanceDuel(d,16,p,home,false);
    assert.strictEqual(d.phase,'ready','fog hides the guardian even in range');
    advanceDuel(d,16,p,home,true);
    assert.strictEqual(d.phase,'rise');
    assert.strictEqual(d.age,0);
    strike(d,140);
    assert.strictEqual(d.shot,null);
    advanceDuel(d,1499,p);
    assert.strictEqual(d.phase,'rise');
    advanceDuel(d,1,p);
    assert.strictEqual(d.phase,'rest');
    advanceDuel(d,1100,p);
    advanceDuel(d,1750,p);
    p.x=100;
    advanceDuel(d,500,p);
    assert.strictEqual(d.hit,true);
    assert.strictEqual(d.hearts,3);
    advanceDuel(d,350,p);
    advanceDuel(d,1100,p);
    p.x=0;
    advanceDuel(d,1750,p);
    p.x=100;
    advanceDuel(d,500,p);
    assert.strictEqual(d.hit,false);
    assert.strictEqual(d.hearts,3);
  });
  test('crystal boss stays opt-in and can be dodged',function(assert){
    const scene={mapname:'cave1',ember:{debug:{art:'hd'}}};
    const loc={hostname:PREVIEW_HOST,search:'?map=cave1&x=30&y=5&spawnpreview=crystal-boss'};
    assert.ok(guardianReview(scene,loc).boss);
    assert.strictEqual(guardianReview(scene,{...loc,hostname:'example.org'}),null);
    const d=crystalDuel(), p={x:0,y:0};
    advanceDuel(d,0,p,{x:60,y:0},true);
    advanceDuel(d,1500,p);
    advanceDuel(d,1100,p);
    p.x=65;
    advanceDuel(d,1750,p);
    assert.strictEqual(d.hearts,4);
    advanceDuel(d,850,p);
    advanceDuel(d,1100,p);
    advanceDuel(d,1750,p);
    assert.strictEqual(d.hearts,3);
  });
  test('blade hits harder and killing blow cancels the slam',function(assert){
    const d=crystalDuel(), p={x:0,y:0};
    advanceDuel(d,0,p,{x:60,y:0},true);
    advanceDuel(d,1500,p);
    strike(d,160);
    strike(d,60);
    advanceDuel(d,960,p);
    assert.strictEqual(d.hp,111);
    strike(d,60);
    advanceDuel(d,170,p);
    assert.strictEqual(d.hp,93);
    Object.assign(d,{hp:9,cooldown:0,phase:'warn',age:1600,windup:1750,volley:false});
    strike(d,50);
    advanceDuel(d,170,p);
    assert.strictEqual(d.phase,'won');
    assert.strictEqual(d.hearts,4);
  });
  test('regional guardians require sight and alternate their attack patterns',function(assert){
    for(const [map,kind,x,y] of [
      ['m5','rootwarden',16,23],['m2_pyramid','sun-guardian',18,7],
      ['m8','scree-eye',56,16],['m12','drowned-frigate',9,25],['m2','dune-bastion',20,22]
    ]){
      const loc={hostname:PREVIEW_HOST,search:'?map='+map+'&x='+x+'&y='+y+'&spawnpreview='+kind};
      const c=guardianReview({mapname:map,ember:{debug:{art:'hd'}}},loc);
      assert.ok(c.boss && c.hdArt);
      const d=crystalDuel(c),p={x:0,y:0},home={x:140,y:0};
      advanceDuel(d,50,p,home,false);
      assert.strictEqual(d.phase,'ready');
      advanceDuel(d,50,p,home,true);
      advanceDuel(d,1500,p);
      for(let i=0;i<2;i++){
        advanceDuel(d,1100,p);
        assert.strictEqual(d.radius,c.radii[i]);
        assert.strictEqual(d.windup,c.windups[i]);
        p.x+=110;
        advanceDuel(d,d.windup,p);
        assert.strictEqual(d.hearts,4);
        advanceDuel(d,850,p);
      }
    }
  });
  test('ice hits freeze attacks briefly, without pausing the duel',function(assert){
    const c=guardianReview({mapname:'m3-hut-cave',ember:{}},{hostname:PREVIEW_HOST,
      search:'?map=m3-hut-cave&x=13&y=8&spawnpreview=frost-boss'});
    const d=crystalDuel(c),p={x:0,y:0};
    advanceDuel(d,0,p,p,true);
    for(const dt of [1500,1100,1500])advanceDuel(d,dt,p);
    assert.strictEqual(d.frozen,950);
    strike(d,100);
    assert.strictEqual(d.shot,null);
    advanceDuel(d,950,p);
    strike(d,100);
    assert.ok(d.shot);
  });
  test('each sentinel has its own health and needs current sight',function(assert){
    const c=guardianReview({mapname:'m10',ember:{}},{hostname:PREVIEW_HOST,
      search:'?map=m10&x=30&y=37&spawnpreview=sentinel-boss'});
    assert.deepEqual(c.stages,[[33,39,1],[35,37,0],[37,38,2]]);
    const d=crystalDuel(c),p={x:0,y:0};
    assert.strictEqual(d.hp,45);
    advanceDuel(d,100,p,p,false);
    assert.strictEqual(d.phase,'ready');
    advanceDuel(d,100,p,p,true);
    assert.strictEqual(d.phase,'rise');
  });
  test('roots restrict steps briefly but leave attacks available',function(assert){
    const d=crystalDuel({kind:'rootwarden'}),p={x:0,y:0};
    Object.assign(d,{phase:'warn',volley:false,windup:20,radius:50,target:p});
    advanceDuel(d,20,p);
    assert.strictEqual(d.rooted,1250);
    strike(d,80);
    assert.ok(d.shot);
    advanceDuel(d,1250,p);
    assert.strictEqual(d.rooted,0);
  });
  test('river preview starts upstream and remaps just the three review positions',function(assert){
    const keeps=[[35,37],[34,38],[35,38],[33,39]].map(([x,y],i)=>({agentKey:'keep',uniqueId:i+1,x,y}));
    const roster=sentinelLayout(keeps);
    assert.deepEqual(roster.map(u=>[u.x,u.y]),[[35,37],[37,38],[33,39]]);
    assert.strictEqual(keeps.length,4);
    assert.strictEqual(keeps[2].x,35);
    assert.deepEqual(giantShipPreview(PREVIEW_HOST,'m10','river-giants','hd'),{x:26,y:37,transportId:1001});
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
