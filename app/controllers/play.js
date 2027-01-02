import Controller from '@ember/controller';
import { tracked } from '@glimmer/tracking';

export default class PlayController extends Controller {
  queryParams = ['map','x','y','debug','gold','level','speed','selfhelp', 'resetcache', 'dan', 'fog', 'art', 'emberpreview', 'gatepreview', 'spawnpreview', 'review'];
  // debug is for phaser debug

  @tracked map = null;
  @tracked fog = 'soft';
  @tracked art = 'hd';
  // Retain legacy URL parameters for compatibility; they no longer change gameplay.
  @tracked emberpreview = false;
  @tracked gatepreview = false;
  @tracked spawnpreview = null;
  @tracked review = null;

}
