// Experimental, one-sided fog feathering. The original RexBoard fog polygons
// remain authoritative: this renderer can only add darkness, never reveal tiles.
// Fog styling is independent of the current map's art or map name.
export const softFogEnabled = debug => debug?.fog !== 'classic';

export const fogKey = ({ x, y }) => `${x}_${y}`;

export function extraFogAlpha(base, neighbor) {
  return base >= 1 || neighbor <= base ? 0 : (neighbor - base) / (1 - base);
}

export function edgeKey(a, b) {
  const pointKey = ({ x, y }) => `${Math.round(x * 100)},${Math.round(y * 100)}`;
  return [pointKey(a), pointKey(b)].sort().join('|');
}

export function tileFogAlpha(key, visible, seen) {
  return visible.has(key) ? 0 : seen.has(key) ? 0.4 : 1;
}

// Signed distance to the line, with the sign oriented toward the polygon center.
function inwardEdge(a, b, center) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy);
  const nx = -dy / length;
  const ny = dx / length;
  const sign = (center.x - a.x) * nx + (center.y - a.y) * ny >= 0 ? 1 : -1;
  return { x: a.x, y: a.y, bx: b.x, by: b.y, nx: nx * sign, ny: ny * sign };
}

export function featherAlpha(distance, width, amount) {
  const t = Math.max(0, Math.min(1, 1 - distance / width));
  return amount * t * t * (3 - 2 * t);
}

export function buildFogGeometry(board) {
  const tiles = new Map();
  const edgesByKey = new Map();
  board.forEachTileXY((tile) => {
    const key = fogKey(tile);
    // Rex may reuse the array; copy each point before the next call.
    const points = board.getGridPoints(tile.x, tile.y, true).map(p => ({ x: p.x, y: p.y }));
    if (points.length > 6 && edgeKey(points[0], points[0]) === edgeKey(points[points.length - 1], points[points.length - 1])) {
      points.pop();
    }
    if (points.length !== 6) {
      throw new Error('Expected six hex vertices from RexBoard');
    }
    const center = {
      x: points.reduce((sum, p) => sum + p.x, 0) / points.length,
      y: points.reduce((sum, p) => sum + p.y, 0) / points.length
    };
    const entry = { key, points, x: Math.min(...points.map(p => p.x)), y: Math.min(...points.map(p => p.y)), edges: [] };
    entry.width = Math.ceil(Math.max(...points.map(p => p.x)) - entry.x);
    entry.height = Math.ceil(Math.max(...points.map(p => p.y)) - entry.y);
    points.forEach((a, i) => {
      const b = points[(i + 1) % points.length];
      const edge = { ...inwardEdge(a, b, center), neighbor: null };
      entry.edges.push(edge);
      const id = edgeKey(a, b);
      if (edgesByKey.has(id)) {
        const other = edgesByKey.get(id);
        edge.neighbor = other.key;
        other.edge.neighbor = key;
      } else {
        edgesByKey.set(id, { key, edge });
      }
    });
    tiles.set(key, entry);
  });
  return tiles;
}

// A wider soft transition with a subtle, continuous world-space width variation.
// Periods are multiples of the castle grid spacing so texture variants can be reused.
export const DEFAULT_FEATHER_WIDTH = 24;
export const FEATHER_VARIATION = 4;
const PERIOD_X = 216;
const PERIOD_Y = 144;
const mod = (value, period) => ((value % period) + period) % period;

export function organicWidth(x, y, width) {
  const a = 2 * Math.PI * x / PERIOD_X;
  const b = 2 * Math.PI * y / PERIOD_Y;
  return width + FEATHER_VARIATION * (0.6 * Math.sin(a + b) + 0.4 * Math.cos(2 * a - b));
}

export function segmentDistance(x, y, edge) {
  const dx = edge.bx - edge.x;
  const dy = edge.by - edge.y;
  const t = Math.max(0, Math.min(1, ((x - edge.x) * dx + (y - edge.y) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - edge.x - t * dx, y - edge.y - t * dy);
}

// Look at adjoining tiles too: a nearby boundary must cast the same shadow
// on both sides of an equally visible hex seam. The finite segments round
// the ends of these shadows instead of extending straight lines indefinitely.
export function boundarySegments(tile, tiles, visible, seen) {
  const base = tileFogAlpha(tile.key, visible, seen);
  if (base >= 1) return [];
  const nearby = [tile, ...tile.edges.map(edge => tiles.get(edge.neighbor)).filter(Boolean)];
  const segments = new Map();
  nearby.forEach(entry => {
    const own = tileFogAlpha(entry.key, visible, seen);
    entry.edges.forEach(edge => {
      const other = edge.neighbor === null ? 1 : tileFogAlpha(edge.neighbor, visible, seen);
      if (Math.min(own, other) > base || Math.max(own, other) <= base) return;
      const amount = extraFogAlpha(base, Math.max(own, other));
      const key = edgeKey(edge, { x: edge.bx, y: edge.by });
      segments.set(key, { x: edge.x, y: edge.y, bx: edge.bx, by: edge.by, amount });
    });
  });
  return [...segments.values()];
}

let textureCounter = 0;

export default class SoftFog {
  constructor(scene, board, featherWidth = DEFAULT_FEATHER_WIDTH) {
    this.scene = scene;
    this.width = featherWidth;
    this.tiles = buildFogGeometry(board);
    this.sprites = new Map();
    this.textures = new Map();
    this.previousVisible = null;
    // Insert after the original fog shapes but before agents and world objects.
    // Children added later keep the container's original display-list position.
    this.container = scene.add.container(0, 0);
    scene.events.once('shutdown', () => this.destroy());
  }

  update(visible, seen) {
    const dirty = new Set();
    if (!this.previousVisible) {
      seen.forEach(key => dirty.add(key));
      visible.forEach(key => dirty.add(key));
    } else {
      visible.forEach(key => { if (!this.previousVisible.has(key)) dirty.add(key); });
      this.previousVisible.forEach(key => { if (!visible.has(key)) dirty.add(key); });
    }
    // A tile's appearance can change when an adjacent tile changes visibility.
    // A boundary segment may be contributed by a neighboring tile, so
    // invalidate two rings; only the small area around the transition changes.
    for (let ring = 0; ring < 2; ring++) {
      [...dirty].forEach(key => {
        const tile = this.tiles.get(key);
        if (tile) tile.edges.forEach(edge => { if (edge.neighbor !== null) dirty.add(edge.neighbor); });
      });
    }
    dirty.forEach(key => this.refreshTile(key, visible, seen));
    this.previousVisible = new Set(visible);
  }

  refreshTile(key, visible, seen) {
    const tile = this.tiles.get(key);
    if (!tile) return;
    const segments = boundarySegments(tile, this.tiles, visible, seen);
    // Discard boundaries outside the tile's expanded bounding box.
    const margin = this.width + FEATHER_VARIATION;
    const nearby = segments.filter(e =>
      Math.max(e.x, e.bx) >= tile.x - margin &&
      Math.min(e.x, e.bx) <= tile.x + tile.width + margin &&
      Math.max(e.y, e.by) >= tile.y - margin &&
      Math.min(e.y, e.by) <= tile.y + tile.height + margin);
    const existing = this.sprites.get(key);
    if (!nearby.length) {
      if (existing) {
        existing.destroy();
        this.sprites.delete(key);
      }
      return;
    }
    const texture = this.textureFor(tile, nearby);
    if (existing) {
      existing.setTexture(texture);
    } else {
      const image = this.scene.add.image(tile.x, tile.y, texture).setOrigin(0, 0);
      this.container.add(image);
      this.sprites.set(key, image);
    }
  }

  textureFor(tile, segments) {
    // Equal edge/geometry combinations share one small texture.
    const geometry = tile.points.map(p => [Math.round((p.x - tile.x) * 100), Math.round((p.y - tile.y) * 100)]);
    const local = (x, y) => [Math.round((x - tile.x) * 100), Math.round((y - tile.y) * 100)];
    const edges = segments.map(e => [ [local(e.x, e.y), local(e.bx, e.by)].sort(), e.amount ]).sort();
    const signature = JSON.stringify([geometry, edges,
      Math.round(mod(tile.x, PERIOD_X) * 100), Math.round(mod(tile.y, PERIOD_Y) * 100)]);
    if (this.textures.has(signature)) return this.textures.get(signature);
    const key = `hd-fog-${textureCounter++}`;
    const texture = this.scene.textures.createCanvas(key, tile.width, tile.height);
    this.textures.set(signature, key);
    const ctx = texture.getContext();
    const pixels = ctx.createImageData(tile.width, tile.height);
    for (let y = 0; y < tile.height; y++) {
      for (let x = 0; x < tile.width; x++) {
        let alpha = 0;
        const wx = tile.x + x + 0.5;
        const wy = tile.y + y + 0.5;
        const inside = tile.edges.every(edge => (wx - edge.x) * edge.nx + (wy - edge.y) * edge.ny >= -0.0001);
        if (inside) {
          const width = organicWidth(wx, wy, this.width);
          for (const edge of segments) {
            alpha = Math.max(alpha, featherAlpha(segmentDistance(wx, wy, edge), width, edge.amount));
          }
        }
        pixels.data[(y * tile.width + x) * 4 + 3] = Math.round(alpha * 255);
      }
    }
    ctx.putImageData(pixels, 0, 0);
    texture.refresh();
    // Phaser uses 0 for LINEAR texture filtering, independent of pixelArt mode.
    texture.setFilter(0);
    return key;
  }

  destroy() {
    if (this.container && this.container.scene) this.container.destroy();
    this.container = null;
    this.sprites.clear();
    this.textures.forEach(key => this.scene.textures.remove(key));
    this.textures.clear();
    this.tiles.clear();
  }
}
