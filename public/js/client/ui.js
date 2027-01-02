// Field manual, campaign roster and service records.
import { el, put, mmss } from './dom.js';
import { TEAMS, KITS, KIT_IDS, MODES, SKILLS, RANKS, WEAPONS, VEHICLES, PERKS, PERK_IDS } from '../shared/defs.js';
import { MEDALS, OPENS, SLOTS, classLevel, itemOf, isOpen, perkOpen } from '../shared/progress.js';
import { MISSIONS, MAP_NAMES, mapsFor, buildMap } from '../shared/maps.js';
import { mapPreview } from './mapart.js';
import { kitPic, ridePic } from './portraits.js';
import { LANGS } from './chatter.js';
import { serverRooms, sharedRooms, lobby } from './session.js';
import { cleanName, SIZES } from '../shared/host.js';
import { HATS } from './models.js';
import { cleanMates } from './career.js';

const FATIGUES = '#919b59',
  thumbs = {};
const thumb = (id) => (thumbs[id] ||= mapPreview(buildMap(id)).toDataURL());
const VEH = [
  ['buggy', 'Quick and thin-skinned. Whoever rides shotgun gets the gun.'],
  ['hauler', 'Carries six, and your side can come back in at it. Feeds towers in Long Wave.'],
  ['slab', 'Slow armour with a cannon. Shoot it from behind or drop something on it.'],
  ['strutter', 'Walks on two legs, folds them and flies. In the air it can winch up another vehicle.'],
  ['skimmer', 'A hovercraft. Water, road and beach are all the same to it.'],
  ['dragonfly', 'Chain gun and rockets from above. Flak nests exist because of it.'],
  ['scoot', 'Two seats and no doors. The fastest way to somewhere you should not be.'],
  ['woofer', 'A mobile mortar. Shells land where you point, a long way off, but never close by.'],
  [
    'blimp',
    'Eight seats and two gunners. Your side can jump out of it, which makes it everyone\u2019s favourite target.',
  ],
  [
    'bounce',
    'A scout buggy with jump suspension. Clear a wall, a trench or a trooper, then come down on whatever is there.',
  ],
  ['softserve', 'Repairs vehicles, heals troops and restocks nearby allies. Foam slows enemies.'],
  ['lights', 'Laser rack and rotating radar array. Every enemy near it shows up on your side\u2019s map.'],
  ['press', 'An armoured roller. Shells bounce off the drum and walls lie down for it. The back is soft.'],
  ['swan', 'Quick on the water, slow on land. Its sonic horn throws people off their feet.'],
  ['skywriter', 'A biplane that cannot stop. Drops paint bombs and writes smoke across the sky.'],
  ['tram', 'Runs on rails, carries eight and cannot be shoved. Your side can come back in at it.'],
];
const n0 = (n) => Math.round(n).toLocaleString('en'),
  clock = (s) => {
    const m = Math.round(s / 60);
    return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : m >= 1 ? `${m} min` : `${Math.round(s)} s`;
  };

export class UI {
  constructor(app, root) {
    this.app = app;
    this.root = root;
    this.card = el('section', { id: 'card', tabindex: '-1' });
    put(root, this.card);
    addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape' && this.back && !root.hidden && !e.target.matches?.('input')) {
          e.stopImmediatePropagation();
          this.app.audio.play('click', 0.5);
          this.back();
        }
      },
      true,
    );
  }
  open(name, ...a) {
    this.stopLobby();
    this.root.hidden = false;
    this.back = null;
    this.page = name;
    this.card.className = 'p-' + name;
    this[name](...a);
    this.card.scrollTop = 0;
    ((this.app.input.typing && this.card.querySelector('[data-first]')) || this.card).focus({ preventScroll: true });
  }
  close() {
    this.stopLobby();
    this.root.hidden = true;
    this.page = null;
    this.back = null;
  }
  stopLobby() {
    clearInterval(this.poll);
    this.lob?.stop();
    this.lob = null;
    this.lobN = (this.lobN || 0) + 1;
  }
  btn(label, fn, cls = '', p = {}) {
    return el(
      'button.btn' + cls,
      {
        type: 'button',
        ...p,
        onclick: (e) => {
          this.app.audio.wake();
          this.app.audio.play('click', 0.6);
          fn(e);
        },
      },
      label,
    );
  }
  head(t, back, sub) {
    this.back = back;
    return el(
      'header',
      {},
      back ? this.btn('Back', back, '.quiet') : null,
      el('h2', {}, t),
      sub ? el('p', {}, sub) : null,
    );
  }
  /** The button that starts things, always in reach at the bottom of a long page. */
  dock(label, fn, note) {
    return el('div.dock', {}, this.btn(label, fn, '.go', { 'data-first': true }), el('span', {}, note));
  }
  title() {
    const c = this.app.campaign.s,
      row = (n, t, sub, fn, first) =>
        el(
          'button.track',
          {
            type: 'button',
            'data-first': first,
            onclick: () => {
              this.app.audio.wake();
              this.app.audio.play('click', 0.6);
              fn();
            },
          },
          el('span.no', {}, n),
          el('b', {}, t),
          el('small', {}, sub),
        );
    put(
      this.card,
      el(
        'div.face',
        {},
        el('div.logo', {}, el('h1', {}, 'Magenta ', el('span', {}, 'Line'))),
        el('div.edition', {}, el('b', {}, 'Coastal Command'), el('span', {}, 'Field manual  /  ML–88')),
        el('div.side-h', {}, 'Campaign'),
        row(
          'A1',
          'Operations',
          c.done.length ? `${c.done.length} of ${MISSIONS.length} cleared` : `${MISSIONS.length} missions`,
          () => this.open('ops'),
          true,
        ),
        el('div.side-h', {}, 'Combat'),
        row('B1', 'Battle', 'Up to 64 a side', () => this.open('battle')),
        row('B2', 'Play online', 'With friends', () => this.open('online')),
        el('div.side-h', {}, 'Personnel'),
        row('C1', 'Class and loadout', KITS[this.app.settings.kit].name, () => this.open('loadout')),
        row('C2', 'Career', `Level ${this.app.career.level.lv}`, () => this.open('career')),
        el(
          'div.foot',
          {},
          this.btn('How to play', () => this.open('help'), '.quiet'),
          this.btn('Settings', () => this.open('settings'), '.quiet'),
        ),
      ),
    );
  }

  /* ---------------- campaign ---------------- */
  ops() {
    const C = this.app.campaign,
      s = C.s,
      S = this.app.settings;
    this.sel = Math.min(this.sel ?? s.next, s.next);
    const m = MISSIONS[this.sel];
    C.squad();
    put(
      this.card,
      this.head('Operations', () => this.open('title')),
      el(
        'div.cols',
        {},
        el(
          'ol.tracks',
          {},
          MISSIONS.map((q, i) => {
            const open = i <= s.next;
            return el(
              'li',
              {},
              el(
                'button.track' + (i === this.sel ? '.on' : '') + (s.done.includes(i) ? '.done' : ''),
                {
                  type: 'button',
                  disabled: !open,
                  'aria-pressed': String(i === this.sel),
                  onclick: () => {
                    this.app.audio.play('tick');
                    this.sel = i;
                    this.ops();
                  },
                },
                el('span.no', {}, `A${i + 1}`),
                el('b', {}, open ? q.name : 'Classified'),
                el('small', {}, s.done.includes(i) ? 'cleared' : q.time),
              ),
            );
          }),
        ),
        el(
          'div.brief',
          {},
          el('div.map', {}, el('img', { src: thumb('op:' + this.sel), alt: `Map of ${m.name}` })),
          el('h3', {}, m.name),
          el('p', {}, m.brief),
          el(
            'ul',
            {},
            m.goals.map((g) => el('li', {}, g)),
          ),
          this.seg(
            'Difficulty',
            SKILLS.map((k) => k.name),
            S.opsSkill,
            (i) => {
              S.opsSkill = i;
              this.app.save();
              this.ops();
            },
          ),
        ),
        el(
          'div.platoon',
          {},
          el('h3', {}, 'Platoon'),
          el('p.small', {}, 'Pick four. The first one is you. Anyone who falls stays gone.'),
          el(
            'div.men',
            {},
            s.men.map((q) => {
              const at = s.pick.indexOf(q.name);
              return el(
                'div.man' + (at >= 0 ? '.in' : ''),
                {},
                el(
                  'button.who',
                  {
                    type: 'button',
                    'aria-pressed': String(at >= 0),
                    onclick: () => {
                      this.app.audio.play('tick');
                      C.toggle(q.name);
                      this.ops();
                    },
                  },
                  el('img', { src: kitPic(this.app.stage, q.kit, at >= 0 ? FATIGUES : '#b0afa1'), alt: '' }),
                  el('b', {}, q.name),
                  el('small', {}, `${RANKS[q.rank]}${q.kills ? `, ${q.kills} kills` : ''}`),
                ),
                at === 0
                  ? el('span.you', {}, 'You')
                  : at > 0
                    ? el(
                        'button.link',
                        {
                          type: 'button',
                          onclick: () => {
                            C.lead(q.name);
                            this.ops();
                          },
                        },
                        'Lead',
                      )
                    : null,
                el(
                  'select',
                  {
                    'aria-label': `${q.name}'s kit`,
                    onchange: (e) => {
                      C.kit(q.name, e.target.value);
                      this.ops();
                    },
                  },
                  KIT_IDS.map((k) => el('option', { value: k, selected: q.kit === k }, KITS[k].name)),
                ),
              );
            }),
          ),
          s.lost.length
            ? el(
                'div.memorial',
                {},
                el('h3', {}, `Roll of honour · ${s.lost.length}`),
                el(
                  'div.tags',
                  {},
                  s.lost
                    .slice(0, 24)
                    .map((q) =>
                      el('span.tag', { title: `${RANKS[q.rank]}, lost in ${MISSIONS[q.mission]?.name}` }, q.name),
                    ),
                ),
              )
            : null,
          s.takes
            ? el(
                'button.link',
                {
                  type: 'button',
                  onclick: (e) => {
                    if (e.target.dataset.sure) {
                      C.fresh();
                      C.save();
                      this.sel = 0;
                      this.ops();
                    } else {
                      e.target.dataset.sure = 1;
                      e.target.textContent = 'Press again to erase the platoon and start over';
                    }
                  },
                },
                'Start the campaign over',
              )
            : null,
        ),
      ),
      this.dock('Start mission', () => this.app.playOps(this.sel), m.name),
    );
  }

  /* ---------------- battles ---------------- */
  battle(online) {
    const S = this.app.settings,
      b = S.battle,
      up = (k, v) => {
        b[k] = v;
        this.app.save();
        this.app.audio.play('tick');
        this.battle(online);
      },
      modes = Object.entries(MODES).filter(([k]) => k !== 'ops' || online);
    if (b.mode === 'ops' && !online) b.mode = 'spectrum';
    const ops = b.mode === 'ops',
      big = MODES[b.mode].big,
      maps = ops ? [] : mapsFor(b.mode);
    if (!ops && !maps.includes(b.map)) b.map = maps[0];
    put(
      this.card,
      this.head(online ? 'Make a room' : 'Battle', () => this.open(online ? 'online' : 'title')),
      el(
        'div.cols.two',
        {},
        el(
          'div',
          {},
          el(
            'div.modes',
            { role: 'group', 'aria-label': 'Mode' },
            modes.map(([k, m], i) =>
              el(
                'button.track' + (b.mode === k ? '.on' : ''),
                { type: 'button', 'aria-pressed': String(b.mode === k), onclick: () => up('mode', k) },
                el('span.no', {}, `B${i + 1}`),
                el('b', {}, m.name),
                el('small.wrap', {}, m.blurb),
              ),
            ),
          ),
          ops
            ? null
            : el(
                'div.kitrow',
                {},
                el('h3', {}, 'Your class'),
                this.kits(),
                this.btn('Edit loadout', () => this.open('loadout', () => this.open('battle', online)), '.quiet'),
              ),
        ),
        el(
          'div',
          {},
          ops
            ? el(
                'div.maps',
                {},
                MISSIONS.map((m, i) => this.mapBtn('op:' + i, m.name, (b.mission || 0) === i, () => up('mission', i))),
              )
            : el(
                'div.maps' + (big ? '.wide' : ''),
                {},
                maps.map((id) => this.mapBtn(id, MAP_NAMES[id], b.map === id, () => up('map', id))),
              ),
          ops ? null : this.seg('Your side', ['■ Flamingo · Red', '◆ Tide · Blue'], b.team, (i) => up('team', i)),
          ops
            ? null
            : big
              ? this.seg('Troopers per side', SIZES.map(String), SIZES.indexOf(b.size), (i) => up('size', SIZES[i]))
              : this.seg('Players per side', ['2', '4', '6', '8'], [2, 4, 6, 8].indexOf(b.bots), (i) =>
                  up('bots', [2, 4, 6, 8][i]),
                ),
          ops ? null : this.seg('Squad size', ['1', '2', '3', '4'], b.squad - 1, (i) => up('squad', i + 1)),
          this.seg(
            'Bots',
            SKILLS.map((k) => k.name),
            b.skill,
            (i) => up('skill', i),
          ),
          big
            ? el(
                'p.small',
                {},
                `${b.size} a side in squads of ${b.squad}: ${Math.round(b.size / b.squad)} commanders each, you among them. If this device struggles, try 32.`,
              )
            : null,
        ),
      ),
      this.dock(
        online ? 'Open the room' : 'Start battle',
        () => (online ? this.app.host(b) : this.app.playBattle(b)),
        ops ? MISSIONS[b.mission || 0].name : `${MODES[b.mode].name}, ${MAP_NAMES[b.map]}`,
      ),
    );
  }
  mapBtn(id, name, on, fn) {
    return el(
      'button.mapb' + (on ? '.on' : ''),
      { type: 'button', 'aria-pressed': String(!!on), onclick: fn },
      el('img', { src: thumb(id), alt: '' }),
      el('span', {}, name),
    );
  }
  /** Seven classes to choose from. again: what to redraw when one is picked. */
  kits(again) {
    const A = this.app,
      S = A.settings;
    return el(
      'div.kits',
      {},
      KIT_IDS.map((k) =>
        el(
          'button.kit' + (S.kit === k ? '.on' : ''),
          {
            type: 'button',
            'aria-pressed': String(S.kit === k),
            title: KITS[k].blurb,
            onclick: (e) => {
              A.setLoadout(k);
              A.audio.play('tick');
              if (again) again();
              else e.currentTarget.parentNode.replaceWith(this.kits());
            },
          },
          el('img', { src: kitPic(A.stage, k, FATIGUES, A.loadout(k).lo.gun, S.style), alt: '' }),
          el('b', {}, KITS[k].name),
          el('small', {}, `Level ${classLevel(A.career.c.cx[k]).lv}`),
        ),
      ),
      el('p.blurb', {}, KITS[S.kit].blurb),
    );
  }
  meter(part, label) {
    return el(
      'div.meter',
      { role: 'img', 'aria-label': label },
      el('i', { style: `width:${Math.round(Math.min(1, part) * 1000) / 10}%` }),
    );
  }

  /* ---------------- you ---------------- */
  loadout(from) {
    const A = this.app,
      S = A.settings,
      c = A.career.c,
      k = S.kit,
      K = KITS[k],
      lv = classLevel(c.cx[k]),
      { lo } = A.loadout(),
      again = () => {
        const y = this.card.scrollTop;
        this.loadout(from);
        this.card.scrollTop = y;
      },
      set = (o) => {
        A.setLoadout(k, { ...lo, ...o });
        A.audio.play('tick');
        again();
      };
    const bars = (w) =>
      [
        ['Punch', (w.dmg * (w.pellets || 1)) / 110, `${w.dmg}${w.pellets ? ` × ${w.pellets}` : ''}`],
        ['Speed', w.rof / 18, `${w.rof}/s`],
        ['Reach', w.range / 62, `${w.range} m`],
        ['Rounds', w.mag / 140, w.mag],
      ].map(([n, p, t]) =>
        el('span.stat', {}, el('small', {}, n), this.meter(p, `${n}: ${t}`), el('small.v', {}, String(t))),
      );
    const opt = (on, open, name, blurb, lock, go) =>
      el(
        'button.opt' + (on ? '.on' : ''),
        { type: 'button', disabled: !open, 'aria-pressed': String(on), onclick: go },
        el('b', {}, name),
        open ? null : el('em', {}, lock),
        el('div', {}, blurb),
      );
    const group = (slot, title) =>
      el(
        'div',
        {},
        el('h3', {}, title),
        K[SLOTS[slot]].map((id, i) => {
          const it = itemOf(k, slot, i);
          return opt(
            lo[slot] === i,
            isOpen(c, k, slot, i),
            it.name,
            slot === 'gun' ? bars(it) : it.blurb,
            `${K.name} level ${OPENS[slot][i]}`,
            () => set({ [slot]: i }),
          );
        }),
      );
    const mates = cleanMates(S.mates);
    put(
      this.card,
      this.head('Class and loadout', from || (() => this.open('title'))),
      this.kits(again),
      el(
        'div.lv',
        {},
        el('b', {}, `${K.name} level ${lv.lv}`),
        this.meter(lv.part, `${Math.round(lv.part * 100)}% of the way to the next level`),
        el('span', {}, lv.need ? `${n0(lv.into)} of ${n0(lv.need)} XP` : 'Top level'),
      ),
      el(
        'div.cols.two',
        {},
        el('div', {}, group('gun', 'Gun'), group('alt', 'Second weapon'), group('gad', 'Gadget')),
        el(
          'div',
          {},
          el('h3', {}, 'Perk'),
          el('p.small', {}, 'One each, and your whole squad gets it. Career levels open more.'),
          [['', { name: 'None', blurb: 'Nothing extra.', lv: 1 }], ...PERK_IDS.map((id) => [id, PERKS[id]])].map(
            ([id, p]) =>
              opt(lo.perk === id, !id || perkOpen(c, id), p.name, p.blurb, `Career level ${p.lv}`, () =>
                set({ perk: id }),
              ),
          ),
          el('h3', {}, 'Your squad'),
          el(
            'div.mates',
            {},
            mates.map((m, i) =>
              el(
                'select',
                {
                  'aria-label': `Squadmate ${i + 1}`,
                  onchange: (e) => {
                    mates[i] = e.target.value;
                    S.mates = mates;
                    A.save();
                    A.audio.play('tick');
                  },
                },
                [['', 'Any class'], ...KIT_IDS.map((q) => [q, KITS[q].name])].map(([v, t]) =>
                  el('option', { value: v, selected: m === v }, t),
                ),
              ),
            ),
          ),
          this.seg('On your head', HATS, S.style, (i) => {
            S.style = i;
            A.save();
            again();
          }),
        ),
      ),
    );
  }
  career() {
    const A = this.app,
      c = A.career.c,
      l = A.career.level,
      top = (o, name, unit) =>
        Object.entries(o)
          .filter(([k, v]) => v > 0 && name(k))
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([k, v]) => el('tr', {}, el('td', {}, name(k)), el('td', {}, unit(v))));
    const fact = (n, t) => el('div', {}, el('dd', {}, String(n)), el('dt', {}, t)),
      acc = c.sh ? `${Math.round((c.hi / c.sh) * 100)}%` : '0%',
      rides = Object.values(c.tv).reduce((a, b) => a + b, 0),
      guns = top(
        c.w,
        (k) => WEAPONS[k]?.name,
        (v) => `${n0(v)} takedowns`,
      ),
      veh = top(c.tv, (k) => VEHICLES[k]?.name, clock);
    put(
      this.card,
      this.head('Career', () => this.open('title')),
      el(
        'div.level',
        {},
        el('b.big', {}, String(l.lv)),
        el(
          'div',
          {},
          el('h3', {}, l.title),
          this.meter(l.part, `${Math.round(l.part * 100)}% of the way to level ${l.lv + 1}`),
          el(
            'p.small',
            {},
            l.need
              ? `${n0(l.into)} of ${n0(l.need)} XP to level ${l.lv + 1}. ${n0(c.xp)} earned so far.`
              : `Maximum rank with ${n0(c.xp)} XP.`,
          ),
        ),
      ),
      el(
        'dl.facts',
        {},
        fact(n0(c.k), 'takedowns'),
        fact(n0(c.mk), 'by your squad'),
        fact(n0(c.d), 'times down'),
        fact(acc, 'shots on target'),
        fact(n0(c.best), 'best run'),
        fact(`${n0(c.far)} m`, 'longest takedown'),
        fact(n0(c.n.capture || 0), 'towers taken'),
        fact(n0(c.n.wreck || 0), 'vehicles wrecked'),
        fact(n0(c.games), 'matches finished'),
        fact(n0(c.wins), 'won'),
        fact(clock(c.t), 'in the field'),
        fact(clock(rides), 'in vehicles'),
      ),
      el(
        'div.cols.two',
        {},
        el(
          'div',
          {},
          el('h3', {}, 'Classes'),
          KIT_IDS.map((k) => {
            const q = classLevel(c.cx[k]);
            return el(
              'button.cls',
              {
                type: 'button',
                onclick: () => {
                  A.setLoadout(k);
                  A.audio.play('click', 0.6);
                  this.open('loadout', () => this.open('career'));
                },
              },
              el('img', { src: kitPic(A.stage, k, FATIGUES, A.loadout(k).lo.gun, A.settings.style), alt: '' }),
              el('b', {}, KITS[k].name),
              el('span', {}, `Level ${q.lv}`),
              this.meter(q.part, `${Math.round(q.part * 100)}% of the way to the next level`),
              el('small', {}, c.tk[k] ? `${clock(c.tk[k])} played` : 'Not played yet'),
            );
          }),
          guns.length ? [el('h3', {}, 'Favourite weapons'), el('table.plain', {}, el('tbody', {}, guns))] : null,
          veh.length ? [el('h3', {}, 'Favourite rides'), el('table.plain', {}, el('tbody', {}, veh))] : null,
        ),
        el(
          'div',
          {},
          el('h3', {}, `Medals: ${MEDALS.filter((m) => c.medals[m.id]).length} of ${MEDALS.length}`),
          el(
            'div.medals',
            {},
            MEDALS.map((m) => {
              const at = Math.min(m.at(c), m.goal),
                got = !!c.medals[m.id],
                show = (v) => (m.unit === 's' ? clock(v) : n0(v));
              return el(
                'div.medal' + (got ? '.got' : ''),
                {},
                el('b', {}, m.name),
                el('small', {}, m.blurb),
                got
                  ? el('span', {}, 'Earned')
                  : [
                      this.meter(at / m.goal, `${show(at)} of ${show(m.goal)}`),
                      el('span', {}, `${show(at)} of ${show(m.goal)}`),
                    ],
              );
            }),
          ),
          c.log.length
            ? [
                el('h3', {}, 'Lately'),
                el(
                  'table.plain',
                  {},
                  el(
                    'tbody',
                    {},
                    c.log
                      .slice(0, 8)
                      .map((g) =>
                        el(
                          'tr',
                          {},
                          el(
                            'td',
                            {},
                            `${MODES[g.mode]?.name || 'Battle'}, ${g.mode === 'ops' ? MISSIONS[g.map]?.name || '' : MAP_NAMES[g.map] || ''}`,
                          ),
                          el('td', {}, g.done ? (g.won ? 'won' : 'lost') : 'left early'),
                          el('td', {}, `+${n0(g.xp)} XP`),
                        ),
                      ),
                  ),
                ),
              ]
            : null,
        ),
      ),
      el(
        'p.small',
        {},
        'Your career is kept in this browser only. Clearing its data for this page clears the career too.',
      ),
      el(
        'button.link',
        {
          type: 'button',
          onclick: (e) => {
            if (e.target.dataset.sure) {
              A.career.reset();
              A.audio.play('bad', 0.5);
              this.career();
            } else {
              e.target.dataset.sure = 1;
              e.target.textContent = 'Press again to erase every level, medal and record';
            }
          },
        },
        'Start the career over',
      ),
    );
  }
  /** What a match added to the career. */
  earned(x) {
    if (!x) return null;
    const A = this.app,
      line = (n, t, q) =>
        el('tr', {}, el('td', {}, n), el('td', {}, q || ''), el('td', {}, (t < 0 ? '−' : '+') + n0(Math.abs(t)))),
      up = x.to.lv > x.from.lv,
      rest = x.lines.slice(6);
    return el(
      'div.xp',
      {},
      el(
        'div.level',
        {},
        el('b.big', {}, String(x.to.lv)),
        el(
          'div',
          {},
          el('h3', {}, up ? `Level up! ${x.to.title}` : x.to.title),
          this.meter(x.to.part, `${Math.round(x.to.part * 100)}% of the way to the next level`),
          el(
            'p.small',
            {},
            `+${n0(x.total)} XP${x.to.need ? `, ${n0(x.to.need - x.to.into)} to level ${x.to.lv + 1}` : ''}`,
          ),
        ),
      ),
      x.opened.length || x.medals.length
        ? el(
            'ul.new',
            {},
            x.medals.map((m) => el('li', {}, el('b', {}, 'Medal'), ` ${m.name}: ${m.blurb.toLowerCase()}`)),
            x.opened.map((o) => el('li', {}, el('b', {}, o.kind), ` ${o.name} is yours`)),
          )
        : null,
      el(
        'div.cols.two',
        {},
        el(
          'table.plain',
          {},
          el(
            'tbody',
            {},
            x.lines.slice(0, 6).map((l) => line(l.name, l.xp, `×${n0(l.n)}`)),
            rest.length
              ? line(
                  'Everything else',
                  rest.reduce((a, l) => a + l.xp, 0),
                )
              : null,
            x.win ? line('For the win', x.win) : null,
            x.hard ? line(`${x.skill} bots`, x.hard) : null,
          ),
        ),
        el(
          'div',
          {},
          x.classes
            .sort((a, b) => b.xp - a.xp)
            .slice(0, 4)
            .map((q) =>
              el(
                'div.cls',
                {},
                el('img', { src: kitPic(A.stage, q.kit, FATIGUES), alt: '' }),
                el('b', {}, KITS[q.kit].name),
                el('span', {}, q.lv > q.was ? `Up to level ${q.lv}` : `Level ${q.lv}`),
                this.meter(q.part, `${Math.round(q.part * 100)}% of the way to the next level`),
                el('small', {}, `+${n0(q.xp)} XP`),
              ),
            ),
        ),
      ),
    );
  }
  seg(label, opts, val, fn) {
    return el(
      'div.seg',
      { role: 'group', 'aria-label': label },
      el('span', {}, label),
      el(
        'div',
        {},
        opts.map((o, i) =>
          el(
            'button' + (i === val ? '.on' : ''),
            {
              type: 'button',
              'aria-pressed': String(i === val),
              onclick: () => {
                this.app.audio.play('tick');
                fn(i);
              },
            },
            o,
          ),
        ),
      ),
    );
  }

  /* ---------------- online ---------------- */
  online(msg) {
    const A = this.app,
      S = A.settings,
      my = this.lobN,
      box = el('div.rooms', { 'aria-live': 'polite' }, el('p', {}, 'Looking for rooms…')),
      code = el('input', {
        id: 'code',
        type: 'text',
        maxlength: '4',
        autocomplete: 'off',
        autocapitalize: 'characters',
        placeholder: 'ABCD',
      }),
      name = el('input', {
        id: 'name',
        type: 'text',
        maxlength: '14',
        value: S.name,
        autocomplete: 'nickname',
        oninput: () => {
          S.name = cleanName(name.value, '');
          A.save();
        },
      }),
      note = el('p.err', { role: 'alert' }, msg || ''),
      acts = el('div.row');
    const join = (c) => {
      c = String(c || code.value)
        .trim()
        .toUpperCase();
      if (!/^[A-Z]{4}$/.test(c)) {
        note.textContent = 'Room codes are four letters.';
        return;
      }
      A.join(c);
    };
    code.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') join();
    });
    put(
      this.card,
      this.head('Play online', () => this.open('title')),
      note,
      el(
        'div.cols.two',
        {},
        el(
          'div',
          {},
          el('label', { for: 'name' }, 'Your name'),
          name,
          el('label', { for: 'code' }, 'Join with a code'),
          el(
            'div.row',
            {},
            code,
            this.btn('Join', () => join()),
          ),
          acts,
        ),
        el('div', {}, el('h3', {}, 'Open rooms'), box),
      ),
    );
    const list = (rooms) => {
      if (my !== this.lobN) return;
      put(
        box,
        rooms.length
          ? rooms.map((r) =>
              el(
                'button.track',
                { type: 'button', onclick: () => join(r.code) },
                el('span.no', {}, r.code.toUpperCase()),
                el('b', {}, MODES[r.mode]?.name || 'Battle'),
                el(
                  'small',
                  {},
                  `${r.mode === 'ops' ? MISSIONS[r.mission]?.name : MAP_NAMES?.[r.map] || ''}, ${r.players} of ${r.max}`,
                ),
              ),
            )
          : el('p', {}, 'Nobody has a room open right now. Make one and send the code to a friend.'),
      );
    };
    const ready = (quick) =>
      put(
        acts,
        this.btn('Make a room', () => this.open('battle', true), '.go'),
        quick ? this.btn('Quick match', () => A.quick()) : null,
      );
    (async () => {
      const base = A.serverBase();
      let rooms = await serverRooms(base);
      if (my !== this.lobN) return;
      if (rooms) {
        A.net = 'server';
        ready(true);
        list(rooms);
        this.poll = setInterval(async () => {
          const r = await serverRooms(base);
          if (r) list(r);
        }, 3000);
        return;
      }
      if (globalThis.claude?.use) {
        put(box, el('p', {}, 'Tuning in. The first time can take a minute.'));
        const cap = await sharedRooms();
        if (my !== this.lobN) return;
        if (cap) {
          A.net = 'shared';
          ready(false);
          acts.after(
            el(
              'p.small',
              {},
              'Friends have to be able to open this page. Share it with them first, then send the room code.',
            ),
            el('claude-share'),
          );
          const l = await lobby(list);
          if (my !== this.lobN) l?.stop();
          else this.lob = l;
          return;
        }
        A.net = null;
        put(
          box,
          el(
            'p',
            {},
            'Live rooms are not available in this view, so online play is off here. The campaign and bot battles work as usual.',
          ),
          el('p', {}, 'To play with friends, run the game yourself with '),
          el('code', {}, 'npm install && npm start'),
        );
        return;
      }
      A.net = null;
      const addr = el('input', {
        id: 'addr',
        type: 'text',
        placeholder: 'https://your-server.example',
        value: S.server || '',
      });
      put(
        box,
        S.server ? el('p', {}, `Nothing answered at ${S.server}.`) : null,
        el(
          'p',
          {},
          'Online rooms need a server, and this copy of the game has none. The campaign and bot battles work as usual.',
        ),
        el('p', {}, 'To play with friends, run your own with '),
        el('code', {}, 'npm install && npm start'),
        el('p', {}, 'and open the address it prints, or connect to one that is already running:'),
        location.protocol === 'https:'
          ? el('p.small', {}, 'This page is secure, so the server’s address has to start with https:// too.')
          : null,
        el('label', { for: 'addr' }, 'Server address'),
        el(
          'div.row',
          {},
          addr,
          this.btn('Connect', () => {
            try {
              S.server = addr.value.trim() ? new URL(addr.value.trim()).href : '';
            } catch {
              note.textContent = 'That does not look like an address. It should start with http:// or https://';
              return;
            }
            A.save();
            this.open('online');
          }),
        ),
      );
    })();
  }

  /* ---------------- the rest ---------------- */
  settings(from) {
    const A = this.app,
      S = A.settings,
      again = () => this.settings(from),
      slide = (k, label) =>
        el(
          'div.seg',
          {},
          el('label', { for: 'r-' + k }, label),
          el('input', {
            id: 'r-' + k,
            type: 'range',
            min: '0',
            max: '1',
            step: '0.05',
            value: String(S[k]),
            oninput: (e) => {
              S[k] = +e.target.value;
              A.audio.levels();
              A.save();
            },
            onchange: () => A.audio.play('good', 0.5),
          }),
        );
    const yes = (k, label) =>
        this.seg(label, ['Off', 'On'], S[k] ? 1 : 0, (i) => {
          S[k] = !!i;
          A.save();
          A.apply();
          again();
        }),
      L = Object.keys(LANGS);
    put(
      this.card,
      this.head('Settings', from || (() => this.open('title'))),
      el(
        'div.set',
        {},
        slide('music', 'Music'),
        slide('sfx', 'Sound effects'),
        ...(this.app.input.touch && !matchMedia('(any-pointer: fine)').matches
          ? []
          : [
              this.seg('Mouse', ['Modern', 'Classic'], S.scheme === 'classic' ? 1 : 0, (i) => {
                S.scheme = i ? 'classic' : 'modern';
                A.save();
                again();
              }),
              el(
                'p.small',
                {},
                S.scheme === 'classic'
                  ? 'Left mouse walks to the pointer, right mouse fires, both together throw a grenade.'
                  : 'W A S D moves, left mouse fires, right mouse throws.',
              ),
            ]),
        this.seg(
          'Squad radio',
          L.map((k) => LANGS[k]),
          L.indexOf(S.lang),
          (i) => {
            S.lang = L[i];
            A.save();
            again();
          },
        ),
        el('p.small', {}, 'Your squad calls out in this language with the English underneath.'),
        yes('speak', 'Read radio lines aloud'),
        this.seg('Picture', ['Chunky', 'Fine', 'Sharp'], S.pixel, (i) => {
          S.pixel = i;
          A.save();
          A.apply();
          again();
        }),
        yes('auto', 'Keep it smooth'),
        el('p.small', {}, 'Drops sparks, shadows and then detail when this device cannot keep up.'),
        yes('shake', 'Camera shake'),
        yes('scan', 'Scan lines'),
        el(
          'button.link',
          {
            type: 'button',
            onclick: () => {
              S.tips = 0;
              A.save();
              A.audio.play('good', 0.5);
            },
          },
          'Show the first-match hints again',
        ),
      ),
    );
  }
  help(from) {
    const K = (k, t) =>
        el(
          'tr',
          {},
          el(
            'th',
            { scope: 'row' },
            k.split(' ').map((x) => el('kbd', {}, x.replace('_', ' '))),
          ),
          el('td', {}, t),
        ),
      touch = this.app.input.touch || this.app.input.touching;
    put(
      this.card,
      this.head('How to play', from || (() => this.open('title'))),
      el(
        'div.cols.two',
        {},
        el(
          'div',
          {},
          el(
            'p',
            {},
            'You lead a small squad. They follow, take cover and shoot for themselves. If you fall, the next trooper takes over, and when the whole squad is gone you pick a class and come back in.',
          ),
          touch
            ? el(
                'p',
                {},
                'Drag on the left half of the screen to move and on the right half to aim. Push the right stick further to fire. Buttons for grenades, your gadget and vehicles sit above it, and the kit bag holds everything else.',
              )
            : el(
                'table.keys',
                {},
                el(
                  'tbody',
                  {},
                  K('W A S D', 'Move'),
                  K('Left_mouse', 'Fire'),
                  K('Right_mouse', 'Grenade, rocket or vehicle second weapon'),
                  K('Shift', 'Sprint'),
                  K('Space', 'Gadget, or your ride’s own trick'),
                  K('E', 'Get in, get out, plant or pull a tape'),
                  K('C', 'Change seat'),
                  K('R', 'Reload'),
                  K('Q', 'Squad: hold here or follow me'),
                  K('F', 'Squad: attack where I point'),
                  K('X', 'Take over the next trooper'),
                  K('B', 'Build cover with scrap'),
                  K('V', 'Spend tokens on call-ins'),
                  K('T', 'Order units, in Long Wave'),
                  K('L', 'Class and loadout for the next drop'),
                  K('M', 'Map'),
                  K('Tab', 'Scores'),
                  K('Enter', 'Chat, online'),
                ),
              ),
          el('p.small', {}, 'A gamepad works too: sticks to move and aim, triggers to fire and throw.'),
        ),
        el(
          'div',
          {},
          el('h3', {}, 'Levels'),
          el(
            'p',
            {},
            'Everything useful earns XP: takedowns, towers, healing, repairs, rides. It raises your career level, which opens perks, and the level of the class you were playing, which opens its other guns, throwables and gadgets.',
          ),
          el('h3', {}, 'Full Spectrum'),
          el(
            'p',
            {},
            'Seven towers and up to 64 troopers a side. Holding more of them drains the other side. The tower with the gold rings is on the air and counts for three, and every couple of minutes it moves.',
          ),
          el('h3', {}, 'Reading the map'),
          el(
            'p',
            {},
            'A red square marks the Flamingo start and a blue diamond marks the Tide start on the briefing map. Look for pale notches on the map and painted arrows on the ground to find open doorways.',
          ),
          el('h3', {}, 'Things to know'),
          el(
            'ul',
            {},
            el('li', {}, 'Low cover works: stand behind sandbags or in a crater and most shots miss.'),
            el(
              'li',
              {},
              'Almost everything breaks. Explosions dig craters, and rock faces can be opened with enough of them.',
            ),
            el(
              'li',
              {},
              'Scrap buys sandbags, a dugout, a field gun or a boombox beacon your squad can come back in at.',
            ),
            el('li', {}, 'Party crates fall mid-match. What is inside is loud and works once or twice.'),
          ),
        ),
      ),
      el('h3', {}, 'Motor pool'),
      el(
        'div.motor-pool',
        {},
        VEH.map(([k, t]) =>
          el(
            'div.ride',
            {},
            el('img', { src: ridePic(this.app.stage, k, '#879ba3'), alt: '' }),
            el(
              'div',
              {},
              el('b', {}, VEHICLES[k].name),
              el('div.ride-spec', {}, VEHICLES[k].seats + ' seats · ' + VEHICLES[k].hp + ' HP'),
              el('p', {}, t),
            ),
          ),
        ),
      ),
    );
  }
  pause() {
    const A = this.app,
      net = A.session?.kind !== 'local',
      ops = A.view.opts?.mode === 'ops',
      back = () => A.resume();
    this.back = back;
    put(
      this.card,
      el('header', {}, el('h2', {}, net ? 'Menu' : 'Paused')),
      A.session?.code
        ? el(
            'p',
            {},
            'Room code ',
            el('b.code', {}, A.session.code.toUpperCase()),
            A.net === 'server'
              ? this.btn(
                  'Copy link',
                  (e) => {
                    const u = new URL(A.serverBase());
                    u.hash = 'room=' + A.session.code;
                    navigator.clipboard?.writeText(u.href).then(
                      () => {
                        e.target.textContent = 'Link copied';
                      },
                      () => {
                        e.target.textContent = u.href;
                      },
                    );
                  },
                  '.quiet',
                )
              : null,
          )
        : null,
      el(
        'div.stack',
        {},
        this.btn(net ? 'Back to the match' : 'Resume', back, '.go', { 'data-first': true }),
        this.btn('How to play', () => this.open('help', () => this.open('pause'))),
        this.btn('Settings', () => this.open('settings', () => this.open('pause'))),
        net && !ops
          ? this.btn('Switch sides', () => {
              A.send({ t: 'team' });
              back();
            })
          : null,
        this.btn(ops && !net ? 'Leave the mission' : 'Leave the match', () => A.quit()),
      ),
      ops && !net ? el('p.small', {}, 'Troopers you have already lost stay lost if you leave.') : null,
    );
  }
  results(o, extra) {
    const A = this.app,
      v = A.view,
      ops = v.opts.mode === 'ops',
      won = o.winner === v.team,
      draw = o.winner < 0,
      net = A.session?.kind,
      me = o.pl.find((p) => p[0] === v.you),
      runs = net !== 'net' && !(net === 'shared' && !A.session.hosting);
    this.back = null;
    const side = (t) => {
      const L = o.pl.filter((p) => p[2] === t).sort((a, b) => b[5] - a[5]);
      return el(
        'table.t' + t,
        {},
        el('caption', {}, TEAMS[t].name),
        el(
          'thead',
          {},
          el(
            'tr',
            {},
            ['Name', 'Score', 'Kills', 'Lost'].map((h) => el('th', { scope: 'col' }, h)),
          ),
        ),
        el(
          'tbody',
          {},
          L.filter((p, i) => i < 8 || p[0] === v.you).map((p) =>
            el(
              'tr' + (p[0] === v.you ? '.me' : ''),
              {},
              el('td', {}, p[1]),
              el('td', {}, p[5]),
              el('td', {}, p[6]),
              el('td', {}, p[7]),
            ),
          ),
        ),
      );
    };
    put(
      this.card,
      el(
        'header',
        {},
        el(
          'h2.' + (won ? 'won' : 'lost'),
          {},
          draw ? 'Nobody wins' : won ? (ops ? 'Mission cleared' : 'You won') : ops ? 'Mission failed' : 'You lost',
        ),
        el('p', {}, o.reason),
      ),
      extra?.quote ? el('blockquote', {}, extra.quote, el('cite', {}, 'Luz, 88.5 FM')) : null,
      this.earned(extra?.xp),
      ops
        ? el(
            'div.after',
            {},
            me ? el('p', {}, `${me[6]} kills in ${mmss((v.meta?.tick || 0) / 30)}.`) : null,
            extra?.lost.length
              ? el(
                  'div',
                  {},
                  el('h3', {}, 'Did not come back'),
                  el(
                    'div.tags',
                    {},
                    extra.lost.map((m) => el('span.tag', {}, m.name)),
                  ),
                )
              : won
                ? el('p', {}, 'Everyone came back.')
                : null,
            extra?.up.length
              ? el(
                  'div',
                  {},
                  el('h3', {}, 'Promoted'),
                  el(
                    'ul',
                    {},
                    extra.up.map((m) => el('li', {}, `${m.name}, now ${RANKS[m.rank]}`)),
                  ),
                )
              : null,
            extra?.joined.length ? el('p', {}, `New in the platoon: ${extra.joined.join(', ')}.`) : null,
          )
        : el('div.tables', {}, side(0), side(1)),
      el(
        'div.row',
        {},
        runs
          ? this.btn(ops ? (won ? 'Next mission' : 'Try again') : 'Next battle', () => A.next(), '.go', {
              'data-first': true,
            })
          : el('p', {}, 'The next one starts in a few seconds.'),
        this.btn('Leave', () => A.quit()),
      ),
    );
  }
  wait(t) {
    this.back = () => this.app.quit();
    put(
      this.card,
      el('header', {}, el('h2', {}, t)),
      el(
        'div.row',
        {},
        this.btn('Cancel', () => this.app.quit()),
      ),
    );
  }
}
