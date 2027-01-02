import { module, test } from 'qunit';
import { softFogEnabled, extraFogAlpha, featherAlpha, tileFogAlpha, buildFogGeometry, organicWidth, segmentDistance, DEFAULT_FEATHER_WIDTH, boundarySegments, neighborhood, smoothFogField, smoothFogAlpha } from 'emberquest/utils/soft-fog';

module('Unit | Utility | soft-fog', function() {
  test('soft fog is the default on every map unless Classic is requested', function(assert) {
    for (const map of ['castle','m4','m5','m6','m7','m8','igloo','cemetery','final','m10']) {
      assert.true(softFogEnabled({map, fog:'soft'}), map);
      assert.false(softFogEnabled({map, fog:'classic'}), map);
    }
    assert.true(softFogEnabled(undefined));
    assert.true(softFogEnabled({}));
  });

  test('only darkens a tile toward a darker neighboring state', function(assert) {
    assert.strictEqual(extraFogAlpha(1, 0), 0);
    assert.strictEqual(extraFogAlpha(0, 0), 0);
    assert.strictEqual(extraFogAlpha(0.4, 0), 0);
    assert.strictEqual(extraFogAlpha(0.4, 1), 1);
    assert.strictEqual(extraFogAlpha(0, 0.4), 0.4);
    assert.strictEqual(featherAlpha(0, 12, 1), 1);
    assert.strictEqual(featherAlpha(6, 12, 1), 0.5);
    assert.strictEqual(featherAlpha(12, 12, 1), 0);
  });

  test('organic widths remain bounded, repeat smoothly and preserve blackout', function(assert) {
    assert.strictEqual(DEFAULT_FEATHER_WIDTH, 24);
    for (let x = -100; x < 400; x += 17) {
      const width = organicWidth(x, 70, DEFAULT_FEATHER_WIDTH);
      assert.ok(width >= 20 && width <= 28);
      assert.ok(Math.abs(width - organicWidth(x + 216, 70, DEFAULT_FEATHER_WIDTH)) < 0.00001);
    }
    const edge = { x: 0, y: 0, bx: 10, by: 0 };
    assert.strictEqual(segmentDistance(5, 3, edge), 3);
    assert.strictEqual(segmentDistance(13, 4, edge), 5);
    assert.deepEqual(boundarySegments({key: 'hidden'}, new Map(), new Set(), new Set()), []);
  });

  test('preserves three visibility states', function(assert) {
    assert.strictEqual(tileFogAlpha('a', new Set(['a']), new Set()), 0);
    assert.strictEqual(tileFogAlpha('a', new Set(), new Set(['a'])), 0.4);
    assert.strictEqual(tileFogAlpha('a', new Set(), new Set()), 1);
  });

  test('matches neighbors geometrically and leaves exterior edges unpaired', function(assert) {
    const shape = [[0,-20], [17,-10], [17,10], [0,20], [-17,10], [-17,-10]];
    const tiles = [{x:0,y:0}, {x:1,y:0}, {x:0,y:1}];
    const centers = [[0,0], [34,0], [17,30]];
    const board = {
      forEachTileXY: cb => tiles.forEach(cb),
      getGridPoints(x,y) {
        const [cx,cy] = centers[tiles.findIndex(t => t.x === x && t.y === y)];
        return shape.map(([px,py]) => ({x:px+cx,y:py+cy}));
      }
    };
    const geometry = buildFogGeometry(board);
    assert.strictEqual(geometry.size, 3);
    tiles.forEach(tile => {
      assert.strictEqual(geometry.get(`${tile.x}_${tile.y}`).edges.filter(e => e.neighbor).length, 2);
    });
  });
  function flatBoard() {
    const shape=[[36,0],[18,36],[-18,36],[-36,0],[-18,-36],[18,-36]];
    const cells=Array.from({length:81},(_,i)=>({x:i%9,y:Math.floor(i/9)}));
    return buildFogGeometry({
      forEachTileXY:cb=>cells.forEach(cb),
      getGridPoints(x,y) {
        return shape.map(([dx,dy])=>({x:x*54+dx,y:y*72-(x%2)*36+dy}));
      }
    });
  }

  test('vertical visible run has an almost straight inset boundary', function(assert) {
    const tiles=flatBoard(), visible=new Set(['4_2','4_3','4_4','4_5','4_6']);
    const tile=tiles.get('4_4');
    const field=smoothFogField(tile,neighborhood(tile,tiles),visible,visible);
    const contour=[];
    for(let y=252;y<=324;y+=6) {
      let half;
      for(let x=216;x<=252;x+=.25) {
        if(smoothFogAlpha(field,x,y)>=.5){half=x-216;break;}
      }
      contour.push(half);
      assert.ok(smoothFogAlpha(field,216,y)<.1,'center remains clear');
      assert.ok(smoothFogAlpha(field,216+36-Math.abs(y-288)/2,y)>.99,'true hex edge remains dark');
    }
    assert.ok(Math.max(...contour)-Math.min(...contour)<4,'18px hex zigzag becomes less than 4px');
  });

  test('two visible neighboring hexes blend at their shared seam and round the ends', function(assert) {
    const tiles=flatBoard(), visible=new Set(['4_4','4_5']);
    const a=tiles.get('4_4'),b=tiles.get('4_5');
    const fa=smoothFogField(a,neighborhood(a,tiles),visible,visible);
    const fb=smoothFogField(b,neighborhood(b,tiles),visible,visible);
    for(let x=202;x<=230;x+=2) {
      assert.ok(Math.abs(smoothFogAlpha(fa,x,324)-smoothFogAlpha(fb,x,324))<.00001,'both textures use same contour');
    }
    assert.ok(smoothFogAlpha(fa,216,288)<.15,'first center is visible');
    assert.ok(smoothFogAlpha(fb,216,360)<.15,'second center is visible');
    assert.ok(smoothFogAlpha(fa,216,252)>.99,'outer cap is rounded into darkness');
  });

  test('diagonal neighbor contours use a common field, not hex-by-hex outlines', function(assert) {
    const tiles=flatBoard(), visible=new Set(['4_4','5_4','6_3','3_5','2_5']);
    const a=tiles.get('4_4'),b=tiles.get('5_4');
    const fa=smoothFogField(a,neighborhood(a,tiles),visible,visible);
    const fb=smoothFogField(b,neighborhood(b,tiles),visible,visible);
    assert.ok(Math.abs(smoothFogAlpha(fa,243,270)-smoothFogAlpha(fb,243,270))<.00001,'diagonal seam matches');
  });

  test('isolated visible hex keeps a clear round center', function(assert) {
    const tiles=flatBoard(),visible=new Set(['4_4']),tile=tiles.get('4_4');
    const field=smoothFogField(tile,neighborhood(tile,tiles),visible,visible);
    assert.strictEqual(smoothFogAlpha(field,216,288),0);
    assert.ok(smoothFogAlpha(field,246,288)>.99,'outer point is hidden');
  });

  test('explored shade is preserved and no overlay can reveal hidden terrain', function(assert) {
    const tiles=flatBoard(), visible=new Set(['4_4','4_5']),seen=new Set(tiles.keys());
    const tile=tiles.get('4_4'),field=smoothFogField(tile,neighborhood(tile,tiles),visible,seen);
    assert.ok(smoothFogAlpha(field,234,324)<=.4,'seen-only contour never goes beyond 40%');
    assert.strictEqual(smoothFogAlpha(field,234,324,.4),0,'seen-only base never becomes brighter');
    assert.strictEqual(smoothFogAlpha(field,234,324,1),0,'hidden tiles keep their complete blackout');
    assert.ok(smoothFogAlpha(field,216,288)<.06,'center stays visible');
  });

  test('large view has a broad, gradual penumbra without exposing unknown terrain', function(assert) {
    const shape=[[36,0],[18,36],[-18,36],[-36,0],[-18,-36],[18,-36]];
    const cells=Array.from({length:225},(_,i)=>({x:i%15,y:Math.floor(i/15)}));
    const tiles=buildFogGeometry({
      forEachTileXY:cb=>cells.forEach(cb),
      getGridPoints(x,y) {
        return shape.map(([dx,dy])=>({x:x*54+dx,y:y*72-(x%2)*36+dy}));
      }
    });
    const visible=new Set(neighborhood(tiles.get('7_7'),tiles,3).map(t=>t.key));
    const tile=tiles.get('10_7');
    const field=smoothFogField(tile,neighborhood(tile,tiles),visible,visible);
    const values=[516,522,528,534,540,546,552,558,564].map(x=>smoothFogAlpha(field,x,504));
    assert.ok(values[0]>.01 && values[0]<.05,'feather extends well into the visible region');
    assert.ok(values[3]>.1 && values[3]<.3,'gentle intermediate shading');
    assert.ok(values[6]>.4 && values[6]<.7,'no sudden edge before the solid contour');
    assert.ok(values.every((value,i)=>i===0||value>=values[i-1]),'opacity grows continuously outward');
    assert.ok(values.at(-1)>.99,'original unseen boundary stays covered');
    assert.strictEqual(smoothFogAlpha(field,564,504,1),0,'underlying hidden tile cannot be exposed');
    const center=tiles.get('7_7');
    assert.strictEqual(smoothFogAlpha(smoothFogField(center,neighborhood(center,tiles),visible,visible),378,468),0,'broad view center remains bright');
  });

});
