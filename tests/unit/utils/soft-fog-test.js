import { module, test } from 'qunit';
import { softFogEnabled, extraFogAlpha, featherAlpha, tileFogAlpha, buildFogGeometry, organicWidth, segmentDistance, DEFAULT_FEATHER_WIDTH, boundarySegments } from 'emberquest/utils/soft-fog';

module('Unit | Utility | soft-fog', function() {
  test('soft fog is the default on every map unless Classic is requested', function(assert) {
    for (const map of ['castle','m4','m5','m6','m7','m8','igloo','cemetery','final','m10']) {
      assert.true(softFogEnabled({map, fog:'soft'}), map);
      assert.false(softFogEnabled({map, fog:'classic'}), map);
    }
    assert.true(softFogEnabled(undefined));
    assert.true(softFogEnabled({}));
  });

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

  test('organic widths remain bounded, repeat smoothly and preserve blackout', function(assert) {
    assert.strictEqual(DEFAULT_FEATHER_WIDTH, 24);
    for (let x = -100; x < 400; x += 17) {
      const width = organicWidth(x, 70, DEFAULT_FEATHER_WIDTH);
      assert.ok(width >= 20 && width <= 28);
      assert.ok(Math.abs(width - organicWidth(x + 216, 70, DEFAULT_FEATHER_WIDTH)) < 0.00001);
    }
    const edge = { x: 0, y: 0, bx: 10, by: 0 };
    assert.strictEqual(segmentDistance(5, 3, edge), 3);
    assert.strictEqual(segmentDistance(13, 4, edge), 5);
    assert.deepEqual(boundarySegments({key: 'hidden'}, new Map(), new Set(), new Set()), []);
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
