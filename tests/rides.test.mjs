// The newer vehicles, each doing the one thing it is for, and a check that nothing on a map is missing its art or sound.
import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/js/shared/world.js';
import { B, VEHICLES, WEAPONS } from '../public/js/shared/defs.js';
import { G, PROPS } from '../public/js/shared/map.js';
import { buildMap, MAPS, MAP_NAMES, BIG_IDS, MISSIONS } from '../public/js/shared/maps.js';
import { hyp } from '../public/js/shared/util.js';

/** A flat empty field with two people on it. */
function field(map = 'canyon') {
  const w = new World({ map, mode: 'signal', squad: 1, skill: 1, seed: 3 }),
    me = w.addPlayer({ name: 'me', team: 0, kit: 'vanguard' }),
    foe = w.addPlayer({ name: 'foe', team: 1, kit: 'heavy' });
  for (let i = 0; i < 60; i++) w.step();
  const M = w.map;
  for (let y = 40; y < 81; y++)
    for (let x = 40; x < 81; x++) {
      const k = M.idx(x, y);
      M.clearCell(k);
      M.mesa[k] = 0;
      M.solid[k] = 0;
      M.ground[k] = G.SAND;
    }
  w.nav.dirty = true;
  w.vehicles.length = 0;
  w.vById.clear();
  const go = (t, inp = {}) => {
    for (let i = 0; i < t * 30; i++) {
      const s = w.lead(me);
      Object.assign(
        me.inp,
        { mx: 0, my: 0, b: 0, ax: (s?.x || 0) + 9, ay: s?.y || 0 },
        typeof inp === 'function' ? inp(i) : inp,
      );
      w.step();
      w.events.length = 0;
    }
  };
  const ride = (type, x, y) => {
    const s = w.lead(me);
    s.x = x;
    s.y = y;
    const v = w.spawnVehicle(type, x, y, 0, 0);
    w.enter(s, v);
    return v;
  };
  const put = (x, y) => {
    const s = w.lead(foe);
    s.x = x;
    s.y = y;
    s.safe = 0;
    return s;
  };
  return { w, me, foe, go, ride, put };
}

test('a Bounce jumps a wall and lands on people', () => {
  const { w, go, ride, put } = field(),
    v = ride('bounce', 46, 60),
    wall = [];
  for (let y = 50; y < 71; y++) wall.push(w.map.put('wall', 60, y, { force: true }));
  go(1, { mx: 1 });
  go(1.3, () => ({ mx: 1, b: v.x > 54 ? B.GADGET : 0 }));
  assert.ok(v.x > 62, 'over the wall, at ' + v.x.toFixed(1));
  assert.ok(
    wall.every((id) => !w.map.props[id].gone),
    'and the wall still stands',
  );
  go(2);
  const s = put(v.x + 1.8, v.y + 1.2),
    hp = s.hp;
  go(1, { b: B.GADGET });
  assert.ok(s.hp < hp - 15 || !w.byId.has(s.id), 'landing hurts');
});

test('a Vinyl Press goes through walls and is soft behind', () => {
  const { w, go, ride } = field(),
    v = ride('press', 50, 60),
    wall = [];
  for (let y = 55; y < 66; y++) wall.push(w.map.put('wall', 58, y, { force: true }));
  go(4, { mx: 1 });
  assert.ok(v.x > 62, 'through, at ' + v.x.toFixed(1));
  assert.ok(wall.some((id) => w.map.props[id].gone));
  assert.ok(w.side(v, v.x + 9, v.y) < 0.6 && w.side(v, v.x - 9, v.y) > 1.3);
  const slab = w.spawnVehicle('slab', 50, 50, 0, 0);
  assert.ok(w.side(slab, 60, 50) < w.side(slab, 40, 50), 'a Slab too');
});

test('a Swan honks people away and is slow on land', () => {
  const { w, go, ride, put } = field(),
    v = ride('swan', 50, 60),
    s = put(57, 60);
  go(0.4, { b: B.ALT });
  assert.ok(s.x > 58.5, 'pushed to ' + s.x.toFixed(1));
  go(2, { mx: -1 });
  const land = hyp(v.vx, v.vy);
  assert.ok(land < VEHICLES.swan.speed * 0.6);
  for (let y = 45; y < 76; y++) for (let x = 41; x < 80; x++) w.map.ground[w.map.idx(x, y)] = G.DEEP;
  v.x = 45;
  v.y = 60;
  go(1.6, { mx: 1 });
  assert.ok(hyp(v.vx, v.vy) > land * 1.6, 'quick on water');
});

test('a Soft Serve looks after friends and chills everyone else', () => {
  const { w, go, ride, put } = field();
  ride('softserve', 50, 60);
  const s = put(58, 60);
  go(0.5, { b: B.FIRE });
  assert.ok(s.cold > 1, 'cold');
  const pal = w.addSoldier({ team: 0, kit: 'patch', x: 52, y: 63 }),
    car = w.spawnVehicle('buggy', 50, 66, 0, 0);
  pal.hp = 40;
  car.hp = 100;
  go(4);
  assert.ok(pal.hp > 60, 'mended');
  assert.ok(car.hp > 130, 'patched up');
});

test('a Light Show gives away whoever is near it', () => {
  const { go, ride, put } = field(),
    v = ride('lights', 50, 60),
    s = put(60, 72);
  s.spot = 0;
  go(1);
  assert.ok(s.spot > 0);
  assert.ok(hyp(v.x - s.x, v.y - s.y) < VEHICLES.lights.scan);
});

test('a Skywriter never stops, never leaves the map and drops things', () => {
  const { w, go, ride } = field('mile'),
    v = ride('skywriter', 60, 70);
  go(2.5, { mx: 1 });
  let slow = 99,
    edge = 99,
    bombs = 0,
    smoke = 0;
  go(35, (i) => {
    slow = Math.min(slow, hyp(v.vx, v.vy));
    edge = Math.min(edge, v.x, v.y, w.map.w - v.x, w.map.h - v.y);
    bombs += w.projs.some((p) => p.w === 'bomb') ? 1 : 0;
    smoke += w.deploys.some((d) => d.type === 'smoke') ? 1 : 0;
    const a = Math.floor(i / 240) * 1.9;
    return { mx: Math.cos(a), my: Math.sin(a), b: B.ALT | (i % 90 < 8 ? B.GADGET : 0) };
  });
  assert.ok(w.vById.has(v.id), 'still flying');
  assert.ok(slow > 5, 'slowest ' + slow.toFixed(1));
  assert.ok(edge > 1.5, 'nearest to the edge ' + edge.toFixed(1));
  assert.ok(bombs > 0 && smoke > 0);
});

test('a Night Tram keeps to its line and will not be shoved', () => {
  for (const id of BIG_IDS)
    for (const p of buildMap(id).pads.filter((q) => q.type === 'tram')) {
      const m = buildMap(id),
        q = m.railNear(p.x, p.y);
      assert.ok(q && q.d < 1.5, `${id}: tram pad is ${q?.d.toFixed(1)} from the line`);
    }
  const { w, me, go } = field('aurora');
  const s = w.lead(me),
    P = w.map.pads.find((p) => p.type === 'tram' && p.team === 0),
    v = w.spawnVehicle('tram', P.x, P.y, P.ang, 0),
    r = w.map.railNear(P.x, P.y).r;
  s.x = P.x;
  s.y = P.y + 2;
  w.enter(s, v);
  let off = 0,
    far = 0;
  for (let i = 0; i < 40; i++) {
    const a = v.ang;
    go(0.5, { mx: Math.cos(a), my: Math.sin(a) });
    const q = w.map.railNear(v.x, v.y);
    off = Math.max(off, q.d);
    far = Math.max(far, hyp(v.x - P.x, v.y - P.y));
  }
  assert.ok(off < 0.3, 'off the line by ' + off.toFixed(2));
  assert.ok(far > 60, `got ${far.toFixed(0)} away on a line of ${r.len.toFixed(0)}`);
});

test('nothing on a map is missing its art or its sound', async () => {
  const { vehicle, scenery, landmark, THEMES } = await import('../public/js/client/models.js'),
    { SOUNDS, MOODS } = await import('../public/js/client/audio.js');
  for (const k in VEHICLES) assert.ok(vehicle[k]?.hull, 'model for ' + k);
  for (const k in WEAPONS) if (WEAPONS[k].snd) assert.ok(SOUNDS[WEAPONS[k].snd], `sound ${WEAPONS[k].snd} for ${k}`);
  for (const id of [...Object.keys(MAPS), ...MISSIONS.map((_, i) => 'op:' + i)]) {
    const m = buildMap(id),
      th = THEMES[m.theme];
    assert.ok(th, `${id}: theme ${m.theme}`);
    const art = scenery(th);
    for (const t of new Set(m.props.map((p) => p.t))) assert.ok(art[t] && PROPS[t], `${id}: ${t}`);
    for (const d of m.decor) assert.ok(landmark[d.t] || d.t === 'wheel' || d.t === 'grid', `${id}: ${d.t}`);
    if (MAPS[id]) {
      assert.ok(MOODS[id], 'music for ' + id);
      assert.ok(MAP_NAMES[id]);
    }
    for (const p of m.pads) assert.ok(VEHICLES[p.type], p.type);
  }
});

test('every battle map parks something new, and no parking space is blocked', () => {
  const NEW = ['bounce', 'softserve', 'lights', 'press', 'swan', 'skywriter', 'tram'],
    seen = new Set();
  for (const id of Object.keys(MAPS)) {
    const m = buildMap(id),
      here = m.pads.filter((p) => NEW.includes(p.type));
    assert.ok(here.length >= 2, id);
    for (const p of here) seen.add(p.type);
    for (const p of m.pads)
      assert.ok(
        !m.at(p.x, p.y) && (m.groundAt(p.x, p.y) !== G.DEEP || VEHICLES[p.type].swims || VEHICLES[p.type].air),
        `${id}: ${p.type} at ${p.x},${p.y}`,
      );
  }
  assert.equal(seen.size, NEW.length);
});
