import { module, test } from 'qunit';
import { chestTheme, chestArtScale, rewardImage } from 'emberquest/utils/regional-chests';

module('Unit | Utility | regional chests',function(){
  test('map styles retain distinct shared-cache appearances and preserve exceptions',function(assert){
    assert.strictEqual(chestTheme('m1'),'highland');
    assert.strictEqual(chestTheme('m8'),'amethyst');
    assert.strictEqual(chestTheme('castle'),'regalia');
    assert.strictEqual(chestTheme('cemetery'),null);
    assert.strictEqual(chestTheme('intro'),null);
    assert.strictEqual(chestArtScale(null),1);
    assert.strictEqual(chestArtScale('scarab'),2.5);
    assert.strictEqual(chestArtScale('highland'),2);
  });
  test('reward artwork matches the theme and respects reduced motion',function(assert){
    for(const name of ['regalia','glacier','greenwood','amethyst','sunvault','cinder']){
      assert.ok(rewardImage(name,false).endsWith(name+'-reward.webp'));
      assert.ok(rewardImage(name,true).endsWith(name+'-c3.webp'));
    }
    assert.strictEqual(rewardImage(null,false),null);
    assert.ok(rewardImage('corsair',false).endsWith('corsair-reward.gif'));
  });
});
