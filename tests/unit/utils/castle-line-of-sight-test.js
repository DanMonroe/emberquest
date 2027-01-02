import { module, test } from 'qunit';
import castleRayAllowsSight from 'emberquest/utils/castle-line-of-sight';

module('Unit | Utility | castle-line-of-sight', function() {
  test('outside wall sight leaks are rejected; gateway rays and interior sight stay valid', function(assert) {
    const inside = { x: 31, y: 25, w: 'Irs' };
    const outside = { x: 31, y: 27, w: 'Gg' };
    const wall = { x: 31, y: 26, w: 'Xoc' };
    const north = { x: 32, y: 4, w: 'Irs' };
    const east = { x: 49, y: 16, w: 'Irs' };
    const terrain = tile => tile.w;
    assert.notOk(castleRayAllowsSight([inside, wall, outside], terrain));
    assert.notOk(castleRayAllowsSight([outside, inside], terrain));
    assert.ok(castleRayAllowsSight([inside, wall], terrain), 'wall itself visible');
    assert.ok(castleRayAllowsSight([inside, north, outside], terrain), 'north opening');
    assert.ok(castleRayAllowsSight([outside, east, inside], terrain), 'east opening');
    assert.ok(castleRayAllowsSight([outside, { x: 32, y: 27, w: 'Wot' }], terrain), 'outside view');
    const finalGate = { x: 26, y: 15, w: 'Rr^Pr' };
    const innerThreshold = { x: 30, y: 13, w: 'Rr^Pr' };
    assert.ok(castleRayAllowsSight([inside, finalGate], terrain), 'final locked gate is visible');
    assert.ok(castleRayAllowsSight([inside, innerThreshold], terrain), 'inner threshold is not outdoor');
    assert.notOk(castleRayAllowsSight([inside, finalGate, outside], terrain), 'final gate cannot leak exterior sight');
  });
});
