import Route from '@ember/routing/route';

export default class PlayRoute extends Route {

  model(params) {
    return {
      overrideMap: {
          map: params.map,
          x: params.x,
          y: params.y
        },
        debug: {
          phaserDebug: params.debug,
          fog: params.fog,
          art: params.art,
          emberpreview: params.emberpreview === true || params.emberpreview === 'true',
          gatepreview: params.gatepreview === true || params.gatepreview === 'true',
          level: params.level,
          gold: params.gold,
          speed: params.speed,
          selfhelp: params.selfhelp,
          resetcache: params.resetcache,
          thisIsDan: params.dan
        }
      }
    }
}
