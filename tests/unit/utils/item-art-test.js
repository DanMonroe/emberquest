import { module, test } from 'qunit';
import { itemArt } from 'emberquest/utils/item-art';

module('Unit | Utility | item-art', function() {
  test('maps upgraded icons only, keeping classic and unconverted artwork', function(assert) {
    const sword = '/images/items/weapons/simplesword.png';
    assert.strictEqual(itemArt(sword, 'hd'), '/images/items/hd/weapons/simplesword.webp');
    assert.strictEqual(itemArt(sword, 'classic'), sword);
    assert.strictEqual(itemArt('/images/items/dragon/sword.png', 'hd'), '/images/items/hd/dragon/sword.webp');
    assert.strictEqual(itemArt('/images/items/dragon/sword.png', 'classic'), '/images/items/dragon/sword.png');
    assert.strictEqual(itemArt('/images/items/weapons/dagger1.png', 'hd'), '/images/items/weapons/dagger1.png');
    assert.strictEqual(itemArt('/images/items/key.png', 'hd'), '/images/items/hd/key.webp');
    assert.strictEqual(itemArt('/images/items/other/dragonember.png', 'hd'), '/images/items/hd/other/dragonember.webp');
    assert.strictEqual(itemArt(undefined, 'hd'), undefined);
  });
});
