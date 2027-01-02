const cues=['battle','naval','boss','victory'];
export function loadScore(scene) {
  if(scene.ember.debug?.art==='classic') return;
  for(const cue of cues) {
    const key='hd-'+cue;
    if(!scene.cache.audio.exists(key)) scene.load.audio(key,'/audio/hd/'+cue+'.mp3');
  }
}

export function encounter(scene,enemy) {
  if(scene.mapname==='final' && (enemy?.agent?.playerConfig?.uniqueId===2 || enemy?.config?.name==='Winged Demon')) return 'boss';
  if(scene.player?.container?.boardedTransport || /pirate|ghost.ship/i.test(enemy?.config?.name||'')) return 'naval';
  return 'battle';
}

export function installScore(scene) {
  if(scene.ember.debug?.art==='classic' || !scene.sound.add) return;
  const manager=scene.ember.gameManager;
  const music=manager.musicEffects, tracks={};
  let current='', remaining=0, duck=0, base=1;
  function request(name) {
    if(!scene.cache.audio.exists('hd-'+name)) return;
    if(current==='boss' && !['victory','boss'].includes(name)) return;
    if(!current) base=music.volume;
    current=name;
    remaining=name==='victory'?3950:7500;
  }
  scene.combatScore={
    fight(enemy){request(encounter(scene,enemy));},
    naval(){request('naval');},
    win(){request('victory');},
    stop(){current='';remaining=0;}
  };
  function update(time,delta) {
    if(!current && !duck && !Object.keys(tracks).length) return;
    if(scene.sound.locked) return;
    remaining-=delta;
    if(remaining<=0) current='';
    const muted=manager.mutedMusicEffectsVolume || music.mute;
    if(current && !tracks[current] && !muted) {
      const sound=scene.sound.add('hd-'+current,{volume:0,loop:current!=='victory'});
      tracks[current]={sound,gain:0};
      sound.play();
    }
    const step=Math.min(1,delta/500);
    duck=current?Math.min(1,duck+step):Math.max(0,duck-step*.5);
    music.setVolume(base*(1-duck));
    for(const name of Object.keys(tracks)) {
      const tr=tracks[name];
      tr.gain=name===current?Math.min(1,tr.gain+step*(name==='victory'?5:1)):Math.max(0,tr.gain-step);
      tr.sound.setVolume(muted?0:manager.musicEffectsVolume*tr.gain);
      if(!tr.gain && name!==current) {
        tr.sound.destroy();
        delete tracks[name];
      }
    }
  }
  scene.events.on('update',update);
  scene.events.once('shutdown',()=>{
    scene.events.off('update',update);
    for(const tr of Object.values(tracks)) tr.sound.destroy();
    scene.combatScore=null;
  });
}
