import { module, test } from 'qunit';
import { hasOgreHDArt, getHDArt, enemyAnimation, OGRE_HD_TEXTURE, OGRE_HD_FRAMES, DOG_HD_TEXTURE, DOG_HD_FRAMES, CUTTER_HD_TEXTURE, CUTTER_HD_FRAMES, WOODLAND_HD_TEXTURE, WOODLAND_HD_FRAMES } from 'emberquest/utils/agent-art';

module('Unit | Utility | agent-art', function() {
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
  test('animation timing is unchanged in HD', function(assert) {
    const config = {key: 'young-ogreattack', rate: 12, start: 1, end: 5, delays: {frameNum: 3, delay:300}};
    assert.deepEqual(enemyAnimation(config,true), {...config,key:'hd-young-ogreattack'});
    assert.strictEqual(enemyAnimation(config,false),config);
  });
});
