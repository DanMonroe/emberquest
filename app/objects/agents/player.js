import { isMapTour } from 'emberquest/utils/spawn-preview';
import { BaseAgent } from './base-agent';
import PlayerContainer from "../../phaser/agents/player/playerContainer";
import {get,set} from '@ember/object';
import { v4 } from "ember-uuid";
import { constants } from 'emberquest/services/constants';

export class Player extends BaseAgent {

  constructor(scene, config) {
    super(scene, config);

    let uuid = v4();
    this.id = `player-${uuid}`;

    this.container = new PlayerContainer(scene, config, this);
    this.playerConfig = config;

    this.phoenixReadyAt=Number(config.storedPlayerAttrs?.phoenixReadyAt)||0;
    this.loadInventory();
    this.loadStats();
    // Fund the entire shop only in isolated PR map tours. Keep combat XP intact.
    if(isMapTour()){
      const total=this.ember.inventory.getInventoryItems().reduce((sum,item)=>sum+(Number(item.price)||0),0);
      this.gold=Math.max(this.gold,99999,total);
    }
    // Gear fitting tour is temporary. Only PR map tours can borrow the catalog.
    if(isMapTour()){
      const query=new URLSearchParams(window.location.search);
      const all=query.get('gear')==='try';
      const borrow=i=>all ? i.dropOnly || i.cloakKey : query.get('cloaks')==='try' && i.cloakKey;
      for(const item of this.ember.inventory.getInventoryItems().filter(i=>borrow(i) && !i.owned)){
        item.owned=true;
        this.addInventory(item);
      }
      if(query.get('vision')==='try'){
        this.container.visionTour=true;
        const kit=query.get('kit');
        if(kit==='moon')this.container.setPreviewTime('night');
        // Use only the borrowed catalog. Respect subsequent swaps on map changes.
        if(all && !config.storedPlayerAttrs?.inventory?.length){
          const id=kit==='moon'?16002:kit==='spyglass'?16004:null;
          const item=this.inventory.find(i=>i.id===id);
          if(item && !this.equippedSlot[item.bodypart])this.equipItem(item);
        }
      }
    }
  }

  loadInventory() {
    let inventoryItems = this.ember.inventory.getInventoryItems();
    // Catalog entries may survive a scene change. Rebuild ownership from this save.
    for(const item of inventoryItems.filter(i=>i.cloakKey || i.dropOnly)){
      item.equipped=false;
      item.owned=false;
      item.confirmUnlock=false;
    }
    if (this.playerConfig.storedPlayerAttrs && this.playerConfig.storedPlayerAttrs.inventory) {
      this.playerConfig.storedPlayerAttrs.inventory.forEach(storedInventoryItem => {
        // console.log('stored item', storedInventoryItem);
        const gameInventoryItem = inventoryItems.findBy('id', storedInventoryItem.id);
        const existingItemInInventory = this.inventory.findBy('id', storedInventoryItem.id);
// console.log('gameInventoryItem', gameInventoryItem);
// console.log('gameInventoryItem', gameInventoryItem, 'existingItemInInventory', existingItemInInventory);
        if (gameInventoryItem && existingItemInInventory === undefined) {
          gameInventoryItem.owned = true;
          gameInventoryItem.display = true;
          if (storedInventoryItem.eq) {
            this.equipItem(gameInventoryItem);
          }
          this.inventory.pushObject(gameInventoryItem);
        }
      })
    }
  }

  loadStats() {
    if (this.playerConfig.storedPlayerAttrs) {

      constants.STOREDATTRS.forEach(storedObj => {
        try {
// console.log('load ', storedObj.key, storedObj.attr, get(this, storedObj.attr), this.ember.storage.decrypt(get(this, `playerConfig.storedPlayerAttrs.${storedObj.key}`)));
          const storedAttrValue = +(this.ember.storage.decrypt(get(this, `playerConfig.storedPlayerAttrs.${storedObj.key}`)));
          set(this, storedObj.attr, isNaN(storedAttrValue) ? storedObj.default : storedAttrValue);
        } catch (e) {
          console.error(e);
          set(this, storedObj.attr, storedObj.default || 0);
        }
      });
      // console.log('this', this)
    }

    // debug overrides
    if (this.playerConfig.debug.override.gold) {
      set(this, 'gold', this.playerConfig.debug.override.gold);
    }
    if (this.playerConfig.debug.override.level) {
      set(this, 'experience', this.ember.gameManager.getExperienceFromLevel(this.playerConfig.debug.override.level));
      this.health = this.baseHealth + this.armorHealth;
      this.power = this.basePower + this.powerFromInventory;
    }

      // health
      // if(this.playerConfig.storedPlayerAttrs.xp) {
      //   try {
      //     // console.log('load xp', this.playerConfig.storedPlayerAttrs.xp);
      //     // console.log('load xp', this.ember.storage.decrypt(this.playerConfig.storedPlayerAttrs.xp));
      //     this.experience = this.ember.storage.decrypt(this.playerConfig.storedPlayerAttrs.xp);
      //   } catch (e) {
      //     console.error('No XP', e);
      //     this.experience = 0;
      //   }
      // } else {
      //   this.experience = 0;
      // }
    // }
  }

}
