import {module,test} from 'qunit';
import { cabinArt,cabinLights,cabinLightPassable,cabinTextureKey } from 'emberquest/utils/cabin-art';
module('Unit | Utility | cabin-art',function(){
  test('Arena keeps the original field dimensions and all movement lanes',function(assert){
    const arena=cabinArt('arena');
    assert.strictEqual(arena.width,1368);
    assert.strictEqual(arena.height,1548);
    assert.deepEqual(arena.blockedTiles,[]);
    assert.deepEqual(cabinLights('arena'),[]);
    assert.strictEqual(cabinArt('intro'),null);
    assert.strictEqual(cabinArt('play'),null);
  });
  test('registered map bounds and existing fixtures',function(assert){
    assert.strictEqual(cabinArt('m4-cabin').width,1368);
    assert.strictEqual(cabinArt('m4-cabin').height,900);
    assert.strictEqual(cabinArt('m4-cabin').blockedTiles.length,10);
    assert.strictEqual(cabinArt('m8-cabin').width,1476);
    assert.strictEqual(cabinArt('m8-cabin').height,1188);
    assert.strictEqual(cabinArt('m8-cabin').blockedTiles.length,3);
    assert.strictEqual(cabinArt('m4'),null);
    assert.strictEqual(cabinArt('smallcabin').width,828);
    assert.strictEqual(cabinArt('smallcabin').height,756);
    assert.deepEqual(cabinArt('smallcabin').blockedTiles,[]);
    assert.strictEqual(cabinArt('igloo').width,1314);
    assert.strictEqual(cabinArt('igloo').height,1260);
    assert.deepEqual(cabinArt('igloo').blockedTiles,[]);
    assert.deepEqual(cabinArt('m4-cabin').blockedTiles.filter(t=>t.blocksSight),[{x:5,y:5,blocksSight:true}]);
    assert.strictEqual(cabinTextureKey('m4-cabin'),'cabin_hd_m4-cabin');
  });
  test('cabin flames do not use royal castle lights',function(assert){
    assert.strictEqual(cabinLights('m4-cabin').length,5);
    assert.strictEqual(cabinLights('m8-cabin').length,11);
    assert.strictEqual(cabinLights('igloo').length,3);
    assert.deepEqual(cabinLights('castle'),[]);
    assert.true(cabinLightPassable({tF:6,sC:128}));
    assert.false(cabinLightPassable({tF:8,sC:128}));
    assert.false(cabinLightPassable(null));
  });
});
