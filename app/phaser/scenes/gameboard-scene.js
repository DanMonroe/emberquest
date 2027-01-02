import { visionGear } from 'emberquest/utils/vision';
import { cloaks } from 'emberquest/utils/cloaks';
import { guardianConfig } from 'emberquest/utils/guardian-combat';
import { installLeaves } from 'emberquest/utils/forest-leaves';
import { followLoader } from 'emberquest/utils/loading-landscape';
import { loadAwakenings, installGuardian, dressKeep, installPass, sailToPass } from 'emberquest/utils/awakening-preview';
import { installElevation } from 'emberquest/utils/visual-elevation';
import { loadScore, installScore } from 'emberquest/utils/combat-score';
import { previewWeb } from 'emberquest/utils/ranged-art';
import { chestTheme } from 'emberquest/utils/regional-chests';
import { previewBroadside } from 'emberquest/utils/cannon-effects';
import { isMapTour, sceneSpawnPreview } from 'emberquest/utils/spawn-preview';
import Phaser from 'phaser';
import Chest from '../chest';
import Door from '../door';
import Projectiles from '../groups/projectiles';
import Projectile from "../groups/projectile";
import SignPost from "../signpost";
import config from 'emberquest/config/environment';
import applyHDMapCollision from 'emberquest/utils/hd-map-collision';
import CastleEffects from 'emberquest/utils/castle-effects';
import { startCemeteryEmergence } from 'emberquest/utils/cemetery-emergence';
import { cabinArt, cabinTextureKey } from 'emberquest/utils/cabin-art';
import RegionalTerrain, { regionalPatches } from 'emberquest/utils/regional-terrain';
import { outdoorHDPatches, groundsTextureKey } from 'emberquest/utils/grounds-art';
import { castleTerrainGroup } from 'emberquest/utils/castle-line-of-sight';

// Visual patches use the original castle map's logical pixel coordinates.
const CASTLE_HD_PATCHES = [
  // Broad hallway art first; the established room details are rendered above it.
  { key: 'northwest', x: 400, y: 130, width: 830, height: 1050, blockedTiles: [
    { x: 14, y: 10, blocksSight: true }, // stacked barrels
    { x: 13, y: 11 } // sacks
  ] },
  { key: 'east', x: 1920, y: 540, width: 940, height: 920, blockedTiles: [
    { x: 50, y: 12, blocksSight: true }, { x: 51, y: 12, blocksSight: true }, // guard room
    { x: 42, y: 15 }, { x: 43, y: 16, blocksSight: true }, { x: 44, y: 16, blocksSight: true } // reception
  ] },
  { key: 'southsmall', x: 1040, y: 1430, width: 600, height: 570, blockedTiles: [
    { x: 25, y: 24, blocksSight: true }, { x: 26, y: 24 } // crates, rack, cloth
  ] },
  { key: 'central', x: 930, y: 640, width: 1150, height: 880 },
  { key: 'storeroom', x: 1170, y: 70, width: 650, height: 620, blockedTiles: [
    { x: 29, y: 4 } // rolled cloth; keep the interactive chest hex (28, 3) reachable
  ] },
  { key: 'banquet', x: 1750, y: 120, width: 850, height: 700 }, // tables are already blocked in the base map
  { key: 'south', x: 1430, y: 1280, width: 840, height: 710, blockedTiles: [
    { x: 31, y: 21, blocksSight: true }, { x: 33, y: 20, blocksSight: true },
    { x: 34, y: 20, blocksSight: true }, { x: 35, y: 21 }
  ] },
  { key: 'west', x: 540, y: 1150, width: 740, height: 770, blockedTiles: [
    { x: 13, y: 20 }, { x: 14, y: 20 }, { x: 16, y: 19, blocksSight: true }
  ] },
  // The exterior-only alpha masks protect the established interior furnishings.
  // These contain no new floor obstacles and do not alter gateways or map data.
  { key: 'moat-west', x: 0, y: 300, width: 620, height: 1730 },
  { key: 'moat-south', x: 650, y: 1772, width: 1900, height: 640 },
  { key: 'entrance-north', x: 1110, y: 0, width: 1240, height: 500 },
  { key: 'entrance-east', x: 2192, y: 770, width: 850, height: 1050 },
  { key: 'royal-vault', x: 1120, y: 995, width: 410, height: 380 }
];

const CASTLE_HD_DOORS = ['door_wooden_n', 'door_iron_n', 'door_iron_se', 'door_iron_sw'];

export class GameboardScene extends Phaser.Scene {

  ember = undefined;
  mapData = undefined;
  mapDisplayName = undefined;
  showMapDisplayName = true;
  lastSeenTiles = new Set();
  allSeenTiles = new Set();

  storedData = undefined;

  storedPlayerTile = undefined;
  storedPlayerAttrs = undefined;
  storedTransports = [];
  playerConfig = undefined;
  chests = {};
  transports = {};
  agents = {};
  deadAgents = new Set();
  doors = {};
  signs = {};
  sprites = {};
  spawnTile = {};

  projectiles = {};
  agentprojectiles = {};  // hard coded extra group for emberconf

  constructor() {
    super({
      key: 'gameboard'
    });

    this.projectiles;
    this.agentprojectiles;
  }


  init(data){
    // console.log('gameboard init', data)
    this.mapname = data.map;
    this.mapDisplayName = data.mapData.mapDisplayName;
    this.showMapDisplayName = data.mapData.showMapDisplayName;
    this.mapData = data.mapData;
    this.storedData = data;
    this.storedPlayerTile = data.storedPlayerTile || data.mapData.spawnLocations.players[0];
    this.allSeenTiles = data.allSeenTiles ? new Set(data.allSeenTiles) : new Set();
    this.storedTransports = data.storedTransports || [];
    this.storedPlayerAttrs = data.storedPlayerAttrs || {};
    this.storedBoardedTransportId = data.boarded || 0;
    // this.deadAgents = data.sceneData ? data.sceneData[this.mapname] && data.sceneData[this.mapname].deadAgents ? new Set(data.sceneData[this.mapname].deadAgents) : new Set() : new Set();
    this.deadAgents = data.sceneData ? data.sceneData.deadAgents ? new Set(data.sceneData.deadAgents) : new Set() : new Set();

    this.lastSeenTiles = new Set();

    // save the tile where we first saw this scene.
    if (data.spawnTile && data.spawnTile) {
      this.spawnTile = {x: data.spawnTile.x, y: data.spawnTile.y, sF: data.storedPlayerAttrs.sF || 0, tF: data.storedPlayerAttrs.tF || 2};  // 2 LAND
    }
  }

  preload() {
    this.ember = this.game.ember;
    loadScore(this);
    loadAwakenings(this);
    if(this.ember.debug?.art!=='classic'){
      const loadCloak=(key,i)=>{
        if(!this.textures.exists('cloak-'+key))this.load.image('cloak-'+key,'/hd-armory/cloak'+i+'.webp');
      };
      cloaks.forEach(({key},i)=>loadCloak(key,i));
      for(const item of visionGear)if(item.cloakKey)loadCloak(item.cloakKey,item.art);
    }

    const manager = this.ember.gameManager;
    manager.loadingMap = this.mapname;
    manager.loadingTitle = this.mapDisplayName || 'EmberQuest';
    followLoader(this, manager, manager.loadingNewScene ? 0 : 80, 99);

    const mapTexture = this.textures.get(`map_${this.mapData.mapKey}`);
    if (mapTexture.key === undefined || mapTexture.key === '__MISSING') {
      this.load.image(`map_${this.mapData.mapKey}`, this.mapData.mapUrl);
    }
    if (this.useCastleHDArt()) {
      CASTLE_HD_PATCHES.forEach(({ key }) => {
        const textureKey = `castle_hd_${key}`;
        if (!this.textures.exists(textureKey)) {
          this.load.image(textureKey, `/images/maps/hd/castle-${key}.webp`);
        }
      });
      if (!this.textures.exists('castle_hd_royal_flame')) {
        this.load.image('castle_hd_royal_flame', '/images/maps/hd/royal-flame.webp');
      }
      CASTLE_HD_DOORS.forEach(key => {
        const textureKey = `castle_hd_${key}`;
        if (!this.textures.exists(textureKey)) {
          this.load.image(textureKey, `/images/maps/hd/gates/${key}.webp`);
        }
      });
    }
    const theme = chestTheme(this.mapname);
    if (theme && this.ember.debug?.art !== 'classic') {
      for (let i = 0; i < 4; i++) {
        const key = theme + '-c' + i;
        if (!this.textures.exists(key)) this.load.image(key, '/images/items/hd/chests/' + key + '.webp');
      }
    }
    if (this.useGroundsHDArt()) {
      outdoorHDPatches(this.mapname).forEach(({ key }) => {
        const textureKey = groundsTextureKey(key, this.mapname);
        if (!this.textures.exists(textureKey)) {
          this.load.image(textureKey, `/images/maps/hd/${this.mapname}-${key}.webp`);
        }
      });
    }
    const cabin = this.ember.debug?.art !== 'classic' && cabinArt(this.mapname);
    if (cabin && !this.textures.exists(cabinTextureKey(this.mapname))) {
      this.load.image(cabinTextureKey(this.mapname), `/images/maps/hd/${this.mapname}.webp`);
    }
    // HD signage follows the sign's actual terrain, including outdoor maps.
    if (this.ember.debug?.art !== 'classic' && this.mapData.signs?.length) {
      ['indoor', 'outdoor'].forEach(kind => {
        const key = 'hd_sign_' + kind;
        if (!this.textures.exists(key)) this.load.image(key, `/images/maps/hd/signs/${kind}.webp`);
      });
    }
    // this.textures.remove('map');
    // this.load.image('map', this.mapData.mapUrl);

    this.ember.playerContainer = null;
  }

  create() {
    this.configureBoard();

    this.createInput();
    this.createBoard();
    this.createAudio();
    installScore(this);
    this.createGroups();
    installElevation(this);
    this.createChests();
    this.createDoors();
    this.createSigns();
    this.createSprites();
    this.createGameManager();
    installGuardian(this);
    sailToPass(this);
    this.boardExperiments();
    this.ember.saveSceneData(this);

    this.ember.gameManager.loadingPercent = 100;
    this.ember.gameManager.loadingVisible = false;
    this.ember.gameManager.loadingNewScene = false;
    this.ember.gameManager.pauseGame(false);
    // this.musicAudio.play();

    if (this.ember.thisIsDan) {
      console.log('%c ⌨️  Dev Controls', 'color: orange; font-size: 15px; font-weight: bold; margin: 10px 0 4px 0;');
      console.table([
        { input: 'Option + Click',          action: 'Show tile info (attributes, agent info, map coords)' },
        { input: 'Option + Shift + Click',  action: 'Full heal player (health + power)' },
        { input: 'Option + Cmd + Click',    action: 'Teleport player to clicked tile' },
        { input: 'Cmd + Shift + Click',     action: 'Generate encrypted teleport fixIt command for tile' },
        { input: 'Q / W / E / A / S / D',  action: 'Move player in hex directions' },
      ]);
      console.log('%c 🔗  Query Params', 'color: orange; font-size: 15px; font-weight: bold; margin: 10px 0 4px 0;');
      console.table([
        { param: 'map=<key>',           description: 'Start on a specific map (e.g. m7, castle)' },
        { param: 'x=<n>&y=<n>',        description: 'Start player at specific tile coordinates' },
        { param: 'level=<n>',          description: 'Override player starting level' },
        { param: 'gold=<n>',           description: 'Override player starting gold' },
        { param: 'speed=<n>',          description: 'Override player movement speed' },
        { param: 'debug=true',         description: 'Enable Phaser debug rendering' },
        { param: 'selfhelp=true',      description: 'Show Self Help tab in config dialog' },
        { param: 'resetcache=<gccode>', description: 'Remove a specific geocache from found state' },
        { param: 'dan=true',           description: 'Enable dev controls and this help output' },
      ]);
    }
  }

  boardExperiments() {
    // just a place to try new stuff out

    // ALT = tile log report
    // ALT / Shift = Heal
    // ALT / Command = teleport
    // Ctrl / Shift = generate teleport command

    // click end tileXY to get info in console
    this.board.on('tiledown',  (pointer, tileXY) => {
      // console.log('pointer.event', pointer.event)

      if (pointer.event.altKey) {
        this.consoleLogReport(tileXY);
      }

      if (pointer.event.ctrlKey && pointer.event.shiftKey) {
        this.ember.createTeleportCommand(this.mapname, tileXY);
      }


        // this.ember.epmModalContainerClass = 'victory';
      // this.ember.modals.open('victory-dialog', {
      // });

      // full heal:   TODO remove
      if (pointer.event.shiftKey && pointer.event.altKey) {
      // if (tileXY.x < 10 && tileXY.y === 0) {
        console.log('heal', this.player);
        this.player.health = this.player.baseHealth + this.player.armorHealth;
        this.player.power = this.player.basePower + this.player.powerFromInventory;
        // this.ember.gameManager.playSound({'key':'sword_miss'});
      // } else {
      //   this.ember.gameManager.playSound({'key':'pop'});
      }

      if (pointer.event.altKey && pointer.event.metaKey) {  // command alt
        console.log('teleport', this.player);
        this.game.ember.teleportInMap(this, this.ember.playerContainer, tileXY);
      }
    });
  }

  consoleLogReport(tileXY) {
    const clickedShape = this.board.tileXYToChessArray(tileXY.x, tileXY.y);
    // console.log(tileXY, allAttrs, clickedShape, this.ember.describePlayerFlags(this.player.container));

    clickedShape.forEach(tileObj => {
      const a = tileObj.agent;
      switch (tileObj.containerType) {
        case 'Agent':
            console.log('%c Agent Info', 'color: green; font-size: 16px; margin: 15px 0 0 0;')
            console.table([
              {
                texture: a.playerConfig.texture,
                level: a.level,
                'level range': a.playerConfig.levelRange,
                health: a.health,
                power: a.power,
                gold: a.goldAwarded,
                xp: a.experienceAwarded,
                'patrol': a.playerConfig.patrol.method,
                'Melee Attack': a.attackDamage,
                'Ranged Attack': a.rangedAttackDamage
              }
            ]);
            console.log(tileObj);
            console.log('');
          break;
        default:
          break;
      }
    });

    // Tile info
    const allAttrs = this.ember.map.getTileAttribute(this, tileXY);
    console.log(`%c Map: ${this.mapname.toUpperCase()} - Tile Info:`, 'color: yellow; font-size: 16px; margin: 15px 0 0 0;')

    console.log(`%c ${this.mapDisplayName} - x: ${tileXY.x}, y: ${tileXY.y}`, 'color: cyan; font-size: 13px;');

    console.table([
      {
        tile: `  'x': ${allAttrs.x}, 'y': ${allAttrs.y}  `,
        sightCost: allAttrs.sC,
        sightFlags: allAttrs.sF,
        speedCost: allAttrs.spdC,
        travelFlags: allAttrs.tF,
        w: allAttrs.w,
        special: allAttrs.spcl
      }
    ]);
    // console.log(allAttrs);
    console.log('');
    console.log(`%c${this.ember.describePlayerFlags(this.player.container)}`, 'color: #04ff00; font-size: 16px; margin: 15px 0 0 0;')
    console.log('');

    // TODO:  Add a example fixCommand here:
  }

  createGameManager() {
    // this has to be before game manager setup

    this.events.off('spawnPlayer').on('spawnPlayer', (playerObject) => {
      this.spawnPlayer(playerObject);
      this.addCollisions();
    });

    this.events.off('transportSpawned').on('transportSpawned', (transportObject) => {
      this.spawnTransport(transportObject);
    });

    this.events.off('agentSpawned').on('agentSpawned', (agentObject) => {
      this.spawnAgent(agentObject);
    });

    this.board.off('tiledown').on('tiledown',  async (pointer, tileXY) => {
      if(this.guardianTap?.(pointer)) return;
      this.ember.gameManager.processClickedTile(tileXY, this.board.tileXYToChessArray(tileXY.x, tileXY.y), this.player.container);
    });

    if (config.game.pauseOnBlur) {

      this.game.events.off('blur').on('blur', () => {
        this.game.paused = true;
        this.game.ember.gameManager.gamePaused = true;
        this.game.ember.showPausedDialog();
      });

      this.game.events.off('focus').on('focus', () => {
        this.game.paused = false;
        this.game.ember.gameManager.gamePaused = false;
        this.game.ember.closePausedDialog();
      });
    }

    this.game.ember.gameManager.setup(this);
  }

  spawnPlayer(playerObject) {
    this.player = playerObject;

    // reload some power when they change scenes and are low on power
    if (this.ember.gameManager.loadingNewScene) {
      if (this.player.power < (this.player.maxPower / 2)) {
        this.player.power = Math.floor((this.player.maxPower / 2));
      }
    }
    // console.error('spawnPlayer', playerObject.playerConfig.playerX, playerObject.playerConfig.playerY)
    this.board.addChess(playerObject.container, playerObject.playerConfig.playerX, playerObject.playerConfig.playerY, this.ember.constants.TILEZ_PLAYER);

    playerObject.container.fov = this.rexBoard.add.fieldOfView(playerObject.container, playerObject.playerConfig);

    playerObject.container.rexChess.setBlocker();

    // make the camera follow the player
    this.cameras.main.startFollow(playerObject.container);

    if (this.storedBoardedTransportId > 0) {
      const transportToBoard = this.findTransportById(this.storedBoardedTransportId);
      // const transportToBoard = this.transports.getChildren().find(transport => transport.id === this.storedBoardedTransportId);
      // console.error('transportToBoard', transportToBoard)
      if (transportToBoard) {
        this.player.container.boardedTransport = transportToBoard;
      }
    }

    // update field of view
    let fieldOfViewTileXYArray = playerObject.container.fov.findFOV(playerObject.container.visiblePoints);
    this.ember.map.findAgentFieldOfView(playerObject.container, fieldOfViewTileXYArray);
  }

  createChests() {
    // console.log('create Chests.  mapdata', this.mapData)
    if (this.mapData.chests) {
      this.mapData.chests.forEach(chestObj => {
        new Chest(this, chestObj);
      });
    }
  }

  spawnAgent(agentObject) {
    // console.log('spawn', agentObject)
    const config=guardianConfig(this,agentObject);
    if(config!==agentObject.objectConfig)agentObject.objectConfig=config;
    const agentContainer = this.ember.createAgent(this, agentObject);

    agentContainer.setAlpha(0);
    this.agents.add(agentContainer);

    agentContainer.rexChess.setBlocker();

    agentContainer.setVisibility();
    dressKeep(this, agentContainer);
    if (this.mapname === 'm12' && sceneSpawnPreview(this)?.agent === 'pirate') {
      previewBroadside(this, agentContainer);
    } else if(this.mapname==='m4' && sceneSpawnPreview(this)?.agent==='spider') {
      previewWeb(this, agentContainer);
    }

    const startPatrol=()=>{
      if (agentObject.objectConfig.patrol.method !== 'static') agentContainer.transitionToPatrol();
    };
    if (!startCemeteryEmergence(agentContainer,startPatrol)) startPatrol();
  }

  createDoors() {
    if (this.mapData.doors) {
      this.mapData.doors.forEach(doorObj => {
        // console.log('DoorObj', doorObj)
        if (doorObj.hideIfCacheFound && this.ember.cache.isCacheFound(doorObj.hideIfCacheFound)) {
          // don't add door
          return;
        }
        if (doorObj.hideIfRoyalEmberFound && this.storedData.storedPlayerAttrs && this.storedData.storedPlayerAttrs.re) {
          // don't add door
          return;
        }

        const hdTexture = `castle_hd_${doorObj.texture}`;
        const useHD = this.useCastleHDArt() && this.textures.exists(hdTexture);
        let door = new Door(this, 0, 0, useHD ? hdTexture : doorObj.texture, 1, doorObj);
        if (useHD) {
          // HD textures have exactly 4× the classic source dimensions.
          // Keep the existing sprite footprint, board offsets and gate logic.
          door.setScale(0.25);
        }
        door.setAlpha(0);

        this.doors.add(door);

        this.board.addChess(door, doorObj.x, doorObj.y, this.ember.constants.TILEZ_DOORS);
        if (doorObj.offsets && doorObj.offsets.img) {
          door.x += doorObj.offsets.img.x;
          door.y += doorObj.offsets.img.y;
        }

        door.rexChess.setBlocker();

      });
    }
  }

  createSigns() {
    if (this.mapData.signs) {
      this.mapData.signs.forEach(signObj => {
        // console.log('SignObj', signObj)

        if (signObj.hideIfCacheFound && this.ember.cache.isCacheFound(signObj.hideIfCacheFound)) {
          // don't add sign
          return;
        }

        const tile = this.mapData.sceneTiles?.[signObj.y]?.[signObj.x];
        const interiorMap = /cave|cabin|hut|igloo|pyramid|castle|arena|final/.test(this.mapname) && this.mapname !== 'castle';
        const indoor = this.mapname === 'castle'
          ? castleTerrainGroup(tile || signObj, tile?.w) === 'inside'
          : interiorMap || tile?.w?.startsWith('I');
        const texture = 'hd_sign_' + (indoor ? 'indoor' : 'outdoor');
        const hd = signObj.texture === 'signpost' && this.ember.debug?.art !== 'classic' && this.textures.exists(texture);
        const signTexture = hd ? texture : signObj.texture;
        const signFrame = this.textures.get(signTexture).has(1) ? 1 : undefined;
        let sign = new SignPost(this, 0, 0, signTexture, signFrame, signObj);
        if (hd) sign.setScale(signObj.scale / 4);
        sign.setAlpha(0);

        this.signs.add(sign);

        this.board.addChess(sign, signObj.x, signObj.y, this.ember.constants.TILEZ_SIGNS);

        sign.rexChess.setBlocker();

      });
    }
  }

  createSprites() {
    if (this.mapData.sprites) {
      this.mapData.sprites.forEach(spriteObj => {
        // console.log('spriteObj', spriteObj)
        if ((spriteObj.id === this.ember.constants.INVENTORY.ROYAL_EMBER_ID) && this.ember.inventory.hasRoyalEmber(this.storedPlayerAttrs.inventory)) {
          // already has the royal ember  - don't place
        } else {

          const sprite = this.add.sprite(0, 0, spriteObj.texture, spriteObj.firstFrame);
          if (spriteObj.offsets && spriteObj.offsets.img) {
            sprite.x += spriteObj.offsets.img.x;
            sprite.y += spriteObj.offsets.img.y;
          }
          sprite.setScale(spriteObj.scale);
          sprite.type = this.ember.constants.SHAPE_TYPE_SPRITE;

          if (spriteObj.name) {
            sprite.setName(spriteObj.name);
          }
          let frameNames;
          let animationConfig;
          spriteObj.animeframes.forEach(animation => {
            frameNames = this.anims.generateFrameNames(this.ember.constants.SPRITES_TEXTURE, {
              start: animation.start, end: animation.end, zeroPad: 0,
              prefix: spriteObj.prefix, suffix: '.png'
            });
            animationConfig = Object.assign({
              key: animation.key,
              frames: frameNames,
              frameRate: animation.rate,
              repeat: animation.repeat
            }, animation.config || {});

            this.anims.create(animationConfig);

            // this should set the correct frame to play on create based on if a cache has been found (map13, tent and sign)
            if (animation.cacheFoundProperties) {
              const cacheFound = this.ember.cache.isCacheFound(animation.cacheFoundProperties.cache);
              if (cacheFound) {
                if (animation.cacheFoundProperties.found) {
                  if (animation.cacheFoundProperties.found.playoncreate) {
                    animation.playoncreate = animation.cacheFoundProperties.found.playoncreate;
                  }
                }
                if (animation.cacheFoundProperties.found.properties) {
                    animation.cacheFoundProperties.found.properties.forEach(prop => {
                      sprite.setData(prop.key, prop.value);
                    });
                }
              } else {
                if (animation.cacheFoundProperties.notFound) {
                  if (animation.cacheFoundProperties.notFound.playoncreate) {
                    animation.playoncreate = animation.cacheFoundProperties.notFound.playoncreate;
                  }
                  if (animation.cacheFoundProperties.notFound.properties) {
                    animation.cacheFoundProperties.notFound.properties.forEach(prop => {
                      sprite.setData(prop.key, prop.value);
                    });
                  }
                }
              }
            }

            if (animation.playoncreate) {
              sprite.anims.play(animation.key);
            }
          });

          if (spriteObj.ignoreFOVUpdate) {
            sprite.setData('ignoreFOVUpdate', true);
          }
          if (spriteObj.specialActions) {
            sprite.setData('specialActions', spriteObj.specialActions);
          }
          if (spriteObj.clickable) {
            sprite.setData('clickable', true);
          }

          if (spriteObj.properties) {
            spriteObj.properties.forEach(prop => {
              sprite.setData(prop.key, prop.value);
            });
          }
          if (spriteObj.name === "brazier" && this.game.ember.placedBrazier) {
            sprite.setData('ignoreFOVUpdate', false);
          }
          sprite.setAlpha(spriteObj.initialAlpha || 0);

          this.sprites.add(sprite);

          this.board.addChess(sprite, spriteObj.x, spriteObj.y, this.ember.constants.TILEZ_SPRITES);

          if (!spriteObj.walkover) {
            sprite.rexChess.setBlocker();
          }

        }

      });
    }
  }

  spawnTransport(transportObj) {
    if (transportObj.isBoardedTransport) {
// console.log('isBoardedTransport', transportObj, this.storedPlayerTile)
      if (this.storedPlayerTile) {
        transportObj.objectConfig.x = this.storedPlayerTile.x;
        transportObj.objectConfig.y = this.storedPlayerTile.y;
      }
    } else {
      const storedTransport = this.ember.findTransportFromArrayById(this.storedTransports, transportObj.objectConfig.id);
      if (storedTransport && storedTransport.tile) {
        transportObj.objectConfig.x = storedTransport.tile.x;
        transportObj.objectConfig.y = storedTransport.tile.y;
      }
    }
    const transportContainer = this.ember.createTransport(this, transportObj);
    transportContainer.setAlpha(0);

    this.transports.add(transportContainer);
    if (transportObj.isBoardedTransport) {
      transportContainer.playAnimation(this.ember.constants.ANIMATION.KEY.MOVE);
    }
    transportContainer.setVisibility();
  }

  createAudio() {
    let soundEffects = this.sound.addAudioSprite('eq_audio', {
      mute: this.ember.gameManager.mutedSoundEffectsVolume,
      volume: this.ember.gameManager.soundEffectsVolume
    });
    let musicEffects = this.sound.addAudioSprite('eq_music', {
      mute: this.ember.gameManager.mutedMusicEffectsVolume,
      volume: this.ember.gameManager.musicEffectsVolume
    });
    this.ember.gameManager.soundEffects = soundEffects;
    this.ember.gameManager.musicEffects = musicEffects;
  }

  useCastleHDArt() {
    return this.mapname === 'castle' && (!this.ember.debug || this.ember.debug.art !== 'classic');
  }

  useGroundsHDArt() {
    return outdoorHDPatches(this.mapname).length > 0 && this.ember.debug?.art !== 'classic';
  }

  configureBoard() {
    this.cameras.main.zoom = this.ember.cameraMainZoom;

    this.map = this.add.image(0, 0, `map_${this.mapData.mapKey}`);
    // this.map = this.add.image(0, 0, 'map');
    this.map.setOrigin(0,0);

    // Visual-only detail layer, registered to the original map's logical pixels.
    // Add before board creation: fog, agents, doors and chests remain on top.
    if (this.useCastleHDArt()) {
      CASTLE_HD_PATCHES.forEach(({ key, x, y, width, height }) => {
        const textureKey = `castle_hd_${key}`;
        if (this.textures.exists(textureKey)) {
          this.add.image(x, y, textureKey)
            .setOrigin(0, 0)
            .setDisplaySize(width, height);
        }
      });
    }

    // All four quadrants must load; never mix a partial terrain replacement
    // with classic terrain on one map.
    const outdoorPatches = outdoorHDPatches(this.mapname);
    const groundsReady = this.useGroundsHDArt() && outdoorPatches.every(({key}) =>
      this.textures.exists(groundsTextureKey(key, this.mapname)));
    if (groundsReady) {
      outdoorPatches.forEach(({ key, x, y, width, height }) => {
        this.add.image(x, y, groundsTextureKey(key, this.mapname)).setOrigin(0).setDisplaySize(width, height);
      });
    }

    const cabin = this.ember.debug?.art !== 'classic' && cabinArt(this.mapname);
    const cabinReady = cabin && this.textures.exists(cabinTextureKey(this.mapname));
    if (cabinReady) {
      this.add.image(0,0,cabinTextureKey(this.mapname)).setOrigin(0)
        .setDisplaySize(cabin.width,cabin.height);
    }

    // The regional container precedes all effects, agents and fog. Its
    // asynchronous textures never change board data or visibility.
    this.regionalTerrain = null;
    if (groundsReady && regionalPatches(this.mapname).length) {
      try {
        this.regionalTerrain = new RegionalTerrain(this, this.mapname);
      } catch (error) {
        console.warn('Regional terrain unavailable; using base map', error);
      }
    }

    if (groundsReady && this.mapname === 'm11') installLeaves(this);
    installPass(this);
    // Insert the effects after the registered artwork but before board/fog,
    // so even the original fog polygons remain above it.
    this.castleEffects = null;
    if (this.useCastleHDArt() || groundsReady || cabinReady) {
      try {
        this.castleEffects = new CastleEffects(this, cabinReady ? [{key:'cabin',x:0,y:0,width:cabin.width,height:cabin.height}] : groundsReady ? outdoorPatches : CASTLE_HD_PATCHES, groundsReady, !!cabinReady);
      } catch (error) {
        console.warn('Map effects unavailable; using static artwork', error);
      }
    }

    // don't go out of the map
    this.physics.world.bounds.width = this.map.width;
    this.physics.world.bounds.height = this.map.height;

    // set bounds so the camera won't go outside the game world
    this.cameras.main.setBounds(0, 0, this.map.width, this.map.height);
  }

  createBoard() {
    // Apply furniture collision only for artwork actually present in this scene.
    const blockedTiles = [];
    if (this.useCastleHDArt()) {
      CASTLE_HD_PATCHES.forEach(({ key, blockedTiles: tiles = [] }) => {
        if (this.textures.exists(`castle_hd_${key}`)) {
          blockedTiles.push(...tiles);
        }
      });
    }
    const cabin = this.ember.debug?.art !== 'classic' && cabinArt(this.mapname);
    if (cabin && this.textures.exists(cabinTextureKey(this.mapname))) {
      blockedTiles.push(...cabin.blockedTiles);
    }
    const sceneTiles = applyHDMapCollision(
      this.mapData.sceneTiles, blockedTiles,
      this.ember.constants.FLAGS.TRAVEL.IMPASSABLE.value,
      this.ember.constants.FLAGS.SIGHT.IMPASSABLE.value
    );

    this.board = this.ember.map.createBoard(this, {
      grid: this.ember.map.getHexagonGrid(this),
      width: this.mapData.sceneTiles[0].length,
      height: this.mapData.sceneTiles.length,
      sceneTiles,
      allSeenTiles: new Set(this.allSeenTiles),
      showHexInfo: this.ember.showHexInfo
    });
  }

  createGroups() {
    // create a chest group
    this.chests = this.physics.add.group();

    // create a transport group
    this.transports = this.physics.add.group();

    // create a doors group
    this.doors = this.physics.add.group();

    // create a signs group
    this.signs = this.physics.add.group();

    // create a sprites group
    this.sprites = this.physics.add.group();

    // create an agent group
    this.agents = this.physics.add.group();
    this.agents.runChildUpdate = true;

    // creating the projectiles
    //   key: 'bullet',
    this.projectiles = new Projectiles(this.physics.world, this, {
      frameQuantity: 3,
      key: 'missile',
      active: false,
      visible: false,
      classType: Projectile
    });
    this.agentprojectiles = new Projectiles(this.physics.world, this, {
      // frameQuantity: 3,
      key: this.ember.constants.SPRITES_TEXTURE,
      // key: 'ball',
      active: false,
      visible: false,
      // setScale: { x: 0.1},
      classType: Projectile
    });
  }

  createAnimation(animationConfig, textureKey = this.ember.constants.SPRITES_TEXTURE) {
// console.log('createAnimation', animationConfig)
    let frameNames = this.anims.generateFrameNames(textureKey,
      {
        start: animationConfig.start,
        end: animationConfig.end,
        zeroPad: 0,
        prefix: animationConfig.prefix,
        suffix: '.png'
      });
    let thisAnimationConfig = Object.assign({ key: animationConfig.key, frames: frameNames, frameRate: animationConfig.rate, repeat: animationConfig.repeat, yoyo: animationConfig.yoyo || false}, animationConfig || {});
    this.anims.create(thisAnimationConfig);
  }

  createInput() {
    // The Q W S A D E keys
    this.cursors = {...this.input.keyboard.addKeys('Q,W,S,A,D,E')};
  }

  addCollisions() {
    // check for collisions between the player and the tiled blocked layer
    // this.physics.add.collider(this.player, this.map.blockedLayer);

    // check for overlaps between player and chest game objects
    this.physics.add.overlap(this.player.container, this.chests, this.collectChest, null, this);

    // check for overlaps between player and transport game objects
    this.physics.add.overlap(this.player.container, this.transports, this.boardTransport, this.boardTransportProcessCallback, this);

    this.physics.add.overlap(this.projectiles, this.agents, this.projectiles.enemyCollision);
    this.physics.add.overlap(this.agentprojectiles, this.player.container, this.agentprojectiles.playerCollision);

    // check for collisions between the doors group and the player
    this.physics.add.overlap(this.player.container, this.doors, this.doorCollision, null, this);

    // check for overlaps between the player's weapon and monster game objects
    // this.physics.add.overlap(this.player.weapon, this.monsters, this.enemyOverlap, null, this);

  }

  findTransportById(transportId) {
    return this.transports.getChildren().find(transport => transport.id === transportId);
  }

  boardTransport(player, transport) {
    if (( ! player.boardedTransport) && ( ! player.embarkTransport)) {
      player.embarkTransport = true;
      player.transportToBoard = transport;
    }
  }

  boardTransportProcessCallback(player) {
    if (isMapTour()) return false;
    return (( ! player.boardedTransport) && ( ! player.embarkTransport));
  }

  collectChest(player, chest) {
    let test = false;
    if ( test || ! chest.emberObj.found) {
      // this.ember.gameManager.playSound(this.ember.constants.AUDIO.CHEST)
      chest.emberObj.playerFoundChest();
    }
  }

  doorCollision(/*player, door*/) {
  }

  getSpriteByName(name) {
    // console.log('this.sprites', this.sprites)
    let spriteToReturn = undefined;
    if (name) {
      this.sprites.getChildren().forEach(child => {
        if (child.name === name) {
          spriteToReturn = child;
        }
      });
    }
    return spriteToReturn;
  }

  update(time) {
    if (this.game.paused) {
      return;
    }
    if (this.regionalTerrain) {
      try {
        this.regionalTerrain.update(time);
      } catch (error) {
        console.warn('Regional terrain streaming failed; using base map', error);
        this.regionalTerrain.destroy();
        this.regionalTerrain = null;
      }
    }
    if (this.castleEffects) {
      try {
        this.castleEffects.update(time);
      } catch (error) {
        console.warn('Map effects failed; using static artwork', error);
        this.castleEffects.destroy();
        this.castleEffects = null;
      }
    }
    // console.log('agents', this.agents)
    if (this.player) this.player.container.update(this.cursors);
    if (this.agents.children) {
      this.agents.getChildren().forEach(agentChild => {
        agentChild.update(time);
      });
    }
  }
}


