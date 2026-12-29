import { module, test } from 'qunit';
import { captureIssueLocation, formatIssueReport } from 'emberquest/utils/issue-report';

module('Unit | Utility | issue-report', function() {
  test('captures the current live tile and only selected diagnostics', function(assert) {
    const tile = {x: 27, y: 15, z: 0};
    const scene = {mapname: 'castle', mapData: {mapDisplayName: 'Royal Castle'},
      player: {container: {rexChess: {tileXYZ: tile}}}, cameras: {main: {zoom: 0.95}}};
    const location = captureIssueLocation(scene, {version: 'abc123', art: 'hd', fog: 'soft',
      width: 852, height: 393, effects: {fire: false}, secret: 'not shared'});
    tile.x = 28;
    const report = formatIssueReport(location, 'Plain hallway west');
    assert.ok(report.includes('Royal Castle (castle)'));
    assert.ok(report.includes('x=27, y=15'));
    assert.ok(report.includes('fire: off'));
    assert.ok(report.includes('Plain hallway west'));
    assert.notOk(report.includes('not shared'));
    assert.strictEqual(location.zoom, '0.95');
  });
  test('requires a live mapped tile', function(assert) {
    assert.strictEqual(captureIssueLocation(null), null);
    assert.strictEqual(captureIssueLocation({mapname: 'castle'}), null);
  });
});
