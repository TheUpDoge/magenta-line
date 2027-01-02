import test from 'node:test';
import assert from 'node:assert/strict';
import { buildMap } from '../public/js/shared/maps.js';
import { moveVehicle, moveSoldier } from '../public/js/shared/move.js';

// Exercise ordinary ground movement on a long marked road, not combat.
test('a scout can drive the repaired Magenta Mile road', () => {
  const map = buildMap('mile');
  const segments = map.roads.flatMap(({ pts }) => pts.slice(1).map((b, i) => [pts[i], b]));
  segments.sort(([a, b], [c, d]) => Math.hypot(d[0] - c[0], d[1] - c[1]) - Math.hypot(b[0] - a[0], b[1] - a[1]));
  const [a, b] = segments[0],
    dx = b[0] - a[0],
    dy = b[1] - a[1],
    len = Math.hypot(dx, dy);
  const start = [a[0] + dx * 0.25, a[1] + dy * 0.25],
    end = [a[0] + dx * 0.75, a[1] + dy * 0.75];
  const v = {
    type: 'buggy',
    x: start[0],
    y: start[1],
    ang: Math.atan2(dy, dx),
    tur: 0,
    vx: 0,
    vy: 0,
    alt: 0,
    stun: 0,
    crewed: true,
    hop: 0,
    rest: 0,
  };
  for (let tick = 0; tick < 2400; tick++) {
    const x = end[0] - v.x,
      y = end[1] - v.y,
      dist = Math.hypot(x, y);
    if (dist < 2.5) return;
    moveVehicle(map, v, { mx: x / dist, my: y / dist, ax: v.x + 1, ay: v.y, b: 0 }, 1 / 30);
  }
  assert.fail('Road drive stalled at ' + v.x.toFixed(1) + ',' + v.y.toFixed(1));
});

test('both Galleria side entrances can be walked through', () => {
  const map = buildMap('mall'),
    b = map.buildings.find((x) => x.sign === 'GALLERIA');
  const y = b.y + b.h / 2;
  for (const [start, end] of [
    [b.x - 5, b.x + 3],
    [b.x + b.w + 5, b.x + b.w - 3],
  ]) {
    const s = { kit: 'vanguard', x: start, y, vx: 0, vy: 0, stun: 0, cold: 0, jet: 0, fling: 0, en: 100 };
    for (let tick = 0; tick < 240; tick++) {
      if (Math.abs(s.x - end) < 0.65) break;
      moveSoldier(map, s, { mx: Math.sign(end - s.x), my: 0, b: 0 }, 1 / 30);
    }
    assert.ok(
      Math.abs(s.x - end) < 0.65,
      'Blocked entrance from ' + start + ' at ' + s.x.toFixed(2) + ',' + s.y.toFixed(2),
    );
  }
});
