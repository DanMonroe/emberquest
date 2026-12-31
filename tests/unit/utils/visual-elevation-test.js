import { module, test } from 'qunit';
import { itemFacing, installElevation, relief, surface } from 'emberquest/utils/visual-elevation';

const board={tileXYToWorldXY:(x,y)=>({x:10+x*54,y:y*72+(x%2?0:36)})};
module('Unit | visual elevation',function(){
  test('landing heights match at rest and blend in either direction',function(assert){
    const heights=relief.m2_pyramid.heights;
    const sample=surface(board,heights);
    for(const [key,h] of Object.entries(heights)){
      const p=board.tileXYToWorldXY(...key.split('_').map(Number));
      assert.strictEqual(sample(p.x,p.y),h,key);
    }
    for(const sign of [1,-1]){
      for(let step=0;step<=16;step++){
        const t=sign===1?step/16:1-step/16;
        assert.strictEqual(sample(1090+108*t,756-72*t),30*t);
      }
    }
    assert.strictEqual(sample(442,1548),0);
  });
  test('the item can override the regional facing',function(assert){
    assert.strictEqual(itemFacing('m2_pyramid','chest',{id:1}),'sw');
    assert.strictEqual(itemFacing('m2_pyramid','chest',{id:1,spriteConfig:{facing:'se'}}),'se');
    assert.strictEqual(itemFacing('m12','chest',{id:1}),undefined);
  });
  test('render lifts visuals and leaves no drift or physics changes',function(assert){
    const events={};
    const actor={active:true,visible:true,alpha:1,x:1252,y:648,list:[{y:3}],healthBar:{y:0}};
    const chest={active:true,visible:true,alpha:1,x:1252,y:648};
    const scene={board,mapname:'m2_pyramid',useGroundsHDArt:()=>true,
      player:{container:actor},agents:{getChildren:()=>[]},chests:{getChildren:()=>[chest]},
      add:{graphics:()=>({clear(){},fillStyle(){return this;},fillEllipse(){}})},
      events:{on:(k,f)=>events[k]=f,once:(k,f)=>events[k]=f,off:k=>delete events[k]}};
    installElevation(scene);
    for(let i=0;i<3;i++){
      events.postupdate();
      assert.strictEqual(actor.y,648);
      assert.strictEqual(actor.list[0].y,-27);
      assert.strictEqual(actor.healthBar.y,-30);
      assert.strictEqual(chest.y,618);
      events.render();
      assert.strictEqual(chest.y,648);
      assert.strictEqual(actor.list[0].y,3);
    }
    events.shutdown();
    assert.strictEqual(scene.floorLift,null);
    scene.useGroundsHDArt=()=>false;
    installElevation(scene);
    assert.strictEqual(events.postupdate,undefined);
  });
});
