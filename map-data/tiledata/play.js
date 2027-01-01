import { constants } from './constants';

export default {

  player: {
    startX: 6,
    startY: 5
  },

  mapUrl: '/images/maps/play.png',

  chests: [
    // {id: 1, x: 10, y: 3, gccode: 'GC002', gold: 20, specialActions: []}
  ],

  spawnLocations : {
    players: [{x: 5, y: 7}], // tiles where the player may spawn
    transports: {
      spawnInterval: 3000000,
      limit: 1,
      locations: []
    },
    agents: {
      spawnInterval: 6000,
      limit: 1,
      // limit: 3,
      locations: [

// pursuitSpeed: 1500,
// aggressionSpeedTimeout: 1000,


        //   },
        // {id: 1, x: 4, y: 4, pool: [ 'spider' ]}

        {id: 1, x: 4, y: 4, override: {levelRange: 4}, pool: [ 'spider' ], patrol: { method: 'random', tiles: [{x: 4, y: 4}, {x: 8, y: 3}], speed: 100, pursuitSpeed: 1900, aggressionSpeedTimeout: 1800, timeout:2500} },

        // {id: 1, x: 4, y: 4, pool: [ 'spider' ], patrol: { method: 'random', tiles: [{x: 4, y: 4}, {x: 8, y: 3}], pursuitSpeed: 1000, aggressionSpeedTimeout: 1000, timeout:1200 } },
        // {id: 1, x: 4, y: 4, pool: [ 'spider', 'young-ogre' ]},
        // {id: 2, x: 6, y: 4, pool: [ 'spider', 'young-ogre' ]},

        {id: 3, x: 8, y: 4, override: {levelRange: 4}, pool: [ 'young-ogre' ], patrol: { method: 'wander' }}

// {id: 3, x: 10, y: 1, pool: [ 'spider', 'young-ogre' ], patrol: { method: 'wander' }},
        // {id: 3, x: 8, y: 4, pool: [ 'spider', 'young-ogre' ]}
        // {id: 4, x: 5, y: 6, pool: [ 'spider', 'young-ogre' ]},
        // {id: 5, x: 5, y: 3, pool: [ 'spider', 'young-ogre' ]},
// {id: 6, x: 7, y: 3, pool: [ 'spider', 'young-ogre' ], patrol: { method: 'wander' }}
        // {id: 7, x: 6, y: 2, pool: [ 'spider', 'young-ogre' ]}
      ],
      globaloverride: {levelRange: 4}, pool: [ 'spider', 'young-ogre' ]
    }
  },

  sceneTiles: [
    [
      {'col': 0, 'row': 0, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 1, 'row': 0, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 2, 'row': 0, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 3, 'row': 0, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 2, 'w': 'Qlf', 'spcl': {value:constants.FLAGS.SPECIAL.LAVA.value} },
      {'col': 4, 'row': 0, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 2, 'w': 'Qlf', 'spcl': {value:constants.FLAGS.SPECIAL.LAVA.value} },
      {'col': 5, 'row': 0, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 2, 'w': 'Qlf', 'spcl': {value:constants.FLAGS.SPECIAL.LAVA.value} },
      {'col': 6, 'row': 0, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 2, 'w': 'Qlf', 'spcl': {value:constants.FLAGS.SPECIAL.LAVA.value} },
      {'col': 7, 'row': 0, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 4, 'w': 'Ql', 'spcl': 0 },
      {'col': 8, 'row': 0, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 4, 'w': 'Ql', 'spcl': 0 },
      {'col': 9, 'row': 0, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 4, 'w': 'Ql', 'spcl': 0 },
      {'col': 10, 'row': 0, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 11, 'row': 0, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
    ],
    [
      {'col': 0, 'row': 1, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 5, 'w': 'Wo', 'spcl': 0 },
      {'col': 1, 'row': 1, 'sC': 1, 'sF': 0, 'spdC': 0.7, 'tF': 6, 'w': 'Hh^Vhh', 'spcl': 0 },
      {'col': 2, 'row': 1, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 5, 'w': 'Wo', 'spcl': 0 },
      {'col': 3, 'row': 1, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 4, 'row': 1, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 5, 'row': 1, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 2, 'w': 'Qlf', 'spcl': {value:constants.FLAGS.SPECIAL.LAVA.value} },
      {'col': 6, 'row': 1, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 2, 'w': 'Qlf', 'spcl': {value:constants.FLAGS.SPECIAL.LAVA.value} },
      {'col': 7, 'row': 1, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 4, 'w': 'Ql', 'spcl': 0 },
      {'col': 8, 'row': 1, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 4, 'w': 'Ql', 'spcl': 0 },
      {'col': 9, 'row': 1, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 4, 'w': 'Ql', 'spcl': 0 },
      {'col': 10, 'row': 1, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 11, 'row': 1, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
    ],
    [
      {'col': 0, 'row': 2, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 5, 'w': 'Wo', 'spcl': 0 },
      {'col': 1, 'row': 2, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 5, 'w': 'Wo', 'spcl': 0 },
      {'col': 2, 'row': 2, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 3, 'row': 2, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 5, 'w': 'Wo', 'spcl': 0 },
      {'col': 4, 'row': 2, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 5, 'w': 'Wo', 'spcl': 0 },
      {'col': 5, 'row': 2, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 6, 'row': 2, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 7, 'row': 2, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 2, 'w': 'Qlf', 'spcl': {value:constants.FLAGS.SPECIAL.LAVA.value} },
      {'col': 8, 'row': 2, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 9, 'row': 2, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 10, 'row': 2, 'sC': 7, 'sF': 0, 'spdC': 0.3, 'tF': 8, 'w': 'Md^Xm', 'spcl': 0 },
      {'col': 11, 'row': 2, 'sC': 7, 'sF': 0, 'spdC': 0.3, 'tF': 8, 'w': 'Md^Xm', 'spcl': 0 },
    ],
    [
      {'col': 0, 'row': 3, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 4, 'w': 'Qxu', 'spcl': 0 },
      {'col': 1, 'row': 3, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 5, 'w': 'Wo', 'spcl': 0 },
      {'col': 2, 'row': 3, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 5, 'w': 'Wo', 'spcl': 0 },
      {'col': 3, 'row': 3, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 5, 'w': 'Wo', 'spcl': 0 },
      {'col': 4, 'row': 3, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 5, 'w': 'Wo', 'spcl': 0 },
      {'col': 5, 'row': 3, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 6, 'row': 3, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 7, 'row': 3, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 8, 'row': 3, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 9, 'row': 3, 'sC': 7, 'sF': 0, 'spdC': 0.3, 'tF': 8, 'w': 'Md^Xm', 'spcl': 0 },
      {'col': 10, 'row': 3, 'sC': 7, 'sF': 0, 'spdC': 0.3, 'tF': 8, 'w': 'Md^Xm', 'spcl': 0 },
      {'col': 11, 'row': 3, 'sC': 7, 'sF': 0, 'spdC': 0.3, 'tF': 8, 'w': 'Md^Xm', 'spcl': 0 },
    ],
    [
      {'col': 0, 'row': 4, 'sC': 1, 'sF': 0, 'spdC': 0.3, 'tF': 6, 'w': 'Ss', 'spcl': 0 },
      {'col': 1, 'row': 4, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 4, 'w': 'Qxu', 'spcl': 0 },
      {'col': 2, 'row': 4, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 4, 'w': 'Qxu', 'spcl': 0 },
      {'col': 3, 'row': 4, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 5, 'w': 'Wo', 'spcl': 0 },
      {'col': 4, 'row': 4, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 5, 'row': 4, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 6, 'row': 4, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 7, 'row': 4, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 8, 'row': 4, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 9, 'row': 4, 'sC': 7, 'sF': 0, 'spdC': 0.3, 'tF': 8, 'w': 'Md^Xm', 'spcl': 0 },
      {'col': 10, 'row': 4, 'sC': 7, 'sF': 0, 'spdC': 0.3, 'tF': 8, 'w': 'Md^Xm', 'spcl': 0 },
      {'col': 11, 'row': 4, 'sC': 7, 'sF': 0, 'spdC': 0.3, 'tF': 8, 'w': 'Md^Xm', 'spcl': 0 },
    ],
    [
      {'col': 0, 'row': 5, 'sC': 1, 'sF': 0, 'spdC': 0.3, 'tF': 6, 'w': 'Ss', 'spcl': 0 },
      {'col': 1, 'row': 5, 'sC': 1, 'sF': 0, 'spdC': 0.3, 'tF': 6, 'w': 'Ss', 'spcl': 0 },
      {'col': 2, 'row': 5, 'sC': 1, 'sF': 0, 'spdC': 0.3, 'tF': 6, 'w': 'Ss', 'spcl': 0 },
      {'col': 3, 'row': 5, 'sC': 1, 'sF': 0, 'spdC': 0.3, 'tF': 6, 'w': 'Ss', 'spcl': 0 },
      {'col': 4, 'row': 5, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 5, 'row': 5, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 6, 'row': 5, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 7, 'row': 5, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 8, 'row': 5, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 9, 'row': 5, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 10, 'row': 5, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 11, 'row': 5, 'sC': 7, 'sF': 0, 'spdC': 0.3, 'tF': 8, 'w': 'Mdd^Xm', 'spcl': 0 },
    ],
    [
      {'col': 0, 'row': 6, 'sC': 1, 'sF': 0, 'spdC': 0.3, 'tF': 6, 'w': 'Ss', 'spcl': 0 },
      {'col': 1, 'row': 6, 'sC': 1, 'sF': 0, 'spdC': 0.3, 'tF': 6, 'w': 'Ss', 'spcl': 0 },
      {'col': 2, 'row': 6, 'sC': 1, 'sF': 0, 'spdC': 0.3, 'tF': 6, 'w': 'Ss', 'spcl': 0 },
      {'col': 3, 'row': 6, 'sC': 1, 'sF': 0, 'spdC': 0.3, 'tF': 6, 'w': 'Ss', 'spcl': 0 },
      {'col': 4, 'row': 6, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 5, 'row': 6, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 6, 'row': 6, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 7, 'row': 6, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 8, 'row': 6, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 9, 'row': 6, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 10, 'row': 6, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 11, 'row': 6, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
    ],
    [
      {'col': 0, 'row': 7, 'sC': 1, 'sF': 0, 'spdC': 0.3, 'tF': 6, 'w': 'Ss', 'spcl': 0 },
      {'col': 1, 'row': 7, 'sC': 1, 'sF': 0, 'spdC': 0.3, 'tF': 6, 'w': 'Ss', 'spcl': 0 },
      {'col': 2, 'row': 7, 'sC': 1, 'sF': 0, 'spdC': 0.3, 'tF': 6, 'w': 'Ss', 'spcl': 0 },
      {'col': 3, 'row': 7, 'sC': 1, 'sF': 0, 'spdC': 0.3, 'tF': 6, 'w': 'Ss', 'spcl': 0 },
      {'col': 4, 'row': 7, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 5, 'row': 7, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': {value:constants.FLAGS.SPECIAL.PORTAL.value,map:'intro2',x:13,y:1} },
      {'col': 6, 'row': 7, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': {value:constants.FLAGS.SPECIAL.PORTAL.value,map:'intro2',x:13,y:1} },
      {'col': 7, 'row': 7, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': {value:constants.FLAGS.SPECIAL.PORTAL.value,map:'intro2',x:13,y:1} },
      {'col': 8, 'row': 7, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 9, 'row': 7, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 10, 'row': 7, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
      {'col': 11, 'row': 7, 'sC': 1, 'sF': 0, 'spdC': 1, 'tF': 6, 'w': 'Gg', 'spcl': 0 },
    ],
  ]
}
