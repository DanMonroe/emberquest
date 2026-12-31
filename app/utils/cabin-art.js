// Native logical dimensions. The HD texture is purely a registered overlay.
const CABINS = {
  // Full-map overlay on the original meadow. The inset ring is walkable.
  arena: {width:1368,height:1548,blockedTiles:[],lights:[]},
  smallcabin: {width:828,height:756,blockedTiles:[],lights:[]},
  igloo: {
    width:1314, height:1260, blockedTiles:[],
    // Registered brazier and two small lanterns; anchors are adjacent walkable ice.
    lights: [[479,402,496,432,.65],[696,306,712,360,.32],[544,497,550,540,.32]]
  },
  'm4-cabin': {
    width:1368, height:900,
    // Existing table and brazier footprints plus the registered HD furniture. None are portals,
    // chest locations, or required doorway cells. Low fixtures do not
    // block sight; the tall bookcase does.
    blockedTiles: [
      ...[[6,4],[18,6],[19,6],[20,6],[12,7],[17,7],[21,7],[12,9],[15,10]].map(([x,y])=>({x,y})),
      {x:5,y:5,blocksSight:true} // tall bookcase
    ],
    // World-space painted flame and adjacent walkable floor anchor.
    lights: [
      [334,315,356,360,.55], [658,531,685,575,.55], [1144,494,1108,518,.55],
      [1036,408,1012,466,1.2], [1090,445,1064,504,1.2]
    ]
  },
  'm8-cabin': {
    width:1476, height:1188, blockedTiles:[[7,4],[22,4],[18,11]].map(([x,y])=>({x,y})),
    // Original wall sconces. Supply crates occupy the three registered floor hexes.
    lights: [
      [275,309,305,350,.7],[490,452,515,488,.7],
      [388,583,392,620,.7],[497,654,522,685,.7],
      [707,524,737,554,.7],[932,524,955,554,.7],
      [1090,622,1111,650,.7],[1032,309,1064,344,.7],
      [812,236,843,270,.7],[979,127,1004,158,.7],[1147,168,1170,198,.7]
    ]
  }
};

export function cabinArt(mapName) { return CABINS[mapName] || null; }

export function cabinLights(mapName) {
  return (cabinArt(mapName)?.lights || []).map(([x,y,ax,ay,size],i)=>({
    x,y,anchor:{x:ax,y:ay},size,radius:116+size*20,seed:i*2.17
  }));
}

export function cabinTextureKey(mapName) { return 'cabin_hd_'+mapName; }

// Interior tile data uses some special road/stone floor codes. Sight is
// still governed by the existing fog; light rays may cross walkable cabin
// floors but never impassable wall or furniture tiles.
export function cabinLightPassable(tile) {
  return !!tile && !(tile.tF & 8) && !!(tile.tF & 2);
}

