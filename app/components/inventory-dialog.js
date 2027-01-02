import { compareVision } from 'emberquest/utils/vision';
import { compareGear } from 'emberquest/utils/compare-gear';
import { isMapTour } from 'emberquest/utils/spawn-preview';
import { cloakSlot } from 'emberquest/utils/cloaks';
import { journalAppearance } from 'emberquest/utils/journal-appearance';
import { staticArtwork } from 'emberquest/utils/effect-preferences';
import Component from '@glimmer/component';
import {action} from '@ember/object';
import { tracked } from '@glimmer/tracking';
import { inject as service } from '@ember/service';
import { constants } from 'emberquest/services/constants';
import { alias } from '@ember/object/computed';
import Confirmer from 'confirmed';

export default class InventoryDialogComponent extends Component {
  tagName = '';

  @service game;
  @service inventory;
  @service modals;

  @tracked currentNavCategory = this.leftNavItems.find(tab => tab.category === constants.INVENTORY.TYPE.WEAPON);
  @tracked itemSelected = null;

  @tracked itemSlots = [];
  @tracked equippedItems = [];

  @tracked inventoryItems;

  @tracked showToggleablePopover = false;
  @tracked popoverTarget = '';

  @tracked swapEquipmentConfirmer = null;
  @tracked confirmClass;
  @tracked confirmHeader;
  @tracked confirmMessage;
  @tracked confirmMessage2;
  @tracked cancelText;
  @tracked confirmText;

  items = undefined;

  constants = constants;
  cloakPart = cloakSlot.part;

  @tracked showDialogTest = false;

  @alias('game.gameManager.player') player;

  constructor() {
    super(...arguments);
    this.inventoryItems = this.inventory.getInventoryItems().filterBy('display', true);
    // this.inventoryItems = this.modals.top._data;
    this.resetAllToUnlock();
    this.itemSelected = this.filteredItems[0];
    this.setEquippedItems();
    this.setItemSlots();
  }

  // @computed
  get leftNavItems() {
    return [
      {
        text: 'Stats',
        // img: '/images/icons/item-icon-primary.png',
        clazz: 'stats',
        category: constants.INVENTORY.TYPE.STATS
      },
      {
        text: 'Weapons',
        img: '/images/icons/item-icon-primary.png',
        clazz: 'weapon',
        category: constants.INVENTORY.TYPE.WEAPON
      },
      {
        text: 'Armor',
        img: '/images/icons/item-icon-armor.png',
        clazz: 'armor',
        category: constants.INVENTORY.TYPE.ARMOR
      },
      {
        text: 'Cloaks',
        clazz: 'mantles',
        category: 'cloaks'
      },
      {
        text: 'Other',
        img: '/images/icons/item-icon-accessories.png',
        clazz: 'other',
        category: constants.INVENTORY.TYPE.OTHER
      // },
      // {
      //   text: 'Transports',
      //   // img: '/images/icons/item-icon-accessories.png',
      //   clazz: 'transport',
      //   category: constants.INVENTORY.TYPE.TRANSPORT
      // },
      // {
      //   text: 'Tomes',
      //   img: '/images/icons/item-icon-books.png',
      //   category: constants.INVENTORY.TYPE.
      }
    ];
  }

  get comparison(){
    const agent=this.game.gameManager.player.container.agent;
    const diff=compareGear(this.itemSelected,agent.equippedInventory,this.inventory.fists,constants);
    return compareVision(diff,this.itemSelected,agent.container);
  }

  get visionTour(){
    return this.game.gameManager.player.container.visionTour;
  }

  get previewTime(){
    return this.game.gameManager.player.container.previewTime;
  }

  @action
  setPreviewTime(mode){
    this.game.gameManager.player.container.setPreviewTime(mode);
  }

  get visionText(){
    const player=this.game.gameManager.player.container;
    const {range,bonus,capped,reveal}=player.vision;
    return range+' hexes ('+player.config.sightRange+' base'+(bonus?' '+(bonus>0?'+':'')+bonus:'')+
      (capped?', capped':'')+')'+(reveal?' · True sight':'');
  }

  get waterResistance(){
    return this.game.gameManager.player.container.agent.getResistance(constants.INVENTORY.RESISTANCE.WATER);
  }

  get fireResistance() {
    return this.game.gameManager.player.container.agent.getResistance(constants.INVENTORY.RESISTANCE.FIRE);
  }

  get stillArt(){
    return this.game.debug?.art==='classic' || this.game.gameManager.effectPreferences?.lighting===false ||
      staticArtwork(this.game.gameManager.effectPreferences);
  }

  get coldResistance() {
    return this.game.gameManager.player.container.agent.getResistance(constants.INVENTORY.RESISTANCE.COLD);
  }

  resetAllToUnlock() {
    if (this.inventoryItems) {
      this.inventoryItems.forEach(item => {
        item.confirmUnlock = false;
      });
    }
  }

  get equippedItemsCSSWrapper() {
    let cssWrapper = '';
    this.equippedItems.forEach(item => {
      if (cssWrapper.length > 0) {
        cssWrapper += ' ';
      }
      cssWrapper += item.cssClazz;
    });
    return cssWrapper;
  }

  @tracked enlargedLook = null;

  @action
  inspectLook(appearance) {
    this.enlargedLook=appearance;
  }

  @action
  openInspection(dialog) {
    dialog.showModal();
  }

  @action
  closeInspection(event) {
    event.currentTarget.closest('dialog').close();
  }

  @action
  clearInspection() {
    this.enlargedLook=null;
  }

  get currentLook() {
    if (this.game.debug?.art === 'classic') return null;
    return journalAppearance(this.equippedItems, constants.INVENTORY.BODYPART);
  }

  // A fitting survives page turns but never writes to the player's inventory.
  @tracked fitting = [];

  get fittingItems() {
    return [...this.fitting,...this.equippedItems.filter(item=>
      !this.fitting.some(pin=>pin.bodypart===item.bodypart))];
  }

  get fittingNames() {
    return this.fitting.map(item=>item.name).join(' · ');
  }

  @action
  pinPreview() {
    if(!this.previewLook || this.itemSelected.equipped)return;
    const {bodypart,img,name,enchantment}=this.itemSelected;
    this.fitting=[...this.fitting.filter(pin=>pin.bodypart!==bodypart),{bodypart,img,name,enchantment}];
  }

  @action
  resetPreview() {
    this.fitting=[];
  }

  get previewLook() {
    if (!this.currentLook || !this.itemSelected) return null;
    if(this.itemSelected.equipped){
      return journalAppearance(this.equippedItems.filter(i=>i.bodypart!==this.itemSelected.bodypart),
        constants.INVENTORY.BODYPART);
    }
    return journalAppearance(this.fittingItems, constants.INVENTORY.BODYPART, this.itemSelected);
  }

  setEquippedItems() {
    this.game.gameManager.player.container.refreshVision();
    let equippedItems = this.game.gameManager.player.container.agent.equippedInventory.map(item => {
      return { enchantment:item.enchantment, img: item.img, imgDoll: item.imgDoll, cssClazz: item.cssClazz, bodypart: item.bodypart };
    });
    this.equippedItems = equippedItems;
    this.fitting=this.fitting.filter(pin=>!equippedItems.some(item=>
      item.bodypart===pin.bodypart && item.img===pin.img));
  }

  // @computed('inventoryItems')
  setItemSlots() {
    const slots=[...constants.INVENTORY.BODYPARTS,cloakSlot];
    const itemSlots = [];
    for (let i = 0; i < slots.length; i++) {
      const item = this.inventory.getEquippedSlot(this.game.gameManager.player, slots[i].part);
      const itemObj = {
        equipped: !!item,
        rarity: item?.rarity,
        name: item ? item.name : (slots[i].name==='cloak'?'Cloak':'Empty'),
        dataSlot: slots[i].name,
        text: slots[i].text,
        img: item ? item.img : null,
        imgDoll: item ? item.imgDoll : null,
        cssClazz: item ? item.cssClazz : null,
        tooltipSide: slots[i].tooltipSide,
        textSide: slots[i].tooltipSide === "left" ? "right" : "left"
      }
      itemSlots.push(itemObj)
    }
    this.itemSlots = itemSlots;
  }

  // @computed('inventoryItems', 'currentNavCategory')
  get filteredItems() {
    const category=this.currentNavCategory.category;
    const filteredByCategory = this.inventoryItems.filter(item=>
      category==='cloaks' ? !!item.cloakKey : !item.cloakKey && item.type===category);
    const tour=isMapTour();
    const itemsWithLocked = filteredByCategory.map(item => {
      item.locked = !tour && item.requiredLevel > this.game.gameManager.player.level;
      // requiredLevel: item ? item.requiredLevel : null,
      return item;
    });
    return itemsWithLocked.sortBy('requiredLevel');
  }

  @action
  pickCategory(category) {
    this.currentNavCategory = category;
    this.resetAllToUnlock();
    this.itemSelected = this.filteredItems[0];
    this.setEquippedItems();
    this.setItemSlots();
  }

  @action
  turnPage(element) {
    element.scrollTop = 0;
    for (const page of element.querySelectorAll('.eq-page, .inventory-list, .item-details-view')) page.scrollTop = 0;
    const pane = element.querySelector('.item-details-view');
    if (pane?.animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
        !staticArtwork(this.game.gameManager.effectPreferences)) {
      pane.animate([
        { transformOrigin: 'left center', transform: 'perspective(900px) rotateY(-35deg)', opacity: .45 },
        { transformOrigin: 'left center', transform: 'perspective(900px) rotateY(0deg)', opacity: 1 }
      ], { duration: 260, easing: 'ease-out' });
    }
  }

  @action
  resetDetails(element) {
    element.scrollTop = 0;
    const column = element.closest('.item-details-view');
    if (column) column.scrollTop = 0;
  }

  @action
  selectItem(item) {
    if (this.itemSelected !== item) this.resetAllToUnlock();
    this.itemSelected = item;
  }

  @action
  async equip(item) {
    if (item.locked || !item.owned || !item.showEquipButton || item.equipped) return;
    this.selectItem(item);
    const equippedSlotItem = this.inventory.getEquippedSlot(this.game.gameManager.player.container.agent, item.bodypart);
    if ( ! equippedSlotItem) {
      this.game.gameManager.player.container.agent.equipItem(item);
      this.setEquippedItems();
      this.setItemSlots();
      await this.game.gameManager.saveSceneData();
    } else {

      this.confirmClass = undefined;
      this.confirmHeader = "Equipment swap";
      this.confirmMessage = `You already have ${equippedSlotItem.name} equipped for your ${this.inventory.getBodyPartDescription(equippedSlotItem.bodypart)}.`;
      this.confirmMessage2 = `Do you want to exchange it with ${item.name}?`;
      this.confirmText="Swap"
      this.cancelText="Cancel"

      new Confirmer(swapEquipmentConfirmer => this.swapEquipmentConfirmer = swapEquipmentConfirmer)
        .onConfirmed(async () => {
          this.game.gameManager.player.container.agent.unequipItem(equippedSlotItem);
          this.game.gameManager.player.container.agent.equipItem(item);
          this.setEquippedItems();
          this.setItemSlots();
          await this.game.gameManager.saveSceneData();
        })
        .onDone(() => {
          this.swapEquipmentConfirmer = null
        });
    }
    // item.equipped = true;
  }

  @action
  async unequip(item) {
    if (!item.owned || !item.equipped) return;
    this.selectItem(item);
    this.game.gameManager.player.container.agent.unequipItem(item);
    this.setEquippedItems();
    this.setItemSlots();
    await this.game.gameManager.saveSceneData();
  }

  @action
  cancelBuy() {
    this.resetAllToUnlock();
  }

  @action
  unlockItem(item) {
    if (item.locked || item.owned || !item.price || !(item.price <= this.game.gameManager.player.gold)) return;
    this.selectItem(item);
    if (!item.confirmUnlock) {
      item.confirmUnlock = true;
      return;
    }
    item.confirmUnlock = false;
    this.inventory.buyInventory(item);
    item.owned = true;
  }

  @action
  worldmap() {
    this.confirmClass = "worldmap-large"
    this.confirmHeader = undefined;
    this.confirmMessage = '<img class="worldmap" src="/images/maps/worldmap_scroll.png" />';
    this.confirmMessage2 = undefined;
    this.confirmText="Close"
    this.cancelText=undefined

    new Confirmer(swapEquipmentConfirmer => this.swapEquipmentConfirmer = swapEquipmentConfirmer)
      .onDone(() => {
        this.swapEquipmentConfirmer = null
      });
  }

}
