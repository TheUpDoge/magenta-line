// Runs one match and talks to its players. A connection is anything with send(bytes or object):
// a WebSocket on the server, a function call when you play alone, a room channel in a shared page.
import { World } from './world.js';
import { encodeSnap, hears, pack, selfState } from './protocol.js';
import { clamp } from './util.js';
import { TICK, BOT_NAMES, CALLSIGNS, KIT_IDS, KITS, PERK_IDS, MODES } from './defs.js';
import { mapsFor, MISSIONS } from './maps.js';

export const cleanName = (n, d = 'Trooper') =>
  String(n ?? '')
    .replace(/[^\p{L}\p{N} _.\-!?]/gu, '')
    .trim()
    .slice(0, 14) || d;
const num = (v, a, b, d) => (Number.isFinite(+v) ? clamp(Math.round(+v), a, b) : d);

export function cleanOpts(o = {}) {
  const mode = MODES[o.mode] ? o.mode : 'signal',
    mission = num(o.mission, 0, MISSIONS.length - 1, 0),
    maps = mapsFor(mode),
    squad = num(o.squad, 1, 4, MODES[mode].big ? 4 : 3),
    size = SIZES.includes(+o.size) ? +o.size : 64;
  return {
    mode,
    mission,
    map: mode === 'ops' ? 'op:' + mission : maps.includes(o.map) ? o.map : maps[0],
    size,
    bots: MODES[mode].big ? Math.round(size / squad) : num(o.bots, 0, 8, 6),
    squad,
    skill: num(o.skill, 0, 3, 1),
    snapEvery: num(o.snapEvery, 1, 4, 2),
  };
}
/** Troopers a side in the big battles. */
export const SIZES = [32, 48, 64];
/** How many people fit in a match. */
export const seatsFor = (o) => (o.mode === 'ops' ? 4 : MODES[o.mode].big ? Math.min(128, o.bots * 2) : 16);
/* How far around a player to send everything. Rooms in a shared page have less room for data, so they send less. */
const FAR = 64,
  CLOSE = 46,
  any = (n) => Math.floor(Math.random() * n);

export class Host {
  constructor(opts) {
    this.opts = cleanOpts(opts);
    const o = this.opts;
    this.world = new World({
      map: o.map,
      mode: o.mode,
      squad: o.squad,
      skill: o.skill,
      mission: o.mission,
      seed: opts.seed || (Math.random() * 1e9) | 0,
    });
    this.clients = new Map();
    this.queue = [];
    this.evN = 0;
    this.names = [
      ...CALLSIGNS.flatMap((n) => [n + ' 8' + any(10), 'DJ ' + n]).sort(() => Math.random() - 0.5),
      ...[...BOT_NAMES].sort(() => Math.random() - 0.5),
    ];
    this.doneT = 0;
    this.dotT = 0;
    if (o.mode !== 'ops') this.fill();
  }
  get over() {
    return this.world.over;
  }
  /** Bots top each side up to the chosen size; people take their places. */
  fill() {
    const w = this.world,
      o = this.opts;
    if (o.mode === 'ops') return;
    for (const team of [0, 1]) {
      const side = [...w.players.values()].filter((p) => p.team === team && !p.unit),
        bots = side.filter((p) => p.bot != null);
      for (let n = side.length; n < o.bots; n++)
        w.addPlayer({
          name: this.names.pop() || 'Bot',
          team,
          bot: o.skill,
          kit: KIT_IDS[(w.pidN + n) % KIT_IDS.length],
          lo: {
            gun: Math.random() < 0.4 ? 0 : any(3),
            alt: Math.random() < 0.6 ? 0 : 1,
            gad: Math.random() < 0.6 ? 0 : 1,
            perk: PERK_IDS[any(PERK_IDS.length)],
          },
        });
      for (let n = side.length; n > o.bots && bots.length; n--) {
        const b = bots.pop();
        this.names.push(b.name);
        w.removePlayer(b.id);
      }
    }
  }
  join(conn, info = {}) {
    const w = this.world,
      humans = [...w.players.values()].filter((p) => p.bot == null),
      n = [0, 1].map((t) => humans.filter((p) => p.team === t).length);
    const team = this.opts.mode === 'ops' ? 0 : info.team === 0 || info.team === 1 ? info.team : n[0] <= n[1] ? 0 : 1;
    const kit = KITS[info.kit] ? info.kit : 'vanguard';
    let roster = null;
    if (this.opts.mode === 'ops')
      roster = (Array.isArray(info.roster) ? info.roster : []).slice(0, 4).map((r) => ({
        name: cleanName(r?.name),
        kit: KITS[r?.kit] ? r.kit : 'vanguard',
        rank: num(r?.rank, 0, 6, 0),
      }));
    if (roster && !roster.length) roster = [{ kit }, { kit: 'patch' }, { kit: 'breaker' }, { kit: 'heavy' }];
    const p = w.addPlayer({ name: cleanName(info.name), team, kit: roster ? roster[0].kit : kit, lo: info.lo, roster });
    w.command(p, { t: 'kit', kit: p.kit, lo: info.lo, mates: info.mates, style: info.style });
    p.lv = num(info.lv, 1, 50, 1);
    this.clients.set(p.id, { conn, p });
    this.fill();
    conn.send({ t: 'start', you: p.id, team, opts: this.opts, tick: w.tick, ...this.world0() });
    this.sendMeta(true);
    return p.id;
  }
  leave(pid) {
    this.clients.delete(pid);
    this.world.removePlayer(pid);
    if (!this.over) this.fill();
  }
  /** Everything about the ground that has changed since the map was built. */
  world0() {
    const m = this.world.map,
      c = [];
    let run = 0,
      v = 0;
    for (const x of m.crater) {
      if (x === v) run++;
      else {
        c.push(run);
        run = 1;
        v = x;
      }
    }
    c.push(run);
    return { gone: this.world.destroyed, rocks: this.world.rocks, built: this.world.built, craters: c };
  }
  message(pid, m) {
    const c = this.clients.get(pid);
    if (!c || !m || typeof m !== 'object') return;
    const p = c.p;
    if (m.t === 'i') {
      // input frame: [seq, mx, my, ax, ay, buttons]
      const a = m.a;
      if (!Array.isArray(a) || a.length < 6 || !a.every(Number.isFinite) || a[0] <= (p.ack || 0)) return;
      p.ack = a[0];
      const i = p.inp;
      i.mx = clamp(a[1], -1, 1);
      i.my = clamp(a[2], -1, 1);
      i.ax = clamp(a[3], -50, this.world.map.w + 50);
      i.ay = clamp(a[4], -50, this.world.map.h + 50);
      i.b = a[5] & 127;
      p.idle = 0;
    } else if (m.t === 'cmd' && m.c && typeof m.c === 'object') this.world.command(p, m.c);
    else if (m.t === 'sync') c.conn.send({ t: 'sync', ...this.world0() });
    else if (m.t === 'team' && this.opts.mode !== 'ops' && !this.over) {
      const to = 1 - p.team,
        humans = [...this.clients.values()].filter((q) => q.p.team === to).length;
      if (humans < Math.max(12, seatsFor(this.opts) / 2)) {
        for (const id of [...p.squad]) {
          const s = this.world.byId.get(id);
          if (s) this.world.removeSoldier(s);
        }
        p.team = to;
        p.respawn = 1;
        this.fill();
        this.sendMeta(true);
      }
    } else if (m.t === 'chat') {
      const now = Date.now();
      if (now - (c.chatT || 0) < 700) return;
      c.chatT = now;
      const text = String(m.m ?? '')
        .replace(/[\u0000-\u001f\u007f]/g, '')
        .trim()
        .slice(0, 120);
      if (text) this.all({ t: 'chat', from: p.name, team: p.team, m: text });
    }
  }
  all(msg) {
    for (const c of this.clients.values()) c.conn.send(msg);
  }
  roster(few) {
    let l = [...this.world.players.values()].filter((p) => !p.unit);
    if (few && l.length > 40) {
      const top = [0, 1].flatMap((t) =>
        l
          .filter((p) => p.team === t)
          .sort((a, b) => b.score - a.score)
          .slice(0, 12),
      );
      l = l.filter((p) => p.bot == null || top.includes(p));
    }
    return l.map((p) => [
      p.id,
      p.name,
      p.team,
      p.bot == null ? 0 : 1,
      p.kit,
      Math.round(p.score),
      p.kills,
      p.lost || 0,
      p.squad.length,
      p.lv || 0,
    ]);
  }
  sendMeta(full) {
    const w = this.world,
      st = w.mode.status(),
      now = full || w.tick % 32 === 0,
      base = { t: 'meta', st, tick: w.tick, n: [w.destroyed.length, w.rocks.length, w.built.length] };
    if (full || w.tick % (w.big ? 96 : 32) === 0) base.pl = this.roster(w.big && this.onPacket);
    for (const c of this.clients.values()) {
      const m = { ...base };
      m.sp = w.mode
        .spawns(c.p.team, c.p.id)
        .map((s) => [s.id, s.name, Math.round(s.x * 10) / 10, Math.round(s.y * 10) / 10]);
      if (w.mode.units)
        m.un = w.mode
          .units(c.p.id)
          .map((u) => [
            u.id,
            u.unit.k,
            u.unit.order,
            u.squad.length,
            Math.round(w.lead(u)?.x || 0),
            Math.round(w.lead(u)?.y || 0),
          ]);
      if (now) {
        m.sq = c.p.squad.map((id) => {
          const s = w.byId.get(id);
          return [id, s.name, s.kit, s.rank];
        });
        m.rec = tidy(c.p);
      }
      c.conn.send(m);
    }
  }
  step() {
    const w = this.world;
    w.step();
    for (const e of w.events) this.queue.push(e);
    w.events.length = 0;
    if (w.tick % this.opts.snapEvery === 0) {
      const ev = this.queue,
        dots = w.big && w.tick - this.dotT >= 8;
      this.queue = [];
      if (dots) this.dotT = w.tick;
      if (this.onPacket) {
        const eyes = w.big && [...this.clients.values()].map((c) => c.p.eye);
        this.onPacket(
          encodeSnap(w, eyes ? { eyes, dots, R: CLOSE } : {}),
          eyes ? ev.filter((e) => hears(e, eyes, CLOSE)) : ev,
        );
      } else if (w.big)
        for (const c of this.clients.values()) {
          const eyes = [c.p.eye];
          c.conn.send(
            pack(
              { t: 's', me: selfState(w, c.p), ev: ev.filter((e) => hears(e, eyes, FAR, c.p.id)) },
              encodeSnap(w, { eyes, dots, R: FAR, team: c.p.team }),
            ),
          );
        }
      else {
        const snap = encodeSnap(w);
        for (const c of this.clients.values()) c.conn.send(pack({ t: 's', me: selfState(w, c.p), ev }, snap));
      }
    }
    if (w.tick % 8 === 0) this.sendMeta();
    if (w.over && !this.said) {
      this.said = true;
      this.sendMeta(true);
      const each = (fn) => Object.fromEntries([...this.clients.values()].map((c) => [c.p.id, fn(c.p)]));
      this.all({
        ...w.over,
        t: 'over',
        pl: this.roster(this.onPacket),
        squads: each((p) =>
          p.squad.map((id) => {
            const s = w.byId.get(id);
            return { name: s.name, kit: s.kit, rank: s.rank, kills: s.kills };
          }),
        ),
        recs: each(tidy),
      });
    }
    if (w.over) this.doneT += 1 / TICK;
  }
}
/** A player's record of the match, with the decimals trimmed. */
const tidy = (p) => JSON.parse(JSON.stringify(p.st, (k, v) => (typeof v === 'number' ? Math.round(v) : v)));
