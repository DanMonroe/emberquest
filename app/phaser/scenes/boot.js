import { EXPEDITION_HD_ART } from 'emberquest/utils/expedition-art';
import { CEMETERY_EMERGENCE_TEXTURE } from 'emberquest/utils/cemetery-emergence';
import { ICEWILDE_HD_ART } from 'emberquest/utils/icewilde-art';
import { VOLCANIC_HD_ART } from 'emberquest/utils/volcanic-art';
import { HD_CHEST_CLOSED, HD_CHEST_OPEN } from 'emberquest/utils/item-art';
import Phaser from 'phaser';
import { guardianReview, PREVIEW_HOST, giantShipPreview, whirlpoolShipPreview, shipPreviewBootData } from 'emberquest/utils/spawn-preview';

export class BootScene extends Phaser.Scene {

  ember = undefined;

  width = 1;
  height = 1;

  scaleX = 1;
  offsetX = 1;
  offsetY = 1;
  barWidth = 1;
  barHeight = 1;

  constructor() {
    super({
      key: 'Boot',
      pack: {
        files: [ { type: 'image', key: 'loading', url: '/images/loading_background.png' } ]
      }
    });
  }

  preload() {
    this.ember = this.game.ember;

    this.width = this.cameras.main.width;
    this.height = this.cameras.main.height;

    const loading = this.add.image(0, 0, 'loading').setOrigin(0,0);
    loading.displayWidth = this.width;
    loading.scaleY = loading.scaleX;
    this.scaleX = loading.scaleX;

    this.offsetX = (loading.displayWidth / 2) - (123.886989553656212 * this.scaleX);
    this.offsetY = (loading.displayHeight / 2) - (43 * this.scaleX);
    this.barWidth = (246.476733143399793 * this.scaleX);
    this.barHeight = (20 * this.scaleX);

    // https://gamedevacademy.org/creating-a-preloading-screen-in-phaser-3/

    this.newGraphics = this.add.graphics();
    const progressBarFill = new Phaser.Geom.Rectangle(this.width/2, this.height/2, 190, 15);

    this.newGraphics.fillStyle(0xff0000, 1);
    this.newGraphics.fillRectShape(progressBarFill);

    const fontSize = `${(26 * this.scaleX)}px`;

    const loadingText = this.add.text(this.offsetX - (35 * this.scaleX),this.offsetY + (60 * this.scaleX),"Loading: ", { fontSize: fontSize, fill: '#222' });

    // load images
    this.loadImages();

    // load spritesheets
    this.loadSpriteSheets();

    // load audio
    this.loadAudio();

    this.load.on('progress', this.updateBar, {
      newGraphics:this.newGraphics,
      loadingText:loadingText,
      x:this.offsetX,
      y:this.offsetY,
      barWidth: this.barWidth,
      barHeight: this.barHeight
    });
    this.load.on('fileprogress', this.updateFileProgress, {loadingText:loadingText});
    this.load.on('complete', this.complete,{loadingText:loadingText});

  }

  updateFileProgress(file) {
    // console.log(file);
    this.loadingText.setText('Loading: ' + file.key);
  }

  updateBar(percentage) {
    this.newGraphics.clear();
    this.newGraphics.fillStyle(0xfab328, 1);
    // console.log('x', this.x, 'y', this.y, 'barWidth', this.barWidth, 'barHeight', this.barHeight)

    this.newGraphics.fillRectShape(new Phaser.Geom.Rectangle(this.x, this.y, percentage*this.barWidth, this.barHeight));

    percentage = percentage * 100;
  }

  complete() {
    this.loadingText.setText('Enjoy!');
  }

  loadImages() {
    this.load.image('player', this.ember.playerImgSrc);

    if (this.ember.debug?.art !== 'classic') {
      this.load.image('hd-chest-closed', HD_CHEST_CLOSED);
      this.load.image('hd-chest-open', HD_CHEST_OPEN);
      this.load.image('hd-coffin-closed','/images/items/hd/chests/coffin-closed.webp');
      this.load.image('hd-coffin-open','/images/items/hd/chests/coffin-open.webp');
    }

    // signs
    this.load.image('signpost', '/images/maps/signpost.png');

    // portals
    this.load.image('door_wooden_n', '/images/maps/portals/door-wooden-n.png');
    this.load.image('door_iron_n', '/images/maps/portals/iron_gate_closed_n.png');
    this.load.image('door_iron_se', '/images/maps/portals/iron_gate_closed_se.png');
    this.load.image('door_iron_sw', '/images/maps/portals/iron_gate_closed_sw.png');

  }

  loadSpriteSheets() {
    // this.load.spritesheet('chests', '/images/chest_sprite.png', { frameWidth: 140, frameHeight: 140 });

    this.load.multiatlas('eq_sprites', '/images/sprites/eq_sprites.json', '/images/sprites');
    if (this.ember.debug?.art !== 'classic') {
      this.load.atlas(CEMETERY_EMERGENCE_TEXTURE, '/images/agents/hd/cemetery-emergence.webp', '/images/agents/hd/cemetery-emergence.json');
      this.load.atlas('hd-young-ogre', '/images/agents/hd/young-ogre.webp', '/images/agents/hd/young-ogre.json');
      for(const [name,size] of [['bear',288],['crab',216]]){
        this.load.spritesheet('hd-'+name+'-motion','/images/agents/hd/'+name+'-motion.webp',
          {frameWidth:size,frameHeight:size});
      }
      this.load.atlas('hd-dog', '/images/agents/hd/dog.webp', '/images/agents/hd/dog.json');
      this.load.atlas('hd-woodland-animals', '/images/agents/hd/woodland-animals.webp', '/images/agents/hd/woodland-animals.json');
      this.load.atlas('hd-woses', '/images/agents/hd/woses.webp', '/images/agents/hd/woses.json');
      this.load.atlas('hd-forest', '/images/agents/hd/forest.webp', '/images/agents/hd/forest.json');
      this.load.atlas('hd-merfolk', '/images/agents/hd/merfolk.webp', '/images/agents/hd/merfolk.json');
      this.load.atlas('hd-whirlpool', '/images/agents/hd/whirlpool.webp', '/images/agents/hd/whirlpool.json');
      this.load.atlas('hd-cutter', '/images/agents/hd/cutter.webp', '/images/agents/hd/cutter.json');
      this.load.atlas('hd-catchup-humanoids', '/images/agents/hd/catchup-humanoids.webp', '/images/agents/hd/catchup-humanoids.json');
      this.load.atlas('hd-catchup-creatures', '/images/agents/hd/catchup-creatures.webp', '/images/agents/hd/catchup-creatures.json');
      this.load.atlas('hd-catchup-volcanic', '/images/agents/hd/catchup-volcanic.webp', '/images/agents/hd/catchup-volcanic.json');
      this.load.atlas('hd-catchup-ships', '/images/agents/hd/catchup-ships.webp', '/images/agents/hd/catchup-ships.json');
      this.load.atlas('hd-catchup-heavy-ships', '/images/agents/hd/catchup-heavy-ships.webp', '/images/agents/hd/catchup-heavy-ships.json');
      for (const key of new Set(Object.values({...EXPEDITION_HD_ART,...VOLCANIC_HD_ART,...ICEWILDE_HD_ART}).map(art => art.key))) {
        const name=key.slice(3);
        this.load.atlas(key, '/images/agents/hd/'+name+'.webp', '/images/agents/hd/'+name+'.json');
      }
    }
  }

  loadAudio() {
    // TODO two separate sprites?   sound effects and scene music
    this.load.audioSprite('eq_audio', '/audio/sounds/eq_audio.json');
    this.load.audioSprite('eq_music', '/audio/music/eq_music.json');
  }

  async create() {

    this.game.ember.loadSettingsData();
    this.game.ember.loadPlayerStats();
    this.game.ember.initializeCachesAlreadyFound();
    this.game.ember.initializeRoyalEmberPlaced();


    let currentMap = await this.game.ember.loadGameData('currentMap');
    let playerAttrs = await this.game.ember.loadGameData('playerAttrs');
    let transports = await this.game.ember.loadGameData('transports');
    let sceneData = await this.game.ember.loadGameData('sceneData');
    let playerTile = await this.game.ember.loadGameData('playerTile');

    const overrideMapImage = (this.game.ember.overrideMap && this.game.ember.overrideMap.map) ? this.game.ember.overrideMap.map : undefined;

    if (overrideMapImage) {
      currentMap = overrideMapImage;
    }
    let newData = {
      map: overrideMapImage || 'castle',        // default initial map
      overrideMap: this.game.ember.overrideMap
    };

    this.game.ember.gameData.transports = transports || [];

    if (playerAttrs) {
      this.game.ember.placedBrazier = playerAttrs.re;  // Royal Ember
      newData.storedPlayerAttrs = playerAttrs;
      // newData.playerAttrs = playerAttrs;
      newData.boarded = playerAttrs.boardedTransport;
    }
    if (currentMap) {
      newData.map = currentMap;
    }
    if (playerTile) {
      newData.storedPlayerTile = currentMap ? playerTile : undefined;
    }

    if (sceneData) {
      let sceneDataForMap;
      if (currentMap) {
        sceneDataForMap = sceneData[currentMap] || { allSeenTiles: [], storedTransports: [], boarded: 0};
      } else {
        sceneDataForMap = { allSeenTiles: [], storedTransports: [], boarded: 0};
      }
      newData.sceneData = sceneDataForMap;
      newData.allSeenTiles = sceneDataForMap.seenTiles;
      newData.storedTransports = sceneDataForMap.transports;  // keeps track of transports in one scene
      newData.spawnTile = sceneDataForMap.spawnTile?.x ? {x: sceneDataForMap.spawnTile.x, y: sceneDataForMap.spawnTile.y, sF: playerAttrs.sF, tF: playerAttrs.tF } : {};
    }

    // Explicit draft-only review: place the player aboard an existing
    // randomly selected M9 ship via the normal restore-boarded path.
    const host=typeof window==='undefined'?'':window.location.hostname;
    const query=host===PREVIEW_HOST?new URLSearchParams(window.location.search):null;
    const duelPreview=guardianReview({mapname:newData.map,ember:this.game.ember});
    const shipPreview=duelPreview?.kind==='sentinel-boss' ? {x:duelPreview.x,y:duelPreview.y,transportId:1001} :
      duelPreview?.kind==='drowned-frigate' ? {x:duelPreview.x,y:duelPreview.y,transportId:1202} : giantShipPreview(host,newData.map,query?.get('spawnpreview'),this.game.ember.debug?.art || query?.get('art')) || whirlpoolShipPreview(host,newData.map,
      this.game.ember.debug?.spawnpreview || query?.get('spawnpreview'),
      this.game.ember.debug?.art || query?.get('art'));
    if(shipPreview){
      newData=shipPreviewBootData(newData,shipPreview,this.game.ember.constants.FLAGS.TRAVEL.SEA.value);
      this.game.ember.overrideMap=newData.overrideMap;
    }

    // console.log('newData', newData);

    //         // TODO:  If you update what is loaded here, also update checkForPortal in game.js

    try {
      this.game.ember.map.getDynamicMapData(newData.map).then(mapData => {
        // console.log('mapData (boot)', mapData);
        newData.mapData = mapData;
        newData.mapData.mapKey = newData.map;

        this.scene.start('gameboard', newData);
      });
    } catch (error) {
      console.error(error)
      debugger;
    }


  }

}

