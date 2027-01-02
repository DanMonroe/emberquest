import { isGroundsFoliage } from './grounds-art';
import { staticArtwork } from './effect-preferences';

export function drawLeaves(scene, layer, time, reduced) {
  layer.clear();
  const prefs = scene.ember.gameManager.effectPreferences || {};
  if (reduced || staticArtwork(prefs) || prefs.foliage === false || !scene.lastSeenTiles?.size) return;
  const tiles = scene.data.get('tileAttributes');
  if (!tiles) return;
  let count = 0;
  for (const key of scene.lastSeenTiles) {
    const [col, row] = key.split('_').map(Number);
    const terrain = tiles[row]?.[col]?.w;
    if (!isGroundsFoliage(terrain) || /^[WR]/.test(terrain)) continue;
    // A seeded pause between falls keeps adjacent crowns out of phase.
    const seed = col * 71 + row * 113;
    const phase = (time / (5100 + seed % 7 * 360) + seed * .618034) % 1;
    if (phase >= .58) continue;
    const p = phase / .58;
    const center = scene.board.tileXYToWorldXY(col, row);
    const x = center.x + 9 * Math.sin(seed + p * 7);
    const y = center.y + 28 * (p - .5);
    const tilt = 3 * Math.cos(seed + p * 11);
    const opacity = .86 * Math.sin(Math.PI * p);
    layer.fillStyle(seed % 2 ? 0xf7bc55 : 0xeb7933, opacity)
      .fillTriangle(x - 4, y - tilt, x, y - 2, x + 4, y + tilt);
    layer.fillStyle(0xa44016, opacity)
      .fillTriangle(x - 4, y - tilt, x, y + 2, x + 4, y + tilt);
    if (++count >= 24) break;
  }
}

export function installLeaves(scene) {
  const layer = scene.add.graphics();
  const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let next = 0, sight;
  function update(time) {
    if (time < next && sight === scene.lastSeenTiles) return;
    next = time + 40;
    sight = scene.lastSeenTiles;
    drawLeaves(scene, layer, time, motion?.matches);
  }
  scene.events.on('update', update);
  scene.events.once('shutdown', () => scene.events.off('update', update));
}
