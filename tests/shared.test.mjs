// A room inside a shared page: the host's browser runs the match and has a strict budget for messages.
import test from 'node:test';
import assert from 'node:assert/strict';

const LIMIT = 40,
  bus = new Map(),
  sent = [];
globalThis.claude = {
  use: async () => ({
    join: async (name) => {
      const room = bus.get(name) || bus.set(name, new Set()).get(name),
        me = { peer: Math.random().toString(36).slice(2), presence: {}, on: {}, watch: [] };
      room.add(me);
      const tell = () => {
        for (const p of room) for (const f of p.watch) f();
      };
      return {
        async emit(t, d) {
          const n = Buffer.byteLength(JSON.stringify(d));
          assert.ok(n <= 4096, `${n} bytes in one message`);
          sent.push({ at: performance.now(), who: me.peer, n, to: d.to });
          const c = JSON.parse(JSON.stringify(d));
          setTimeout(() => {
            for (const p of room) if (p !== me) for (const f of p.on[t] || []) f({ data: c, peer: me.peer });
          }, 20);
        },
        async presence(p) {
          me.presence = JSON.parse(JSON.stringify({ ...me.presence, ...p }));
          assert.ok(Buffer.byteLength(JSON.stringify(me.presence)) <= 4096, 'presence is too big');
          tell();
        },
        peers: () => [...room].map((p) => ({ peer: p.peer, sameTab: p === me, presence: p.presence })),
        onPeers(f) {
          me.watch.push(f);
        },
        on(t, f) {
          (me.on[t] ||= []).push(f);
        },
        async leave() {
          room.delete(me);
          tell();
        },
      };
    },
  }),
};
const { HostLoop } = await import('../public/js/client/hostloop.js');
const run = HostLoop.prototype.run;
let H = null;
HostLoop.prototype.run = function () {
  if (this.host) H = this.host;
  return run.call(this);
};
const { Shared } = await import('../public/js/client/session.js');
const { unpack } = await import('../public/js/shared/protocol.js');
const sit = (o) => {
  const p = { packs: 0, msgs: [], errs: [], meta: {} };
  p.s = new Shared(o, {
    message: (m) => {
      p.msgs.push(m);
      if (m.t === 'meta') Object.assign(p.meta, m);
    },
    packet: (b) => {
      p.packs++;
      p.last = unpack(b);
    },
    room: () => {},
    error: (e) => p.errs.push(e),
  });
  return p;
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

test('six people share a 64 a side battle inside the message budget', async () => {
  const host = sit({
    opts: { mode: 'spectrum', map: 'mile', size: 64, squad: 4, skill: 1, warm: 1500 },
    info: { name: 'Host', team: 0 },
    max: 6,
  });
  await wait(400);
  const rest = [1, 2, 3, 4, 5].map((i) => sit({ join: host.s.code, info: { name: 'G' + i, kit: 'heavy', lv: i } }));
  for (let i = 0; i < 60 && !rest.every((p) => p.packs > 3); i++) await wait(100);
  assert.deepEqual(
    rest.map((p) => p.errs),
    [[], [], [], [], []],
  );
  assert.ok(
    rest.every((p) => p.packs > 3),
    'everybody gets the match',
  );
  const you = rest.map((p) => p.msgs.find((m) => m.t === 'start').you);
  assert.equal(new Set(you).size, 5);
  // Keep each person at a different tower, so the host has to describe the six busiest places at once.
  assert.equal(host.s.run.worker, false);
  const W = H.world;
  let q = 0;
  const beat = setInterval(() => {
    q++;
    [host, ...rest].forEach((p, i) => {
      const T = W.map.towers[i],
        me = W.players.get(i ? you[i - 1] : host.msgs.find((m) => m.t === 'start').you);
      if (q % 30 === 1)
        for (const id of me.squad) {
          const s = W.byId.get(id),
            f = W.map.freeSpot(T.x + 3, T.y + 3);
          s.hp = s.max;
          s.x = f.x;
          s.y = f.y;
        }
      p.s.send({ t: 'i', a: [q, Math.cos(i), Math.sin(i), T.x, T.y, 1] });
    });
  }, 33);
  await wait(1500);
  const t0 = performance.now(),
    n0 = sent.length,
    k0 = rest.map((p) => p.packs);
  await wait(9000);
  clearInterval(beat);
  const mine = sent.slice(n0),
    sec = (performance.now() - t0) / 1000,
    rate = mine.length / sec;
  let worst = 0;
  for (const m of mine) worst = Math.max(worst, mine.filter((x) => x.at >= m.at && x.at < m.at + 1000).length);
  console.log(
    `# host: ${rate.toFixed(1)} messages a second, ${worst} in the busiest second, ${(mine.reduce((a, m) => a + m.n, 0) / sec / 1024).toFixed(0)} KB a second`,
  );
  assert.ok(worst <= LIMIT, `${worst} messages in one second`);
  rest.forEach((p, i) => {
    assert.ok((p.packs - k0[i]) / sec > 6.5, 'snapshots keep coming');
    assert.ok(
      p.meta.st && p.meta.sp?.length && p.meta.rec && p.meta.pl?.some((r) => r[1] === 'G' + (i + 1)),
      'status arrives',
    );
    assert.ok(p.last.json.me[you[i]], 'and your own state');
    if (p.meta.sq) assert.ok(p.meta.sq.length <= 4);
  });
  assert.notDeepEqual(rest[0].meta.sq, rest[1].meta.sq, 'each gets their own squad');
  for (const p of [...rest, host]) p.s.leave();
});
