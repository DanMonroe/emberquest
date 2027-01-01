import { module, test } from 'qunit';
import { itemFacing, installElevation, relief, surface } from 'emberquest/utils/visual-elevation';

const board={tileXYToWorldXY:(x,y)=>({x:10+x*54,y:y*72+(x%2?0:36)})};
module('Unit | visual elevation',function(){
  test('continuous spans hold the same foot height between hexes',function(assert){
    const routes=[
      ['m12',19,19,20,19], ['m12',20,19,20,20], ['m12',20,20,20,21],
      ['m5',19,30,19,31], ['m5',19,31,19,32],
      ['castle',32,1,32,2], ['castle',52,17,53,18], ['castle',53,18,54,18],
      ['cave1',22,6,23,7], ['cave1',23,7,24,7]
    ];
    for(const [map,x,y,u,v] of routes){
      const lift=surface(board,relief[map].heights);
      const a=board.tileXYToWorldXY(x,y), b=board.tileXYToWorldXY(u,v);
      for(const t of [0,.25,.5,.75,1]){
        assert.strictEqual(lift(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t),29,map);
      }
    }
  });
  test('Pirate Bay deck ends blend onto shore and leave the chasm flat',function(assert){
    for(const [x,y] of [[19,20],[21,20],[21,21]]){
      const p=board.tileXYToWorldXY(x,y);
      assert.strictEqual(surface(board,relief.m12.heights)(p.x,p.y),0);
    }
    const lift=surface(board,relief.m12.heights);
    for(const [x,y] of [[18,18],[20,22]]){
      const p=board.tileXYToWorldXY(x,y);
      assert.strictEqual(lift(p.x,p.y),26);
    }
  });
  test('cabin floor markers and classic castle stay flat',function(assert){
    assert.strictEqual(relief.smallcabin,undefined);
    assert.strictEqual(relief['m4-cabin'],undefined);
    const scene={mapname:'castle',useCastleHDArt:()=>false};
    installElevation(scene);
    assert.strictEqual(scene.floorLift,undefined);
  });
  test('mountain crossings blend from every adjoining land hex',function(assert){
    const routes=[
      ['m1',24,6,29,[[23,6],[24,7],[25,7]]],
      ['m1',21,13,29,[[20,12],[22,12],[20,13],[21,14]]],
      ['m1',56,13,29,[[55,14],[56,14]]],
      ['m1',52,20,29,[[52,19],[51,20],[51,21],[53,21]]],
      ['m1',23,24,29,[[24,23],[22,24],[23,25]]],
      ['m1',19,36,29,[[20,36]]],
      ['m2',15,8,29,[[16,8],[15,9]]],
      ['m2',21,46,35,[[21,45],[22,45],[22,46]]],
      ['m3',27,42,29,[[27,41],[28,41],[28,42]]]
    ];
    for(const [map,x,y,height,banks] of routes){
      const lift=surface(board,relief[map].heights);
      const deck=board.tileXYToWorldXY(x,y);
      for(const [u,v] of banks){
        const bank=board.tileXYToWorldXY(u,v);
        for(const t of [0,.25,.5,.75,1]){
          assert.strictEqual(lift(bank.x+(deck.x-bank.x)*t,bank.y+(deck.y-bank.y)*t),
            26+(height-26)*t,map+' crossing '+x+','+y+' from '+u+','+v);
        }
      }
    }
  });
  test('galley wharf aligns both roads and leaves the ship at sea level',function(assert){
    const lift=surface(board,relief.m9.heights);
    const dock=board.tileXYToWorldXY(20,5);
    for(const road of [board.tileXYToWorldXY(20,4),board.tileXYToWorldXY(21,5)]){
      for(const t of [0,.25,.5,.75,1]){
        assert.strictEqual(lift(road.x+(dock.x-road.x)*t,road.y+(dock.y-road.y)*t),26+10*t);
      }
    }
    const berth=board.tileXYToWorldXY(20,6);
    assert.strictEqual(lift(berth.x,berth.y),0);
  });
  test('east and island pier approaches keep the player on the boards',function(assert){
    const lift=surface(board,relief.m9.heights);
    for(const [x,y,u,v] of [[62,9,61,9],[36,30,36,31]]){
      const a=board.tileXYToWorldXY(x,y), b=board.tileXYToWorldXY(u,v);
      assert.strictEqual(lift(a.x,a.y),26);
      assert.strictEqual(lift((a.x+b.x)/2,(a.y+b.y)/2),27.5);
      assert.strictEqual(lift(b.x,b.y),29);
    }
  });
  test('wharves offset each ship and passenger only while rendering',function(assert){
    const events={};
    const ship={active:true,config:{id:1101},...board.tileXYToWorldXY(45,4),list:[{y:0},{y:4}]};
    const empty={getChildren:()=>[]};
    const scene={board,mapname:'m11',useGroundsHDArt:()=>true,
      transports:{getChildren:()=>[ship]},agents:empty,chests:empty,
      add:{graphics:()=>({clear(){}})},
      events:{on:(k,f)=>events[k]=f,once:(k,f)=>events[k]=f,off:k=>delete events[k]}};
    installElevation(scene);
    for(const distance of [0,30,60,72]){
      ship.y=288-distance;
      events.postupdate();
      const drop=Math.max(0,24-distance*.4);
      assert.deepEqual(ship.list.map(c=>c.y),[drop,4+drop]);
      assert.strictEqual(ship.y,288-distance);
      events.render();
      assert.deepEqual(ship.list.map(c=>c.y),[0,4]);
    }
    events.shutdown();
    scene.mapname='m9';
    ship.config.id=901;
    Object.assign(ship,board.tileXYToWorldXY(20,6));
    installElevation(scene);
    for(const distance of [0,30,60,72]){
      ship.y=468+distance;
      events.postupdate();
      const offset=-34*Math.max(0,1-distance/60);
      assert.deepEqual(ship.list.map(c=>c.y),[0+offset,4+offset]);
      assert.strictEqual(ship.y,468+distance);
      events.render();
      assert.deepEqual(ship.list.map(c=>c.y),[0,4]);
    }
    events.shutdown();
  });
  test('Icewilde snow path leads onto the flat northern dock',function(assert){
    const sample=surface(board,relief.m7.heights);
    const path=board.tileXYToWorldXY(54,8);
    const dock=board.tileXYToWorldXY(55,9);
    for(const t of [0,.25,.5,.75,1]){
      const x=path.x+(dock.x-path.x)*t;
      const y=path.y+(dock.y-path.y)*t;
      assert.strictEqual(sample(x,y),26+3*t);
    }
    const ice=board.tileXYToWorldXY(56,9);
    assert.strictEqual(sample(ice.x,ice.y),0);
  });
  test('Icewilde southern docks and bridge stay level between deck centers',function(assert){
    const lift=surface(board,relief.m7.heights);
    const routes=[
      [[39,32],[39,33]],
      [[53,44],[52,44]],
      [[54,44],[55,45],[56,45],[57,46]]
    ];
    for(const route of routes){
      const points=route.map(([x,y])=>board.tileXYToWorldXY(x,y));
      const heights=route.length===2 ? [26,29] : [26,29,29,26];
      for(let i=1;i<points.length;i++){
        const a=points[i-1], b=points[i];
        for(const t of [0,.25,.5,.75,1]){
          assert.strictEqual(lift(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t),
            heights[i-1]*(1-t)+heights[i]*t);
        }
      }
    }
    const ship=board.tileXYToWorldXY(39,34);
    assert.strictEqual(lift(ship.x,ship.y),0);
  });
  test('feet follow the four docks and six bridges from road to deck',function(assert){
    const sample=surface(board,relief.m11.heights);
    const routes=[
      [[45,6],[45,5]],
      [[44,13],[45,13]],
      [[33,15],[34,14]],
      [[51,39],[52,38]],
      [[35,8],[36,7],[37,7]],
      [[30,22],[31,22],[32,21]],
      [[5,27],[6,27],[7,28]],
      [[22,34],[23,35],[24,35]],
      [[7,37],[8,37],[9,38]],
      [[12,41],[12,40],[12,39]]
    ];
    for(const route of routes){
      const [start,deck,end]=route.map(([x,y])=>board.tileXYToWorldXY(x,y));
      const peak=route[1][0]===36 && route[1][1]===7 ? 35 : 29;
      assert.strictEqual(sample(deck.x,deck.y),peak);
      for(const bank of [start,end].filter(Boolean)){
        for(let step=0;step<=10;step++){
          const x=deck.x+(bank.x-deck.x)*step/10;
          const y=deck.y+(bank.y-deck.y)*step/10;
          const expected=peak+(26-peak)*step/10;
          assert.ok(Math.abs(expected-sample(x,y))<0.001);
        }
      }
    }
    assert.strictEqual(sample(10,36),0);
  });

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
