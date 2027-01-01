import { module, test } from 'qunit';
import { landscape, followLoader } from 'emberquest/utils/loading-landscape';

module('Unit | Loading landscapes', function() {
  test('destinations use the intended vista', function(assert) {
    for (const [map, art] of Object.entries({
      castle:'realm', 'frozen-crown':'winter', igloo:'winter', m2_pyramid:'dunes',
      m5:'wilds', m12:'tide', unknown:'realm'
    })) assert.strictEqual(landscape(map), art);
  });

  test('loader progress never retreats and listeners are released', function(assert) {
    for (const finish of ['complete','shutdown']) {
      const callbacks = new Map();
      const bus = {
        on:(key,fn)=>callbacks.set(key,fn),
        once:(key,fn)=>callbacks.set(key,fn),
        off:(key,fn)=>{ if (callbacks.get(key)===fn) callbacks.delete(key); }
      };
      const manager = {loadingPercent:80};
      followLoader({load:bus,events:bus}, manager, 80, 99);
      for (const [fraction,value] of [[0,80],[.5,90],[.2,90],[1,99]]) {
        callbacks.get('progress')(fraction);
        assert.strictEqual(manager.loadingPercent,value);
      }
      callbacks.get(finish)();
      assert.strictEqual(callbacks.size,0);
    }
  });
});
