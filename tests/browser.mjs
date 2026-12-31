// Plays the real page in Chromium: solo, over the server with two people, and in a shared page room (mocked).
//   npm run test:browser              needs Playwright available to Node
//   node tests/browser.mjs solo       or: phone, career, ends, elsewhere, server, shared
import assert from 'node:assert/strict';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
process.env.PORT = '0';
process.env.QUIET = '1';
const { server, close, rooms } = await import('../server.mjs');
if (!server.listening) await once(server, 'listening');
const url = `http://localhost:${server.address().port}/`,
  out = process.env.SHOTS;
if (out) mkdirSync(out, { recursive: true });
const browser = await chromium.launch({
    args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  }),
  faults = [];

/** Stands in for the page room: same calls and limits, carried between tabs of one browser. */
const ROOM = () => {
  const chan = new BroadcastChannel('room'),
    me = Math.random().toString(36).slice(2),
    rooms = new Map();
  let left = 80,
    at = performance.now();
  window.roomStats = { sent: 0, dropped: 0, bytes: 0, biggest: 0 };
  const size = (d) => new TextEncoder().encode(JSON.stringify(d)).length,
    spend = () => {
      const n = performance.now();
      left = Math.min(80, left + (n - at) * 0.04);
      at = n;
      if (left < 1) {
        roomStats.dropped++;
        return false;
      }
      left--;
      return true;
    };
  const join = async (name) => {
    if (!/^[a-z0-9][a-z0-9_.-]{0,47}$/.test(name)) throw { code: 'invalid_argument' };
    if (rooms.has(name)) return rooms.get(name);
    const peers = new Map([[me, { peer: me, sameTab: true, presence: {} }]]),
      subs = {},
      watch = [];
    let mine = {},
      dirty = false,
      gone = false;
    const tell = () => {
        for (const f of watch) f({ peers: [...peers.values()] });
      },
      post = (k, d) => chan.postMessage({ room: name, from: me, k, d }),
      hear = (e) => {
        const m = e.data;
        if (m.room !== name || gone) return;
        if (m.k === 'hi') post('p', mine);
        if (m.k === 'p' || m.k === 'hi') {
          peers.set(m.from, { peer: m.from, sameTab: false, presence: m.d || {} });
          tell();
        } else if (m.k === 'bye') {
          peers.delete(m.from);
          tell();
        } else for (const f of subs[m.k] || []) f({ topic: m.k, data: m.d, peer: m.from });
      };
    chan.addEventListener('message', hear);
    const t = setInterval(() => {
      if (dirty && spend()) {
        dirty = false;
        post('p', mine);
      }
    }, 33);
    post('hi', mine);
    const r = {
      name,
      async emit(topic, data) {
        const n = size(data);
        if (n > 4096) {
          roomStats.big = n;
          throw { code: 'invalid_argument', message: n + ' bytes' };
        }
        roomStats.biggest = Math.max(roomStats.biggest, n);
        if (!spend()) return;
        roomStats.sent++;
        roomStats.bytes += n;
        if (Math.random() < 0.03) return;
        if (window.loseStart && /"t":"start"/.test(data.d)) {
          window.loseStart = false;
          roomStats.lostStart = true;
          return;
        }
        post(topic, data);
      },
      on(topic, f) {
        (subs[topic] ||= []).push(f);
        return () => {};
      },
      async presence(p) {
        if (!p || typeof p !== 'object') throw { code: 'invalid_argument' };
        const next = { ...mine, ...p };
        if (size(next) > 4096) {
          roomStats.big = size(next);
          throw { code: 'invalid_argument' };
        }
        mine = JSON.parse(JSON.stringify(next));
        peers.set(me, { peer: me, sameTab: true, presence: mine });
        dirty = true;
      },
      peers: () => [...peers.values()],
      onPeers(f) {
        watch.push(f);
        queueMicrotask(() => f({ peers: [...peers.values()] }));
        return () => {};
      },
      connected: () => true,
      async leave() {
        gone = true;
        clearInterval(t);
        post('bye');
        rooms.delete(name);
      },
    };
    rooms.set(name, r);
    return r;
  };
  window.claude = { use: async (n) => (n === 'room' ? { join } : null) };
};
const PILOT = () => {
  game.settings.tips = 9;
  let t0 = performance.now();
  game.input.frame = () => {
    const v = game.view,
      e = v.eye;
    let t = null,
      bd = 1e9;
    for (const q of v.ents.values())
      if (q.kind === 's' && q.team !== v.team) {
        const d = Math.hypot(q.x - e.x, q.y - e.y);
        if (d < bd) {
          bd = d;
          t = q;
        }
      }
    const w = (performance.now() - t0) / 700;
    return t
      ? {
          mx: bd > 12 ? (t.x - e.x) / bd : Math.sin(w),
          my: bd > 12 ? (t.y - e.y) / bd : Math.cos(w),
          ax: t.x,
          ay: t.y,
          b: bd < 30 ? 1 : 0,
        }
      : { mx: Math.sin(w), my: 0, ax: e.x + 5, ay: e.y, b: 0 };
  };
};
const tab = async (ctx, name, at = url) => {
  const p = await ctx.newPage();
  p.setDefaultTimeout(15000);
  p.on('pageerror', (e) => faults.push(`${name}: ${e.message} ${e.stack?.split('\n')[1] || ''}`));
  p.on('console', (m) => {
    if (m.type() === 'error' && !/404/.test(m.text())) faults.push(`${name}: ${m.text().slice(0, 300)}`);
  });
  await p.goto(at);
  return p;
};
/** Software rendering is slow, so the network scenarios draw one frame in eight. */
const calm = (p) =>
  p.evaluate(() => {
    const s = game.stage,
      draw = s.render.bind(s);
    let n = 0;
    s.render = (...a) => {
      if (n++ % 8 === 0) draw(...a);
    };
  });
const ctx = (o = {}) => browser.newContext({ viewport: { width: 640, height: 400 }, ...o }),
  shot = (p, n) => out && p.screenshot({ path: `${out}/${n}.png` }),
  playing = (p) => p.waitForFunction(() => game.playing && game.view.me?.x !== undefined),
  state = (p) =>
    p.evaluate(() => ({
      me: game.view.me,
      team: game.view.team,
      people: [...game.view.pl.values()].filter((x) => !x[3]).map((x) => x[1]),
      code: game.session.code,
      tick: game.view.meta.tick,
      solid: [...game.view.map.solid].reduce((a, b, i) => (a * 31 + b * (i + 1)) % 1e9, 7),
      stats: window.roomStats,
      frames: game.frames,
    }));

/** Runs matches on the page's own thread, where a test can reach in and finish them. */
const reach = (c) =>
  c.addInitScript(() => {
    window.Worker = undefined;
  });
const grab = (p) =>
  p.evaluate(async () => {
    const { HostLoop } = await import('./js/client/hostloop.js'),
      run = HostLoop.prototype.run;
    HostLoop.prototype.run = function () {
      if (this.host) window.H = this.host;
      return run.call(this);
    };
  });
const finish = (p, winner) => p.evaluate((w) => H.world.end(w, 'Test over'), winner);
async function ends() {
  const c = await ctx({ viewport: { width: 412, height: 777 }, hasTouch: true, isMobile: true });
  await reach(c);
  const p = await tab(c, 'ends');
  await grab(p);
  await calm(p);
  const tap = (n) => p.getByRole('button', { name: n }).tap(),
    page = (t) => p.getByRole('heading', { name: t }).waitFor();
  await tap(/^A1/);
  await tap('Start mission');
  await playing(p);
  await finish(p, 1);
  await page('Mission failed');
  await tap('Try again');
  await tap('Start mission');
  await playing(p);
  await p.evaluate(() => {
    for (const s of H.world.soldiers.filter((s) => s.team === 1))
      H.world.hurt(s, 9999, { pid: game.view.you, team: 0, w: 'smg' });
  });
  await page('Mission cleared');
  await shot(p, 'ends-cleared');
  await tap('Next mission');
  await tap('Start mission');
  await playing(p);
  assert.match(await p.evaluate(() => game.view.meta.st.goals[0][0]), /dens/, 'mission two follows mission one');
  await p.evaluate(() => game.quit());
  await tap(/^Back$/);
  await tap(/^B1/);
  await tap('Start battle');
  await playing(p);
  const map = await p.evaluate(() => game.view.opts.map);
  await finish(p, 0);
  await page('You won');
  await tap('Next battle');
  await playing(p);
  assert.notEqual(await p.evaluate(() => game.view.opts.map), map, 'the next battle is somewhere else');
}
async function solo() {
  const p = await tab(await ctx(), 'solo');
  await p.getByRole('button', { name: /^A1/ }).click();
  await p.getByRole('button', { name: 'Start mission' }).click();
  await playing(p);
  await p.evaluate(PILOT);
  const a = await state(p);
  await p.waitForTimeout(5000);
  const b = await state(p);
  assert.ok(b.tick > a.tick + 60, 'the match runs');
  assert.ok(b.me.k > a.me.k + 60, 'input arrives');
  await shot(p, 'solo');
  await p.keyboard.press('Escape');
  await p.getByRole('button', { name: 'Resume' }).waitFor();
  const t0 = (await state(p)).tick;
  await p.waitForTimeout(700);
  assert.ok((await state(p)).tick <= t0 + 16, 'solo play really pauses');
  await p.getByRole('button', { name: 'Leave the mission' }).click();
  await p.getByRole('button', { name: 'Start mission' }).waitFor();
  for (const page of ['How to play', 'Settings']) {
    await p
      .getByRole('button', { name: 'Back', exact: true })
      .click()
      .catch(() => {});
    await p.getByRole('button', { name: page }).click();
    assert.ok(await p.getByRole('heading', { name: page }).isVisible());
  }
}
async function together(kind) {
  const one = await ctx(),
    two = kind === 'shared' ? one : await ctx();
  if (kind === 'shared') {
    await reach(one);
    await one.addInitScript(ROOM);
    await one.route('**/rooms', (r) => r.fulfill({ status: 404, body: '' }));
  }
  const a = await tab(one, kind + ' host'),
    b = await tab(two, kind + ' guest');
  for (const [p, n] of [
    [a, 'Ana'],
    [b, 'Beto'],
  ]) {
    await calm(p);
    if (kind === 'shared') await grab(p);
    await p.getByRole('button', { name: /^B2/ }).click();
    await p.fill('#name', n);
  }
  await a.getByRole('button', { name: 'Make a room' }).click();
  await a.getByRole('button', { name: 'Open the room' }).click();
  await playing(a);
  const { code } = await state(a);
  await b.getByRole('button', { name: new RegExp(code, 'i') }).click();
  await playing(b);
  await a.evaluate(PILOT);
  await b.evaluate(PILOT);
  await a.waitForTimeout(8000);
  await b.evaluate(() => {
    game.send({ t: 'chat', m: 'hola' });
    game.cmd({ t: 'order', o: 'hold', x: 1, y: 1 });
  });
  await a.waitForFunction(() => /Beto: hola/.test(document.querySelector('#h-chatlog').textContent));
  await b.waitForFunction(() => game.view.me.o === 'hold' || game.view.me.x === undefined);
  const [x, y] = [await state(a), await state(b)];
  assert.deepEqual(x.people.sort(), ['Ana', 'Beto']);
  assert.deepEqual(y.people.sort(), ['Ana', 'Beto']);
  assert.notEqual(x.team, y.team);
  assert.ok(y.me.k > 60, 'the guest is being heard');
  await shot(a, kind + '-host');
  await shot(b, kind + '-guest');
  if (kind === 'shared') {
    assert.equal(x.stats.big, undefined, 'a message was over the size limit');
    assert.equal(y.stats.big, undefined, 'presence was over the size limit');
    console.log('  room traffic', x.stats, 'guest', y.stats);
  }
  const first = await b.evaluate(() => game.view.opts.map);
  if (kind === 'server') rooms.get(code).host.world.end(0, 'Test over');
  else await finish(a, 0);
  await Promise.all(
    [
      [a, x],
      [b, y],
    ].map(([p, q]) => p.getByRole('heading', { name: q.team === 0 ? 'You won' : 'You lost' }).waitFor()),
  );
  if (kind === 'shared') {
    await a.evaluate(() => {
      window.loseStart = true;
    });
    await a.getByRole('button', { name: 'Next battle' }).click();
  }
  await Promise.all(
    [a, b].map((p) =>
      p.waitForFunction((m) => game.playing && game.view.opts.map !== m && game.view.me?.x !== undefined, first, {
        timeout: 25000,
      }),
    ),
  );
  if (kind === 'shared') assert.ok((await state(a)).stats.lostStart, 'the lost start was tried');
  await a.waitForTimeout(2600);
  for (const p of [a, b])
    assert.ok(await p.evaluate(() => game.playing && !game.over), 'a late "over" does not end the next match');
  await a.evaluate(() => game.quit());
  if (kind === 'shared') await b.getByText('The host left').waitFor({ timeout: 14000 });
}
/** A plain copy of the files in a folder on another site, the way GitHub Pages serves them: solo works, and so do a server's rooms. */
async function elsewhere() {
  const site = http.createServer(async (req, res) => {
    const file = req.url.replace(/[?#].*/, '').replace(/^\/magenta-line\//, '') || 'index.html';
    try {
      if (!req.url.startsWith('/magenta-line/')) throw 0;
      const body = await readFile(new URL('../public/' + file, import.meta.url)),
        type = { html: 'text/html', js: 'text/javascript', css: 'text/css' }[file.split('.').pop()];
      res.writeHead(200, { 'content-type': type || 'application/octet-stream' }).end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  await once(site.listen(0), 'listening');
  try {
    const p = await tab(await ctx(), 'elsewhere', `http://localhost:${site.address().port}/magenta-line/`);
    await calm(p);
    await p.evaluate(() => game.playBattle({ mode: 'skirmish', map: 'mall', bots: 2, squad: 2, skill: 1, team: 0 }));
    await playing(p);
    assert.ok(await p.evaluate(() => game.session.run.worker), 'the match runs in a worker');
    await p.evaluate(() => game.quit());
    await p.evaluate(() => game.ui.open('online'));
    await p.fill('#addr', url);
    await p.getByRole('button', { name: 'Connect' }).click();
    await p.getByRole('button', { name: 'Make a room' }).click();
    await p.getByRole('button', { name: 'Open the room' }).click();
    await playing(p);
    assert.ok(rooms.has((await state(p)).code), 'the room is on the server');
    const link = await p.evaluate(() => {
      navigator.clipboard.writeText = async (t) => void (window.copied = t);
      game.pause();
      document.querySelector('#card .btn.quiet').click();
      return window.copied;
    });
    assert.ok(link.startsWith(url) && /#room=[a-z]{4}$/i.test(link), `the room link goes to the server: ${link}`);
  } finally {
    site.close();
  }
}
/** What reaches the screen in the strip above a phone menu. A scrolling panel once made the browser drop the battle there. */
async function strip(p) {
  const { data } = await (
    await p.context().newCDPSession(p)
  ).send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: false,
  });
  return p.evaluate(async (d) => {
    const img = new Image();
    img.src = 'data:image/png;base64,' + d;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = 60;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    return new Set(new Uint32Array(g.getImageData(0, 0, c.width, c.height).data.buffer)).size;
  }, data);
}
async function phone() {
  const p = await tab(await ctx({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true }), 'phone');
  await p.waitForTimeout(1500);
  assert.ok((await strip(p)) > 20, 'the battle shows above the menu');
  const wide = () =>
    p.evaluate(() => document.querySelector('#card').scrollWidth - document.querySelector('#card').clientWidth);
  for (const page of [/^A1/, /^B1/, /^B2/, /^C1/, /^C2/, /How to play/, /Settings/]) {
    await p.getByRole('button', { name: page }).tap();
    await p.waitForTimeout(150);
    assert.ok((await wide()) <= 1, `${page} is wider than a phone`);
    await p.getByRole('button', { name: 'Back', exact: true }).tap();
  }
  await p.getByRole('button', { name: /^B1/ }).tap();
  await p.getByRole('button', { name: 'Start battle' }).tap();
  await playing(p);
  assert.deepEqual(
    await p.evaluate(() =>
      [...document.querySelectorAll('#h-score *')]
        .filter((e) => {
          const r = e.getBoundingClientRect();
          return r.width && (r.left < 0 || r.right > innerWidth);
        })
        .map((e) => e.outerHTML.slice(0, 60)),
    ),
    [],
    'the score fits the screen',
  );
  const x0 = (await state(p)).me.x;
  await p.evaluate(() => {
    const c = document.querySelector('#game'),
      ev = (t, x, y) =>
        (t === 'pointerdown' ? c : window).dispatchEvent(
          new PointerEvent(t, { pointerId: 5, pointerType: 'touch', clientX: x, clientY: y, bubbles: true }),
        );
    ev('pointerdown', 80, 600);
    ev('pointermove', 132, 590);
  });
  await p.waitForTimeout(1500);
  assert.ok(Math.abs((await state(p)).me.x - x0) > 1.5, 'the left stick walks');
  assert.ok(await p.locator('#tb-alt').isVisible());
  const boxes = await p.evaluate(() =>
      [...document.querySelectorAll('#h-touch .tb:not([hidden]), #mini, #h-squad, #h-gun, #h-score')]
        .filter((n) => n.offsetParent && !n.hidden)
        .map((n) => {
          const r = n.getBoundingClientRect();
          return { id: n.id, l: r.left, t: r.top, r: r.right, b: r.bottom };
        }),
    ),
    H = 740;
  for (const q of boxes) assert.ok(q.b < H * 0.4 || q.t > H * 0.77, `${q.id} is in the middle of the screen`);
  for (const q of boxes)
    for (const o of boxes)
      if (q !== o)
        assert.ok(q.r <= o.l + 1 || o.r <= q.l + 1 || q.b <= o.t + 1 || o.b <= q.t + 1, `${q.id} overlaps ${o.id}`);
  await shot(p, 'phone');
}

/** Class and loadout, a 64 a side battle, going down, a drop on the map, the result, and the same career after a reload. */
async function career() {
  const c = await ctx({ viewport: { width: 412, height: 777 }, hasTouch: true, isMobile: true });
  await reach(c);
  const p = await tab(c, 'career');
  await grab(p);
  await calm(p);
  const tap = (n) => p.getByRole('button', { name: n }).tap(),
    saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('magenta-line:career') || 'null'));
  await tap(/^C1/);
  await tap(/^Heavy/);
  await tap(/^High-Tops/);
  assert.ok(await p.getByRole('button', { name: /^Royalties/ }).isDisabled(), 'locked until its level');
  await tap(/^Back$/);
  await tap(/^B1/);
  await tap(/^Full Spectrum|^B1/);
  await tap(/^64$/);
  await tap('Start battle');
  await playing(p);
  const now = await p.evaluate(() => {
    const W = H.world,
      me = W.players.get(game.view.you);
    return {
      mode: H.opts.mode,
      kit: me.kit,
      perk: me.lo.perk,
      a: [...W.players.values()].filter((q) => q.team === 0).length * H.opts.squad,
    };
  });
  assert.deepEqual(now, { mode: 'spectrum', kit: 'heavy', perk: 'hightops', a: 64 });
  await p.evaluate(() => {
    const W = H.world,
      you = game.view.you,
      me = W.players.get(you);
    let n = 0;
    for (const s of [...W.soldiers])
      if (s.team === 1 && n < 9) {
        n++;
        s.safe = s.chute = 0;
        W.hurt(s, 9999, { pid: you, sid: me.lead, team: 0, w: 'lmg' });
      }
  });
  await p.waitForFunction(() => /\+\d/.test(JSON.stringify(game.hud.pops || [])) || game.view.meta.rec?.k >= 9);
  await p.evaluate(() => {
    const W = H.world,
      me = W.players.get(game.view.you);
    for (const id of [...me.squad]) {
      const s = W.byId.get(id);
      s.safe = s.chute = 0;
      W.hurt(s, 9999, { pid: -1, team: 1, w: 'smg' });
    }
  });
  await p.locator('#h-deploy .kits').waitFor();
  await p
    .locator('#h-deploy')
    .getByRole('button', { name: /^Patch/ })
    .tap();
  await p.locator('#h-deploy .kit.on', { hasText: 'Patch' }).waitFor();
  await p.waitForFunction(() => document.querySelector('#h-deploy canvas')?.getBoundingClientRect().height > 40);
  const box = await p.locator('#h-deploy canvas').boundingBox(),
    spot = await p.evaluate(() => {
      const s = game.view.meta.sp.at(-1),
        M = game.view.map;
      return [s[0], s[2] / M.w, s[3] / M.h];
    });
  await p.touchscreen.tap(box.x + spot[1] * box.width, box.y + spot[2] * box.height);
  await p.waitForFunction((id) => game.hud.at === id, spot[0]);
  await shot(p, 'career-drop');
  assert.ok(box.y + box.height <= 777, 'the drop map is on the screen');
  await playing(p);
  assert.equal(
    await p.evaluate(() => H.world.players.get(game.view.you).kit),
    'patch',
    'the next life is the class you picked',
  );
  await p.waitForTimeout(500);
  await finish(p, 0);
  await p.getByRole('heading', { name: 'You won' }).waitFor();
  await shot(p, 'career-result');
  const a = await saved(),
    shown = await p.locator('.xp .level').innerText();
  assert.equal(a.games, 1);
  assert.equal(a.k, 9);
  assert.ok(a.medals.first);
  assert.ok(a.xp > 1000);
  assert.match(shown.replace(/,/g, ''), new RegExp(`\\+${a.xp} XP`), 'the page shows what was saved');
  await tap(/^Next battle$/);
  await playing(p);
  await p.waitForTimeout(400);
  assert.equal((await saved()).xp, a.xp, 'banked once');
  await p.evaluate(() => {
    const W = H.world,
      you = game.view.you;
    W.award(W.players.get(you), 'capture', 1, {});
  });
  await p.waitForFunction(() => game.view.meta.rec?.xp > 0);
  const more = await p.evaluate(() => game.view.meta.rec.xp);
  await p.reload();
  await p.getByRole('button', { name: /^C2/ }).waitFor();
  const b = await saved();
  assert.ok(b.xp >= a.xp + more, 'closing the page keeps what was earned');
  assert.equal(b.games, 1);
  await tap(/^C2/);
  assert.match(await p.locator('.level').first().innerText(), new RegExp(b.xp.toLocaleString('en-US')));
  await shot(p, 'career-page');
  // A device that cannot keep up gives things up one at a time, and one that can is left alone.
  const ease = await p.evaluate(() => {
    const s = game.stage,
      go = (dt, n) => {
        for (let i = 0; i < n; i++) s.keepUp(dt);
        return s.ease;
      };
    s.auto = true;
    s.setEase(0);
    s.pace = { t: 0, n: -90 };
    const fast = go(1 / 60, 1200),
      slow = go(1 / 25, 400),
      worst = go(1 / 12, 2000);
    s.setEase(0);
    s.auto = false;
    s.pace = { t: 0, n: 0 };
    return { fast, slow, worst, off: go(1 / 12, 900) };
  });
  assert.equal(ease.fast, 0);
  assert.ok(ease.slow >= 1 && ease.slow < 4);
  assert.equal(ease.worst, 4);
  assert.equal(ease.off, 0);
}

const ALL = {
    solo,
    phone,
    career,
    ends,
    elsewhere,
    server: () => together('server'),
    shared: () => together('shared'),
  },
  want = process.argv.slice(2).filter((n) => ALL[n]);
let bad = 0;
for (const n of want.length ? want : Object.keys(ALL)) {
  const t = Date.now();
  try {
    await ALL[n]();
    console.log(`ok   ${n} (${((Date.now() - t) / 1000).toFixed(1)}s)`);
  } catch (e) {
    bad++;
    console.log(`FAIL ${n}: ${e.message}`);
  }
}
await browser.close();
close();
if (faults.length) {
  bad++;
  console.log('page errors:\n' + [...new Set(faults)].join('\n'));
}
process.exit(bad ? 1 : 0);
