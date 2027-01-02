// Copy only the rows and cells affected by decorative HD props. Map data is
// imported and shared across scene loads, so never mutate the original tiles.
export default function applyHDMapCollision(sceneTiles, blockedTiles, impassableFlag, sightBlockerFlag) {
  if (blockedTiles.length === 0) {
    return sceneTiles;
  }

  const result = sceneTiles.slice();
  blockedTiles.forEach(({ x, y, blocksSight = false }) => {
    if (!sceneTiles[y] || !sceneTiles[y][x]) {
      return;
    }
    if (result[y] === sceneTiles[y]) {
      result[y] = sceneTiles[y].slice();
    }
    const tile = { ...result[y][x], tF: impassableFlag };
    if (blocksSight) {
      tile.sC = sightBlockerFlag;
    }
    result[y][x] = tile;
  });
  return result;
}
