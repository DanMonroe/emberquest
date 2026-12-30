import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { inject as service } from '@ember/service';
import { computed } from '@ember/object';
import { HD_CHEST_CLOSED } from 'emberquest/utils/item-art';
// import { or } from '@ember/object/computed';

export default class ChestDialogComponent extends Component {
  @service modals;
  @service game;
  @service inventory;

  get chestArtwork() {
    if (this.game.debug?.art !== 'classic' && ['GC8V6VH','GC8QB1C','GC8V6WP'].includes(this.cacheData?.gccode)) {
      return '/images/items/hd/chests/mariner-reward.gif';
    }
    if (this.game.debug?.art !== 'classic' && ['GC8V6XE','GC8V6XF'].includes(this.cacheData?.gccode)) {
      return '/images/items/hd/chests/corsair-reward.gif';
    }
    return this.game.debug?.art === 'classic' ? '/images/common/closed-treasure-chest.png' : HD_CHEST_CLOSED;
  }

  @tracked cacheData;
  decryptedCacheCoords = '';
  decryptedParkingCoords = '';

  @computed('chestInventory', 'cacheData.gold')
  get showBonus() {
    return this.chestInventory.length > 0 || +this.cacheData.gold > 0;
  }

  @computed('cacheData.inventory.[]')
  get chestInventory() {
    const chestInventory = [];
    if (this.cacheData.inventory) {
      this.cacheData.inventory.forEach(itemId => {
        const item = this.inventory.getItemById(itemId);
        if (item) {
          chestInventory.push(item);
          this.inventory.addInventoryFromChest(item);
        }
      });
    }
    return chestInventory;
  }

  constructor() {
    super(...arguments);

    this.cacheData = this.modals.top._data;
    // console.log('this.cacheData', this.cacheData)
    this.decryptedCacheCoords = this.game.decryptCacheCoordinates(this.cacheData.coords);
    if (this.cacheData.parking) {
      this.decryptedParkingCoords = this.game.decryptCacheCoordinates(this.cacheData.parking);
    }
  }
}
