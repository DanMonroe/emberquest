import { staticArtwork, setAllEffects } from 'emberquest/utils/effect-preferences';
import { module, test } from 'qunit';
import { CROWN, crownLights, frozenCrown, northernRoute, king } from 'emberquest/utils/frozen-crown';
import { crystalDuel, advanceDuel } from 'emberquest/utils/crystal-duel';

function reachable(grid,x,y,avoidKing=false){
  const queue=[[x,y]],seen=new Set();
  for(const [i,j] of queue){
    const id=i+','+j;
    if(seen.has(id) || !(grid[j]?.[i]&2))continue;
    if(avoidKing && Math.hypot(i-14,j-10)<5)continue;
    seen.add(id);
    queue.push([i+1,j],[i-1,j],[i,j+1],[i,j-1],[i+1,j+(i%2?-1:1)],[i-1,j+(i%2?-1:1)]);
  }
  return seen;
}

module('Unit | Utility | Frozen Crown',function(){
  test('both exits, arrivals and all patrols are reachable away from the King',function(assert){
    const map=frozenCrown(1);
    const grid=map.sceneTiles.map(row=>row.map(t=>t.tF));
    const safe=reachable(grid,32,46,true);
    assert.strictEqual(grid.length,50);
    assert.ok(grid.every(row=>row.length===66));
    for(const id of ['52,8','52,9','32,48'])assert.ok(safe.has(id),id);
    for(const group of map.spawnLocations.agents){
      for(const {x,y} of group.locations)assert.ok(safe.has(x+','+y));
    }
    assert.ok(reachable(grid,32,46).has(king.gx+','+king.gy));
    assert.deepEqual(map.sceneTiles[8][52].spcl,{value:1,map:'igloo',x:16,y:3});
    assert.deepEqual(map.sceneTiles[48][32].spcl,{value:1,map:'m7',x:45,y:6});
  });
  test('preserve cache data and never modify the imported maps',function(assert){
    for(const [name,x,y,dx,dy] of [['m7',45,5,32,46],['igloo',17,3,52,9]]){
      const source={sceneTiles:[],chests:[{gccode:'GC8V6XT',gold:42}]};
      source.sceneTiles[y]=[];
      source.sceneTiles[y][x]={spcl:{value:1,map:'original'}};
      const routed=northernRoute(source,name);
      assert.strictEqual(routed.chests,source.chests);
      assert.strictEqual(source.sceneTiles[y][x].spcl.map,'original');
      assert.deepEqual(routed.sceneTiles[y][x].spcl,{value:1,map:CROWN,x:dx,y:dy});
    }
  });
  test('the King needs proximity and current sight',function(assert){
    const d=crystalDuel(king),home={x:0,y:0};
    advanceDuel(d,16,{x:141,y:0},home,true);
    advanceDuel(d,16,home,home,false);
    assert.strictEqual(d.phase,'ready');
    advanceDuel(d,16,{x:140,y:0},home,true);
    assert.strictEqual(d.phase,'rise');
  });
  test('Crown lights require current sight and respect effects settings',function(assert){
    const seen=new Set(), marks=[];
    const scene={lastSeenTiles:seen,mapData:frozenCrown(1),board:{tileXYToWorldXY:(x,y)=>({x,y})}};
    const layer={fillStyle(){return this;},fillEllipse(x){marks.push(x);return this;}};
    assert.ok(staticArtwork(setAllEffects(false)));
    assert.notOk(staticArtwork(setAllEffects(true)));
    crownLights(scene,layer,0,{});
    assert.strictEqual(marks.length,0);
    seen.add('52_8');
    crownLights(scene,layer,0,{lighting:false});
    assert.strictEqual(marks.length,0);
    crownLights(scene,layer,0,{});
    assert.strictEqual(marks.length,8);
    seen.clear();
    seen.add('32_26');
    const t=(Math.PI/2+40*Math.PI*2-32*3.7-26*4.3)/1.35;
    crownLights(scene,layer,t,{water:false});
    assert.strictEqual(marks.length,8);
    crownLights(scene,layer,t,{});
    assert.strictEqual(marks.length,10);
  });
});
