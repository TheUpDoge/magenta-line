// The player's career, kept in this browser. Matches are banked once, even if the page closes halfway.
import { bank, readCareer, blankCareer, allowed, levelOf } from '../shared/progress.js';
import { KIT_IDS } from '../shared/defs.js';

export class Career {
  constructor(store) { this.store = store; this.c = readCareer(store.get('career')); const p = store.get('pending'); if (p?.rec) { bank(this.c, p.rec, { ...p.info, done: false }); this.save(); } store.drop('pending'); this.open = null; }
  save() { this.store.set('career', this.c); }
  get level() { return levelOf(this.c.xp); }
  /** A match has begun. Its record is written down as it goes, and added up when it ends. */
  begin(info) { this.open = { info, rec: null, t: 0 }; }
  note(rec) { const o = this.open; if (!o || !rec) return; o.rec = rec; const now = Date.now(); if (now - o.t > 8000) { o.t = now; this.store.set('pending', { rec, info: o.info }); } }
  /** Close the book on the match. Returns the sums for the results page, or null when there was nothing to add. */
  end(extra = {}, rec = this.open?.rec) { const o = this.open; if (!o) return null; this.open = null; this.store.drop('pending'); if (!rec || (!rec.xp && !extra.done)) return null; const out = bank(this.c, rec, { ...o.info, ...extra }); this.save(); return out; }
  loadout(kit, lo) { return allowed(this.c, kit, lo); }
  reset() { this.c = blankCareer(); this.save(); }
}
export const cleanMates = (m) => [0, 1, 2].map((i) => (KIT_IDS.includes(m?.[i]) ? m[i] : ''));
