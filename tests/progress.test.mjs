import test from 'node:test';
import assert from 'node:assert/strict';
import {
  bank,
  blankCareer,
  readCareer,
  levelOf,
  classLevel,
  allowed,
  isOpen,
  perkOpen,
  itemOf,
  MEDALS,
  OPENS,
  SLOTS,
  TOP,
  CLASS_TOP,
} from '../public/js/shared/progress.js';
import { Career, cleanMates } from '../public/js/client/career.js';
import { KITS, KIT_IDS, PERK_IDS, PERKS, AWARDS, GADGETS, WEAPONS } from '../public/js/shared/defs.js';
import { World } from '../public/js/shared/world.js';
import { Host } from '../public/js/shared/host.js';

const shelf = (start = {}) => {
  const m = new Map(Object.entries(start).map(([k, v]) => [k, JSON.stringify(v)]));
  return {
    m,
    get: (k) => (m.has(k) ? JSON.parse(m.get(k)) : null),
    set: (k, v) => m.set(k, JSON.stringify(v)),
    drop: (k) => m.delete(k),
  };
};
const rec = (o = {}) => ({
  xp: 5000,
  cx: { vanguard: 4000, patch: 1000 },
  n: { kill: 20, mate: 30, capture: 3 },
  px: { kill: 2600, mate: 1800, capture: 600 },
  w: { carbine: 18 },
  v: { slab: 2 },
  tk: { vanguard: 300, patch: 130 },
  tv: { slab: 200 },
  k: 50,
  mk: 30,
  d: 4,
  best: 11,
  far: 46,
  t: 430,
  sh: 400,
  hi: 120,
  heal: 300,
  repair: 0,
  ...o,
});

test('levels climb, stop at the top and never go wrong', () => {
  assert.equal(levelOf(0).lv, 1);
  assert.equal(levelOf(-5).lv, 1);
  assert.equal(levelOf(NaN).lv, 1);
  assert.equal(levelOf(1e12).lv, TOP);
  assert.equal(levelOf(1e12).part, 1);
  assert.equal(classLevel(1e12).lv, CLASS_TOP);
  let last = 0;
  for (let xp = 0; xp < 9e5; xp += 700) {
    const l = levelOf(xp);
    assert.ok(l.lv >= last && l.part >= 0 && l.part <= 1 && l.title);
    last = l.lv;
  }
  assert.equal(last, TOP, 'the top can be reached');
});

test('every class has something to unlock, and the first of each is free', () => {
  const c = blankCareer();
  for (const k of KIT_IDS)
    for (const [slot, at] of Object.entries(OPENS)) {
      assert.equal(KITS[k][SLOTS[slot]].length, at.length, `${k} ${slot}`);
      at.forEach((lv, i) => {
        const it = itemOf(k, slot, i);
        assert.ok(it?.name, `${k} ${slot} ${i}`);
        if (slot !== 'gun') assert.ok(it.blurb, it.name);
        assert.equal(isOpen(c, k, slot, i), i === 0);
        assert.ok(lv <= CLASS_TOP);
      });
    }
  for (const id of PERK_IDS) {
    assert.ok(PERKS[id].lv <= TOP);
    assert.equal(perkOpen(c, id), PERKS[id].lv === 1);
  }
  assert.deepEqual(allowed(c, 'heavy', { gun: 2, alt: 1, gad: 1, perk: 'royalties' }), {
    gun: 0,
    alt: 0,
    gad: 0,
    perk: '',
  });
  c.cx.heavy = 1e6;
  c.xp = 1e6;
  assert.deepEqual(allowed(c, 'heavy', { gun: 2, alt: 1, gad: 1, perk: 'royalties' }), {
    gun: 2,
    alt: 1,
    gad: 1,
    perk: 'royalties',
  });
  assert.deepEqual(allowed(c, 'heavy', { gun: 9, alt: '__proto__', gad: -1, perk: 'constructor' }), {
    gun: 0,
    alt: 0,
    gad: 0,
    perk: '',
  });
});

test('a match is added up once and the sums agree', () => {
  const c = blankCareer(),
    r = bank(c, rec(), { mode: 'spectrum', map: 'mile', won: true, done: true, skill: 2 });
  assert.equal(r.base, 5000);
  assert.equal(r.win, 1250);
  assert.equal(r.total, r.base + r.win + r.hard);
  assert.equal(c.xp, r.total);
  assert.equal(
    r.lines.reduce((a, l) => a + l.xp, 0),
    r.base,
  );
  assert.equal(c.cx.vanguard + c.cx.patch, r.total);
  assert.equal(c.k, 20, 'your own takedowns');
  assert.equal(c.mk, 30, 'and the squad\u2019s');
  assert.deepEqual(c.modes.spectrum, [1, 1]);
  for (const id of ['first', 'streak', 'far']) assert.ok(c.medals[id], id);
  assert.equal(r.medals.length, 3);
  assert.ok(r.opened.some((o) => o.kit === 'vanguard' && o.slot === 'gun'));
  const again = bank(c, rec(), { mode: 'spectrum', done: true, won: false });
  assert.ok(
    again.medals.every((m) => !r.medals.includes(m)),
    'medals come once',
  );
  assert.deepEqual(
    again.medals.map((m) => m.id),
    ['gold'],
    '50 and 50 makes 100',
  );
  assert.equal(again.win, 0);
  assert.equal(c.games, 2);
  assert.equal(c.wins, 1);
  for (let i = 0; i < 20; i++) bank(c, rec(), { done: true });
  assert.equal(c.log.length, 12);
  const q = blankCareer();
  bank(q, rec(), { done: false, won: true });
  assert.equal(q.xp, 5000, 'leaving early keeps what you earned, without the win');
  assert.equal(q.games, 0);
  for (const m of MEDALS) assert.equal(typeof m.at(blankCareer()), 'number', m.id);
});

test('a damaged save still opens', () => {
  for (const s of [null, 5, 'x', [], { xp: 'lots', cx: 7, n: [1], log: 'no', modes: { a: 1 }, k: -4 }]) {
    const c = readCareer(s);
    assert.equal(c.xp, 0);
    assert.equal(c.k, 0);
    assert.deepEqual(Object.keys(c).sort(), Object.keys(blankCareer()).sort());
    bank(c, rec(), { done: true });
    assert.ok(c.xp > 0);
  }
  assert.deepEqual(
    readCareer(JSON.parse(JSON.stringify(readCareer({ xp: 900, cx: { patch: 40 }, k: 3 })))),
    readCareer({ xp: 900, cx: { patch: 40 }, k: 3 }),
  );
  assert.deepEqual(cleanMates(['patch', 'constructor']), ['patch', '', '']);
});

test('closing the page halfway keeps what was earned, once', () => {
  const s = shelf(),
    a = new Career(s);
  a.begin({ mode: 'signal', skill: 1 });
  a.note(rec({ xp: 10 }));
  a.note(rec());
  a.write(true);
  const b = new Career(s);
  assert.equal(b.c.xp, 5000);
  assert.equal(b.c.games, 0);
  assert.equal(new Career(s).c.xp, 5000, 'not again on the next visit');
  b.begin({ mode: 'signal', skill: 1 });
  b.note(rec());
  const tab = new Career(s);
  assert.equal(tab.c.xp, 5000, 'a match still being played in another tab is left alone');
  tab.begin({});
  tab.note(rec({ xp: 700, cx: {}, px: {} }));
  assert.equal(b.end({ won: true, done: true }).total, 6250);
  assert.equal(b.end({ won: true, done: true }), null, 'one match, one entry');
  assert.equal(new Career(s).c.xp, 11250);
  assert.equal(tab.end().total, 700);
  assert.equal(new Career(s).c.xp, 11950, 'two tabs add up');
  b.read();
  b.begin({});
  assert.equal(b.end(), null, 'nothing happened, nothing written');
});

test('the match keeps honest books', () => {
  const h = new Host({ mode: 'spectrum', map: 'mile', size: 32, squad: 4, seed: 5, skill: 2 }),
    w = h.world;
  for (let i = 0; i < 30 * 75; i++) {
    h.step();
    h.queue.length = 0;
  }
  let some = 0;
  for (const p of w.players.values()) {
    const s = p.st,
      sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(sum(s.px) - s.xp) < 1e-6, 'awards add up to the total');
    assert.ok(Math.abs(sum(s.cx) - s.xp) < 1e-6, 'and so do the classes');
    assert.equal(s.k, p.kills);
    assert.equal((s.n.kill || 0) + (s.n.mate || 0), s.k);
    assert.equal(s.mk, s.n.mate || 0);
    for (const k in s.n) assert.ok(AWARDS[k], k);
    for (const k in s.w) assert.ok(WEAPONS[k], k);
    some += s.xp;
  }
  assert.ok(some > 3000, 'people earned things');
});

test('perks and gadgets do what they say', () => {
  const make = (lo, kit = 'vanguard') => {
    const w = new World({ map: 'canyon', mode: 'signal', squad: 1, seed: 3 }),
      p = w.addPlayer({ name: 'a', team: 0, kit, lo });
    for (let i = 0; i < 90; i++) w.step();
    return { w, p, s: w.lead(p) };
  };
  const go = (perk) => {
    const { w, p, s } = make({ perk });
    const x0 = s.x,
      y0 = s.y;
    p.inp.mx = 0.6;
    p.inp.my = -0.2;
    for (let i = 0; i < 20; i++) w.step();
    return Math.hypot(s.x - x0, s.y - y0);
  };
  assert.ok(go('hightops') > go('') * 1.02, 'faster shoes');
  const blast = (perk) => {
    const { w, s } = make({ perk });
    s.safe = 0;
    const hp = s.hp;
    w.explode(s.x + 1.5, s.y, 'frag', { pid: -5, team: 1 });
    return hp - s.hp;
  };
  assert.ok(blast('pads') < blast('') && blast('pads') > 0, 'shoulder pads');
  assert.equal(make({ perk: 'fanny' }).s.alt, make({}).s.alt + 1);
  for (const [kit, gad, name] of [
    ['vanguard', 1, 'stim'],
    ['drifter', 1, 'cloak'],
  ]) {
    const { w, p, s } = make({ gad }, kit);
    assert.equal(s.gad, name);
    s.hp = 40;
    s.en = 10;
    p.inp.b = 32;
    for (let i = 0; i < 4; i++) w.step();
    if (name === 'stim') assert.ok(s.hp > 80 && s.en > 90);
    else assert.ok(s.cloak > 6);
    assert.ok(s.gcd > GADGETS[name].cd - 1);
  }
});
