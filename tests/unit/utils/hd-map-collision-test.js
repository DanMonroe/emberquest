import { module, test } from 'qunit';
import applyHDMapCollision from 'emberquest/utils/hd-map-collision';

module('Unit | Utility | hd-map-collision', function() {
  test('blocks the selected tile without mutating the base map or other attributes', function(assert) {
    const original = [[{ tF: 6, sC: 1 }, { tF: 6, sC: 1 }], [{ tF: 6, sC: 1 }]];
    const hd = applyHDMapCollision(original, [{ x: 1, y: 0 }], 8);
    assert.deepEqual(hd[0][1], { tF: 8, sC: 1 }, 'only travel flags change');
    assert.strictEqual(original[0][1].tF, 6, 'base map remains walkable');
    assert.strictEqual(hd[0][0], original[0][0], 'neighbor unchanged');
    assert.strictEqual(hd[1], original[1], 'unrelated row unchanged');
    assert.strictEqual(applyHDMapCollision(original, [], 8), original, 'classic mode remains unchanged');
  });

  test('tall objects block visibility while low objects only block travel', function(assert) {
    const original = [[{ tF: 6, sC: 1 }, { tF: 6, sC: 1 }]];
    const hd = applyHDMapCollision(original, [{ x: 0, y: 0, blocksSight: true }, { x: 1, y: 0 }], 8, 128);
    assert.deepEqual(hd[0][0], { tF: 8, sC: 128 });
    assert.deepEqual(hd[0][1], { tF: 8, sC: 1 });
    assert.deepEqual(original[0][0], { tF: 6, sC: 1 });
  });
});
