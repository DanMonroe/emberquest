import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

module('Unit | Service | agent-pool', function(hooks) {
  setupTest(hooks);

  test('both teleport whirlpools are permanent and retain their distinct transport items', function(assert) {
    const service=this.owner.lookup('service:agent-pool');
    for(const [key,itemId] of [['whirlpool',4050],['whirlpoolinner',4051]]) {
      const config=service.getAgentConfig(key);
      assert.true(config.indestructible,key);
      assert.false(config.showHealthBar,key);
      assert.strictEqual(config.hdArt,'hd-whirlpool');
      assert.strictEqual(config.inventory[0].items[0].itemId,itemId);
      assert.strictEqual(config.animeframes.rest.repeat,-1);
    }
  });
  test('it exists', function(assert) {
    let service = this.owner.lookup('service:agent-pool');
    assert.ok(service);
  });
});
