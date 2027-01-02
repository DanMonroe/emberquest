import { module, test } from 'qunit';
import { entrance, motionSheet, playCreaturePose } from 'emberquest/utils/creature-motion';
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
  test('elemental entrances follow their owner and respect motion preferences',function(assert){
    for(const id of ['elemental-firewisp','hellhound','elemental-golem']){
      let tween,draws=0,created=0;
      const graphics={
        scene:{},clear(){},fillStyle(){return this;},lineStyle(){return this;},
        fillCircle(){draws++;},strokeEllipse(){draws++;},fillTriangle(){draws++;},
        destroy(){this.scene=null;}
      };
      const prefs={reducedMotion:true};
      const enemy={
        config:{hdArt:'hd-catchup-'+id},hdEnemyArt:{},
        ember:{gameManager:{effectPreferences:prefs}},
        scene:{add:{graphics(){created++;return graphics;}},tweens:{addCounter(c){tween=c;}}},
        addAt(g,index){assert.strictEqual(g,graphics);assert.strictEqual(index,0);}
      };
      entrance(enemy);
      prefs.reducedMotion=false;
      enemy.hdEnemyArt=null;
      entrance(enemy);
      assert.strictEqual(created,0);
      enemy.hdEnemyArt={};
      entrance(enemy);
      const tick=()=>tween.onUpdate({getValue:()=>.5});
      tick();
      assert.strictEqual(draws,id==='elemental-golem'?13:16);
      tween.onComplete();
      assert.strictEqual(graphics.scene,null);
      tick();
      tween.onComplete();
      assert.strictEqual(draws,id==='elemental-golem'?13:16);
    }
  });
  test('ship, sand and masonry defeats have separate effects',function(assert){
    for(const [name,style] of [['pirate','ship'],['ghost-ship','ship'],['dustdevil','sand'],['desert_keep','rubble']]){
      assert.strictEqual(deathStyle({hdArt:'hd-expedition-'+name}),style);
    }
  });
});
