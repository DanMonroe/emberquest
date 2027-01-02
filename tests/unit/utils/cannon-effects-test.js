import { module, test } from 'qunit';
import { isShipCannon, flightPoint, startCannon } from 'emberquest/utils/cannon-effects';

module('Unit | Utility | cannon-effects', function() {
  test('ship shots arc and land at the original height', function(assert) {
    const a={x:0,y:0}, b={x:120,y:40};
    assert.true(isShipCannon({id:5100}));
    assert.true(isShipCannon({id:5303}));
    assert.false(isShipCannon({id:5101}));
    assert.true(flightPoint(a,b,.5).y < 0);
    assert.strictEqual(flightPoint(a,b,.5,true).y,20);
    assert.strictEqual(flightPoint(a,b,1).y,40);
  });
  test('visible water misses make rings and hits throw sparks', function(assert) {
    const calls=[];
    const scene={
      ember:{gameManager:{}}, lastSeenTiles:new Set(['0_0']),
      board:{worldXYToTileXY:()=>({x:0,y:0}),tileXYToWorldXY:()=>({x:120,y:0})},
      data:{get:()=>[[{w:'Ww'}]]},
      add:{graphics:()=>new Proxy({scene},{get:(obj,k,g)=>k==='scene'?scene:()=>{calls.push(k);return g;}})},
      tweens:{addCounter:cfg=>{cfg.onUpdate({getValue:()=>.5});cfg.onComplete();}}
    };
    function fire(hit) {
      const shot=startCannon(scene,{x:0,y:0},{x:1,y:0},0,hit);
      shot.draw(48,0);
      calls.length=0;
      shot.finish(97,0,true);
    }
    fire(false);
    assert.true(calls.includes('strokeEllipse'));
    fire(true);
    assert.false(calls.includes('strokeEllipse'));
    assert.true(calls.includes('lineBetween'));
    scene.lastSeenTiles.clear();
    fire(true);
    assert.deepEqual(calls,['destroy']);
  });
});
