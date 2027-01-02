import { module, test } from 'qunit';
import { drawLeaves } from 'emberquest/utils/forest-leaves';

module('Unit | Utility | Ember Forest leaves', function() {
  test('only visible trees shed leaves and motion preferences take priority', function(assert) {
    const prefs = {};
    const scene = {
      ember: {gameManager: {effectPreferences: prefs}},
      data: {get: () => [[{w:'Gll^Fdf'}, {w:'Ww'}, {w:'Rr'}, {w:'Gll^Fdf'}]]},
      lastSeenTiles: new Set(['0_0','1_0','2_0']),
      board: {tileXYToWorldXY: x => ({x:x*54,y:0})}
    };
    let marks = [];
    const layer = {
      clear() { marks = []; },
      fillStyle() { return this; },
      fillTriangle(x) { marks.push(x); }
    };
    drawLeaves(scene, layer, 1200, false);
    assert.strictEqual(marks.length, 2);
    assert.ok(marks.every(x => Math.abs(x) < 15));
    drawLeaves(scene, layer, 1200, true);
    assert.strictEqual(marks.length, 0);
    prefs.foliage = false;
    drawLeaves(scene, layer, 1200, false);
    assert.strictEqual(marks.length, 0);
    prefs.foliage = true;
    scene.lastSeenTiles.delete('0_0');
    drawLeaves(scene, layer, 1200, false);
    assert.strictEqual(marks.length, 0);
  });
});
