// Castle floor and outdoor terrain meet near the outside wall. A hex ray
// must pass through an actual gateway when crossing that boundary, even
// if the art's wall edge happens to fall inside a passable hex.
const GATEWAY_TILES = new Set(['32,3', '32,4', '49,16', '50,16']);

export default function castleRayAllowsSight(tiles, terrainAt) {
  let indoors = false;
  let outdoors = false;
  let gateway = false;
  for (const tile of tiles) {
    const terrain = terrainAt(tile) || '';
    indoors = indoors || terrain.startsWith('I');
    outdoors = outdoors || terrain.startsWith('G') || terrain.startsWith('W') || terrain.startsWith('R');
    gateway = gateway || GATEWAY_TILES.has(`${tile.x},${tile.y}`);
  }
  // The normal FOV cost callback still enforces walls and closed gates.
  return !indoors || !outdoors || gateway;
}
