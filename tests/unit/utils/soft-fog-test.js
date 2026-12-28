import { module, test } from 'qunit';
import { extraFogAlpha, featherAlpha, tileFogAlpha, buildFogGeometry } from 'emberquest/utils/soft-fog';

module('Unit | Utility | soft-fog', function() {
  test('only darkens a tile toward a darker neighboring state', function(assert) {
    assert.strictEqual(extraFogAlpha(1, 0), 0);
    assert.strictEqual(extraFogAlpha(0, 0), 0);
    assert.strictEqual(extraFogAlpha(0.4, 0), 0);
    assert.strictEqual(extraFogAlpha(0.4, 1), 1);
    assert.strictEqual(extraFogAlpha(0, 0.4), 0.4);
    assert.strictEqual(featherAlpha(0, 12, 1), 1);
    assert.strictEqual(featherAlpha(6, 12, 1), 0.5);
    assert.strictEqual(featherAlpha(12, 12, 1), 0);
  });

  test('preserves three visibility states', function(assert) {
    assert.strictEqual(tileFogAlpha('a', new Set(['a']), new Set()), 0);
    assert.strictEqual(tileFogAlpha('a', new Set(), new Set(['a'])), 0.4);
    assert.strictEqual(tileFogAlpha('a', new Set(), new Set()), 1);
  });

  test('matches neighbors geometrically and leaves exterior edges unpaired', function(assert) {
    const shape = [[0,-20], [17,-10], [17,10], [0,20], [-17,10], [-17,-10]];
    const tiles = [{x:0,y:0}, {x:1,y:0}, {x:0,y:1}];
    const centers = [[0,0], [34,0], [17,30]];
    const board = {
      forEachTileXY: cb => tiles.forEach(cb),
      getGridPoints(x,y) {
        const [cx,cy] = centers[tiles.findIndex(t => t.x === x && t.y === y)];
        return shape.map(([px,py]) => ({x:px+cx,y:py+cy}));
      }
    };
    const geometry = buildFogGeometry(board);
    assert.strictEqual(geometry.size, 3);
    tiles.forEach(tile => {
      assert.strictEqual(geometry.get(`${tile.x}_${tile.y}`).edges.filter(e => e.neighbor).length, 2);
    });
  });
});
