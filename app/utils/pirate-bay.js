// Open water east of the western dock. Keep the pinned map data immutable.
export const GALLEON = { id: 8, x: 8, y: 23, pool: ['pirate'],
  override: { levelRange: 4 }, patrol: { method: 'wander' } };

export function withGalleon(map) {
  const {spawnLocations} = map;
  const fleet = spawnLocations.agents.find(group =>
    group.locations?.some(site => site.pool?.includes('ghost-ship')));
  if (!fleet || fleet.locations.some(site => site.x === GALLEON.x && site.y === GALLEON.y)) return map;
  const agents = spawnLocations.agents.map(group => group === fleet
    ? {...group, locations: [...group.locations, GALLEON]} : group);
  return {...map, spawnLocations: {...spawnLocations, agents}};
}
