import {module,test} from 'qunit';
import { cabinArt,cabinLights,cabinLightPassable,cabinTextureKey } from 'emberquest/utils/cabin-art';
module('Unit | Utility | cabin-art',function(){
  test('registered map bounds and existing fixtures',function(assert){
    assert.strictEqual(cabinArt('m4-cabin').width,1368);
    assert.strictEqual(cabinArt('m4-cabin').height,900);
    assert.strictEqual(cabinArt('m4-cabin').blockedTiles.length,7);
    assert.strictEqual(cabinArt('m8-cabin').width,1476);
    assert.strictEqual(cabinArt('m8-cabin').height,1188);
    assert.strictEqual(cabinArt('m8-cabin').blockedTiles.length,0);
    assert.strictEqual(cabinArt('m4'),null);
    assert.strictEqual(cabinTextureKey('m4-cabin'),'cabin_hd_m4-cabin');
  });
  test('cabin flames do not use royal castle lights',function(assert){
    assert.strictEqual(cabinLights('m4-cabin').length,5);
    assert.strictEqual(cabinLights('m8-cabin').length,11);
    assert.deepEqual(cabinLights('castle'),[]);
    assert.true(cabinLightPassable({tF:6,sC:128}));
    assert.false(cabinLightPassable({tF:8,sC:128}));
    assert.false(cabinLightPassable(null));
  });
});
