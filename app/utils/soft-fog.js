// Experimental, one-sided fog feathering. The original RexBoard fog polygons
// remain authoritative: this renderer can only add darkness, never reveal tiles.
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
  return { x: a.x, y: a.y, nx: nx * sign, ny: ny * sign };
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

let textureCounter = 0;

export default class SoftFog {
  constructor(scene, board, featherWidth = 12) {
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
    [...dirty].forEach(key => {
      const tile = this.tiles.get(key);
      if (tile) tile.edges.forEach(edge => { if (edge.neighbor !== null) dirty.add(edge.neighbor); });
    });
    dirty.forEach(key => this.refreshTile(key, visible, seen));
    this.previousVisible = new Set(visible);
  }

  refreshTile(key, visible, seen) {
    const tile = this.tiles.get(key);
    if (!tile) return;
    const base = tileFogAlpha(key, visible, seen);
    const amounts = tile.edges.map(edge => extraFogAlpha(base,
      edge.neighbor === null ? 1 : tileFogAlpha(edge.neighbor, visible, seen)));
    const existing = this.sprites.get(key);
    if (!amounts.some(amount => amount > 0)) {
      if (existing) {
        existing.destroy();
        this.sprites.delete(key);
      }
      return;
    }
    const texture = this.textureFor(tile, amounts);
    if (existing) {
      existing.setTexture(texture);
    } else {
      const image = this.scene.add.image(tile.x, tile.y, texture).setOrigin(0, 0);
      this.container.add(image);
      this.sprites.set(key, image);
    }
  }

  textureFor(tile, amounts) {
    // Equal edge/geometry combinations share one small texture.
    const geometry = tile.points.map(p => [Math.round((p.x - tile.x) * 100), Math.round((p.y - tile.y) * 100)]);
    const signature = JSON.stringify([geometry, amounts]);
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
        for (let i = 0; i < tile.edges.length; i++) {
          const edge = tile.edges[i];
          const distance = (wx - edge.x) * edge.nx + (wy - edge.y) * edge.ny;
          if (distance < -0.0001) {
            alpha = 0;
            break; // strictly inside the revealed tile
          }
          alpha = Math.max(alpha, featherAlpha(distance, this.width, amounts[i]));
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
