// Copy only the rows and cells affected by decorative HD props. Map data is
// imported and shared across scene loads, so never mutate the original tiles.
export default function applyHDMapCollision(sceneTiles, blockedTiles, impassableFlag) {
  if (blockedTiles.length === 0) {
    return sceneTiles;
  }

  const result = sceneTiles.slice();
  blockedTiles.forEach(({ x, y }) => {
    if (!sceneTiles[y] || !sceneTiles[y][x]) {
      return;
    }
    if (result[y] === sceneTiles[y]) {
      result[y] = sceneTiles[y].slice();
    }
    result[y][x] = { ...sceneTiles[y][x], tF: impassableFlag };
  });
  return result;
}
