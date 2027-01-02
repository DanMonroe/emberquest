import Helper from '@ember/component/helper';
import { inject as service } from '@ember/service';
import { itemArt } from 'emberquest/utils/item-art';

export default class ItemArtHelper extends Helper {
  @service game;
  compute([path]) { return itemArt(path, this.game.debug?.art); }
}
