import { module, test } from 'qunit';
import { CATCHUP_HD_ART } from 'emberquest/utils/catchup-art';
import { SHIP_DECKS, shipPassengerPlacement, syncShipBoarding } from 'emberquest/utils/ship-boarding';

module('Unit | Utility | ship-boarding', function() {
  test('each HD player ship has an exposed deck and proportionate passenger', function(assert) {
    const ids = ['hd-cutter', ...Object.keys(CATCHUP_HD_ART).filter(id => id.startsWith('hd-ship-'))];
    assert.strictEqual(ids.length, 13);
    assert.deepEqual(Object.keys(SHIP_DECKS).sort(), ids.sort());
    for (const id of ids) {
      const ship = {x: 10, y: 20, displayWidth: 100, displayHeight: 80};
      const deck = shipPassengerPlacement(id, ship);
      assert.ok(deck.x > -40 && deck.x < 60 && deck.y > 20 && deck.y < 60, id + ' feet on deck');
      assert.ok(deck.height > 9 && deck.height < 35, id + ' scale');
    }
    assert.strictEqual(shipPassengerPlacement('gryphon', {}), null);
  });

  test('embarking, switching, disembarking, and unsupported art restore only the avatar', function(assert) {
    let visible = true;
    const player = {
      phaserAgentSprite: {setVisible: value => visible = value},
      ember: {constants: {powerBarOffsetY: -20}},
      config: {offsets: {powerbar: {y: 0}}}
    };
    const ship = () => ({
      scene: {}, phaserAgentSprite: {y: 0, displayHeight: 100},
      setBoardedPassenger(p) { this.boardedPassenger = p; return !!p; }
    });
    const ferry = ship(), cutter = ship();
    syncShipBoarding(player, ferry);
    assert.false(visible);
    assert.strictEqual(ferry.boardedPassenger, player);
    assert.strictEqual(player.statusBarOffsetY, -43);
    syncShipBoarding(player, cutter);
    assert.strictEqual(ferry.boardedPassenger, null);
    assert.strictEqual(cutter.boardedPassenger, player);
    syncShipBoarding(player, undefined);
    assert.true(visible);
    assert.strictEqual(cutter.boardedPassenger, null);
    assert.strictEqual(player.statusBarOffsetY, 0);
    syncShipBoarding(player, {setBoardedPassenger: () => false});
    assert.true(visible, 'Classic fallback keeps existing visual');
    assert.strictEqual(player.boardingVisualTransport, null);
  });
});
