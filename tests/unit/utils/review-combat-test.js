import { module,test } from 'qunit';
import { PREVIEW_HOST,specialSpawnPreview } from 'emberquest/utils/spawn-preview';
import { reviewCombatEnabled,reviewDamage,reviewTarget } from 'emberquest/utils/review-combat';
import { deathStyle } from 'emberquest/utils/enemy-death-effects';

module('Unit | Utility | HD visual review combat',function(){
  test('only HD draft host has automatic visual review mode',function(assert){
    assert.true(reviewCombatEnabled(PREVIEW_HOST,'hd',null));
    assert.false(reviewCombatEnabled(PREVIEW_HOST,'hd','normal'));
    assert.false(reviewCombatEnabled(PREVIEW_HOST,'classic',null));
    assert.false(reviewCombatEnabled('emberquest.netlify.app','hd',null));
    assert.false(reviewCombatEnabled('not-'+PREVIEW_HOST,'hd',null));
  });
  test('preview damage is lethal to enemies, not the player; normal damage is unchanged',function(assert){
    const target={agent:{health:94},active:true,alpha:1};
    assert.strictEqual(reviewDamage(true,target,{isPlayer:true},0),94);
    assert.strictEqual(reviewDamage(true,{isPlayer:true},{},900),0);
    assert.strictEqual(reviewDamage(false,target,{isPlayer:true},4),4);
    assert.strictEqual(reviewDamage(true,{...target,showHealthBar:false},{isPlayer:true},4),4);
    assert.true(reviewTarget(target));
    assert.false(reviewTarget({...target,deathInProgress:true}));
    assert.false(reviewTarget({...target,alpha:0}));
    assert.false(reviewTarget({...target,showHealthBar:false}));
  });
  test('death treatments and repeatable cemetery scenarios',function(assert){
    for(const [kind,style] of Object.entries({
      skeleton:'bones',ghost:'mist','zombie-wose':'wood',
      'elemental-fireghost':'embers',icecrab:'ice',kraken:'water',
      'elemental-golem':'rubble',yeti:'fall'
    })) assert.strictEqual(deathStyle({hdArt:'hd-icewilde-'+kind}),style,kind);
    for(const kind of ['skeleton','ghost','zombie-wose']){
      assert.strictEqual(specialSpawnPreview(PREVIEW_HOST,'cemetery',kind,'hd').agent,kind);
    }
  });
});
