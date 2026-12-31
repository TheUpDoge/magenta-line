// A* over the map grid, with clearance so wide vehicles do not try to squeeze through doors.
// Bots ask for a route and get it a few ticks later: searches are cut into slices, so a hundred
// troopers replanning at once costs the same per tick as one.
import { G, S } from './map.js';

const DX = [1, -1, 0, 0, 1, 1, -1, -1],
  DY = [0, 0, 1, -1, 1, -1, 1, -1],
  DC = [1, 1, 1, 1, 1.4142, 1.4142, 1.4142, 1.4142];
const CAP = 4; // nobody needs more elbow room than this

/** One resumable search with its own scratch memory. */
class Search {
  constructor(nav) {
    const n = nav.map.w * nav.map.h;
    this.nav = nav;
    this.map = nav.map;
    this.g = new Float32Array(n);
    this.from = new Int32Array(n);
    this.seen = new Uint32Array(n);
    this.done = new Uint32Array(n);
    this.stamp = 0;
    this.heap = new Int32Array(n * 4);
    this.key = new Float32Array(n * 4);
    this.size = 0;
  }
  push(k, f) {
    let i = this.size++;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.key[p] <= f) break;
      this.heap[i] = this.heap[p];
      this.key[i] = this.key[p];
      i = p;
    }
    this.heap[i] = k;
    this.key[i] = f;
  }
  pop() {
    const top = this.heap[0],
      k = this.heap[--this.size],
      f = this.key[this.size];
    let i = 0;
    for (;;) {
      let c = i * 2 + 1;
      if (c >= this.size) break;
      if (c + 1 < this.size && this.key[c + 1] < this.key[c]) c++;
      if (this.key[c] >= f) break;
      this.heap[i] = this.heap[c];
      this.key[i] = this.key[c];
      i = c;
    }
    this.heap[i] = k;
    this.key[i] = f;
    return top;
  }
  /** seed picks a taste in roads: two squads going to the same place do not have to take the same street. */
  begin(x0, y0, x1, y1, mode, need, seed = 0) {
    const nav = this.nav;
    Object.assign(this, { x1, y1, mode, need, seed, spent: 0, found: false });
    const a = (this.a = nav.nearestOpen(x0, y0, mode, need)),
      b = (this.b = nav.nearestOpen(x1, y1, mode, need));
    if (a < 0 || b < 0) return false;
    this.bx = b % this.map.w;
    this.by = (b / this.map.w) | 0;
    this.stamp++;
    this.size = 0;
    this.greed = Math.abs(x1 - x0) + Math.abs(y1 - y0) > 90 ? 1.3 : 1.05;
    this.g[a] = 0;
    this.from[a] = -1;
    this.seen[a] = this.stamp;
    this.best = a;
    this.bestH = this.h(a);
    this.push(a, this.bestH * this.greed);
    return true;
  }
  h(k) {
    const w = this.map.w,
      dx = Math.abs((k % w) - this.bx),
      dy = Math.abs(((k / w) | 0) - this.by);
    return Math.max(dx, dy) + 0.4142 * Math.min(dx, dy);
  }
  /** Look at up to n cells. Returns how many were looked at; this.over says whether the search ended. */
  run(n, most) {
    const { map, nav, mode, need, seed } = this,
      { w, h, ground, solid } = map,
      st = this.stamp,
      clear = mode ? nav.clear[mode === 4 ? 3 : mode] : null;
    let used = 0;
    this.over = false;
    while (used < n) {
      if (!this.size || this.spent >= most) {
        this.over = true;
        break;
      }
      const k = this.pop();
      if (this.done[k] === st) continue;
      this.done[k] = st;
      used++;
      this.spent++;
      if (k === this.b) {
        this.found = this.over = true;
        break;
      }
      const hh = this.h(k);
      if (hh < this.bestH) {
        this.bestH = hh;
        this.best = k;
      }
      const x = k % w,
        y = (k / w) | 0;
      for (let d = 0; d < 8; d++) {
        const X = x + DX[d],
          Y = y + DY[d];
        if (X < 1 || Y < 1 || X >= w - 1 || Y >= h - 1) continue;
        const q = Y * w + X;
        if (this.done[q] === st) continue;
        let c = DC[d];
        if (clear) {
          if (clear[q] < need) continue;
          if (clear[q] < need + 1) c *= 1.5;
          if (mode === 2 && solid[q]) c *= 1.6;
          if (mode === 4) {
            const g = ground[q];
            if (g !== G.DEEP && g !== G.SHALLOW && g !== G.BRIDGE) c *= 2.4;
          }
        } else {
          if (solid[q] !== S.FREE) continue;
          if (d > 3 && (solid[y * w + X] !== S.FREE || solid[Y * w + x] !== S.FREE)) continue;
          const g = ground[q];
          if (g === G.DEEP) c *= 4;
          else if (g === G.SHALLOW) c *= 1.5;
        }
        if (seed) c *= 1 + ((Math.imul(((X >> 4) * 73 + (Y >> 4) * 151 + seed) | 1, 2654435761) >>> 28) / 15) * 0.55;
        const ng = this.g[k] + c;
        if (this.seen[q] !== st || ng < this.g[q]) {
          this.seen[q] = st;
          this.g[q] = ng;
          this.from[q] = k;
          this.push(q, ng + this.h(q) * this.greed);
        }
      }
    }
    return used;
  }
  /** The route as a smoothed list of {x,y}, or null. */
  path() {
    const { nav, mode, need, a, found, x1, y1 } = this,
      w = this.map.w,
      end = found ? this.b : this.best;
    if (end === a && !found) return null;
    const pts = [];
    for (let k = end; k >= 0; k = this.from[k]) pts.push({ x: (k % w) + 0.5, y: ((k / w) | 0) + 0.5 });
    pts.reverse();
    // Pull the string tight.
    const out = [];
    let i = 0;
    while (i < pts.length - 1) {
      let j = Math.min(pts.length - 1, i + 14);
      while (j > i + 1 && !nav.walkLine(pts[i], pts[j], mode, need)) j--;
      out.push(pts[j]);
      i = j;
    }
    if (found && mode === 0 && nav.walkLine(out.at(-1) || pts[0], { x: x1, y: y1 }, 0, 1)) out.push({ x: x1, y: y1 });
    out.partial = !found;
    return out.length ? out : [{ x: x1, y: y1 }];
  }
}

export class Nav {
  constructor(map) {
    this.map = map;
    const n = map.w * map.h;
    this.clear = { 1: new Uint8Array(n), 2: new Uint8Array(n), 3: new Uint8Array(n) };
    this.dirty = true;
    this.spots = [];
    this.queue = [];
    this.now = null;
    this.most = Math.max(16000, n);
  }
  /** Walkability per mode: 0 feet, 1 wheels, 2 tracks, 3 hover. Searches also know 4, a boat: like hover, but land costs more. */
  open(k, mode) {
    const s = this.map.solid[k];
    if (mode === 2) {
      if (s === S.FULL) return false;
    } else if (s !== S.FREE) return false;
    return !((mode === 1 || mode === 2) && this.map.ground[k] === G.DEEP);
  }
  /** Something changed around here. */
  touch(x, y, r = 1) {
    if (!this.dirty) this.spots.push([Math.floor(x - r), Math.floor(y - r), Math.ceil(x + r), Math.ceil(y + r)]);
  }
  refresh() {
    const { w, h } = this.map;
    if (this.dirty || this.spots.length > 60) this.measure(0, 0, w - 1, h - 1);
    else
      for (const [a, b, c, d] of this.spots)
        this.measure(Math.max(0, a - CAP), Math.max(0, b - CAP), Math.min(w - 1, c + CAP), Math.min(h - 1, d + CAP));
    this.dirty = false;
    this.spots.length = 0;
  }
  /** Distance to the nearest blocked cell, capped, for each vehicle mode, inside one rectangle. */
  measure(x0, y0, x1, y1) {
    const { w, h } = this.map,
      ax = Math.max(1, x0),
      ay = Math.max(1, y0),
      bx = Math.min(w - 2, x1),
      by = Math.min(h - 2, y1);
    for (const mode of [1, 2, 3]) {
      const c = this.clear[mode];
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const k = y * w + x;
          c[k] = this.open(k, mode) ? CAP : 0;
        }
      for (let y = ay; y <= by; y++)
        for (let x = ax; x <= bx; x++) {
          const k = y * w + x,
            v = c[k];
          if (v > 1) c[k] = Math.min(v, c[k - 1] + 1, c[k - w] + 1, c[k - w - 1] + 1, c[k - w + 1] + 1);
        }
      for (let y = by; y >= ay; y--)
        for (let x = bx; x >= ax; x--) {
          const k = y * w + x,
            v = c[k];
          if (v > 1) c[k] = Math.min(v, c[k + 1] + 1, c[k + w] + 1, c[k + w + 1] + 1, c[k + w - 1] + 1);
        }
    }
  }
  nearestOpen(x, y, mode, need) {
    const { w, h } = this.map,
      cx = Math.floor(x),
      cy = Math.floor(y);
    for (let r = 0; r < 12; r++)
      for (let j = -r; j <= r; j++)
        for (let i = -r; i <= r; i++) {
          if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
          const X = cx + i,
            Y = cy + j;
          if (X < 1 || Y < 1 || X >= w - 1 || Y >= h - 1) continue;
          const k = Y * w + X;
          if (mode ? this.clear[mode === 4 ? 3 : mode][k] >= need : this.open(k, 0)) return k;
        }
    return -1;
  }
  /** The whole search at once. need = clearance for vehicles. */
  find(x0, y0, x1, y1, mode = 0, need = 2) {
    if (this.dirty || this.spots.length) this.refresh();
    const s = (this.one ||= new Search(this));
    if (!s.begin(x0, y0, x1, y1, mode, need)) return null;
    s.run(Infinity, 16000);
    return s.path();
  }
  /** Ask for a route for someone; done(path or null) is called from work(), unless they are gone by then. */
  ask(who, x1, y1, mode, need, seed, done) {
    this.queue.push({ who, x1, y1, mode, need, seed, done });
  }
  /** Spend up to n cells of searching on whoever is waiting. */
  work(n) {
    if (this.dirty || this.spots.length) this.refresh();
    const s = (this.many ||= new Search(this));
    while (n > 0) {
      if (!this.now) {
        const q = this.queue.shift();
        if (!q) return;
        if (!(q.who.hp > 0)) continue;
        n -= 20;
        if (!s.begin(q.who.x, q.who.y, q.x1, q.y1, q.mode, q.need, q.seed)) {
          q.done(null);
          continue;
        }
        this.now = q;
      }
      n -= s.run(n, this.most);
      if (!s.over) return;
      const q = this.now;
      this.now = null;
      if (q.who.hp > 0) q.done(s.path());
    }
  }
  walkLine(a, b, mode, need) {
    const { w } = this.map,
      dx = b.x - a.x,
      dy = b.y - a.y,
      n = Math.ceil(Math.hypot(dx, dy) * 2.5) || 1,
      l = Math.hypot(dx, dy) || 1,
      ox = (-dy / l) * 0.4,
      oy = (dx / l) * 0.4;
    let water = false;
    for (let s = 0; s <= n; s++) {
      const x = a.x + (dx * s) / n,
        y = a.y + (dy * s) / n;
      if (mode) {
        const k = (y | 0) * w + (x | 0);
        if (this.clear[mode === 4 ? 3 : mode][k] < need) return false;
        if (mode === 4) {
          const g = this.map.ground[k],
            wet = g === G.DEEP || g === G.SHALLOW || g === G.BRIDGE;
          if (s && wet !== water) return false;
          water = wet;
        }
      } else {
        const p = ((y + oy) | 0) * w + ((x + ox) | 0),
          q = ((y - oy) | 0) * w + ((x - ox) | 0);
        if (!this.open(p, 0) || !this.open(q, 0)) return false;
        const deep = this.map.ground[p] === G.DEEP;
        if (s && deep !== water) return false;
        water = deep;
      }
    }
    return true;
  }
}
