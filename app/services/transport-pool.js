import Service from '@ember/service';
import { tracked } from '@glimmer/tracking';
import { constants } from 'emberquest/services/constants';

export default class TransportPoolService extends Service {

  @tracked transportpool;

  getTransportConfig(key) {
    const pool = this.getTransportPool();
    const transportConfig = pool.get(key);
    return transportConfig;
  }

  findTransportById(id) {
    const pool = this.getTransportPool();
    return [...pool.values()].find(transport => {
      return transport.id === id;
    });
  }

  findTransportByTexture(texture) {
    const pool = this.getTransportPool();
    return [...pool.values()].find(transport => {
      return transport.texture === texture;
    });
  }

  getTransportPool() {
    if (this.transportpool === undefined) {
      this.populateTransportPool();
    }
    return this.transportpool;
  }

  populateTransportPool() {
    // console.log('populate transport pool');

    this.transportpool = new Map();

    // keys are originmapname_transportNumber


    // CUTTER
    // let baseTransportclone = Object.assign({}, this.baseTransport);
    this.transportpool.set('intro3_1',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 1,
        hdArt: 'hd-cutter',
        // texture: 'cutter',
        scale: 1.2,
        animeframes: {
          rest: {key: 'intro3_1-rest', prefix: 'ships/cutter', start: 1, end: 1}
        },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5303 } ]}]
      })
    );

    this.transportpool.set('m1_1',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 101,
        hdArt: 'hd-ship-frigate',
        scale: 1.2,
        animeframes: {
          rest: {key: 'm1_1-rest', prefix: 'ships/frigate', start: 1, end: 1}
        },inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5301 } ]}]
      })
    );
    this.transportpool.set('m1_2',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 102,
        hdArt: 'hd-ship-frigate',
        scale: 1.2,
        animeframes: {
          rest: {key: 'm1-2-rest', prefix: 'ships/frigate', start: 1, end: 1}
        },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5301 } ]}]
      })
    );



    this.transportpool.set('m2_1',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 201,
        hdArt: 'hd-ship-caravel',
        scale: 1.2,
        speed: 200,
        animeframes: {
          rest: {key: 'm2_1-rest', prefix: 'ships/caravel', start: 1, end: 1}
        },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5300 } ]}]
      })
    );
    this.transportpool.set('m2_2',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 202,
        hdArt: 'hd-ship-galleon',
        scale: 1.5,
        // speed: 350,
        animeframes: {
          rest: {key: 'm2_2-rest', prefix: 'ships/galleon', start: 1, end: 1}
        },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5302 } ]}]
      })
    );
    this.transportpool.set('m5_1',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 501,
        hdArt: 'hd-ship-sailboat',
        scale: 1.2,
        animeframes: {
          rest: {key: 'm5_1-rest', prefix: 'ships/sailboat', start: 1, end: 1}
        },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5300 } ]}]

      })
    );
    this.transportpool.set('m5_2',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 502,
        hdArt: 'hd-ship-corvette',
        scale: 1.2,
        speed: 200,
        animeframes: {
          rest: {key: 'm5_2-rest', prefix: 'ships/corvette', start: 1, end: 1}
        },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5300 } ]}]

      })
    );
    this.transportpool.set('m9_1',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 901,
        hdArt: 'hd-ship-galley',
        scale: 1.2,
        animeframes: {
          rest: {key: 'm9_1-rest', prefix: 'ships/galley', start: 1, end: 1}
        },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5300 } ]}]

      })
    );
    this.transportpool.set('m9_2',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 902,
        hdArt: 'hd-ship-frigate',
        scale: 1.2,
        animeframes: {
          rest: {key: 'm9-2-rest', prefix: 'ships/frigate', start: 1, end: 1}
        },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5301 } ]}]

      })
    );

    this.transportpool.set('m10_1',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 1001,
        hdArt: 'hd-ship-galley',
        scale: 1.2,
        animeframes: {
          rest: {key: 'm10_1-rest', prefix: 'ships/galley', start: 1, end: 1}
        },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5300 } ]}]

      })
    );
    this.transportpool.set('m10_2',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 1002,
        hdArt: 'hd-ship-galleon',
        scale: 1.2,
        animeframes: {
          rest: {key: 'm10-2-rest', prefix: 'ships/galleon', start: 1, end: 1}
        },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5302 } ]}]

      })
    );

    this.transportpool.set('m11_1',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 1101,
        hdArt: 'hd-ship-gunboat',
        scale: 1.2,
        animeframes: {
          rest: {key: 'm11_1-rest', prefix: 'ships/gunboat', start: 1, end: 1}
        },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5300 } ]}]

      })
    );
    this.transportpool.set('m11_2',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 1102,
        hdArt: 'hd-ship-boat',
        scale: 1.2,
        speed: 90,
        animeframes: {
          rest: {key: 'm11-2-rest', prefix: 'ships/boat', start: 1, end: 1}
        },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5303 } ]}]

      })
    );

    this.transportpool.set('m12_1',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 1201,
        hdArt: 'hd-ship-swampboat',
        scale: 1.2,
        animeframes: {
          rest: {key: 'm12_1-rest', prefix: 'ships/swampboat', start: 1, end: 1}
        },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5300 } ]}]
      })
    );
    this.transportpool.set('m12_2',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 1202,
        hdArt: 'hd-ship-frigate',
        scale: 1.2,
        animeframes: {
          rest: {key: 'm12_2-rest', prefix: 'ships/frigate', start: 1, end: 1}
        },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5301 } ]}]
      })
    );
    this.transportpool.set('m12_3',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 1203,
        hdArt: 'hd-ship-frigate',
        scale: 1.2,
        animeframes: {
          rest: {key: 'm12_3-rest', prefix: 'ships/frigate', start: 1, end: 1}
        },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5301 } ]}]
      })
    );


    this.transportpool.set('m13_1',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 1301,
        hdArt: 'hd-cutter',
        scale: 1.2,
        animeframes: {
          rest: {key: 'm13_1-rest', prefix: 'ships/cutter', start: 1, end: 1}
        },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5303 } ]}]
      })
    );
    this.transportpool.set('m13_2',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 1302,
        hdArt: 'hd-ship-barque',
        // texture: 'barque',
        animeframes: {
          rest: {key: 'm13_2-rest', prefix: 'ships/barque', start: 1, end: 1}
        },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5300 } ]}],
        scale: 1.4,
      })
    );
    this.transportpool.set('m13_3',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 1303,
        hdArt: 'hd-ship-boat',
        // texture: 'boat',
        animeframes: {
          rest: {key: 'm13_3-rest', prefix: 'ships/boat', start: 1, end: 1}
        },
        scale: 1.2,
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5303 } ]}]
      })
    );
    this.transportpool.set('m13_4',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 1304,
        hdArt: 'hd-ship-barque',
        // texture: 'barque',
        animeframes: {
          rest: {key: 'm13_4-rest', prefix: 'ships/barque', start: 1, end: 1}
        },
        scale: 1.4,
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5300 } ]}]
      })
    );
    this.transportpool.set('m13_5',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 1305,
        hdArt: 'hd-cutter',
        scale: 1.2,
        animeframes: {
          rest: {key: 'm13_5-rest', prefix: 'ships/cutter', start: 1, end: 1}
        },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5303 } ]}]
      })
    );
    this.transportpool.set('m13_6',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 1306,
        hdArt: 'hd-ship-barque',
        animeframes: {
          rest: {key: 'm13_6-rest', prefix: 'ships/barque', start: 1, end: 1}
        },
        scale: 1.4,
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5300 } ]}]
      })
    );

    this.transportpool.set('final_1',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 9901,
        hdArt: 'hd-ship-lava_boat', // don't change this.. used in final map
        // speed: 500,
        speed: 50,
        animeframes: {
          rest: {key: 'final_1-rest', prefix: 'ships/lava_boat', start: 1, end: 1}
        },
        scale: .45,
        hidden: false,
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5302 } ]}]
      })
    );

    this.transportpool.set('gryphon_1',
      Object.assign(Object.assign({}, this.baseTransport), {
        hdArt: 'hd-expedition-gryphon',
        id: 9902,
        speed: 200,
        scale: 1.5,
        animeframes: {
          rest: {key: 'gryphonrest', prefix: 'gryphon/gryphon', start: 1, end: 1},
          move: {key: 'gryphonmove', prefix: 'gryphon/gryphon-flying-', start: 1, end: 8, rate: 8, repeat: -1}
        },
        flagAttributes: {
          sF: 0,
          tF: 4
        },
        transferAtDock: false,
        transferAtNest: true,
        inventory: []
      })
    );

    //Ice Breaker
    this.transportpool.set('m7_1',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 701,
        hdArt: 'hd-ship-rhinoreme',
        scale: 1.2,
        animeframes: {
          rest: {key: 'm7_1-rest', prefix: 'ships/rhinoreme-', start: 1, end: 1},
          move: {key: 'm7_1-move', prefix: 'ships/rhinoreme-', start: 1, end: 3}
        },
        flagAttributes: {
          sF: 0,
          tF: 17  // sea and ice
        },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5300 } ]}]
      })
    );


    this.transportpool.set('s_1',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 8001,
        hdArt: 'hd-ship-boat',
        scale: 1.2,
        speed: 90,
        animeframes: {
          rest: {key: 's_1-rest', prefix: 'ships/boat', start: 1, end: 1}
        },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5303 } ]}]
      })
    );
    this.transportpool.set('s_2',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 8002,
        hdArt: 'hd-ship-boat',
        scale: 1.2,
        speed: 90,
        animeframes: {
          rest: {key: 's_2-rest', prefix: 'ships/boat', start: 1, end: 1}
        },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5303 } ]}]
      })
    );
    this.transportpool.set('s_3',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 8003,
        hdArt: 'hd-ship-boat',
        scale: 1.2,
        speed: 90,
        animeframes: {
          rest: {key: 's_3-rest', prefix: 'ships/boat', start: 1, end: 1}
        },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5303 } ]}]
      })
    );
    this.transportpool.set('s_4',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 8004,
        hdArt: 'hd-ship-boat',
        scale: 1.2,
        speed: 90,
        animeframes: {
          rest: {key: 's_4-rest', prefix: 'ships/boat', start: 1, end: 1}
        },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5303 } ]}]
      })
    );
    this.transportpool.set('s_5',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 8005,
        hdArt: 'hd-ship-boat',
        scale: 1.2,
        speed: 90,
        animeframes: {
          rest: {key: 's_5-rest', prefix: 'ships/boat', start: 1, end: 1}
        },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5303 } ]}]
      })
    );

    // Rescue transports — IDs 10000+original and 20000+original.
    // These are spawned on-demand by fixItTask when the original is missing from the scene.

    // Ice Breaker rescues (original: 701)
    this.transportpool.set('rescue_m7_1',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 10701,
        hdArt: 'hd-ship-rhinoreme',
        scale: 1.2,
        animeframes: {
          rest: {key: 'm7_1-rest', prefix: 'ships/rhinoreme-', start: 1, end: 1},
          move: {key: 'm7_1-move', prefix: 'ships/rhinoreme-', start: 1, end: 3}
        },
        flagAttributes: { sF: 0, tF: 17 },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5300 } ]}]
      })
    );
    this.transportpool.set('rescue_m7_2',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 20701,
        hdArt: 'hd-ship-rhinoreme',
        scale: 1.2,
        animeframes: {
          rest: {key: 'm7_1-rest', prefix: 'ships/rhinoreme-', start: 1, end: 1},
          move: {key: 'm7_1-move', prefix: 'ships/rhinoreme-', start: 1, end: 3}
        },
        flagAttributes: { sF: 0, tF: 17 },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5300 } ]}]
      })
    );

    // Lava boat rescues (original: 9901)
    this.transportpool.set('rescue_final_1',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 19901,
        hdArt: 'hd-ship-lava_boat',
        speed: 50,
        scale: .45,
        animeframes: {
          rest: {key: 'final_1-rest', prefix: 'ships/lava_boat', start: 1, end: 1}
        },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5302 } ]}]
      })
    );
    this.transportpool.set('rescue_final_2',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 29901,
        hdArt: 'hd-ship-lava_boat',
        speed: 50,
        scale: .45,
        animeframes: {
          rest: {key: 'final_1-rest', prefix: 'ships/lava_boat', start: 1, end: 1}
        },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5302 } ]}]
      })
    );

    // Gryphon rescues (original: 9902)
    this.transportpool.set('rescue_gryphon_1',
      Object.assign(Object.assign({}, this.baseTransport), {
        hdArt: 'hd-expedition-gryphon',
        id: 19902,
        speed: 200,
        scale: 1.5,
        animeframes: {
          rest: {key: 'gryphonrest', prefix: 'gryphon/gryphon', start: 1, end: 1},
          move: {key: 'gryphonmove', prefix: 'gryphon/gryphon-flying-', start: 1, end: 8, rate: 8, repeat: -1}
        },
        flagAttributes: { sF: 0, tF: 4 },
        transferAtDock: false,
        transferAtNest: true,
        inventory: []
      })
    );
    this.transportpool.set('rescue_gryphon_2',
      Object.assign(Object.assign({}, this.baseTransport), {
        hdArt: 'hd-expedition-gryphon',
        id: 29902,
        speed: 200,
        scale: 1.5,
        animeframes: {
          rest: {key: 'gryphonrest', prefix: 'gryphon/gryphon', start: 1, end: 1},
          move: {key: 'gryphonmove', prefix: 'gryphon/gryphon-flying-', start: 1, end: 8, rate: 8, repeat: -1}
        },
        flagAttributes: { sF: 0, tF: 4 },
        transferAtDock: false,
        transferAtNest: true,
        inventory: []
      })
    );

    // Generic boat rescues (originals: 8001-8005)
    this.transportpool.set('rescue_s_1',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 18001,
        hdArt: 'hd-ship-boat',
        scale: 1.2, speed: 90,
        animeframes: { rest: {key: 's_1-rest', prefix: 'ships/boat', start: 1, end: 1} },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5303 } ]}]
      })
    );
    this.transportpool.set('rescue_s_2',
      Object.assign(Object.assign({}, this.baseTransport), {
        id: 28001,
        hdArt: 'hd-ship-boat',
        scale: 1.2, speed: 90,
        animeframes: { rest: {key: 's_1-rest', prefix: 'ships/boat', start: 1, end: 1} },
        inventory: [{ bodypart: constants.INVENTORY.BODYPART.RANGED, items: [ { itemId: 5303 } ]}]
      })
    );


  }

  baseTransport = {
    id: 1,
    // texture: 'cutter',
    textureSize: { width: 42, height: 42},
    scale: 1,
    speed: 125,
    sightRange: 3,   // this is sight/movement Range
    movingPoints: 3,   // this is sight/movement Range
    visiblePoints: 8,   // this is sight/movement Range
    health: 20,
    maxHealth: 20,
    power: 25,
    healingPower: 1,
    flagAttributes: {
      sF: 0,
      tF: 1
    },
    transferAtDock: true,
    transferAtNest: false,

    animeframes: {},
    audio: [{ die: '' }],

  }
}
