import Component from '@glimmer/component';
import { action } from '@ember/object';

export default class PressAndHoldButtonComponent extends Component {
  @action
  press(event) {
    if (event.button !== 0) return;
    event.preventDefault();
    if (event.currentTarget.setPointerCapture) event.currentTarget.setPointerCapture(event.pointerId);
    this.args.press(this.args.incAmount);
  }
  @action
  release() {
    this.args.release();
  }
}
