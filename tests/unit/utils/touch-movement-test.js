import { module, test } from 'qunit';
import TouchMovement from 'emberquest/utils/touch-movement';

module('Unit | Utility | touch-movement', function() {
  test('tap queues exactly one move, hold repeats, release stops', function(assert) {
    const movement = new TouchMovement();
    assert.ok(movement.press('W', 1));
    movement.release(1);
    assert.strictEqual(movement.consume(), 'W');
    assert.strictEqual(movement.consume(), null);
    assert.ok(movement.press('E', 2));
    assert.strictEqual(movement.consume(), 'E');
    assert.strictEqual(movement.consume(), 'E');
    movement.release(2);
    assert.strictEqual(movement.consume(), null);
  });
  test('rejects other fingers, ignores unrelated release and cancels', function(assert) {
    const movement = new TouchMovement();
    assert.notOk(movement.press('X', 1));
    assert.ok(movement.press('Q', 1));
    assert.notOk(movement.press('W', 2));
    movement.release(2);
    assert.strictEqual(movement.consume(), 'Q');
    movement.cancel();
    assert.strictEqual(movement.consume(), null);
    assert.ok(movement.press('D', 2));
  });
});
