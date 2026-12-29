// Castle floor and outdoor terrain meet near the outside wall. A hex ray
// must pass through an actual gateway when crossing that boundary, even
// if the art's wall edge happens to fall inside a passable hex.
const GATEWAY_TILES = new Set(['32,3', '32,4', '49,16', '50,16']);
// These road-coded cells are interior door jambs and thresholds (including
// the final gate). They must not be treated as outdoor terrain by FOV.
const INTERIOR_THRESHOLDS = new Set(['29,13', '30,13', '31,14', '25,15', '26,15', '27,16']);

export function castleTerrainGroup(tile, terrain) {
  if (!terrain) return 'wall';
  if (terrain.startsWith('I') || (terrain.startsWith('R') && INTERIOR_THRESHOLDS.has(`${tile.x},${tile.y}`))) return 'inside';
  return /^[GWR]/.test(terrain) ? 'outside' : 'wall';
}

export default function castleRayAllowsSight(tiles, terrainAt) {
  let indoors = false;
  let outdoors = false;
  let gateway = false;
  for (const tile of tiles) {
    const group = castleTerrainGroup(tile, terrainAt(tile));
    indoors = indoors || group === 'inside';
    outdoors = outdoors || group === 'outside';
    gateway = gateway || GATEWAY_TILES.has(`${tile.x},${tile.y}`);
  }
  // The normal FOV cost callback still enforces walls and closed gates.
  return !indoors || !outdoors || gateway;
}
