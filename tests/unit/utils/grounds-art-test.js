import { module, test } from 'qunit';
import { GROUNDS_HD_PATCHES, ISLAND_HD_PATCHES, outdoorHDPatches, groundsTextureKey, isGroundsFoliage, isGroundsWater } from 'emberquest/utils/grounds-art';

module('Unit | Utility | grounds-art', function() {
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
    assert.deepEqual(outdoorHDPatches('m1'),[]);
  });
  test('water effects do not render on bridge tiles', function(assert) {
    ['Ww','Wwt','Wwg','Wot','Wwrt','Wwf','Ww^Ewl'].forEach(w => assert.true(isGroundsWater(w)));
    ['Ww^Bw|','Ww^Bw/','Rb','Gg','Ss',undefined].forEach(w => assert.false(isGroundsWater(w)));
  });
  test('foliage effects respect forest codes', function(assert) {
    ['Gll^Fp','Gll^Fmf','Gs^Fds'].forEach(w => assert.true(isGroundsFoliage(w)));
    ['Gg','Gg^Efm','Hh','Rb','Ww'].forEach(w => assert.false(isGroundsFoliage(w)));
  });
});
