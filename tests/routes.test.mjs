import test from 'node:test';
import assert from 'node:assert/strict';
import { G, ROUTE, ENTRY, GameMap } from '../public/js/shared/map.js';
import { buildMap, MAPS, MISSIONS } from '../public/js/shared/maps.js';
import { doorways } from '../public/js/client/mapart.js';
import { VEHICLES } from '../public/js/shared/defs.js';

const maps = [...Object.keys(MAPS), ...MISSIONS.map((_, i) => 'op:' + i)];

test('roads, trails, boardwalks, doorways and rail beds stay clear across all maps and operations', () => {
  for (const id of maps) {
    const m = buildMap(id);
    // Test original footprints, including cells since paved over by a floor or cleared by a pad.
    for (let k = 0; k < m.keep.length; k++) {
      if (!(m.keep[k] & (ROUTE | ENTRY))) continue;
      const where = id + ' at ' + (k % m.w) + ',' + Math.floor(k / m.w);
      assert.equal(m.solid[k], 0, where);
      assert.equal(m.mesa[k], 0, where);
      assert.notEqual(m.ground[k], G.DEEP, where);
    }
    for (const b of m.buildings)
      for (let y = b.y; y < b.y + b.h; y++)
        for (let x = b.x; x < b.x + b.w; x++)
          assert.equal(m.keep[m.idx(x, y)] & ROUTE, 0, id + ' building at ' + x + ',' + y);
    for (const pad of m.pads) {
      const v = VEHICLES[pad.type];
      // Aircraft use runways and trams start on their rails.
      if (v.drive === 'air' || v.drive === 'rail') continue;
      const r = v.len / 2;
      for (let y = Math.floor(pad.y - r); y < pad.y + r; y++)
        for (let x = Math.floor(pad.x - r); x < pad.x + r; x++) {
          if (Math.hypot(x + 0.5 - pad.x, y + 0.5 - pad.y) > r) continue;
          const k = m.idx(x, y);
          const where = id + ' ' + pad.type + ' at ' + x + ',' + y;
          assert.equal(m.keep[k] & (ROUTE | ENTRY), 0, where);
          assert.equal(m.solid[k], 0, where);
          if (v.drive !== 'hover') assert.notEqual(m.ground[k], G.DEEP, where);
        }
    }
  }
});

test('lane protection survives pad reservations and only affects authored cover', () => {
  const m = new GameMap({ w: 32, h: 32, seed: 1, sym: true });
  m.road(
    [
      [4, 8],
      [16, 8],
    ],
    4,
  );
  m.reserve(9, 8, 4);
  for (const [x, y] of [
    [9, 8],
    [22, 23],
  ])
    assert.ok(m.keep[m.idx(x, y)] & ROUTE);
  assert.equal(m.put('wreck', 8, 5, { force: true, offRoute: true }), -1);
  assert.ok(m.put('sandbag', 9, 8, { force: true }) >= 0);
});

test('every battle tower and both bases connect on foot before any cover is destroyed', () => {
  for (const id of Object.keys(MAPS)) {
    const m = buildMap(id);
    const start = m.bases[0];
    const seen = new Set([m.idx(start.x, start.y)]);
    for (const k of seen) {
      for (const next of [k - m.w, k + m.w, k - 1, k + 1]) {
        if (m.inside(next % m.w, Math.floor(next / m.w)) && !m.solid[next] && m.ground[next] !== G.DEEP) seen.add(next);
      }
    }
    for (const goal of [...m.bases, ...m.towers]) {
      assert.ok(seen.has(m.idx(goal.x, goal.y)), id + ' at ' + goal.x + ',' + goal.y);
    }
  }
});

test('each entrance arrow points to its marked threshold on all maps', () => {
  for (const id of maps) {
    const m = buildMap(id);
    const marked = new Set();
    for (const { x, y, dx, dy } of doorways(m)) {
      for (const step of [-0.5, 0.5])
        for (const side of [-0.5, 0.5]) {
          const k = m.idx(x + dx * step + dy * side, y + dy * step + dx * side);
          assert.ok(m.keep[k] & ENTRY, id + ' incorrect entrance at ' + x + ',' + y);
          marked.add(k);
        }
    }
    assert.equal(marked.size, m.keep.filter((k) => k & ENTRY).length, id);
  }
});
