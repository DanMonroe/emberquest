import { EXPEDITION_HD_ART } from 'emberquest/utils/expedition-art';
import { ICEWILDE_HD_ART } from 'emberquest/utils/icewilde-art';
import { VOLCANIC_HD_ART } from 'emberquest/utils/volcanic-art';
import { CATCHUP_HD_ART } from 'emberquest/utils/catchup-art';
import { module, test } from 'qunit';
import { hasOgreHDArt, getHDArt, enemyAnimation, OGRE_HD_TEXTURE, OGRE_HD_FRAMES, DOG_HD_TEXTURE, DOG_HD_FRAMES, CUTTER_HD_TEXTURE, CUTTER_HD_FRAMES, WOODLAND_HD_TEXTURE, WOODLAND_HD_FRAMES, WOSE_HD_TEXTURE, WOSE_HD_ART, WHIRLPOOL_HD_TEXTURE, WHIRLPOOL_HD_FRAMES, WHIRLPOOL_ROTATION_MS, whirlpoolAngle } from 'emberquest/utils/agent-art';

module('Unit | Utility | agent-art', function() {
  test('Abyss uses a larger fixed HD texture and seamless counterclockwise rotation', function(assert) {
    const config={hdArt:WHIRLPOOL_HD_TEXTURE};
    const textures={exists:()=>true,get:()=>({has:name=>WHIRLPOOL_HD_FRAMES.includes(name)})};
    const hd=getHDArt(textures,config,'hd');
    assert.deepEqual(hd.frames,['items/whirlpool1.png']);
    assert.strictEqual(hd.scale,2.5);
    assert.strictEqual(hd.rotationPeriodMs,WHIRLPOOL_ROTATION_MS);
    assert.strictEqual(getHDArt(textures,config,'classic'),null);
    assert.strictEqual(getHDArt({...textures,get:()=>({has:()=>false})},config,'hd'),null);
    assert.strictEqual(whirlpoolAngle(750),-90);
    assert.strictEqual(whirlpoolAngle(1500),-180);
    assert.strictEqual(whirlpoolAngle(2250),-270);
    assert.strictEqual(Math.abs(whirlpoolAngle(3000)),0);
    assert.strictEqual(whirlpoolAngle(3750),-90);
    const radians=t=>whirlpoolAngle(t)*Math.PI/180;
    assert.ok(Math.abs(Math.cos(radians(2999))-Math.cos(radians(3000)))<0.0001);
    assert.ok(Math.abs(Math.sin(radians(2999))-Math.sin(radians(3000)))<0.003);
  });
  test('requires every HD frame and preserves classic and unrelated enemies', function(assert) {
    const config = {hdArt: OGRE_HD_TEXTURE};
    const textures = {exists: () => true, get: () => ({has: name => OGRE_HD_FRAMES.includes(name)})};
    assert.ok(hasOgreHDArt(textures, config, 'hd'));
    assert.notOk(hasOgreHDArt(textures, config, 'classic'));
    assert.notOk(hasOgreHDArt(textures, {}, 'hd'));
    assert.notOk(hasOgreHDArt({exists: () => false}, config, 'hd'));
    assert.notOk(hasOgreHDArt({...textures, get: () => ({has: name => name !== OGRE_HD_FRAMES[8]})}, config, 'hd'));
  });
  test('dog and cutter select complete atlases only, retaining original logical scale', function(assert) {
    for(const [key,frames] of [[DOG_HD_TEXTURE,DOG_HD_FRAMES],[CUTTER_HD_TEXTURE,CUTTER_HD_FRAMES],[WOODLAND_HD_TEXTURE,WOODLAND_HD_FRAMES]]){
      const config={hdArt:key};
      const textures={exists:()=>true,get:()=>({has:name=>frames.includes(name)})};
      assert.deepEqual(getHDArt(textures,config,'hd'),{key,frames,scale:4});
      assert.strictEqual(getHDArt(textures,config,'classic'),null);
      assert.strictEqual(getHDArt({...textures,get:()=>({has:()=>false})},config,'hd'),null);
    }
  });
  test('Wose variants share an atlas but start on their own idle frame', function(assert){
    for(const [id,frames] of Object.entries(WOSE_HD_ART)){
      const textures={exists:key=>key===WOSE_HD_TEXTURE,get:()=>({has:name=>frames.some(f=>name==='woses/'+f+'.png')})};
      const art=getHDArt(textures,{hdArt:id},'hd');
      assert.strictEqual(art.key,WOSE_HD_TEXTURE);
      assert.strictEqual(art.frames[0],'woses/'+frames[0]+'.png');
      assert.strictEqual(art.scale,4);
      assert.strictEqual(getHDArt(textures,{hdArt:id},'classic'),null);
    }
  });
  test('catch-up encounters and ships require all configured frames and use original keys', function(assert) {
    assert.strictEqual(Object.keys(CATCHUP_HD_ART).length, 27);
    for (const [id, asset] of Object.entries(CATCHUP_HD_ART)) {
      const textures = {exists: key => key === asset.key, get: () => ({has: name => asset.frames.includes(name)})};
      const config = {hdArt: id};
      assert.deepEqual(getHDArt(textures, config, 'hd'), asset, id);
      assert.strictEqual(getHDArt(textures, config, 'classic'), null, id + ' Classic fallback');
      const missingFrame = {...textures, get: () => ({has: name => name !== asset.frames[asset.frames.length-1]})};
      assert.strictEqual(getHDArt(missingFrame, config, 'hd'), null, id + ' incomplete atlas fallback');
    }
    assert.deepEqual(CATCHUP_HD_ART['hd-ship-rhinoreme'].frames,
      ['ships/rhinoreme-1.png','ships/rhinoreme-2.png','ships/rhinoreme-3.png']);
  });
  test('volcanic encounters include all active frames and fall back if unavailable', function(assert) {
    assert.strictEqual(Object.keys(VOLCANIC_HD_ART).length,17);
    assert.strictEqual(Object.values(VOLCANIC_HD_ART).reduce((n,a)=>n+a.frames.length,0),108);
    for(const [id,asset] of Object.entries(VOLCANIC_HD_ART)) {
      const config={hdArt:id};
      const textures={exists:key=>key===asset.key,get:()=>({has:name=>asset.frames.includes(name)})};
      assert.deepEqual(getHDArt(textures,config,'hd'),asset,id);
      assert.strictEqual(getHDArt(textures,config,'classic'),null);
      assert.strictEqual(getHDArt({...textures,get:()=>({has:name=>name!==asset.frames[0]})},config,'hd'),null);
    }
    assert.strictEqual(VOLCANIC_HD_ART['hd-volcanic-elemental-fireghost'].frames.filter(name=>name.includes('death')).length,6);
    assert.strictEqual(VOLCANIC_HD_ART['hd-volcanic-winged-demon'].frames.length,6);
  });
  test('Icewilde and cemetery encounters retain every active frame and Classic fallback', function(assert) {
    assert.strictEqual(Object.keys(ICEWILDE_HD_ART).length,16);
    assert.strictEqual(Object.values(ICEWILDE_HD_ART).reduce((n,a)=>n+a.frames.length,0),68);
    for(const [id,asset] of Object.entries(ICEWILDE_HD_ART)) {
      const config={hdArt:id};
      const textures={exists:key=>key===asset.key,get:()=>({has:name=>asset.frames.includes(name)})};
      assert.deepEqual(getHDArt(textures,config,'hd'),asset,id);
      assert.strictEqual(getHDArt(textures,config,'classic'),null);
      assert.strictEqual(getHDArt({...textures,get:()=>({has:()=>false})},config,'hd'),null);
    }
  });
  test('expedition artwork includes flight, enemy ships and classic fallback', function(assert) {
    assert.strictEqual(Object.keys(EXPEDITION_HD_ART).length, 35);
    assert.strictEqual(EXPEDITION_HD_ART['hd-expedition-gryphon'].frames.length, 9);
    assert.strictEqual(EXPEDITION_HD_ART['hd-expedition-ghost-ship'].frames.length, 3);
    assert.deepEqual(EXPEDITION_HD_ART['hd-expedition-pirate'].frames, ['ships/pirate-galleon1.png']);
    for (const [hdArt, asset] of Object.entries(EXPEDITION_HD_ART)) {
      const textures = { exists: key => key === asset.key, get: () => ({ has: name => asset.frames.includes(name) }) };
      assert.strictEqual(getHDArt(textures, {hdArt}, 'hd'), asset);
      assert.strictEqual(getHDArt(textures, {hdArt}, 'classic'), null);
      assert.strictEqual(getHDArt({...textures, get: () => ({has: () => false})}, {hdArt}, 'hd'), null);
    }
  });

  test('animation timing is unchanged in HD', function(assert) {
    const config = {key: 'young-ogreattack', rate: 12, start: 1, end: 5, delays: {frameNum: 3, delay:300}};
    assert.deepEqual(enemyAnimation(config,true), {...config,key:'hd-young-ogreattack'});
    assert.strictEqual(enemyAnimation(config,false),config);
  });
});
