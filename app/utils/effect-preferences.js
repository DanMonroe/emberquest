// Cosmetic only. Saved false values must survive loading older settings.
export const EFFECT_KEYS = ['water', 'foliage', 'fire', 'lighting'];

export function normalizeEffects(saved, reducedMotion = false) {
  return EFFECT_KEYS.reduce((result, key) => {
    result[key] = typeof saved?.[key] === 'boolean' ? saved[key] : !reducedMotion;
    return result;
  }, {});
}

export function setAllEffects(enabled) {
  return normalizeEffects(null, !enabled);
}

export function staticArtwork(prefs) {
  return !!prefs?.reducedMotion || EFFECT_KEYS.every(key => prefs?.[key] === false);
}
