import { staticArtwork } from 'emberquest/utils/effect-preferences';
import { landscape } from 'emberquest/utils/loading-landscape';
import Component from '@glimmer/component';
import {inject as service} from '@ember/service';
import {action} from '@ember/object';
import { tracked } from '@glimmer/tracking';

export default class LoadingSceneComponent extends Component {
  tagName = '';

  @service gameManager;
  @service messages;

  @tracked quote;

  get still() {
    return staticArtwork(this.gameManager.effectPreferences);
  }

  get landscape() {
    return landscape(this.gameManager.loadingMap);
  }

  @action
  getQuote() {
    this.quote = this.messages.getRandomQuote();
  }
}
