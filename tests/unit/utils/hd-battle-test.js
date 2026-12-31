import { module, test } from 'qunit';
import { installScore, encounter } from 'emberquest/utils/combat-score';
import { shotKind, trajectory, startRanged } from 'emberquest/utils/ranged-art';

module('Unit | HD battle',function(){
  test('enemy and player attacks share flight effects',function(assert){
    assert.strictEqual(shotKind({id:5106}),'web');
    assert.strictEqual(shotKind({id:5103},{config:{name:'Wizard'}}),'bolt');
    assert.strictEqual(shotKind({id:250,animeframes:[{key:'missile'}]}),'arrow');
    const g=new Proxy({},{get:(obj,key,proxy)=>()=>proxy});
    const scene={ember:{gameManager:{}},board:{tileXYToWorldXY:()=>({x:120,y:0}),worldXYToTileXY:()=>({x:0,y:0})},
      lastSeenTiles:new Set(['0_0']),add:{graphics:()=>g},tweens:{addCounter:c=>{c.onUpdate({getValue:()=>.4});c.onComplete();}}};
    for(const kind of ['web','arrow','stone','axe','spear','bola','fire','bolt']){
      assert.strictEqual(trajectory(kind,100,.5,0,true).lift,0);
      assert.strictEqual(trajectory(kind,100,1,0,false).lift,0);
      const shot=startRanged(scene,{x:0,y:0},{x:1,y:0},0,true,kind);
      shot.draw(58,0);
      shot.finish(100,0,true);
    }
    assert.true(trajectory('stone',120,.5,0,false).lift>trajectory('arrow',120,.5,0,false).lift);
  });
  test('score follows battles, mute, victory and exploration',function(assert){
    let update,cleanup;
    const sounds={};
    const music={volume:.2,setVolume(v){this.volume=v;}};
    const manager={musicEffects:music,musicEffectsVolume:.2};
    const scene={ember:{gameManager:manager},events:{on:(n,f)=>update=f,once:(n,f)=>cleanup=f,off:()=>{}},
      cache:{audio:{exists:()=>true}},sound:{add:k=>sounds[k]={...music,play(){},destroy(){delete sounds[k];}}}};
    installScore(scene);
    assert.strictEqual(encounter({mapname:'final'},{agent:{playerConfig:{uniqueId:2}}}),'boss');
    scene.combatScore.fight({});
    update(0,500);
    assert.strictEqual(music.volume,0);
    assert.strictEqual(sounds['hd-battle'].volume,.2);
    scene.combatScore.naval();
    update(0,500);
    manager.mutedMusicEffectsVolume=true;
    update(0,200);
    assert.strictEqual(sounds['hd-naval'].volume,0);
    manager.mutedMusicEffectsVolume=false;
    scene.combatScore.win();
    update(0,500);
    assert.strictEqual(sounds['hd-victory'].volume,.2);
    for(let i=0;i<12;i++)update(0,500);
    assert.strictEqual(music.volume,.2);
    assert.deepEqual(Object.keys(sounds),[]);
    cleanup();
  });
});
