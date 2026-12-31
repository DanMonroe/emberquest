import { itemFacing } from 'emberquest/utils/visual-elevation';
import { chestTheme } from 'emberquest/utils/regional-chests';

export default class Chest {

  defaultSpriteConfig = {
    name: 'chest',
    prefix: 'items/chest',
    animeframes: [
      {key: 'chest-closed', prefix: 'items/chest', start: 1, end: 1},
      {key: 'chest-open', prefix: 'items/chest', start: 2, end: 2}
    ],
    scale: .3
  }


  constructor(scene, chestObj) {
    this.scene = scene; // the scene this game object will be added to

    this.id = chestObj.id;
    this.gold = chestObj.gold; // the amount of coins this chest contains
    this.inventory = chestObj.inventory; // the amount of coins this chest contains
    this.coords = chestObj.coords;
    this.gccode = chestObj.gccode;
    this.specialActions = chestObj.specialActions;
    this.requires = chestObj.requires;    // anything required in order to pick chest up?
    this.mountMessageDisplayed = false;    // keep track if they already tried to get the chest while mounted

    // previously found?
    this.found = this.scene.ember.cache.isCacheFound(this.gccode);

    this.createSprite(chestObj);
  }

  createSprite(chestObj) {
    if (!chestObj.spriteConfig) {
      chestObj.spriteConfig = Object.assign({}, this.defaultSpriteConfig);
    }
    const spriteConfig = chestObj.spriteConfig;
    // Preserve special map chests; only replace the registered chest and coffin.
    const hdPrefix = spriteConfig.prefix === 'items/chest' ? 'hd-chest' :
      spriteConfig.prefix === 'items/coffin' ? 'hd-coffin' : null;
    const useHD = this.scene.ember.debug?.art !== 'classic' &&
      !!hdPrefix &&
      spriteConfig.animeframes.length === 2 &&
      spriteConfig.animeframes[0].start === 1 && spriteConfig.animeframes[0].end === 1 &&
      spriteConfig.animeframes[1].start === 2 && spriteConfig.animeframes[1].end === 2 &&
      this.scene.textures.exists(hdPrefix+'-closed') && this.scene.textures.exists(hdPrefix+'-open');
    const theme = chestTheme(this.scene.mapname);
    const regional = useHD && hdPrefix === 'hd-chest' && theme &&
      [0,1,2,3].every(i => this.scene.textures.exists(theme + '-c' + i));
    const texture = regional ? theme + '-c0' : useHD ? hdPrefix+'-closed' : this.scene.ember.constants.SPRITES_TEXTURE;
    const chest = this.scene.add.sprite(chestObj.x, chestObj.y, texture);

    // The HD source is exactly 4× the original logical frame dimensions.
    // The royal cache fills most of one hex, including its open-lid pose.
    const artScale = regional ? ({ scarab: 2.5, highland: 2 }[theme] || 1) : 1;
    chest.setScale(spriteConfig.scale * artScale / (useHD ? 4 : 1));
    // The original chest faces southeast. Mirror the entire opening sequence.
    if (useHD && itemFacing(this.scene.mapname,'chest',chestObj)==='sw') chest.setFlipX(true);
    chest.type = this.scene.ember.constants.SHAPE_TYPE_CHEST;
    this.animKeys = [];
    spriteConfig.animeframes.forEach((animation, index) => {
      const key = regional ? (index ? theme + '-reveal' : theme + '-idle') : useHD ? 'hd-' + animation.key : animation.key;
      if (!this.scene.anims.exists(key)) {
        if (regional) {
          const poses = index ? [0,1,1,2,2,2,2,2,2,3] : [0];
          this.scene.anims.create({
            key, frameRate: 9, repeat: 0,
            frames: poses.map(i => ({ key: theme + '-c' + i, frame: '__BASE' }))
          });
          this.animKeys.push(key);
          return;
        }
        const frames = useHD ?
          [{ key: hdPrefix + (index === 0 ? '-closed' : '-open'), frame: '__BASE' }] :
          this.scene.anims.generateFrameNames(texture, {
            start: animation.start, end: animation.end, zeroPad: 0,
            prefix: spriteConfig.prefix, suffix: '.png'
          });
        const animationConfig = Object.assign({ key, frames, frameRate: animation.rate, repeat: animation.repeat }, animation.config || {});
        this.scene.anims.create(animationConfig);
      }
      this.animKeys.push(key);
    });

    if (chestObj.ignoreFOVUpdate) {
      chest.setData('ignoreFOVUpdate', true);
    }
    if (chestObj.specialActions) {
      chest.setData('specialActions', chestObj.specialActions);
    }
    if (chestObj.clickable) {
      chest.setData('clickable', true);
    }

    if (chestObj.properties) {
      chestObj.properties.forEach(prop => {
        chest.setData(prop.key, prop.value);
      });
    }

    this.sprite = chest;

    this.sprite.setAlpha(0)

    this.sprite.emberObj = this;  // so we can get to base attrs

    this.scene.chests.add(this.sprite);

    chest.setAlpha(chestObj.initialAlpha || 0);
    this.scene.board.addChess(chest, chestObj.x, chestObj.y, this.scene.ember.constants.TILEZ_CHESTS);

    if (regional && this.found) {
      chest.setTexture(theme + '-c3');
    } else chest.anims.play(this.found ? this.animKeys[1] : this.animKeys[0]);

    // Physics measures source pixels before sprite scaling. Preserve the old body.
    const pickupSize = (useHD ? 80 : 20) / artScale;
    this.sprite.body.setSize(pickupSize, pickupSize, true);

    this.scene.add.existing(this.sprite);

    this.sprite.setDepth(this.scene.ember.constants.TILEZ_CHESTS);


  }

  playerFoundChest() {
    // console.log('player found chest', this);
    this.scene.ember.foundChest(this);
  }
}
