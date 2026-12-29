import {module,test} from 'qunit';
import {PREVIEW_HOST,PREVIEW_SPAWN_DELAY,specialSpawnPreview,findPreviewSpawn} from 'emberquest/utils/spawn-preview';
module('Unit | Utility | spawn-preview',function(){
  test('deliberate spawn requires the exact preview host, designated map, HD and explicit choice',function(assert){
    assert.deepEqual(specialSpawnPreview(PREVIEW_HOST,'cemetery','skeleton','hd'),{agent:'skeleton',x:21,y:15,rate:4});
    assert.strictEqual(PREVIEW_SPAWN_DELAY,2500);
    assert.strictEqual(specialSpawnPreview('emberquest.netlify.app','cemetery','skeleton','hd'),null);
    assert.strictEqual(specialSpawnPreview(PREVIEW_HOST,'cemetery',null,'hd'),null);
    assert.strictEqual(specialSpawnPreview(PREVIEW_HOST,'m7','skeleton','hd'),null);
    assert.strictEqual(specialSpawnPreview(PREVIEW_HOST,'cemetery','skeleton','classic'),null);
  });
  test('uses only an original spawn with an eligible enemy',function(assert){
    const location={x:21,y:15,pool:['skeleton','ghost']};
    const preview=specialSpawnPreview(PREVIEW_HOST,'cemetery','skeleton','hd');
    assert.deepEqual(findPreviewSpawn([{locations:[location]}],preview),{groupIndex:0,location,agent:'skeleton'});
    assert.strictEqual(findPreviewSpawn([{locations:[{...location,pool:['ghost']}]}],preview),null);
    assert.strictEqual(findPreviewSpawn(null,preview),null);
  });
});
