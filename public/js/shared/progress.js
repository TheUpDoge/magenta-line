// Experience, levels, unlocks, medals and the career they add up to. No screen, no storage: the page
// keeps the record (see client/career.js) and the tests check the sums.
import { AWARDS, KITS, KIT_IDS, PERKS, PERK_IDS, WEAPONS, GADGETS, SKILLS } from './defs.js';

export const TOP = 50,
  CLASS_TOP = 20;
/* A bot that plays a whole 64 v 64 battle earns 11,000 to 23,000. */
const cost = (n) => 2000 + 600 * (n - 1),
  classCost = (n) => 1200 + 400 * (n - 1);
const climb = (xp, price, top) => {
  let lv = 1,
    left = Math.max(0, Math.floor(+xp || 0));
  while (lv < top && left >= price(lv)) left -= price(lv++);
  const need = lv < top ? price(lv) : 0;
  return { lv, into: need ? left : 0, need, part: need ? left / need : 1 };
};
const TITLES = [
  [1, 'Bedroom Act'],
  [3, 'Open Mic'],
  [6, 'Garage Band'],
  [9, 'Opening Act'],
  [13, 'Club Night'],
  [17, 'Local Radio'],
  [21, 'Touring Act'],
  [26, 'Top Forty'],
  [31, 'Gold Record'],
  [36, 'Platinum'],
  [41, 'Headliner'],
  [46, 'Stadium Act'],
  [50, 'Legend of the Coast'],
];
export const titleOf = (lv) => TITLES.findLast(([n]) => lv >= n)?.[1] || TITLES[0][1];
/** Where that much experience puts you: { lv, into, need, part, title }. */
export const levelOf = (xp) => {
  const l = climb(xp, cost, TOP);
  return { ...l, title: titleOf(l.lv) };
};
export const classLevel = (xp) => climb(xp, classCost, CLASS_TOP);

/** Class level that opens each choice of gun, throwable and gadget. */
export const OPENS = { gun: [1, 3, 8], alt: [1, 5], gad: [1, 6] };
export const SLOTS = { gun: 'guns', alt: 'alts', gad: 'gads' };
export const itemOf = (kit, slot, i) => {
  const id = KITS[kit][SLOTS[slot]][i];
  return slot === 'gad' ? GADGETS[id] : WEAPONS[id];
};
export const isOpen = (c, kit, slot, i) => (OPENS[slot][i] ?? 99) <= classLevel(c.cx[kit]).lv;
export const perkOpen = (c, id) => !!PERKS[id] && PERKS[id].lv <= levelOf(c.xp).lv;
/** The loadout this career may really take out: anything still locked falls back to the standard issue. */
export function allowed(c, kit, lo = {}) {
  const o = {};
  for (const s of Object.keys(OPENS))
    o[s] = Number.isInteger(lo[s]) && KITS[kit][SLOTS[s]][lo[s]] && isOpen(c, kit, s, lo[s]) ? lo[s] : 0;
  o.perk = perkOpen(c, lo.perk) ? lo.perk : '';
  return o;
}

const sum = (o, keys) => keys.reduce((a, k) => a + (o[k] || 0), 0);
export const MEDALS = [
  { id: 'first', name: 'First Pressing', blurb: 'Finish a battle', goal: 1, at: (c) => c.games },
  { id: 'gold', name: 'Gold Disc', blurb: '100 takedowns by you or your squad', goal: 100, at: (c) => c.k + c.mk },
  {
    id: 'platinum',
    name: 'Platinum Disc',
    blurb: '1,000 takedowns by you or your squad',
    goal: 1000,
    at: (c) => c.k + c.mk,
  },
  {
    id: 'streak',
    name: 'Extended Mix',
    blurb: '10 takedowns in a row without going down',
    goal: 10,
    at: (c) => c.best,
  },
  { id: 'far', name: 'Long-Distance Call', blurb: 'A takedown from 45 metres', goal: 45, at: (c) => c.far },
  { id: 'towers', name: 'Signal Keeper', blurb: 'Take 25 towers', goal: 25, at: (c) => c.n.capture || 0 },
  {
    id: 'onair',
    name: 'Drive Time',
    blurb: 'Take or hold the tower on the air 20 times',
    goal: 20,
    at: (c) => c.n.onair || 0,
  },
  { id: 'scrap', name: 'Scrap Dealer', blurb: 'Destroy 25 vehicles', goal: 25, at: (c) => c.n.wreck || 0 },
  {
    id: 'driver',
    name: 'Cruise Control',
    blurb: '30 minutes at the wheel or in the back',
    goal: 1800,
    unit: 's',
    at: (c) => sum(c.tv, Object.keys(c.tv)),
  },
  {
    id: 'pilot',
    name: 'Frequent Flyer',
    blurb: '10 minutes in anything that flies',
    goal: 600,
    unit: 's',
    at: (c) => sum(c.tv, ['dragonfly', 'strutter', 'blimp', 'skywriter']),
  },
  { id: 'medic', name: 'Bedside Manner', blurb: 'Heal 5,000 health', goal: 5000, at: (c) => c.heal },
  { id: 'pit', name: 'Pit Crew', blurb: 'Repair 10,000 points of vehicle', goal: 10000, at: (c) => c.repair },
  {
    id: 'mixtape',
    name: 'Mixtape',
    blurb: 'Play two minutes as every class',
    goal: KIT_IDS.length,
    at: (c) => KIT_IDS.filter((k) => (c.tk[k] || 0) >= 120).length,
  },
  { id: 'wins', name: 'Encore, Encore', blurb: 'Win 25 battles', goal: 25, at: (c) => c.wins },
  {
    id: 'stadium',
    name: 'Stadium Tour',
    blurb: 'Finish 10 Full Spectrum battles',
    goal: 10,
    at: (c) => c.modes.spectrum?.[0] || 0,
  },
  { id: 'ops', name: 'Open Air', blurb: 'Clear all eight operations', goal: 8, at: (c) => c.ops },
];

export const blankCareer = () => ({
  v: 1,
  xp: 0,
  cx: {},
  n: {},
  w: {},
  ride: {},
  tk: {},
  tv: {},
  k: 0,
  mk: 0,
  d: 0,
  best: 0,
  far: 0,
  t: 0,
  sh: 0,
  hi: 0,
  heal: 0,
  repair: 0,
  games: 0,
  wins: 0,
  ops: 0,
  modes: {},
  medals: {},
  log: [],
});
const num = (v) => (Number.isFinite(+v) ? Math.max(0, +v) : 0),
  bag = (o) =>
    Object.fromEntries(
      Object.entries(o && typeof o === 'object' && !Array.isArray(o) ? o : {}).map(([k, v]) => [k, num(v)]),
    );
/** Read a saved career, whatever version or damage it comes with. */
export function readCareer(s) {
  const c = blankCareer();
  if (!s || typeof s !== 'object') return c;
  for (const k in c) if (k !== 'v' && typeof c[k] === 'number') c[k] = num(s[k]);
  for (const k of ['cx', 'n', 'w', 'ride', 'tk', 'tv', 'medals']) c[k] = bag(s[k]);
  if (s.modes && typeof s.modes === 'object')
    for (const [k, v] of Object.entries(s.modes)) if (Array.isArray(v)) c.modes[k] = [num(v[0]), num(v[1])];
  if (Array.isArray(s.log)) c.log = s.log.filter((l) => l && typeof l === 'object').slice(0, 12);
  return c;
}
const add = (to, from) => {
  for (const [k, v] of Object.entries(from || {})) to[k] = (to[k] || 0) + num(v);
};

export const WIN = 0.25,
  HARD = [0.8, 1, 1.2, 1.4];
/** Add one match to a career. rec is the record the match kept (World.blankStats), info says how it went.
    The match counts every takedown in k and the squad's share in mk; a career keeps the two apart.
    Changes c, and returns what to show: { base, win, hard, total, lines, from, to, classes, opened, medals }. */
export function bank(
  c,
  rec,
  { mode = 'signal', map = '', won = false, done = false, skill = 1, ops = c.ops, when = Date.now() } = {},
) {
  const R = rec || {},
    base = Math.round(num(R.xp)),
    win = done && won ? Math.round(base * WIN) : 0,
    hard = Math.round((base + win) * ((HARD[skill] ?? 1) - 1)),
    total = base + win + hard,
    k = base ? total / base : 1;
  const from = levelOf(c.xp),
    was = Object.fromEntries(KIT_IDS.map((id) => [id, classLevel(c.cx[id]).lv]));
  c.xp += total;
  for (const [id, v] of Object.entries(R.cx || {})) if (KITS[id]) c.cx[id] = Math.round((c.cx[id] || 0) + num(v) * k);
  add(c.n, R.n);
  add(c.w, R.w);
  add(c.ride, R.v);
  add(c.tk, R.tk);
  add(c.tv, R.tv);
  c.k += Math.max(0, num(R.k) - num(R.mk));
  for (const q of ['mk', 'd', 't', 'sh', 'hi', 'heal', 'repair']) c[q] += num(R[q]);
  c.best = Math.max(c.best, num(R.best));
  c.far = Math.max(c.far, num(R.far));
  c.ops = Math.max(c.ops, num(ops));
  if (done) {
    c.games += 1;
    if (won) c.wins += 1;
    const m = (c.modes[mode] ||= [0, 0]);
    m[0] += 1;
    if (won) m[1] += 1;
  }
  const to = levelOf(c.xp),
    opened = [],
    classes = [];
  for (let l = from.lv + 1; l <= to.lv; l++)
    for (const id of PERK_IDS) if (PERKS[id].lv === l) opened.push({ kind: 'Perk', name: PERKS[id].name });
  for (const id of KIT_IDS) {
    const l = classLevel(c.cx[id]);
    if (R.cx?.[id]) classes.push({ kit: id, was: was[id], ...l, xp: Math.round(num(R.cx[id]) * k) });
    for (const [slot, at] of Object.entries(OPENS))
      at.forEach((need, i) => {
        if (need > was[id] && need <= l.lv)
          opened.push({ kind: KITS[id].name, name: itemOf(id, slot, i).name, kit: id, slot, i });
      });
  }
  const medals = MEDALS.filter((m) => !c.medals[m.id] && m.at(c) >= m.goal);
  for (const m of medals) c.medals[m.id] = when;
  const lines = Object.entries(R.px || {})
    .filter(([key, xp]) => AWARDS[key] && xp > 0)
    .map(([key, xp]) => ({ key, name: AWARDS[key][0], n: Math.round(R.n?.[key] || 1), xp: Math.round(xp) }))
    .sort((a, b) => b.xp - a.xp);
  if (total || done) {
    c.log.unshift({
      mode,
      map,
      won: !!won,
      done: !!done,
      xp: total,
      k: Math.round(Math.max(0, num(R.k) - num(R.mk))),
      mk: Math.round(num(R.mk)),
      d: Math.round(num(R.d)),
      when,
    });
    c.log.length = Math.min(c.log.length, 12);
  }
  return { base, win, hard, total, lines, from, to, classes, opened, medals, skill: SKILLS[skill]?.name || '' };
}
