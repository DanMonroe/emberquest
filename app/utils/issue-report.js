// Use the live logical hex, not stored progress, pixels, GPS or URL parameters.
export function captureIssueLocation(scene, context = {}) {
  const tile = scene?.player?.container?.rexChess?.tileXYZ;
  if (!scene?.mapname || !Number.isInteger(tile?.x) || !Number.isInteger(tile?.y)) return null;
  const effects = context.effects || {};
  const effectSummary = ['water', 'foliage', 'fire', 'lighting']
    .map(key => key + ': ' + (effects[key] === false ? 'off' : 'on')).join(', ');
  return {
    map: scene.mapname,
    mapLabel: scene.mapData?.mapDisplayName || scene.mapname,
    x: tile.x,
    y: tile.y,
    version: context.version || 'Unknown',
    art: context.art === 'classic' ? 'classic' : 'hd',
    fog: context.fog || 'soft',
    zoom: Number.isFinite(scene.cameras?.main?.zoom) ? scene.cameras.main.zoom.toFixed(2) : 'Unknown',
    viewport: context.width && context.height ? context.width + ' × ' + context.height : 'Unknown',
    effects: effectSummary
  };
}

export function formatIssueReport(location, description = '') {
  return [
    'EmberQuest issue report',
    'Map: ' + location.mapLabel + ' (' + location.map + ')',
    'Player hex: x=' + location.x + ', y=' + location.y,
    'Build: ' + location.version,
    'Graphics: ' + location.art + ' | Fog: ' + location.fog + ' | Zoom: ' + location.zoom,
    'Effects: ' + location.effects,
    'Viewport: ' + location.viewport,
    'Issue: ' + (description.trim() || '(Add a description)')
  ].join('\n');
}
