import BasePhaserAgentContainer from "../base-phaser-agent-container";
import {tracked} from '@glimmer/tracking';
import {getHDArt, enemyAnimation} from 'emberquest/utils/agent-art';
import {shipPassengerPlacement} from 'emberquest/utils/ship-boarding';

export default class TransportContainer extends BasePhaserAgentContainer {

  @tracked config;

  constructor(scene, config, agent) {

    super(scene, config);
    this.containerType = this.scene.game.ember.constants.SHAPE_TYPE_TRANSPORT;

    this.agent = agent;
    this.config = config;

    this.setupSprite();

    this.setData('attrs', config.flagAttributes);

    this.moveToObject = this.scene.rexBoard.add.moveTo(this, {
      speed: config.speed, // 400 default
    });

    this.moveToObject.on('complete', this.moveToComplete);

    this.moveToObject.moveableTestCallback = (curTile, targetTile, pathFinder) => {
      // console.log('transport moveTo testCallback', this, curTile, targetTile, pathFinder.scene.player.container.rexChess.tileXYZ)

      if (pathFinder.scene.player.container.boardedTransport && (pathFinder.scene.player.container.boardedTransport.id === this.config.id)) {
        const canMove = ( (pathFinder.scene.player.container.rexChess.tileXYZ.x === targetTile.x) &&
          (pathFinder.scene.player.container.rexChess.tileXYZ.y === targetTile.y) );

        if (this.ember.map.tileIsDock(pathFinder.scene, targetTile)) {
          return false;
        }
        // console.log('transport canMove', canMove);
        return canMove;
      }

      // Do we really need a test callback for a transport?  July 8, 2020  - yes, when player is on board
      return true;
    };


    this.createHealthBar();
    this.reloadHealth.perform();
    this.reloadPower.perform();
  }

  // createAnimation(animationConfig) {
  //   let frameNames = this.scene.anims.generateFrameNames(this.ember.constants.SPRITES_TEXTURE,
  //     {
  //       start: animationConfig.start,
  //       end: animationConfig.end,
  //       zeroPad: 0,
  //       prefix: animationConfig.prefix,
  //       suffix: '.png'
  //     });
  //   let thisAnimationConfig = Object.assign({ key: animationConfig.key, frames: frameNames, frameRate: animationConfig.rate, repeat: animationConfig.repeat }, animationConfig || {});
  //   // console.log('transport thisAnimationConfig', thisAnimationConfig)
  //   this.scene.anims.create(thisAnimationConfig);
  // }


  setupSprite() {
    this.hdTransportArt=getHDArt(this.scene.textures,this.config,this.ember.debug?.art);
    const texture=this.hdTransportArt?.key || this.config.texture || this.ember.constants.SPRITES_TEXTURE;
    const transportSprite = this.scene.add.sprite(0, 0, texture, this.hdTransportArt?.frames[0]);
    if (this.config.offsets.img) {
      transportSprite.x += this.config.offsets.img.x;
      transportSprite.y += this.config.offsets.img.y;
    }

    // console.log('sprite config', this.config)
    transportSprite.setScale(this.config.scale / (this.hdTransportArt?.scale || 1));

    // A larger silhouette is cosmetic. Keep the health indicator above the
    // HD sails rather than increasing the physics container or travel footprint.
    if (this.hdTransportArt?.key.startsWith('hd-catchup-')) {
      const offsets = this.config.offsets;
      const barY = Math.floor(transportSprite.y - transportSprite.displayHeight / 2 - 5 -
        this.ember.constants.healthBarOffsetY);
      this.config = { ...this.config, offsets: { ...offsets,
        healthbar: { ...offsets.healthbar, y: Math.min(offsets.healthbar.y, barY) }
      }};
    }

    this.add(transportSprite);

    this.phaserAgentSprite = transportSprite;

    if (this.config.animeframes) {
      if (this.config.animeframes.rest) {
        this.scene.createAnimation(enemyAnimation(this.config.animeframes.rest,this.hdTransportArt),this.hdTransportArt?.key);
      }
      if (this.config.animeframes.move) {
        this.scene.createAnimation(enemyAnimation(this.config.animeframes.move,this.hdTransportArt),this.hdTransportArt?.key);
      }
    }

    transportSprite.on('animationcomplete',  (anim, frame) => {
      transportSprite.emit('animationcomplete' + anim.key.replace(this.config.texture, ""), anim, frame);
    }, transportSprite);

    if (this.config.animeframes.rest) {
      transportSprite.on('animationcomplete-rest', () => {
      });
    }
    if (this.config.animeframes.move) {
      transportSprite.on('animationcomplete-move', () => {
        this.playAnimation(this.ember.constants.ANIMATION.KEY.REST);
      });
    }

    // start playing the rest animation
    // this.playAnimation(this.ember.constants.ANIMATION.KEY.MOVE);
    this.playAnimation(this.ember.constants.ANIMATION.KEY.REST);
  }

  // A visual child only: the existing player still drives the transport.
  setBoardedPassenger(player) {
    if (!this.scene) return false;
    if (this.boardedPassenger && player) return true;
    if (this.boardedPassenger) {
      this.boardedPassenger.destroy();
      this.boardingMarker.destroy();
      this.boardedPassenger = null;
      this.boardingMarker = null;
    }

    if (!player || !this.scene || !this.hdTransportArt) return false;
    const deck = shipPassengerPlacement(this.config.hdArt, this.phaserAgentSprite);
    const texture = player.phaserAgentSprite.texture;
    const frame = player.spriteConfig.firstFrame;
    if (!deck || !texture?.has(frame)) return false;

    // A subtle brass foot marker distinguishes the occupied ship at map zoom.
    const marker = this.scene.add.graphics();
    marker.lineStyle(.7, 0xffd187, .9);
    marker.strokeEllipse(deck.x, deck.y, deck.height * .48, deck.height * .18);
    const passenger = this.scene.add.sprite(deck.x, deck.y, texture.key, frame);
    // The classic idle frame has asymmetric transparent padding; align its feet.
    passenger.setOrigin(.45, .965);
    passenger.setScale(deck.height / passenger.height);
    this.add([marker, passenger]);
    this.boardingMarker = marker;
    this.boardedPassenger = passenger;
    return true;
  }

  stopAnimation() {
    this.phaserAgentSprite.anims.stop();
  }

  playAnimation(key) {
    switch (key) {
      case this.ember.constants.ANIMATION.KEY.REST:
        // start playing the rest animation
        if (this.config.animeframes.rest) {
          this.phaserAgentSprite.anims.play(enemyAnimation(this.config.animeframes.rest,this.hdTransportArt).key);
        }
        break;
      case this.ember.constants.ANIMATION.KEY.MOVE:
        if (this.config.animeframes.move) {
          this.phaserAgentSprite.anims.play(enemyAnimation(this.config.animeframes.move,this.hdTransportArt).key);
        }
        break;
      default:
        break;
    }
  }

  async moveToComplete(transport/*, moveTo*/) {
    // console.log('moved transport')
    transport.setVisibility();
  }

}
