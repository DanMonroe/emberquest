import { module, test } from 'qunit';
import { motionSheet, playCreaturePose } from 'emberquest/utils/creature-motion';
import { deathStyle } from 'emberquest/utils/enemy-death-effects';

module('Unit | Utility | creature motion',function(){
  test('bear and crab use distinct attacks and return to idle',function(assert){
    for(const key of ['bear','crab']){
      const clips=new Map(),events=[];
      const agent={
        config:{animeframes:{rest:{key,prefix:'animals/'+key}}},
        hdEnemyArt:{key:'hd-original'},
        scene:{textures:{exists:()=>true,get:()=>({has:i=>i<6})},
          anims:{exists:k=>clips.has(k),create:clip=>clips.set(clip.key,clip)}},
        ember:{constants:{ANIMATION:{KEY:{REST:0,ATTACK:1}}},gameManager:{effectPreferences:{}}},
        phaserAgentSprite:{anims:{play:k=>events.push(k),chain:k=>events.push(k)}}
      };
      const sheet='hd-'+key+'-motion';
      assert.strictEqual(motionSheet(agent),sheet);
      assert.ok(playCreaturePose(agent,1));
      assert.deepEqual(events,[undefined,sheet+'-strike',sheet+'-idle']);
      assert.deepEqual(clips.get(sheet+'-strike').frames.map(f=>f.frame),[2,3,2,'animals/'+key+'1.png']);
      agent.ember.gameManager.effectPreferences.reducedMotion=true;
      assert.strictEqual(playCreaturePose(agent,0),false);
      agent.scene.textures.get=()=>({has:i=>i!==5});
      assert.strictEqual(motionSheet(agent),null);
      agent.hdEnemyArt=null;
      assert.strictEqual(motionSheet(agent),null);
    }
  });
  test('ship, sand and masonry defeats have separate effects',function(assert){
    for(const [name,style] of [['pirate','ship'],['ghost-ship','ship'],['dustdevil','sand'],['desert_keep','rubble']]){
      assert.strictEqual(deathStyle({hdArt:'hd-expedition-'+name}),style);
    }
  });
});
