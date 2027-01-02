import { module, test } from 'qunit';
import { loadSilverwood, silverwoodSpawn, forestPose } from 'emberquest/utils/silverwood';

module('Unit | Silverwood wildlife',function(){
  test('only eligible HD slots may change appearance',function(assert){
    const sheets=new Map();
    const scene={mapname:'m5',ember:{debug:{}},load:{spritesheet:key=>sheets.set(key,{has:i=>i<6})},
      textures:{exists:k=>sheets.has(k),get:k=>sheets.get(k)}};
    const original=Object.freeze({name:'Host',scale:1.5,inventory:[1],level:3});
    const pick=(key,roll=0)=>silverwoodSpawn(scene,key,original,()=>roll);
    assert.deepEqual(pick('dog'),original);
    loadSilverwood(scene);
    assert.strictEqual(sheets.size,3);
    for(const [key,name] of [['dog','Thorn Wolf'],['wose-sapling','Coppercap'],['elemental-firewisp','Lantern Wisp']]){
      const variant=pick(key,.32);
      assert.strictEqual(variant.name,name);
      assert.ok(sheets.has(variant.forestSheet));
      assert.strictEqual(variant.inventory,original.inventory);
      assert.strictEqual(variant.level,3);
      assert.deepEqual(pick(key,1/3),original);
    }
    assert.deepEqual(pick('bear'),original);
    scene.mapname='castle';
    assert.deepEqual(pick('dog'),original);
    scene.mapname='m5';
    scene.ember.debug.art='classic';
    assert.deepEqual(pick('dog'),original);
    scene.ember.debug.art='hd';
    sheets.set('awakening-thornwolf',{has:i=>i!==5});
    assert.deepEqual(pick('dog'),original);
  });
  test('melee and ranged attacks queue idle, reduced motion holds the standing frame',function(assert){
    const clips=new Map(),events=[];
    const agent={config:{forestSheet:'awakening-wisp'},
      ember:{constants:{ANIMATION:{KEY:{ATTACK:1,RANGE:2}}},gameManager:{effectPreferences:{}}},
      scene:{anims:{exists:key=>clips.has(key),create:clip=>clips.set(clip.key,clip)}},
      phaserAgentSprite:{setFlipX(){},setTexture:(key,frame)=>events.push(frame),
        anims:{stop(){},play:key=>events.push(key),chain:key=>events.push(key)}}};
    for(const action of [1,2]){
      events.length=0;
      assert.ok(forestPose(agent,action));
      assert.deepEqual(events,[undefined,'awakening-wisp-strike','awakening-wisp-idle']);
    }
    assert.strictEqual(clips.size,2);
    agent.ember.gameManager.effectPreferences.reducedMotion=true;
    forestPose(agent,2);
    assert.strictEqual(events.pop(),1);
    agent.config={};
    assert.strictEqual(forestPose(agent,1),false);
  });
});
