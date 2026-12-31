// The player's career, kept in this browser. Matches are banked once, even if the page closes halfway.
import { bank, readCareer, blankCareer, allowed, levelOf } from '../shared/progress.js';
import { KIT_IDS } from '../shared/defs.js';

/* A half-played match belongs to the tab playing it until that tab closes, or has said nothing for this long. */
const QUIET = 20000;

export class Career {
  constructor(store) {
    this.store = store;
    this.open = null;
    this.read();
    this.claim();
  }
  /** Another tab may have banked a match since, so always add to what is saved now. */
  read() {
    this.c = readCareer(this.store.get('career'));
  }
  save() {
    this.store.set('career', this.c);
  }
  get level() {
    return levelOf(this.c.xp);
  }
  /** Bank a match that was cut short by closing the page. */
  claim() {
    const p = this.store.get('pending');
    if (!p?.rec || (!p.closed && Date.now() - p.t < QUIET)) return;
    this.store.drop('pending');
    this.read();
    bank(this.c, p.rec, { ...p.info, done: false });
    this.save();
  }
  /** A match has begun. Its record is written down as it goes, and added up when it ends. */
  begin(info) {
    this.claim();
    this.open = { id: Math.random(), info, rec: null, t: 0 };
  }
  note(rec) {
    const o = this.open;
    if (!o || !rec) return;
    o.rec = rec;
    if (Date.now() - o.t > 8000) this.write();
  }
  write(closed = false) {
    const o = this.open;
    if (!o?.rec) return;
    o.t = Date.now();
    this.store.set('pending', { id: o.id, t: o.t, closed, rec: o.rec, info: o.info });
  }
  /** Close the book on the match. Returns the sums for the results page, or null when there was nothing to add. */
  end(extra = {}, rec = this.open?.rec) {
    const o = this.open;
    if (!o) return null;
    this.open = null;
    if (this.store.get('pending')?.id === o.id) this.store.drop('pending');
    if (!rec || (!rec.xp && !extra.done)) return null;
    this.read();
    const out = bank(this.c, rec, { ...o.info, ...extra });
    this.save();
    return out;
  }
  loadout(kit, lo) {
    return allowed(this.c, kit, lo);
  }
  reset() {
    this.c = blankCareer();
    this.save();
  }
}
export const cleanMates = (m) => [0, 1, 2].map((i) => (KIT_IDS.includes(m?.[i]) ? m[i] : ''));
