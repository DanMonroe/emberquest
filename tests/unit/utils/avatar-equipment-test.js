import { module, test } from 'qunit';
import { attachEquipment, equipmentMaterial } from 'emberquest/utils/avatar-equipment';

module('Unit | Utility | avatar equipment',function(){
  test('materials follow equipped items, mirrored poses and visibility',function(assert){
    const gear=[{bodypart:0,img:'/images/items/armor/leather_breastplate.png'}];
    const layers=[], cache=new Set();
    let tick,cleanup;
    const ctx={drawImage(){},getImageData(){return {data:new Uint8ClampedArray([146,178,183,255])};},putImageData(){}};
    const base={frame:{name:'avatar/avatar_s1.png',cutWidth:268,cutHeight:251,source:{}},
      visible:true,x:10,y:0,scaleX:.3,scaleY:.3,originX:.5,originY:.5};
    const player={
      agent:{equippedInventory:gear},phaserAgentSprite:base,
      ember:{debug:{},constants:{INVENTORY:{BODYPART:{LEFT_HAND:4,BODY:0}}}},
      once(event,fn){cleanup=fn;},add(image){layers.push(image);},
      scene:{
        events:{on(event,fn){tick=fn;},off(event,fn){assert.strictEqual(fn,tick);tick=null;}},
        textures:{exists:key=>cache.has(key),createCanvas(key){
          cache.add(key);return {getContext:()=>ctx,refresh(){}};
        }},
        add:{image:()=>({
          texture:{},setVisible(v){this.visible=v;return this;},
          setTexture(key){this.texture.key=key;},
          setPosition(x){this.x=x;return this;},setScale(){return this;},
          setOrigin(){return this;},setFlip(){return this;},setRotation(){return this;},setAlpha(){}
        })}
      }
    };
    attachEquipment(player);
    tick();
    assert.deepEqual(layers.map(i=>i.visible),[false,true]);
    gear.push({bodypart:4,img:'/images/items/armor/shield_wooden.png'});
    tick();
    const x=layers[0].x;
    base.flipX=true;
    tick();
    assert.strictEqual(layers[0].x,20-x);
    assert.strictEqual(cache.size,2);
    base.frame.name='avatar/avatar_attack3.png';
    gear[0].img='/images/items/dragon/body.png';
    tick();
    assert.strictEqual(layers[1].texture.key,'eq-wear-attack3-1-dragon');
    base.visible=false;
    tick();
    assert.deepEqual(layers.map(i=>i.visible),[false,false]);
    base.visible=true;
    gear.pop();
    tick();
    assert.deepEqual(layers.map(i=>i.visible),[false,true]);
    assert.strictEqual(equipmentMaterial({img:'unknown'}),undefined);
    cleanup();
    assert.strictEqual(tick,null);
  });
});
