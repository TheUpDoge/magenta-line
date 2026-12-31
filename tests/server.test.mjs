import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { once } from 'node:events';
import { gunzipSync } from 'node:zlib';
import WebSocket from 'ws';
process.env.PORT = '0';
process.env.QUIET = '1';
const { server, rooms, close } = await import('../server.mjs');
if (!server.listening) await once(server, 'listening');
const { unpack } = await import('../public/js/shared/protocol.js');
const port = server.address().port,
  base = `http://localhost:${port}`;

function client() {
  const ws = new WebSocket(`ws://localhost:${port}/play`),
    c = { ws, msgs: [], packs: 0, me: null, say: (m) => ws.send(JSON.stringify(m)) };
  ws.binaryType = 'arraybuffer';
  ws.on('message', (d, bin) => {
    if (bin) {
      const p = unpack(new Uint8Array(d));
      c.packs++;
      c.snap = p.snap;
      c.me = p.json.me;
      c.wake?.();
    } else {
      c.msgs.push(JSON.parse(d));
      c.wake?.();
    }
  });
  c.until = async (f, ms = 5000) => {
    const t = Date.now();
    for (;;) {
      const v = f(c);
      if (v) return v;
      if (Date.now() - t > ms) throw new Error('timed out waiting for ' + f);
      await new Promise((r) => {
        c.wake = r;
        setTimeout(r, 100);
      });
    }
  };
  c.get = (t) => c.until((q) => q.msgs.find((m) => m.t === t));
  return c;
}
test.after(close);

test('serves the game and nothing outside it', async () => {
  const page = await fetch(base + '/');
  assert.equal(page.status, 200);
  assert.match(await page.text(), /Magenta Line/);
  assert.equal(
    (await fetch(base + '/js/client/main.js')).headers.get('content-type'),
    'text/javascript; charset=utf-8',
  );
  for (const p of ['/../server.mjs', '/..%2fserver.mjs', '/%2e%2e/package.json', '/js/', '/nope'])
    assert.equal((await fetch(base + p)).status, 404, p);
  assert.equal((await fetch(base + '/', { method: 'POST' })).status, 404);
});

test('files are compressed and only sent again when they change', async () => {
  const ask = (path, headers) =>
    new Promise((done, fail) =>
      http
        .get(base + path, { headers }, (r) => {
          const parts = [];
          r.on('data', (d) => parts.push(d)).on('end', () =>
            done({ status: r.statusCode, h: r.headers, body: Buffer.concat(parts) }),
          );
        })
        .on('error', fail),
    );
  const path = '/js/shared/world.js',
    plain = await ask(path, {}),
    zip = await ask(path, { 'accept-encoding': 'gzip, br' });
  assert.equal(plain.h['content-encoding'], undefined);
  assert.equal(zip.h['content-encoding'], 'gzip');
  assert.ok(gunzipSync(zip.body).equals(plain.body) && zip.body.length < plain.body.length / 2);
  const again = await ask(path, { 'if-none-match': zip.h.etag });
  assert.equal(again.status, 304);
  assert.equal(again.body.length, 0);
  assert.equal((await ask('/fonts/VT323.woff2', { 'accept-encoding': 'gzip' })).h['content-encoding'], undefined);
});

test('a copy of the game on another site can read the room list', async () => {
  const r = await fetch(base + '/rooms', { headers: { origin: 'https://elsewhere.example' } });
  assert.equal(r.headers.get('access-control-allow-origin'), '*');
  assert.ok(Array.isArray(await r.json()));
});

test('two people play in one room', async () => {
  const a = client(),
    b = client();
  await Promise.all([once(a.ws, 'open'), once(b.ws, 'open')]);
  a.say({
    t: 'create',
    opts: { mode: 'signal', map: 'keys', bots: 3, squad: 2 },
    pub: true,
    info: { name: 'Ana', kit: 'heavy' },
  });
  const { code } = await a.get('room');
  assert.match(code, /^[A-Z]{4}$/);
  const sa = await a.get('start');
  assert.equal((await (await fetch(base + '/rooms')).json())[0].code, code);
  b.say({ t: 'join', code: code.toLowerCase(), info: { name: 'Beto', kit: 'drifter' } });
  const sb = await b.get('start');
  assert.notEqual(sa.you, sb.you);
  assert.notEqual(sa.team, sb.team, 'the second player balances the sides');
  await b.until((c) => c.me?.x !== undefined);
  const x0 = b.me.x;
  let q = 0;
  const t = setInterval(() => b.say({ t: 'i', a: [++q, 1, 0, 120, 60, 0] }), 33);
  await b.until((c) => c.me?.k > 12 && Math.abs(c.me.x - x0) > 1);
  clearInterval(t);
  await a.until((c) => c.snap.s.some((s) => s.pid === sb.you));
  b.say({ t: 'chat', m: 'hola <b>' });
  assert.equal((await a.until((c) => c.msgs.find((m) => m.t === 'chat' && m.from === 'Beto'))).m, 'hola <b>');
  b.ws.close();
  await new Promise((r) => setTimeout(r, 200));
  assert.equal(rooms.get(code).members.size, 1);
  a.ws.close();
});

test('bad codes and noise get a polite answer or none', async () => {
  const c = client();
  await once(c.ws, 'open');
  c.ws.send('not json');
  c.ws.send(JSON.stringify([1]));
  c.ws.send(Buffer.from([1, 2, 3]));
  c.say({ t: 'join', code: 'ZZZZ' });
  assert.match((await c.get('err')).m, /No room/);
  c.say({ t: 'ping', n: 4 });
  assert.equal((await c.get('pong')).n, 4);
  c.ws.close();
});

test('a 64 a side room takes 32 people and keeps time with them all', async () => {
  const say = {
      t: 'create',
      opts: { mode: 'spectrum', map: 'mile', size: 64, squad: 4 },
      pub: true,
      info: { name: 'P0', team: 0 },
    },
    all = [client()];
  await once(all[0].ws, 'open');
  all[0].say(say);
  const { code } = await all[0].get('room');
  for (let i = 1; i < 32; i++) all.push(client());
  await Promise.all(all.slice(1).map((c) => once(c.ws, 'open')));
  all.slice(1).forEach((c, i) => c.say({ t: 'join', code, info: { name: 'P' + (i + 1), lo: { gun: 9 }, lv: 1e9 } }));
  await Promise.all(all.map((c) => c.get('start')));
  const room = rooms.get(code),
    W = room.host.world,
    people = [...W.players.values()];
  assert.equal(people.length, 32);
  assert.equal(people.filter((p) => p.bot).length, 0, 'everybody is a person');
  assert.equal(people.filter((p) => p.team === 0).length, 16);
  const late = client();
  await once(late.ws, 'open');
  late.say({ t: 'join', code, info: {} });
  assert.match((await late.get('err')).m, /full/);
  late.ws.close();
  let q = 0;
  const beat = setInterval(() => {
      q++;
      all.forEach((c, i) => c.say({ t: 'i', a: [q, Math.cos(i + q / 40), Math.sin(i + q / 40), 128, 80, 1] }));
    }, 33),
    t0 = Date.now(),
    k0 = W.tick,
    bytes = all.map(() => 0);
  all.forEach((c, i) =>
    c.ws.on('message', (d, bin) => {
      if (bin) bytes[i] += d.byteLength;
    }),
  );
  await new Promise((r) => setTimeout(r, 6000));
  clearInterval(beat);
  const sec = (Date.now() - t0) / 1000,
    rate = (W.tick - k0) / sec,
    kb = Math.max(...bytes) / sec / 1024;
  console.log(
    `# 32 people, ${W.soldiers.length} troopers: ${rate.toFixed(1)} steps a second, at most ${kb.toFixed(0)} KB a second each`,
  );
  assert.ok(rate > 28, `${rate} steps a second`);
  assert.ok(kb < 150, `${kb} KB a second`);
  assert.ok(
    all.every((c) => c.me?.k > 60),
    'everybody is heard',
  );
  all.forEach((c) => c.ws.close());
});

test('campaign rooms hold four', async () => {
  const cs = Array.from({ length: 5 }, client);
  await Promise.all(cs.map((c) => once(c.ws, 'open')));
  cs[0].say({
    t: 'create',
    opts: { mode: 'ops', mission: 1 },
    info: { name: 'One', roster: [{ name: 'Ada', kit: 'patch', rank: 2 }] },
  });
  const { code } = await cs[0].get('room');
  for (const c of cs.slice(1, 4)) {
    c.say({ t: 'join', code, info: {} });
    await c.get('start');
  }
  cs[4].say({ t: 'join', code, info: {} });
  assert.match((await cs[4].get('err')).m, /full/);
  for (const c of cs) c.ws.close();
});
