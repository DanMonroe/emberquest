import { module,test } from 'qunit';
import { CEMETERY_EMERGENCE_TEXTURE,CEMETERY_EMERGENCE_KEY,CEMETERY_EMERGENCE_POSES,CEMETERY_EMERGENCE_MS,cemeteryEmergenceFrames,startCemeteryEmergence } from 'emberquest/utils/cemetery-emergence';

module('Unit | Utility | cemetery-emergence',function(){
  const cfg={hdArt:'hd-icewilde-skeleton'};
  const hd={key:'hd-icewilde-undead-1',frames:['skeleton/skeleton1.png']};
  const textures={exists:key=>key===CEMETERY_EMERGENCE_TEXTURE,get:()=>({has:key=>CEMETERY_EMERGENCE_POSES.includes(key)})};
  test('uses six poses followed by the same original idle only for HD cemetery skeletons',function(assert){
    const frames=cemeteryEmergenceFrames('cemetery','hd',cfg,hd,textures);
    assert.strictEqual(frames.length,7);
    assert.deepEqual(frames[6],{key:hd.key,frame:hd.frames[0]});
    assert.strictEqual(CEMETERY_EMERGENCE_MS,875);
    assert.strictEqual(cemeteryEmergenceFrames('m7','hd',cfg,hd,textures),null);
    assert.strictEqual(cemeteryEmergenceFrames('cemetery','classic',cfg,hd,textures),null);
    assert.strictEqual(cemeteryEmergenceFrames('cemetery','hd',{hdArt:'hd-icewilde-ghost'},hd,textures),null);
    assert.strictEqual(cemeteryEmergenceFrames('cemetery','hd',cfg,null,textures),null);
    assert.strictEqual(cemeteryEmergenceFrames('cemetery','hd',cfg,hd,{...textures,get:()=>({has:()=>false})}),null);
  });
  const fake=()=>{
    let delayed,animation,patrol=0,rest=0;
    const scene={mapname:'cemetery',textures,anims:{exists:()=>false,create:config=>{animation=config;return config}},time:{delayedCall:(ms,fn)=>{delayed=fn}}};
    const sprite={scene,anims:{play(key){this.currentAnim={key}}},once(){},off(){}};
    const agent={active:true,scene,config:cfg,hdEnemyArt:hd,phaserAgentSprite:sprite,agentState:0,
      ember:{debug:{art:'hd'},constants:{AGENTSTATE:{IDLE:0},ANIMATION:{KEY:{REST:'rest'}}}},
      playAnimation(key){if(key==='rest'){rest++;sprite.anims.currentAnim={key}}}};
    return {agent,sprite,get animation(){return animation},start:()=>startCemeteryEmergence(agent,()=>patrol++),finish:()=>delayed(),results:()=>({rest,patrol})};
  };
  test('emerges once, then resumes the existing rest and patrol',function(assert){
    const f=fake();
    assert.true(f.start());
    assert.strictEqual(f.animation.key,CEMETERY_EMERGENCE_KEY);
    assert.deepEqual(f.results(),{rest:0,patrol:0});
    f.finish();
    assert.deepEqual(f.results(),{rest:1,patrol:1});
  });
  test('does not clobber combat or despawn during emergence',function(assert){
    const fighting=fake();assert.true(fighting.start());
    fighting.sprite.anims.currentAnim={key:'attack'};fighting.agent.agentState=2;fighting.finish();
    assert.deepEqual(fighting.results(),{rest:0,patrol:0});
    const dead=fake();assert.true(dead.start());dead.agent.active=false;dead.finish();
    assert.deepEqual(dead.results(),{rest:0,patrol:0});
  });
});
