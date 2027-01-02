import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';

module('Unit | Service | game-manager', function(hooks) {
  setupTest(hooks);

  test('indestructible teleport agents cannot enter the death lifecycle', async function(assert) {
    const service=this.owner.lookup('service:game-manager');
    const hazard={active:true,config:{indestructible:true}};
    await service.enemyDied(hazard,null,null);
    assert.notOk(hazard.deathInProgress);
  });
  test('it exists', function(assert) {
    let service = this.owner.lookup('service:game-manager');
    assert.ok(service);
  });
});
