import { CROWN, northernSpawn } from 'emberquest/utils/frozen-crown';
import { silverwoodSpawn } from 'emberquest/utils/silverwood';
import { sentinelLayout } from 'emberquest/utils/awakening-preview';
import Service from '@ember/service';
import { inject as service } from '@ember/service';
import { tracked } from '@glimmer/tracking';
import { constants } from 'emberquest/services/constants';
import { timeout } from 'ember-concurrency';
import { task, restartableTask } from 'ember-concurrency-decorators';
import {Transport} from "../objects/models/transport";
import {Agent} from "../objects/models/agent";
import { guardianReview, giantReview, stairReview, sceneSpawnPreview, findPreviewSpawn, PREVIEW_SPAWN_DELAY } from 'emberquest/utils/spawn-preview';
import { sceneReviewCombat } from 'emberquest/utils/review-combat';
import { startCemeteryEmergence } from 'emberquest/utils/cemetery-emergence';
import { v4 } from "ember-uuid";
// import { A as emberArray } from '@ember/array';

class LocationConfig {
  config = {};
  uuid = v4();

  constructor(config) {
    this.config = config;
  }
}

class AgentConfig {
  config = {};
  uuid = v4();

  constructor(config) {
    this.config = config;
  }
}

export default class SpawnerService extends Service {


  @service agentPool;
  @service transportPool;

  @tracked uniques;
  @tracked spawnLocations;
  // @tracked spawnInterval = 300;
  @tracked spawnInterval = 1000;

  @tracked spawners = [];

  @tracked transports = [];
  @tracked transportLimit = 1;

  @tracked agents = [];
  // @tracked agents = emberArray([]);
  @tracked agentLimit = [1];
  @tracked specialPreviewStatus = '';


  scene = undefined;

  setup(scene) {
    this.scene = scene;
    this.spawnLocations = this.scene.mapData.spawnLocations;
    this.uniques = this.scene.mapData.uniques;
    this.spawners = [];
    this.transports = [];
    this.agents = [];
    this.agentLimit = [1];
    this.specialPreviewStatus='';
    this.specialPreviewTask.cancelAll();

    // Transports
    let boardedTransportId = 0;
    try {
      boardedTransportId = scene.ember.gameManager.storedData.storedPlayerAttrs.boardedTransport;
      // boardedTransportId = scene.ember.gameManager.storedData.gameboardData.playerAttrs.boardedTransport;
      // console.log('boardedTransportId', boardedTransportId)
      if (boardedTransportId) {
        const transportConfigFromPool = this.transportPool.findTransportById(boardedTransportId);
        // console.log('found trans obj', transportConfigFromPool);
        if (transportConfigFromPool) {
          const location = {
            x: scene.ember.gameManager.storedData.storedPlayerTile.x,
            y: scene.ember.gameManager.storedData.storedPlayerTile.y
          };
          const transport = new Transport(location.x, location.y, Object.assign(location, transportConfigFromPool));
          transport.isBoardedTransport = true;
          this.addTransport(transport);
        }
      }
    } catch (e) {
      // console.log('no boarded transport', e)
    }

    // load transports that originated from other scenes but were "parked" on this scene
    try {
      scene.ember.gameData.transports.forEach(sceneTransport => {
        if (boardedTransportId !== sceneTransport.id && sceneTransport.map === scene.mapname) {
          const transportConfigFromPool = this.transportPool.findTransportById(sceneTransport.id);
          // console.log('found scene trans obj', transportConfigFromPool, sceneTransport);
          if (transportConfigFromPool) {
            const location = {x: sceneTransport.tile.x, y: sceneTransport.tile.y};
            const transport = new Transport(location.x, location.y, Object.assign(location, transportConfigFromPool));
            this.addTransport(transport);
          }
        }
      })
    } catch (e) {
      // console.log('no boarded transport', e)
    }

    if (this.spawnLocations.transports && this.spawnLocations.transports.length > 0) {
      this.spawnLocations.transports.forEach(transportObj => {
  // console.log('transport', transportObj);

        this.spawnObject(
          {
            agentSpawnerIndex: 0,
            type: constants.SPAWNER_TYPE.TRANSPORT,
            agentLimit: 1,
            transportObj: transportObj
          }
        );
      });
    }

    // create agent spawner groups
    if (this.spawnLocations.agents && this.spawnLocations.agents.length > 0) {
      let agentSpawnerIndex = 0;
      this.spawnLocations.agents.forEach(agentSpawnerGroup => {
        if (agentSpawnerGroup.locations.length > 0) {
          this.spawners.push({
            agentSpawnerIndex: agentSpawnerIndex++,
            type: constants.SPAWNER_TYPE.AGENT,
            // agentLimit: agentSpawnerGroup.locations.length || 1,
            agentLimit: agentSpawnerGroup.limit || 1,
            spawnInterval: agentSpawnerGroup.spawnInterval || 3000
          });
        }
      })
    }

    // An explicit draft-deploy-only review scenario uses the real spawner,
    // but replaces the random group for this scene with one nearby skeleton.
    const preview=findPreviewSpawn(this.spawnLocations.agents,sceneSpawnPreview(scene));
    if(preview){
      this.queueSpecialPreview(scene,preview,PREVIEW_SPAWN_DELAY);
      return;
    }

    if(stairReview(scene) || guardianReview(scene) || giantReview(scene)) return;
    // start all the spawners
    this.spawners.forEach(spawnerConfig => {
      this.spawnerTask.perform(spawnerConfig);
    });
  }

  queueSpecialPreview(scene,preview,delay) {
    this.specialPreviewStatus='Waiting for creature…';
    this.specialPreviewTask.perform(scene,scene.mapname,preview,delay);
  }

  // Use the same Ember task clock as the ordinary spawn groups, not the
  // Phaser scene clock during initial setup (which can be reset on start).
  @restartableTask
  *specialPreviewTask(scene,map,preview,delay) {
    yield timeout(delay);
    while (this.scene===scene && scene.mapname===map) {
      if (!scene.ember.gameManager.gamePaused && !scene.ember.gameManager.loadingNewScene
          && scene.player?.container?.rexChess?.tileXYZ) {
        if(this.spawnSpecialNow(scene,preview)) return;
      }
      yield timeout(500);
    }
  }

  spawnSpecialNow(scene,preview=findPreviewSpawn(this.spawnLocations?.agents,sceneSpawnPreview(scene))) {
    if (!preview || this.scene!==scene) return false;
    const player=scene.player?.container?.rexChess?.tileXYZ;
    if (!player || scene.ember.gameManager.gamePaused) return false;
    if (player.x===preview.location.x && player.y===preview.location.y) {
      this.specialPreviewStatus='Step off the creature’s spawn tile.';
      return false;
    }
    const manager=scene.ember.gameManager;
    const existing=manager.findAgentAtTile(preview.location);
    if(existing?.active && !existing.deathInProgress) {
      this.specialPreviewStatus='Creature ready — tap it to defeat.';
      return true;
    }
    // The explicit scenario has no other ordinary group spawns. Drop only
    // stale showcase models if a prior attempt never reached the board.
    if (this.agents[preview.groupIndex]?.length) this.agents[preview.groupIndex].splice(0);
    this.spawnAgent({agentSpawnerIndex:preview.groupIndex,type:constants.SPAWNER_TYPE.AGENT},preview);
    const spawned=manager.findAgentAtTile(preview.location);
    this.specialPreviewStatus=spawned?.active ? 'Creature ready — tap it to defeat.' : 'Creature not ready; retrying…';
    console.info('[HD review] '+preview.agent+' at '+preview.location.x+','+preview.location.y+': '+this.specialPreviewStatus);
    return !!spawned?.active;
  }

  replaySpecialPreview(scene) {
    if (!sceneReviewCombat(scene)) return;
    const preview=findPreviewSpawn(this.spawnLocations?.agents,sceneSpawnPreview(scene));
    if (!preview || this.scene!==scene || scene.ember.gameManager.gamePaused) return;
    const existing=scene.ember.gameManager.findAgentAtTile(preview.location);
    if (existing?.active && !existing.deathInProgress) {
      if (preview.agent==='skeleton') startCemeteryEmergence(existing,()=>{});
      this.specialPreviewStatus='Creature ready — tap it to defeat.';
    } else {
      this.specialPreviewTask.cancelAll();
      if (!this.spawnSpecialNow(scene,preview)) this.queueSpecialPreview(scene,preview,500);
    }
  }

  repeatSpecialPreview(scene) {
    if (!sceneReviewCombat(scene) || this.scene!==scene) return;
    const preview=findPreviewSpawn(this.spawnLocations.agents,sceneSpawnPreview(scene));
    if(preview) this.queueSpecialPreview(scene,preview,3300);
  }

  async cancelAllSpawnerTasks() {
    await this.spawnerTask.cancelAll();
    await this.specialPreviewTask.cancelAll();
  }

  // spawn one time objects that won't respawn
  spawnUniques() {
    if(guardianReview(this.scene)) return;
    if (this.uniques && this.uniques.agents && this.uniques.agents.length > 0) {
      const roster=giantReview(this.scene)?sentinelLayout(this.uniques.agents):this.uniques.agents;
      roster.forEach(entry => {
        // Preserve the keep's defeat flag. The HD courtyard has a painted wall
        // and a melee guardian patrolling the road beside chest 1.
        const unique = this.scene.mapname === 'm2' && this.scene.ember.debug?.art !== 'classic' &&
          entry.agentKey === 'desert_keep' && entry.uniqueId === 1 ? {
            ...entry, agentKey: 'elemental-golem', x: 15, y: 21,
            override: {...entry.override, name: 'The Walking Bastion', scale: 1.8},
            patrol: {method: 'random', tiles: [{x:15,y:21}, {x:14,y:20}, {x:15,y:19}]}
          } : entry;
        let agentConfig = this.agentPool.getAgentConfig(unique.agentKey);
        // console.log('unique agentConfig ', agentConfig)

        if (agentConfig) {
          // Do not leak the unique patrol or ID into later pooled spawns.
          agentConfig = {...agentConfig};

          // don't spawn uniques that are already dead
          if (agentConfig.indestructible || !(this.scene.deadAgents && this.scene.deadAgents.has(unique.uniqueId))) {

            if (unique.patrol) {
              // assign any properties
              agentConfig.patrol = Object.assign({}, agentConfig.patrol, unique.patrol);
              // randomAgentFromPoolConfig.config.patrol = newPatrolConfig;

              // Object.assign(agentConfig.patrol, unique.patrol)
            }
            if (unique.override) {
            // if (agentConfig.override) {
              agentConfig = Object.assign({}, agentConfig, unique.override);
              // Object.assign(agentConfig, unique.override);
            }


            agentConfig.uniqueId = unique.uniqueId;

            const agent = new Agent(unique.x, unique.y, agentConfig);

            // this.addAgent(agent);
            this.scene.events.emit('agentSpawned', agent);
          }
        }
      })
    }
  }

  // Only agents for now ?
  @task
  *spawnerTask(spawnerConfig) {
    while (true) {
      if (!this.scene.ember.gameManager.gamePaused) {
        // should spawn ?
        if ( this.agents.length === 0 || this.agents.length <= spawnerConfig.agentSpawnerIndex || this.agents[spawnerConfig.agentSpawnerIndex].length < spawnerConfig.agentLimit) {
          this.spawnObject(spawnerConfig);
        } else {
          // if (this.agents[spawnerConfig.agentSpawnerIndex].length === spawnerConfig.agentLimit) {
          //   console.log('   >>  spawner limit at max for index', spawnerConfig.agentSpawnerIndex)
          //
          // }
        }

        yield timeout(spawnerConfig.spawnInterval);
      } else {
        // console.log('no spawn, game paused')
        yield timeout(1000);
      }
    }
  }

  spawnAgent(spawnerConfig, preview=null) {
    try {
      const location = preview ? new LocationConfig(preview.location) : this.pickRandomLocation(spawnerConfig);

      if (location) {

        const randomAgentFromPoolConfig = preview ? new AgentConfig({...this.agentPool.getAgentConfig(preview.agent)}) : this.pickRandomAgentFromPool(location.config, spawnerConfig)

        // check any overriding properties from the map file spawner location and copy over base agent config
        if (location.config.patrol) {
          // assign any properties
          // this object.assign is affecting other agents' patrol values
          // Object.assign(randomAgentFromPoolConfig.config.patrol, location.config.patrol)
          const newPatrolConfig = Object.assign({}, randomAgentFromPoolConfig.config.patrol, location.config.patrol);
          randomAgentFromPoolConfig.config.patrol = newPatrolConfig;
        }

        if (location.config.override) {
          // assign any properties
          const newConfig = Object.assign({}, randomAgentFromPoolConfig.config, location.config.override);
          randomAgentFromPoolConfig.config = newConfig;
          // Object.assign(randomAgentFromPoolConfig.config, location.config.override)
        }
        // Keep the selected showcase creature in place for repeatable viewing.
        if (preview && sceneReviewCombat(this.scene)) {
          randomAgentFromPoolConfig.config.patrol={...randomAgentFromPoolConfig.config.patrol,method:'static'};
        }
        // console.log('randomAgentFromPoolConfig.config', randomAgentFromPoolConfig.config)
        const agent = new Agent(location.config.x, location.config.y, randomAgentFromPoolConfig.config);
        // const agent = new Agent(location.config.x, location.config.y, Object.assign(locationClone, agentConfigFromPool));

        this.addAgent(agent, spawnerConfig.agentSpawnerIndex);

      } // if we picked random spawn location


    } catch (err) {
      console.error('Error spawning agent', err);
    }
  }

  spawnObject(spawnerConfig) {
    let location, transportConfigFromPool;
    switch (spawnerConfig.type) {

      case constants.SPAWNER_TYPE.TRANSPORT:
        location = {x: spawnerConfig.transportObj.x, y: spawnerConfig.transportObj.y};
        transportConfigFromPool = this.transportPool.getTransportConfig(spawnerConfig.transportObj.poolkey);
        if (transportConfigFromPool) {
          this.addTransport(new Transport(location.x, location.y, Object.assign(location, transportConfigFromPool)));
        }
        break;

      case constants.SPAWNER_TYPE.AGENT:
        this.spawnAgent(spawnerConfig);
        break;
      default:
        break;
    }

  }

  pickRandomLocation(spawnerConfig) {
    let location, invalidLocation = false;
    switch (spawnerConfig.type) {
      case constants.SPAWNER_TYPE.AGENT:

        // if (true) {
        //   console.group('Locations')
        //   this.spawnLocations.agents[spawnerConfig.agentSpawnerIndex].locations.forEach(location => {
        //     console.log('location', location)
        //   })
        //   console.groupEnd();
        // }

        location = this.spawnLocations.agents[spawnerConfig.agentSpawnerIndex].locations[Math.floor(Math.random() * this.spawnLocations.agents[spawnerConfig.agentSpawnerIndex].locations.length)];
        // is there already an agent there?
        invalidLocation = this.agents.length && this.agents.length > spawnerConfig.agentSpawnerIndex && this.agents[spawnerConfig.agentSpawnerIndex].some((obj) => {
          return obj.x === location.x && obj.y === location.y;
        });
        break;
      default:
        break;
    }

    if (invalidLocation) {
      return this.pickRandomLocation(spawnerConfig);
    }
    // console.log('random location', location)
    return new LocationConfig(location);
    // return location;
  }

  pickRandomAgentFromPool(location, spawnerConfig) {
    const agentPool = location.pool || this.spawnLocations.agents[spawnerConfig.agentSpawnerIndex].globalPool || [];
    if (!agentPool) {
      return undefined;
    }

    // if (true) {
    //   agentPool.forEach(agent => {
    //     console.log('agent', agent)
    //   })
    // }

    const agentKey = agentPool[Math.floor(Math.random() * agentPool.length)];
    // console.log('         >>  pick random agent', agentKey);

    if (!agentKey) {
      return undefined;
    }

    const agentConfig = this.agentPool.getAgentConfig(agentKey);
    if (!agentConfig) {
      console.error('No agent config for', agentKey)
      return undefined;
    }

    if(this.scene.mapname===CROWN && ['bear','dog'].includes(agentKey)){
      const north=northernSpawn(agentKey,agentConfig);
      if(!this.scene.textures.exists(north.forestSheet))delete north.forestSheet;
      return new AgentConfig(north);
    }
    const config=this.scene.mapname==='m5' ? silverwoodSpawn(this.scene,agentKey,agentConfig) : agentConfig;
    return new AgentConfig(config);
    // return agentConfig;
  }

  findTransportByObjectConfigId(id) {
    return this.transports.find(transport => {
      // console.log('find transport by objectConfigId', transport.objectConfig)
      return transport.objectConfig.id === id;
    });
  }
  addTransport(transport) {
    // console.log('addTransport', transport.objectConfig)

    if (!this.findTransportByObjectConfigId(transport.objectConfig.id)) {


      // dont spawn for a transport that is parked on another scene
      let okToSpawn = true;
      if (!transport.isBoardedTransport && this.scene.ember.gameData && this.scene.ember.gameData.transports) {
        const savedTransportInThisSceneIndex = this.scene.ember.gameData.transports.findIndex(savedTransport => {
            return savedTransport.id === transport.objectConfig.id;
        });
        if (savedTransportInThisSceneIndex >= 0) {
          okToSpawn = this.scene.ember.gameData.transports[savedTransportInThisSceneIndex].map === this.scene.mapname;
        }
      }

      // this.scene.ember.gameData.transports

      if (okToSpawn) {
        // console.log('going to spawn transport', transport);
        this.transports.pushObject(transport);
        this.scene.events.emit('transportSpawned', transport);
      }
    } else {
      // console.log('already spawned transport with id', transport.objectConfig.id);
    }
  }

  deleteTransport(transportId) {
    delete this.transports[transportId];
  }

  addAgent(agent, agentSpawnerIndex) {
    // console.log('*** spawner service - add agent', agent.id, agent.x, agent.y, agent);

      if (this.agents.length <= agentSpawnerIndex) {
        // this.agents.pushObject(emberArray([]));
        while(this.agents.length<=agentSpawnerIndex) this.agents.push([]);
      }
      this.agents[agentSpawnerIndex].push(agent);
      this.scene.events.emit('agentSpawned', agent);
  }

  deleteAgent(agentContainer) {
    // console.log('!!! delete agent', agentContainer)

    if (this.agents.length === 0) {
      console.error('no agents to delete', agentContainer);
    }

    this.agents.forEach((agentGroup, agentGroupIndex) => {
      const index = agentGroup.findIndex(agentObj => {
        return agentObj.id === agentContainer.agent.playerConfig.uuid;
      });

      if (index > -1) {
        this.agents[agentGroupIndex].splice(index, 1);
      }
    });
  }
}
