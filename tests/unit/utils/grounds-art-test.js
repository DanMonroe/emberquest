import { chestTheme } from 'emberquest/utils/regional-chests';
import { module, test } from 'qunit';
import { mountainView, GROUNDS_HD_PATCHES, ISLAND_HD_PATCHES, WORLD_HD_PATCHES, MARAUDER_HD_PATCHES, outdoorHDPatches, groundsTextureKey, isGroundsFoliage, isGroundsWater, isGroundsLava, isGroundsIce } from 'emberquest/utils/grounds-art';

module('Unit | Utility | grounds-art', function() {
  test('Scarstone interiors cover their native footprints with independent textures', function(assert) {
    const keys = new Set();
    for (const [map, w, h] of [['m3-hut',873,666], ['m3-hut-cave',711,486], ['cave1',1062,486]]) {
      const patches = outdoorHDPatches(map);
      assert.deepEqual(patches.map(p => [p.x,p.y,p.width,p.height]), [
        [0,0,w,h], [w,0,w,h], [0,h,w,h], [w,h,w,h]
      ]);
      patches.forEach(p => keys.add(groundsTextureKey(p.key, map)));
    }
    assert.strictEqual(keys.size, 12);
  });
  test('Lost Pyramid preserves the original canvas and isolates its cache art', function(assert) {
    assert.deepEqual(outdoorHDPatches('m2_pyramid').map(p=>[p.x,p.y,p.width,p.height]),[
      [0,0,1062,918],[1062,0,1062,918],[0,918,1062,918],[1062,918,1062,918]
    ]);
    assert.strictEqual(chestTheme('m2_pyramid'),'scarab');
    assert.strictEqual(chestTheme('m12'),'corsair');
    assert.strictEqual(chestTheme('m13'),'mariner');
  });
  test('Scarstone uses world art and keeps the cave portal outside mountain reveals', function(assert) {
    assert.strictEqual(outdoorHDPatches('m3'), WORLD_HD_PATCHES);
    const ridge = { tF: 4, w: 'Mm' };
    const cave = { tF: 6, w: 'Mm', spcl: { map: 'cave1' } };
    const visible = new Set(['0_0']);
    assert.deepEqual([...mountainView(visible, [[ridge, ridge, cave]])], ['0_0', '1_0']);
    assert.deepEqual([...visible], ['0_0']);
  });
  test('Desolate Mountains shows connected peaks without changing line of sight', function(assert) {
    assert.strictEqual(outdoorHDPatches('m2'), WORLD_HD_PATCHES);
    const rock={tF:4,w:'Mdd'}, path={tF:6,w:'Ds'};
    const visible=new Set(['0_0']);
    const tiles=[[rock,rock,rock,rock],[path,{...rock,spcl:{value:2}},path,path]];
    assert.deepEqual([...mountainView(visible,tiles)],['0_0','1_0','2_0']);
    assert.deepEqual([...visible],['0_0']);
  });
  test('HD quadrants cover the original map exactly', function(assert) {
    assert.deepEqual(GROUNDS_HD_PATCHES.map(p => [p.x,p.y,p.width,p.height]), [
      [0,0,576,666], [576,0,576,666], [0,666,576,666], [576,666,576,666]
    ]);
    assert.strictEqual(new Set(GROUNDS_HD_PATCHES.map(p => groundsTextureKey(p.key))).size, 4);
  });
  test('Island texture keys and bounds are distinct from Grounds North', function(assert) {
    assert.strictEqual(outdoorHDPatches('intro3'), ISLAND_HD_PATCHES);
    assert.deepEqual(ISLAND_HD_PATCHES.map(p=>[p.x,p.y,p.width,p.height]),[
      [0,0,1170,522],[1170,0,1170,522],[0,522,1170,522],[1170,522,1170,522]
    ]);
    assert.notEqual(groundsTextureKey('northwest','intro3'),groundsTextureKey('northwest','intro2'));
    assert.strictEqual(outdoorHDPatches('m1'),WORLD_HD_PATCHES);
    assert.strictEqual(chestTheme('m1'),'highland');
    assert.deepEqual(outdoorHDPatches('unregistered'),[]);
  });
  test('world map quadrants cover odd native width with unique per-map keys', function(assert) {
    assert.strictEqual(outdoorHDPatches('m4'), WORLD_HD_PATCHES);
    assert.strictEqual(outdoorHDPatches('m8'), WORLD_HD_PATCHES);
    assert.strictEqual(outdoorHDPatches('m5'), WORLD_HD_PATCHES);
    assert.strictEqual(outdoorHDPatches('m6'), WORLD_HD_PATCHES);
    assert.strictEqual(outdoorHDPatches('m7'),WORLD_HD_PATCHES);
    assert.strictEqual(outdoorHDPatches('m9'),WORLD_HD_PATCHES);
    assert.strictEqual(outdoorHDPatches('m10'),WORLD_HD_PATCHES);
    assert.deepEqual(WORLD_HD_PATCHES.map(p => [p.x,p.y,p.width,p.height]), [
      [0,0,1763,1782], [1763,0,1764,1782], [0,1782,1763,1782], [1763,1782,1764,1782]
    ]);
    assert.strictEqual(new Set(['intro2','intro3','m4','m5','m6','m7','m8','m9','m10'].flatMap(n =>
      outdoorHDPatches(n).map(p=>groundsTextureKey(p.key,n)))).size,36);
  });
  test('Submariner and ice cave cover their native canvases',function(assert){
    for(const [map,w,h] of [['m9-castle',2556,2556],['icecave',2340,1980]]){
      const p=outdoorHDPatches(map);
      assert.strictEqual(p.length,4);
      assert.strictEqual(p.reduce((n,r)=>n+r.width*r.height,0),w*h);
      assert.strictEqual(p[3].x+p[3].width,w);
      assert.strictEqual(p[3].y+p[3].height,h);
    }
  });
  test('Marauder Hideout uses six native patches with exact original bounds', function(assert) {
    assert.strictEqual(outdoorHDPatches('final'),MARAUDER_HD_PATCHES);
    assert.strictEqual(MARAUDER_HD_PATCHES.length,6);
    assert.strictEqual(MARAUDER_HD_PATCHES.reduce((s,p)=>s+p.width*p.height,0),2664*4716);
    assert.strictEqual(new Set(MARAUDER_HD_PATCHES.map(p=>groundsTextureKey(p.key,'final'))).size,6);
  });
  test('Hill Cemetery quadrants retain all original logical pixels', function(assert) {
    const patches=outdoorHDPatches('cemetery');
    assert.strictEqual(patches.length,4);
    assert.deepEqual(patches.map(p=>[p.x,p.y,p.width,p.height]),[
      [0,0,1008,990],[1008,0,1008,990],[0,990,1008,990],[1008,990,1008,990]
    ]);
  });
  test('icebreaker effects apply only to unbridged sea ice', function(assert) {
    assert.true(isGroundsIce('Ai'));
    ['Ww','Wog','Aa','Ai^Bw|','Ha','Ms',undefined].forEach(w=>assert.false(isGroundsIce(w)));
  });
  test('water effects do not render on bridge tiles', function(assert) {
    ['Ww','Wwt','Wwg','Wot','Wwrt','Wwf','Ww^Ewl'].forEach(w => assert.true(isGroundsWater(w)));
    ['Ww^Bw|','Ww^Bw/','Rb','Gg','Ss',undefined].forEach(w => assert.false(isGroundsWater(w)));
  });
  test('lava effects follow molten terrain, not safe volcanic soil', function(assert) {
    ['Ql','Qlf'].forEach(w=>assert.true(isGroundsLava(w)));
    ['Ql^B','Ql^Bw|','ZwsL','ZvW','Ww','Gg',undefined].forEach(w=>assert.false(isGroundsLava(w)));
  });
  test('foliage effects respect forest codes', function(assert) {
    ['Gll^Fp','Gll^Fmf','Gs^Fds'].forEach(w => assert.true(isGroundsFoliage(w)));
    ['Gg','Gg^Efm','Hh','Rb','Ww'].forEach(w => assert.false(isGroundsFoliage(w)));
  });
});
