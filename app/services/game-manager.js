import { visionDrop } from 'emberquest/utils/vision';
import { jewelryDrop, guardianReward } from 'emberquest/utils/relics';
import { cloakDrop, wornCloak } from 'emberquest/utils/cloaks';
import Service from '@ember/service';
import castleRayAllowsSight from 'emberquest/utils/castle-line-of-sight';
import { inject as service } from '@ember/service';
import { Player } from "../objects/agents/player";
import { tracked } from '@glimmer/tracking';
import { timeout } from 'ember-concurrency';
import { task, enqueueTask, restartableTask } from 'ember-concurrency-decorators';
import { constants } from 'emberquest/services/constants';
import config from 'emberquest/config/environment';
import { sceneReviewCombat, reviewTarget } from 'emberquest/utils/review-combat';
import { playEnemyDeath } from 'emberquest/utils/enemy-death-effects';
import TouchMovement from 'emberquest/utils/touch-movement';
import { normalizeEffects } from 'emberquest/utils/effect-preferences';

export default class GameManagerService extends Service {
  @service('spawner') spawnerService;
  @service modals;
  @service inventory;
  @service intl;
  @service messages;

  @tracked effectPreferences = normalizeEffects(null, typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  @tracked player;
  @tracked volume = 0;
  @tracked soundEffectsVolume = 0.3;
  @tracked musicEffectsVolume = 0.2;
  @tracked mutedSoundEffectsVolume = false;
  @tracked mutedMusicEffectsVolume = false;
  @tracked soundEffects;
  @tracked musicEffects;
  @tracked noPowerWarned = false; // show waring first time no power to wield
  @tracked noMovePowerWarned = false; // show waring first time no power to move

  // stats
  @tracked deathCount = 0;
  @tracked killCount = 0;

  touchMovement = new TouchMovement();
  @tracked manuallyPaused = true;
  @tracked orientationBlocked = false;

  get gamePaused() {
    return this.manuallyPaused || this.orientationBlocked;
  }

  set gamePaused(paused) {
    this.manuallyPaused = paused;
    this.syncPauseState();
  }

  setOrientationBlocked(blocked) {
    this.orientationBlocked = blocked;
    this.syncPauseState();
  }

  syncPauseState() {
    if (this.gamePaused) this.touchMovement.cancel();
    if (this.scene) this.scene.game.paused = this.gamePaused;
  }
  @tracked loadingNewScene = false;
  @tracked loadingVisible = false;
  @tracked loadingMap = '';
  @tracked loadingTitle = 'EmberQuest';
  @tracked loadingPercent = 0;

  beginLoading(map = '') {
    this.loadingMap = map;
    this.loadingTitle = map ? 'Journeying…' : 'EmberQuest';
    this.loadingPercent = 0;
    this.loadingVisible = true;
  }

  counterSpeed = 1000;
  // @tracked levelStartXP;
  // @tracked levelEndXP;
  // @tracked levelXPRange;
  @tracked xpGainedCounter = 0;
  @tracked gemsGainedCounter = 0;
  @tracked xpTotal = 20;
  @tracked mapDisplayName = '';
  @tracked showMapDisplayName = true;

  scene = undefined;
  ember = undefined;
  storedData = undefined;

  chests = {};
  players = {};
  agents = {};
  transports = {};

  spawnLocations = {
    players: [],
    chests: [],
    monsters: [],  // same as agent?
    agents: [],
    transports: []
  }

  setup(scene) {
    this.scene = scene;
    this.ember = scene.ember;
    this.storedData = scene.storedData;
    this.mapDisplayName = scene.mapData.mapDisplayName;
    this.showMapDisplayName = scene.mapData.showMapDisplayName;
    this.ember.showAgentSelector = config.game.showAgentSelector;
    this.ember.thisIsDan = this.ember.debug.thisIsDan;
    this.setupEventListener();
    this.setupSpawners();
    this.spawnPlayer();
    this.setupUniques();
    this.createInventoryAnimations();
    this.playSceneMusic();
    this.pauseGame(false);
    this.gameClock.perform();
  }

  playSceneMusic() {
    this.scene.ember.gameManager.musicEffects.stop();
    if (!this.mutedMusicEffectsVolume && this.scene.mapData.sceneMusic && this.scene.mapData.sceneMusic.key) {
      this.scene.ember.gameManager.musicEffects.play(this.scene.mapData.sceneMusic.key, Object.assign({mute: false}, {volume: this.musicEffectsVolume}, this.scene.mapData.sceneMusic.config));
    }
  }

  createInventoryAnimations() {
    let animations = this.inventory.getInventoryAnimations();
    // console.log('animations', animations);
    animations.forEach(animation => {
      const sprite = this.scene.add.sprite(0, 0, constants.SPRITES_TEXTURE);

      animation.config.showOnStart = true;  // makes it visible when played.

      if (animation.config.scale) {
        sprite.setScale(animation.config.scale);
      }

      this.scene.sprites.add(sprite);

      animation.config.key = `${animation.key}-inventory-${animation.type}`;  // key = 'bone-skull-inventory-range'
      this.scene.createAnimation(animation.config);
    })
  }

  get getMapDisplayName() {
    if (this.showMapDisplayName) {
      return this.mapDisplayName;
    } else {
      return '';
    }
  }
  get levelStartXP() {
    return this.player ? this.getExperienceFromLevel(this.player.level) : 0;
  }

  get levelEndXP() {
    return this.player ? this.getExperienceFromLevel(this.player.level + 1) : 1;
  }

  get levelXPRange() {
    return this.levelEndXP - this.levelStartXP;
  }

  get xpSinceStartXP() {
    return this.player ? (this.player.experience - this.levelStartXP) : 0;
  }

  get xpTotalPercentage() {
    // console.log('xpTotalPercentage levelStartXP', this.levelStartXP, 'levelEndXP', this.levelEndXP, 'XP', this.player ? this.player.experience : 0)
    return Math.min(100, Math.floor((this.xpSinceStartXP / this.levelXPRange) * 100));
  }

  @enqueueTask
  *countXP(xpToAdd) {
    let xpGainedCounter = 0;
    const timeoutDelay = Math.floor(this.counterSpeed / xpToAdd);
    // console.log('timeoutDelay', timeoutDelay)
    while (xpGainedCounter < xpToAdd) {
      xpGainedCounter++;
      this.player.experience++;

      yield timeout(timeoutDelay);
    }
  }

  @enqueueTask
  *countGems(gemsToAdd) {
    let gemsGainedCounter = 0;
    const timeoutDelay = Math.floor(this.counterSpeed / gemsToAdd);
    // console.log('timeoutDelay', timeoutDelay)
    while (gemsGainedCounter < gemsToAdd) {
      gemsGainedCounter++;
      this.player.gold++;

      yield timeout(timeoutDelay);
    }

  }

  pauseGame(paused) {
    this.gamePaused = paused;
  }

  async saveSceneData() {
    if (this.ember.cookieConfirmed) {
      await this.ember.saveSceneData(this.scene);
    }
  }

  toggleMuteVolume() {
    this.mutedSoundEffectsVolume = !this.mutedSoundEffectsVolume;
    this.mutedMusicEffectsVolume = !this.mutedMusicEffectsVolume;
    this.ember.gameManager.soundEffects.setMute(this.mutedSoundEffectsVolume);
    this.ember.gameManager.musicEffects.setMute(this.mutedMusicEffectsVolume);
    this.ember.saveSettingsData();
  }


  setupEventListener() {
    this.scene.events.on('pickUpChest', (chestId, playerId) => {
      // console.log('pickUpChest', chestId, playerId)
    });
  }

  setupSpawners() {
    this.spawnerService.setup(this.scene);
  }

  setupUniques() {
    this.spawnerService.spawnUniques();
  }

  spawnPlayer() {
    // debugger;
    let playerTile = {x: this.scene.mapData.player.startX, y: this.scene.mapData.player.startY};
    if (this.storedData.storedPlayerTile) {
      playerTile = {x: this.storedData.storedPlayerTile.x, y: this.storedData.storedPlayerTile.y};
    }
    if (this.ember.overrideMap) {
      // x/y queryParams are strings... convert
      // x/y could be a 0
      if (this.ember.overrideMap.x !== undefined) {
        playerTile.x = +this.ember.overrideMap.x;
      }
      if (this.ember.overrideMap.y !== undefined) {
        playerTile.y = +this.ember.overrideMap.y;
      }
    }

    const combinedPlayerConfig = Object.assign({}, config.game.playerConfig,
      {
        playerX: playerTile.x,
        playerY: playerTile.y,
        // playerAttackAudio: undefined, // when ready, get from Boot scene  --- actually should get from the weapon the player is using.

        flagAttributes: {
          sF: (this.storedData.storedPlayerAttrs && this.storedData.storedPlayerAttrs.sF) || 0,
          tF: (this.storedData.storedPlayerAttrs && this.storedData.storedPlayerAttrs.tF) || this.ember.constants.FLAGS.TRAVEL.LAND.value
        },
        storedPlayerAttrs: this.storedData.storedPlayerAttrs,

        costCallback:  (tileXY) => {

          let totalSightCost = this.ember.map.getTileAttribute(this.scene, tileXY, 'sC');

          // can't see past this hex (but CAN see this hex)
          if (totalSightCost === this.ember.constants.FLAGS.SIGHT.IMPASSABLE.value) {
            return this.ember.playerContainer.fov.BLOCKER;
          }

          if (this.ember.map.tileIsDoor(this.scene, tileXY)) {
            const portalSpecialAttr = this.ember.map.getTileAttribute(this.scene, tileXY, 'spcl');
            totalSightCost += portalSpecialAttr.sC;
          }
          // console.log('wesnoth', wesnoth, 'totalSightCost', totalSightCost, tileXY)
          // let wesnoth = this.ember.map.getTileAttribute(this.scene, tileXY, 'w');
          // if (wesnoth === 'Md') {
          //   console.log('Mountain');
          // return null;
          // totalSightCost += 10;
          // }
          return totalSightCost;
        },
        preTestCallback: (tileXYArray) => {
          // console.log('preTestCallback', tileXYArray, visiblePoints, fieldOfView)

          // Limit sight range to player's sightRange
          // array includes player hex so add one
          // return tileXYArray.length <= (this.player.container.sightRange + 10);
          if (tileXYArray.length > (this.player.container.sightRange + 1)) {
            return false;
          }
          if (this.scene.mapname === 'castle') {
            return castleRayAllowsSight(tileXYArray, tile => this.ember.map.getTileAttribute(this.scene, tile, 'w'));
          }
          return true;
        },

        debug: {
          // graphics: this.add.graphics().setDepth(10),
          log: false,
          override: this.ember.debug || {level:null,gold:null}
        }
      });

    this.playerConfig = combinedPlayerConfig;

    this.player = new Player(this.scene, this.playerConfig);
    this.players[this.player.id] = this.player;

    this.scene.events.emit('spawnPlayer', this.player);

  }

  findAgentAtTile(tileXY) {
    const agentShapes = this.ember.map.getGameObjectsAtTileXY(this.scene.board, tileXY, this.ember.constants.SHAPE_TYPE_AGENT);
    return agentShapes.length > 0 ? agentShapes[0] : null;
  }

  findSignPostAtTile(tileXY) {
    const signPostShapes = this.ember.map.getGameObjectsAtTileXY(this.scene.board, tileXY, this.ember.constants.SHAPE_TYPE_SIGNPOST);
    return signPostShapes.length > 0 ? signPostShapes[0] : null;
  }

  findSpriteAtTile(tileXY) {
    const spriteShapes = this.ember.map.getGameObjectsAtTileXY(this.scene.board, tileXY, this.ember.constants.SHAPE_TYPE_SPRITE);
    return spriteShapes.length > 0 ? spriteShapes[0] : null;
  }

  playSound(soundObj, forcePlay, volume) {
    if (forcePlay || !this.gamePaused) {

      if (!this.mutedSoundEffectsVolume && soundObj && soundObj.key) {
        const config = Object.assign(soundObj.config || {mute: false}, {mute: false, volume: volume ? volume : this.soundEffectsVolume});
        // console.log('sound config', config)
        // this.scene.sound.playAudioSprite('eq_audio', soundObj.key, config);
        this.scene.ember.gameManager.soundEffects.play(soundObj.key, config);
      }
    }

  }

  @restartableTask
  *gameClock() {
    while (true) {
      if (!this.gamePaused) {
        // console.log('gameClockTicking');

        if (this.player.container) {
          this.ember.checkForSpecial(this.player.container, this.player.container.moveToObject);
        }
      }
      yield timeout( constants.GAMECLOCKDELAY );
    }
  }

  async processClickedTile(clickedTile, clickedShape, playerContainer) {
    // console.log('attack', clickedTile, clickedShape, 'by', attacker);

    const agentToAttack = this.findAgentAtTile(clickedTile);
    if (agentToAttack) {
      // HD draft visual-review mode: one tap on a visible combatant, no gear,
      // range, skill rolls or stamina required. Hidden agents stay hidden.
      if (sceneReviewCombat(this.scene) && agentToAttack.showHealthBar !== false) {
        if (!this.gamePaused && reviewTarget(agentToAttack)
            && playerContainer.fov.isInLOS(agentToAttack.rexChess.tileXYZ, playerContainer.visiblePoints)) {
          playerContainer.faceOpponent?.(agentToAttack);
          const direction=this.scene.board.getNeighborChessDirection(playerContainer.rexChess.tileXYZ,clickedTile);
          if (!playerContainer.boardedTransport) playerContainer.playAnimation(direction===2 || direction===3 ?
            this.ember.constants.ANIMATION.KEY.WESTATTACK : this.ember.constants.ANIMATION.KEY.ATTACK);
          await agentToAttack.takeDamage({baseDamage:Math.max(1,agentToAttack.agent.health),
            agentTakingDamage:agentToAttack.agent,agentAttacking:playerContainer.agent,awardExperience:false});
        }
        return;
      }
      // Enemy agent
      this.attack.perform(clickedTile, agentToAttack, playerContainer);

    } else {
      // Signs
      const signToRead = this.findSignPostAtTile(clickedTile);
      if (signToRead) {
        const isNeighbor = this.scene.board.areNeighbors(playerContainer.rexChess.tileXYZ, signToRead.rexChess.tileXYZ);

        if (signToRead.signMessageId === 'showStats' && isNeighbor && this.ember.cache.allCachesFound) {
          this.pauseGame(true);

          this.ember.epmModalContainerClass = 'victory';
          await this.ember.modals.open('victory-dialog', {
            player: {
              level: 1
            }
          });
          this.pauseGame(true);


        } else {
          if (isNeighbor) {
            this.messages.addMessage(signToRead.signMessageId, this.intl.t(`messages.signs.${signToRead.signMessageId}`));
          }
          this.scene.game.ember.showInfoDialog(isNeighbor
            ? this.intl.t(`messages.signs.${signToRead.signMessageId}`)
            : this.intl.t(`messages.signs.toofar`));
        }
      } else {
        const sprite = this.findSpriteAtTile(clickedTile);
        if (sprite) {
          const shouldProcess = sprite.getData('shouldProcess');
          if (shouldProcess === undefined || shouldProcess === true) {
            const isNeighbor = this.scene.board.areNeighbors(playerContainer.rexChess.tileXYZ, sprite.rexChess.tileXYZ);
            if (isNeighbor) {
              const specialActions = sprite.getData('specialActions');
              if (specialActions) {
                specialActions.forEach(async(specialAction) => {
                  await this.scene.game.ember.processSpecialAction.perform(sprite.scene, specialAction, sprite);
                })
              }
            } else {
                this.scene.game.ember.showInfoDialog(this.intl.t(`messages.sprites.toofar`));
            }
          }
        }
      }
    }
  }


  @task({
    drop:true,
    maxConcurrency: 1
  })
  *attack(clickedTile, agentToAttack, attacker) {

    if (this.gamePaused) {
      return;
    }


    // If on a transport, only use
    let equippedMeleeWeapon, equippedRangedWeapon;
    if (attacker.boardedTransport && attacker.boardedTransport.agent.equippedRangedWeapon) {
      equippedRangedWeapon = attacker.boardedTransport.agent.equippedRangedWeapon;
    } else {
      equippedMeleeWeapon = attacker.agent.equippedMeleeWeapon;
      equippedRangedWeapon = attacker.agent.equippedRangedWeapon;
    }

      // const isNeighbor = this.scene.board.areNeighbors(attacker.rexChess.tileXYZ, agentToAttack.rexChess.tileXYZ);
      const neighborDirection = this.scene.board.getNeighborChessDirection(attacker.rexChess.tileXYZ, agentToAttack.rexChess.tileXYZ);

      if (!attacker.boardedTransport && neighborDirection !== null) {
      // if (isNeighbor) {
        // Melee
        // console.log('Melee Attack!');

        // get attackers weapon (in right hand?)
        // const equippedMeleeWeapon = attacker.agent.equippedMeleeWeapon;

        // console.log('equippedMeleeWeapon', equippedMeleeWeapon.name, equippedMeleeWeapon)

        if (equippedMeleeWeapon && this.hasEnoughPowerToUseItem(equippedMeleeWeapon, attacker.agent)) {

          if (attacker.isPlayer) {
            attacker.faceOpponent?.(agentToAttack);
            attacker.playAnimation(neighborDirection === 2 || neighborDirection === 3 ?
              this.ember.constants.ANIMATION.KEY.WESTATTACK : this.ember.constants.ANIMATION.KEY.ATTACK);
          }

          this.scene.combatScore?.fight(agentToAttack);
          const hit = this.didAttackHit(equippedMeleeWeapon, agentToAttack.agent, attacker.agent);
          // console.log('hit - melee', hit);

          // find a way to play appropriate sound
          this.playSound(hit && equippedMeleeWeapon ? equippedMeleeWeapon.audioMelee : {});
          // this.playSound(this.ember.constants.AUDIO.KEY.SWORD);

          const meleeAttackDamage = hit ? attacker.agent.attackDamageDuringCombat : 0;
          // const meleeAttackDamage = hit ? attacker.agent.attackDamage : 0;

          // weapon will have speed, damage?, timeout cooldown
          const takeDamageOptions = {
            baseDamage: meleeAttackDamage,
            agentTakingDamage: agentToAttack.agent,
            agentAttacking: attacker.agent,
            killedBy: attacker.agent.playerConfig.name
          }

          agentToAttack.takeDamage(takeDamageOptions);

          if (equippedMeleeWeapon) {
            yield timeout(equippedMeleeWeapon.attackSpeed); // cooldown
            attacker.agent.power -= equippedMeleeWeapon.powerUse;
          } else {
            yield timeout(this.ember.constants.BASE_ATTACK_TIMEOUT); // cooldown
          }
        }


      } else {
        // Ranged attack
        // console.log('Ranged Attack!');

        // get attackers weapon (in right hand?)
        // const equippedRangedWeapon = attacker.agent.equippedRangedWeapon;

// console.log('game-manager - equippedRangedWeapon', equippedRangedWeapon)
        if (equippedRangedWeapon && this.hasEnoughPowerToUseItem(equippedRangedWeapon, attacker.agent)) {

          const isInLineOfSight = attacker.ember.playerContainer.fov.isInLOS(agentToAttack.rexChess.tileXYZ);

          if (isInLineOfSight) {
            // ok to fire projectile

            this.scene.combatScore?.fight(agentToAttack);
            const hit = this.didAttackHit(equippedRangedWeapon, agentToAttack.agent, attacker.agent);
            // console.log('hit - ranged', hit);

            // find a way to play appropriate sound
            this.playSound(hit && equippedRangedWeapon ? equippedRangedWeapon.audioRanged : {});
            // this.playSound(this.ember.constants.AUDIO.KEY.ARROW);

            this.scene.projectiles.fireProjectile(this.scene, attacker, clickedTile, equippedRangedWeapon, hit);

            if (equippedRangedWeapon) {
              yield timeout(equippedRangedWeapon.attackSpeed); // cooldown
              attacker.agent.power -= equippedRangedWeapon.powerUse;
            } else {
              yield timeout(this.ember.constants.BASE_ATTACK_TIMEOUT); // cooldown
            }
          }
        }
      }
    // } else {
    //   console.log('No agent to attack')
    // }
  }

  processInventoryItemSpecialAction(specialAction, scene, agentToAttackContainer, attackerContainer) {
    // console.log('processInventoryItemSpecialAction')
    switch (specialAction.value) {
      case this.ember.constants.SPECIAL_ACTIONS.WHIRLPOOL_IN.value:
      case this.ember.constants.SPECIAL_ACTIONS.WHIRLPOOL_OUT.value:
        // console.log('whirpool');
        if (agentToAttackContainer.boardedTransport) {
          scene.ember.teleportInMap(scene, agentToAttackContainer, specialAction.data.target);
        } else {
          console.log('dont teleport player on land!')
        }
        break;
      default:
        console.log('No Special Action found', specialAction);
        break;
    }
  }

  didAttackHit(inventoryItem, agentToAttack, attacker) {
    const levelDiff = attacker.level - agentToAttack.level;
    const weaponAccuracy = inventoryItem.accuracy || 5;
    let bonus = 0;
    if (attacker.container.isPlayer) {
      bonus += 10;
    }
    let chanceToHit = 65 + (levelDiff * 2) + weaponAccuracy + bonus;
    if(agentToAttack.container?.isPlayer){
      const cloak=wornCloak(agentToAttack)?.cloakKey;
      if(cloak==='shadow')chanceToHit-=10;
      if(cloak==='darkness')chanceToHit-=15;
    }
    if (chanceToHit > 99) {
      chanceToHit = 99; // always chance to miss
    }
    if (chanceToHit < 1) {
      chanceToHit = 1; // always chance to hit
    }
    const diceRoll = this.ember.randomIntFromInterval(1, 100);
    // console.log('chanceToHit', chanceToHit, 'diceRoll', diceRoll, inventoryItem, agentToAttack, attacker, 'levelDiff', levelDiff, 'weaponAccuracy', weaponAccuracy, 'bonus', bonus);

    return diceRoll <= chanceToHit;
  }

  hasEnoughPowerToUseItem(inventoryItem, wieldingAgent) {

    if (!inventoryItem.powerUse) {
      return true;
    }
    if (wieldingAgent.power < inventoryItem.powerUse) {
      if (!this.noPowerWarned) {
        this.messages.addMessage('nopower', this.intl.t(`messages.nopower`, {weaponname: inventoryItem.name}));
        this.scene.game.ember.showInfoDialog(this.intl.t(`messages.nopower`, {weaponname: inventoryItem.name}));
        this.noPowerWarned = true;
        this.scene.game.ember.saveSettingsData();
      }
      return false;
    }
    return true;
  }


  async enemyDied(enemy, player, scene, shouldAwardExperience = true) {
    if (!enemy?.active || enemy.deathInProgress || enemy.config?.indestructible) return;
    enemy.deathInProgress=true;
    if(!scene.agents.getChildren().some(a=>a!==enemy && a.active && !a.deathInProgress && a.visible && a.alpha>0 && a.agent?.health>0 && Math.hypot(a.x-scene.player.container.x,a.y-scene.player.container.y)<200)) scene.combatScore?.win();
    const review=sceneReviewCombat(scene);
    // Capture the still-live sprite before detaching it, but do not wait
    // for the visual to finish before removing the real enemy.
    playEnemyDeath(enemy,scene);
    this.pauseGame(true);

    // Only save unique dead agents
    if (!review && enemy.agent.playerConfig.uniqueId) {
      scene.deadAgents.add(enemy.agent.playerConfig.uniqueId);
    }
    const loot=[];
    if(!review && shouldAwardExperience && player?.container?.isPlayer){
      const owned=new Set(player.inventory.map(i=>i.id));
      const mode=player.container.previewTime;
      const hour=mode==='night'?21:mode==='day'?12:new Date().getHours();
      const drops=[
        guardianReward(enemy.config.guardian,owned),
        cloakDrop(scene.mapname,enemy.config,owned,hour),
        jewelryDrop(scene.mapname,owned),
        visionDrop(scene.mapname,owned,hour>=18 || hour<6)
      ];
      for(const id of drops){
        const item=id && scene.ember.inventory.getItemById(id);
        if(item && !item.owned)loot.push(item);
      }
    }
    const experienceAwarded = enemy.agent.experienceAwarded || 0;
    const goldAwarded = enemy.agent.goldAwarded || 0;

    enemy.agentState = this.ember.constants.AGENTSTATE.DEAD;
    scene.ember.gameManager.spawnerService.deleteAgent(enemy);
    enemy.healthBar?.destroy();
    await enemy.cancelAllTasks();
    this.scene.board.removeChess(enemy, null, null, null, true);
    enemy.destroy();

    // rewards
    // console.log('player', player, enemy.agent.baseHealth)

    if (!review && shouldAwardExperience) {
      // console.log('experienceAwarded', experienceAwarded,'goldAwarded', goldAwarded)
      this.countXP.perform(experienceAwarded);
      this.countGems.perform(goldAwarded);
      for(const item of loot)scene.ember.inventory.addInventoryFromChest(item);
    }

    // show dialog
    // this.ember.epmModalContainerClass = 'victory';
    // await this.modals.open('victory-dialog', {
    //   player: player,
    //   xp: experienceAwarded || 0,
    //   gems: enemy.agent.gold || 0
    // });

    if (!review) {
      await this.saveSceneData();
      this.killCount++;
      await this.ember.savePlayerStats();
    }
    this.pauseGame(false);
    if(loot.length)scene.ember.showInfoDialog('Found '+loot.map(i=>i.name+' ('+(i.cloakKey?'Cloaks':'Other')+')').join(', ')+'! Open Inventory to equip.');
    // Dedicated preview scenarios respawn the same real enemy after the
    // effect finishes for repeatable phone review; normal spawners do not.
    if (review) this.spawnerService.repeatSpecialPreview(scene);
  }

  async playerDied({playerContainer, scene, deathDetails} = {}) {
    if (sceneReviewCombat(scene)) {
      playerContainer.agent.health=playerContainer.agent.maxHealth;
      playerContainer.updateHealthBar();
      return;
    }
    // debugger;
    this.pauseGame(true);
    // this.playSound(this.ember.constants.AUDIO.KEY.PLAYERDEATH);

    // TODO what penalties?  For now, heal
    playerContainer.agent.health = playerContainer.agent.baseHealth;

    scene.combatScore?.stop();
    this.deathCount++;
    await this.ember.savePlayerStats();

    this.ember.epmModalContainerClass = 'death';
    await this.modals.open('death-dialog', {playerDead:true, deathDetails:deathDetails});

    this.scene.board.moveChess(playerContainer, scene.spawnTile.x, scene.spawnTile.y);
    if(playerContainer.boardedTransport){  // move the transport too
      this.scene.board.moveChess(playerContainer.boardedTransport, scene.spawnTile.x, scene.spawnTile.y);
    }

    let fieldOfViewTileXYArray = playerContainer.fov.findFOV(playerContainer.visiblePoints);
    this.scene.game.ember.map.findAgentFieldOfView(playerContainer, fieldOfViewTileXYArray);

    this.scene.game.ember.saveSceneData(scene);
    this.pauseGame(false);
  }

  getExperienceFromLevel(level) {
    if (level === 0) {
      return 0;
    }
    let experience = 0;
    if (level <= constants.LEVEL_BY_EXPERIENCE.length) {
      experience = constants.LEVEL_BY_EXPERIENCE[level-1];
    } else {
      const baseXP = constants.LEVEL_BY_EXPERIENCE[constants.LEVEL_BY_EXPERIENCE.length - 1];
      const moreLevels = level - constants.LEVEL_BY_EXPERIENCE.length;
      const additionalXP = moreLevels * constants.LEVEL_RANGE_AFTER_12;
      experience = baseXP + additionalXP;
    }
    return experience;
  }

}
