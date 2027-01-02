// A touch press enters the same movement path as a keyboard key. A brief
// tap is queued for one idle frame, while holding repeats until released.
export const MOVE_KEYS = ['Q', 'W', 'E', 'A', 'S', 'D'];

export default class TouchMovement {
  pointerId = null;
  held = null;
  pending = null;

  press(key, pointerId) {
    if (!MOVE_KEYS.includes(key) || this.pointerId !== null) return false;
    this.pointerId = pointerId;
    this.held = this.pending = key;
    return true;
  }

  release(pointerId) {
    if (this.pointerId !== pointerId) return;
    this.pointerId = null;
    this.held = null;
  }

  consume() {
    const key = this.held || this.pending;
    this.pending = null;
    return key;
  }

  cancel() {
    this.pointerId = this.held = this.pending = null;
  }
}
