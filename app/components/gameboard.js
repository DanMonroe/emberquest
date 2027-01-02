import Component from '@glimmer/component';
import { action } from '@ember/object';
import { or, reads } from '@ember/object/computed';
import { inject as service } from '@ember/service';
import config from 'emberquest/config/environment';
import localforage from 'localforage';
import { tracked } from '@glimmer/tracking';
import Phaser from "phaser";
import {BootScene} from "../phaser/scenes/boot";
import {GameboardScene} from "../phaser/scenes/gameboard-scene";
import rexBoardPlugin from "phaser3-rex-plugins/plugins/board-plugin";
import { timeout } from 'ember-concurrency';
import { task } from 'ember-concurrency-decorators';
import {Agent} from "../objects/models/agent";
import { captureIssueLocation } from 'emberquest/utils/issue-report';
import { isMapTour, specialSpawnPreview, sceneSpawnPreview, findPreviewSpawn } from 'emberquest/utils/spawn-preview';
import { reviewCombatEnabled } from 'emberquest/utils/review-combat';

export default class GameboardComponent extends Component {
  @service('game') emberGameService;
  @service modals;
  @service router;

  @tracked cookieConfirmed = false;
  @tracked cookieDenied = false;

  config = {
    type: Phaser.AUTO,
    width: window.innerWidth,
    height: window.innerHeight - 68,
    parent: 'gameContainer',
    physics: {
      default: 'arcade',
      arcade: {
        gravity: {y: 0},
        debug: false
      }
    },
    pack: {
      files: [
        { type: 'image', key: 'logo', url: '/images/emberquestlogo.png' }
      ]
    },
    scene: [BootScene, GameboardScene],
    plugins: {
      scene: [
        // {
        //   key: 'rexawaitloaderplugin',
        //   plugin: awaitLoaderPlugin,
        //   start: true
        // },
        {
          key: 'rexBoard',
          plugin: rexBoardPlugin,
          mapping: 'rexBoard'
        }
      ]
    },
    pixelArt: true
  };

  testSpawnerX = 1;
  testSpawnerY = 1;
  @tracked testAgents;
  @reads('config.game.showAgentSelector') configShowAgentSelector;
  @or('configShowAgentSelector', 'thisIsDan') showAgentSelector;
  thisIsDan = false;

  constructor() {
    super(...arguments);

    this.modals.set('modalsDuration', config.game.modalsDuration);

    this.orientationQuery = window.matchMedia('(pointer: coarse) and (max-width: 700px) and (orientation: portrait)');
    this.updateOrientation();
    this.loadSettingsData();
    this.emberGameService.loadPlayerStats();

    if (window.matchMedia('(pointer: coarse)').matches && window.innerWidth < 700) {
      this.emberGameService.cameraMainZoom = 0.95;
    }
    this.emberGameService.overrideMap = this.args.overrideMap;
    this.emberGameService.debug = this.args.debug;  // debug queryparam

    if (this.emberGameService.debug.phaserDebug) {
      this.config.physics.arcade.debug = true;
    }

    // if (this.showAgentSelector) {
      this.testAgents = this.emberGameService.agentsToSelect();
    // }
  }

  async loadSettingsData() {
    const settingsData = await localforage.getItem('settings')
      .catch((err) => {
        console.error(err);
      });

    if (settingsData && settingsData.cookieConfirmed) {
        this.cookieConfirmed = true;
    } else {
      this.cookieConfirmed = await this.showDialog('gameMessages', 'cookie-confirm-dialog');
      this.cookieDenied = !this.cookieConfirmed;
      if (this.cookieConfirmed) {
        await this.saveGameData('settings', {
          'cookieConfirmed' : true,
        });
      } else {
        this.router.transitionTo('index');
      }
    }

    // return result;
  }

  async saveGameData(key, value) {
    await localforage.setItem(key, value)
      .then(() => {
        // console.log('done saving', value)
      }).catch((err) => {
        console.error(err);
      });
  }

  get volumeCSSClass() {
    return this.emberGameService.gameManager.mutedSoundEffectsVolume ? 'off' : 'up';
  }

  get mapTour() {
    return isMapTour();
  }

  @action
  togglePreviewFog() {
    if (!isMapTour()) return;
    const { map, gameManager } = this.emberGameService;
    map.previewFog = !map.previewFog;
    map.applyPreviewFog(gameManager.scene?.board);
  }

  get specialPreviewScenario() {
    const query=new URLSearchParams(window.location.search);
    if(!reviewCombatEnabled(window.location.hostname,this.args.debug?.art || query.get('art'),this.args.debug?.review || query.get('review'))) return null;
    const manager=this.emberGameService.gameManager;
    const map=manager.mapDisplayName ? manager.scene?.mapname : this.args.overrideMap?.map;
    return specialSpawnPreview(window.location.hostname,map,
      this.args.debug?.spawnpreview || query.get('spawnpreview'),this.args.debug?.art || query.get('art'));
  }

  @action
  replaySpecialSpawn() {
    const manager=this.emberGameService.gameManager;
    if(manager.scene && !manager.loadingNewScene && !manager.gamePaused) manager.spawnerService.replaySpecialPreview(manager.scene);
  }

  @action
  defeatSpecialSpawn() {
    const manager=this.emberGameService.gameManager;
    const scene=manager.scene;
    if(!scene || manager.loadingNewScene || manager.gamePaused) return;
    const preview=findPreviewSpawn(scene.mapData.spawnLocations.agents,sceneSpawnPreview(scene));
    if(preview && manager.findAgentAtTile(preview.location)) {
      manager.processClickedTile(preview.location,[],scene.player.container);
    }
  }

  @tracked selectedTestAgent = '';
  @tracked selectedTestMap = '';

  @action
  teleport() {
    console.log('teleporting', this.selectedTestMap, this.testSpawnerX, this.testSpawnerY)
    // targetTile needs .map, .x, .y
    let targetTile = {
      map: this.selectedTestMap,
      x: this.testSpawnerX,
      y: this.testSpawnerY
    }
    this.emberGameService.teleport(this.emberGameService.gameManager.scene.player.container, this.emberGameService.gameManager.scene, targetTile);
    // let fieldOfViewTileXYArray = this.emberGameService.gameManager.scene.player.container.fov.findFOV(this.emberGameService.gameManager.scene.player.container.visiblePoints);
    // this.emberGameService.gameManager.scene.game.ember.map.findAgentFieldOfView(this.emberGameService.gameManager.scene.player.container, fieldOfViewTileXYArray);

  }


  @action
  spawnTestAgent() {
    console.log('spawning', this.selectedTestAgent, this.testSpawnerX, this.testSpawnerY)
    let agentConfig = this.emberGameService.agentPool.getAgentConfig(this.selectedTestAgent);
    agentConfig = Object.assign({}, agentConfig, {
      testAgentId: 1337,
      patrol: {
        method: 'wander',
        tiles: []
      }
    });
    console.log('agentConfig', agentConfig)
    const agent = new Agent(+this.testSpawnerX, +this.testSpawnerY, agentConfig);
    console.log('agent', agent)
    this.emberGameService.gameManager.scene.events.emit('agentSpawned', agent);
  }

  @action
  setTestAgent(evt) {
    this.selectedTestAgent = evt.target.value;
  }

  @action
  setTestMap(evt) {
    this.selectedTestMap = evt.target.value;
  }

  touchDirections = [
    { key: 'W', label: 'North' },
    { key: 'Q', label: 'Northwest' },
    { key: 'E', label: 'Northeast' },
    { key: 'A', label: 'Southwest' },
    { key: 'D', label: 'Southeast' },
    { key: 'S', label: 'South' }
  ];

  @tracked pressedDirection = null;
  @tracked touchPadVisible = true;

  @action
  toggleTouchPad() {
    this.cancelMovement();
    this.touchPadVisible = !this.touchPadVisible;
  }

  @action
  pressDirection(key, event) {
    if (event.button !== 0 || this.emberGameService.gameManager.gamePaused) return;
    event.preventDefault();
    if (this.emberGameService.gameManager.touchMovement.press(key, event.pointerId)) {
      this.pressedDirection = key;
      if (event.currentTarget.setPointerCapture) event.currentTarget.setPointerCapture(event.pointerId);
    }
  }

  @action
  releaseDirection(event) {
    const movement = this.emberGameService.gameManager.touchMovement;
    if (movement.pointerId === event.pointerId) {
      movement.release(event.pointerId);
      this.pressedDirection = null;
    }
  }

  @action
  cancelMovement() {
    this.emberGameService.gameManager.touchMovement.cancel();
    this.pressedDirection = null;
  }

  @action
  directionClick(key, event) {
    // Keyboard/assistive-technology activation, not the synthetic click after touch.
    if (event.detail === 0 && !this.emberGameService.gameManager.gamePaused) {
      const movement = this.emberGameService.gameManager.touchMovement;
      if (movement.press(key, -1)) movement.release(-1);
    }
  }

  @action
  updateOrientation() {
    const blocked = this.orientationQuery.matches;
    this.emberGameService.gameManager.setOrientationBlocked(blocked);
    if (blocked) this.cancelMovement();
  }

  @action
  watchOrientation() {
    if (this.orientationQuery.addEventListener) this.orientationQuery.addEventListener('change', this.updateOrientation);
    else this.orientationQuery.addListener(this.updateOrientation);
    window.addEventListener('resize', this.updateOrientation);
  }

  @action
  unwatchOrientation() {
    if (this.orientationQuery.removeEventListener) this.orientationQuery.removeEventListener('change', this.updateOrientation);
    else this.orientationQuery.removeListener(this.updateOrientation);
    window.removeEventListener('resize', this.updateOrientation);
    this.emberGameService.gameManager.setOrientationBlocked(false);
  }

  @action
  setup(game) {
    this.phaser = game;
    this.resizeGame = () => {
      const board = document.querySelector('.game .board');
      const container = document.querySelector('.game-container');
      if (!board || !container || !game.canvas || !game.scale) return;
      const height = Math.max(100, Math.floor(container.clientHeight - board.getBoundingClientRect().top + container.getBoundingClientRect().top));
      const width = Math.max(100, container.clientWidth);
      if (game.scale.width !== width || game.scale.height !== height) game.scale.resize(width, height);
    };
    this.onVisibility = () => { if (document.hidden) this.cancelMovement(); };
    window.addEventListener('resize', this.resizeGame);
    window.addEventListener('blur', this.cancelMovement);
    document.addEventListener('visibilitychange', this.onVisibility);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', this.resizeGame);
    const ready = () => {
      this.resizeGame();
      this.installCanvasTouch(game.canvas);
    };
    if (game.canvas) ready();
    else game.events.once('ready', ready);
  }

  installCanvasTouch(canvas) {
    if (!canvas) return;
    this.touchCanvas = canvas;
    let start = null;
    let pinch = null;
    let pinched = false;
    const distance = touches => Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);
    const manager = this.emberGameService.gameManager;
    const camera = () => manager.scene && manager.scene.cameras.main;
    const block = event => { event.preventDefault(); event.stopImmediatePropagation(); };
    this.canvasStart = event => {
      block(event);
      if (event.touches.length === 1) {
        start = {x: event.touches[0].clientX, y: event.touches[0].clientY};
        pinched = false;
        pinch = null;
      } else if (event.touches.length >= 2) {
        this.cancelMovement();
        pinched = true;
        if (camera() && !manager.gamePaused) pinch = {distance: distance(event.touches), zoom: camera().zoom};
      }
    };
    this.canvasMove = event => {
      block(event);
      if (pinch && event.touches.length >= 2 && !manager.gamePaused && pinch.distance > 0) {
        camera().zoom = Math.max(0.4, Math.min(3.5, pinch.zoom * distance(event.touches) / pinch.distance));
      }
    };
    this.canvasEnd = event => {
      block(event);
      if (event.touches.length) return;
      if (!pinched && start && event.changedTouches.length && !manager.gamePaused && manager.scene && manager.player) {
        const touch = event.changedTouches[0];
        if (Math.hypot(touch.clientX - start.x, touch.clientY - start.y) <= 12) {
          const bounds = canvas.getBoundingClientRect();
          const position = camera().getWorldPoint((touch.clientX - bounds.left) * canvas.width / bounds.width,
            (touch.clientY - bounds.top) * canvas.height / bounds.height);
          const board = manager.scene.board;
          const tile = board.worldXYToTileXY(position.x, position.y);
          if (board.contains(tile.x, tile.y)) manager.processClickedTile(tile, board.tileXYToChessArray(tile.x, tile.y), manager.player.container);
        }
      }
      start = pinch = null;
      pinched = false;
    };
    this.canvasCancel = event => { block(event); start = pinch = null; pinched = false; };
    canvas.addEventListener('touchstart', this.canvasStart, {capture: true, passive: false});
    canvas.addEventListener('touchmove', this.canvasMove, {capture: true, passive: false});
    canvas.addEventListener('touchend', this.canvasEnd, {capture: true, passive: false});
    canvas.addEventListener('touchcancel', this.canvasCancel, {capture: true, passive: false});
  }

  @action
  teardown() {
    this.cancelMovement();
    window.removeEventListener('resize', this.resizeGame);
    window.removeEventListener('blur', this.cancelMovement);
    document.removeEventListener('visibilitychange', this.onVisibility);
    if (window.visualViewport) window.visualViewport.removeEventListener('resize', this.resizeGame);
    if (this.touchCanvas) {
      this.touchCanvas.removeEventListener('touchstart', this.canvasStart, true);
      this.touchCanvas.removeEventListener('touchmove', this.canvasMove, true);
      this.touchCanvas.removeEventListener('touchend', this.canvasEnd, true);
      this.touchCanvas.removeEventListener('touchcancel', this.canvasCancel, true);
    }
    if (this.phaser) this.phaser.destroy(true);
  }

  async showDialog(epmModalContainerClass, dialogComponent, options) {
    this.emberGameService.gameManager.pauseGame(true);
    this.emberGameService.epmModalContainerClass = epmModalContainerClass;
    let modalResult = await this.modals.open(dialogComponent, options);
    this.emberGameService.gameManager.pauseGame(false);
    return modalResult;
  }

  @action
  async showIssueReport() {
    const manager = this.emberGameService.gameManager;
    if (manager.gamePaused || manager.loadingNewScene || !manager.scene?.player?.container?.rexChess) return;
    this.cancelMovement();
    const location = captureIssueLocation(manager.scene, {
      version: config.APP.version,
      art: this.emberGameService.debug?.art,
      fog: this.emberGameService.debug?.fog,
      effects: manager.effectPreferences,
      width: window.innerWidth,
      height: window.innerHeight
    });
    if (location) await this.showDialog('issueReport', 'issue-report-dialog', location);
  }

  @action
  async showConfigDialog() {
    await this.showDialog('config', 'config-dialog');
  }

  @action
  async showInventory() {
    await this.showDialog('inventory', 'inventory-dialog');
  }

  @action
  async showGameMessagesDialog() {
    await this.showDialog('gameMessages', 'game-messages-dialog');
  }

  @action
  async showCaches() {
    await this.showDialog('caches', 'caches-dialog');
  }

  @action
  toggleVolume() {
    this.emberGameService.gameManager.toggleMuteVolume();
  }

  @action
  zoomCamera(direction) {
    // this.emberGameService.gameManager.zoomCamera(direction);
      console.log('zoom', direction, 'current', this.emberGameService.gameManager.scene.cameras.main.zoom);
      // this.emberGameService.gameManager.scene.cameras.main.zoom += direction;

      // original zoom: this.ember.cameraMainZoom;

  }

  @task
  *incrementZoomBy(incrementAmount) {
    if (incrementAmount === 0) {
      this.emberGameService.gameManager.scene.cameras.main.zoom = this.emberGameService.gameManager.ember.cameraMainZoom;
      return;
    }

    let speed = 200;
    while (true) {
      let newValue = this.emberGameService.gameManager.scene.cameras.main.zoom + incrementAmount;
      if (newValue >= 0.2 && newValue < 4) {

        this.emberGameService.gameManager.scene.cameras.main.zoom = newValue;
        // console.log('this.emberGameService.gameManager.scene.cameras.main.zoom', this.emberGameService.gameManager.scene.cameras.main.zoom)

      }
      yield timeout(speed);
      speed = Math.max(50, speed * 0.8);
    }
  }

}
