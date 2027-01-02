import { module, test } from 'qunit';
import { regionalPatches, selectRegionalPatches, REGION_LIMIT } from 'emberquest/utils/regional-terrain';
module('Unit | Utility | regional-terrain', function() {
  test('regions partition the native map without overlap or gaps', function(assert) {
    const patches=regionalPatches('m8');
    assert.strictEqual(patches.length,16);
    assert.strictEqual(patches.reduce((sum,p)=>sum+p.width*p.height,0),3527*3564);
    assert.strictEqual(new Set(patches.map(p=>p.key)).size,16);
    assert.deepEqual(regionalPatches('m4'),patches);
    assert.deepEqual(regionalPatches('m5'),patches);
    assert.deepEqual(regionalPatches('m6'),patches);
    assert.deepEqual(regionalPatches('m7'),patches);
    assert.deepEqual(regionalPatches('m9'),patches);
    assert.deepEqual(regionalPatches('m10'),patches);
    assert.deepEqual(regionalPatches('castle'),[]);
  });
  test('Marauder Hideout regions cover the distinct tall map', function(assert) {
    const patches=regionalPatches('final');
    assert.strictEqual(patches.length,16);
    assert.strictEqual(patches.reduce((sum,p)=>sum+p.width*p.height,0),2664*4716);
    assert.deepEqual(patches[15],{key:'r3c3',x:1998,y:3537,width:666,height:1179});
  });
  test('visible regions get priority and low zoom uses base terrain', function(assert) {
    const p=regionalPatches('m8');
    assert.strictEqual(selectRegionalPatches(p,{x:1100,y:2800,width:400,height:400},1)[0].key,'r3c1');
    assert.strictEqual(selectRegionalPatches(p,{x:0,y:0,width:3527,height:3564},1).length,REGION_LIMIT);
    assert.deepEqual(selectRegionalPatches(p,{x:0,y:0,width:3527,height:3564},.4),[]);
    assert.deepEqual(selectRegionalPatches(p,null,1),[]);
  });
});

