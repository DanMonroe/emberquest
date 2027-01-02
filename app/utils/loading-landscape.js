export function landscape(map) {
  if (['m7','icecave','igloo','frozen-crown','m3-hut-cave'].includes(map)) return 'winter';
  if (['m2','m2_pyramid'].includes(map)) return 'dunes';
  if (['m4','m4-cabin','m5','m10','m11'].includes(map)) return 'wilds';
  if (['m6','m9','m9-castle','m12','m13'].includes(map)) return 'tide';
  return 'realm';
}

// A Phaser scene may restart many times. Retire only our own listener.
export function followLoader(scene, manager, start, end) {
  const update = fraction => {
    const value = Math.round(start + (end - start) * fraction);
    manager.loadingPercent = Math.max(manager.loadingPercent, Math.min(end, value));
  };
  const release = () => {
    scene.load.off('progress', update);
    scene.load.off('complete', release);
    scene.events.off('shutdown', release);
  };
  scene.load.on('progress', update);
  scene.load.once('complete', release);
  scene.events.once('shutdown', release);
}
