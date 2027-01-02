import { module, test } from 'qunit';
import { specialSpawnPreview, PREVIEW_HOST, findPreviewSpawn } from 'emberquest/utils/spawn-preview';
import { deathStyle } from 'emberquest/utils/enemy-death-effects';
import { getHDArt } from 'emberquest/utils/agent-art';

module('Unit | Sea of Misdirection HD', function() {
  test('Submariner review requires the draft host and a matching pool', function(assert) {
    for (const agent of ['merfolk-fighter','merfolk-siren','elemental-wave']) {
      const review=specialSpawnPreview(PREVIEW_HOST,'m9-castle',agent,'hd');
      assert.strictEqual(specialSpawnPreview('example.org','m9-castle',agent,'hd'),null);
      assert.strictEqual(specialSpawnPreview(PREVIEW_HOST,'m9-castle',agent,'classic'),null);
      const location={x:36,y:17,pool:[agent]};
      assert.strictEqual(findPreviewSpawn([{locations:[location]}],review).agent,agent);
      assert.strictEqual(findPreviewSpawn([{locations:[]}],review),null);
      assert.strictEqual(deathStyle({hdArt:'hd-'+agent}),'water');
    }
  });
  test('merfolk keep the original animation keys and support classic fallback', function(assert) {
    const textures={exists:key=>key==='hd-merfolk',get:()=>({has:()=>true})};
    for (const [hdArt,count] of [['hd-merfolk-fighter',7],['hd-merfolk-siren',3]]) {
      assert.strictEqual(getHDArt(textures,{hdArt},'hd').frames.length,count);
      assert.strictEqual(getHDArt(textures,{hdArt},'classic'),null);
    }
  });
});
