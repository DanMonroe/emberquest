import { PREVIEW_HOST } from './spawn-preview';

// The isolated HD deploy defaults to visual-review combat. Neither the
// production hostname nor classic-art comparison can enable these privileges.
export function reviewCombatEnabled(host, art, review) {
  return host === PREVIEW_HOST && art !== 'classic' && review !== 'normal';
}
export function sceneReviewCombat(scene) {
  const host=typeof window==='undefined'?'':window.location.hostname;
  const query=host===PREVIEW_HOST ? new URLSearchParams(window.location.search) : null;
  return reviewCombatEnabled(host,scene?.ember?.debug?.art || query?.get('art'),scene?.ember?.debug?.review || query?.get('review'));
}
export function reviewTarget(target) {
  return !!target?.active && !target.isPlayer && !target.deathInProgress &&
    target.showHealthBar !== false && target.alpha > 0;
}
export function reviewDamage(enabled, target, attacker, damage) {
  if (!enabled) return damage;
  if (target?.isPlayer) return 0;
  if (target?.showHealthBar !== false && attacker?.isPlayer) return Math.max(1, Number(target.agent?.health) || 1);
  return damage;
}
