import { module, test } from 'qunit';
import { normalizeEffects, setAllEffects } from 'emberquest/utils/effect-preferences';
import { lightRayEnd, flicker } from 'emberquest/utils/castle-effects';

module('Unit | Utility | castle effects', function() {
  test('saved false and partially populated legacy settings', function(assert) {
    assert.deepEqual(normalizeEffects({fire:false}), {water:true,foliage:true,fire:false,lighting:true});
    assert.deepEqual(normalizeEffects(null,true), setAllEffects(false));
    assert.deepEqual(normalizeEffects({lighting:true},true), {water:false,foliage:false,fire:false,lighting:true});
  });
  test('occluded light rays stop before solid tiles', function(assert) {
    assert.deepEqual(lightRayEnd({x:0,y:0},0,100,x=>x<45),{x:40,y:0});
    assert.deepEqual(lightRayEnd({x:0,y:0},0,100,()=>true),{x:100,y:0});
    assert.deepEqual(lightRayEnd({x:0,y:0},0,100,()=>false),{x:0,y:0});
    for(let t=0;t<10;t+=0.1) {
      assert.ok(flicker(t,1)>0.7 && flicker(t,1)<=1.001);
    }
  });
});
