// Magenta Line server: serves the game files and hosts match rooms over WebSocket.
//   node server.mjs            then open http://localhost:8989 (friends on your network use your IP)
//   PORT=80 node server.mjs    any Node host works; there is nothing to build and nothing to store
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { networkInterfaces } from 'node:os';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';
import { WebSocketServer } from 'ws';
import { Host, cleanOpts, cleanName, seatsFor } from './public/js/shared/host.js';
import { mapsFor, MISSIONS } from './public/js/shared/maps.js';
import { TICK, MODES } from './public/js/shared/defs.js';

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), 'public');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
};
const MAX_ROOMS = 24,
  MAX_BIG = +(process.env.BIG_ROOMS ?? 4),
  BREAK = 14; // a 64 v 64 room costs as much as several small ones

export const rooms = new Map();
const newCode = () => {
  const abc = 'BCDFGHJKLMNPQRSTVWXZ';
  let c;
  do c = Array.from({ length: 4 }, () => abc[Math.floor(Math.random() * abc.length)]).join('');
  while (rooms.has(c));
  return c;
};

class Room {
  constructor(opts, pub) {
    this.code = newCode();
    this.pub = pub;
    this.opts = cleanOpts(opts);
    this.members = new Map();
    this.empty = 0;
    this.start();
    rooms.set(this.code, this);
  }
  start() {
    this.host = new Host(this.opts);
    for (const [ws, m] of this.members) m.pid = this.host.join(m.conn, m.info);
  }
  add(ws, info) {
    const conn = {
      send: (m) => {
        if (ws.readyState !== 1) return;
        const bin = m instanceof Uint8Array;
        if (bin && ws.bufferedAmount > 400000) return;
        ws.send(bin ? m : JSON.stringify(m));
      },
    };
    const m = { conn, info, pid: 0 };
    this.members.set(ws, m);
    conn.send({ t: 'room', code: this.code, pub: this.pub });
    m.pid = this.host.join(conn, info);
    this.empty = 0;
    this.host.all({ t: 'chat', from: '', team: -1, m: `${cleanName(info.name)} tuned in` });
  }
  drop(ws) {
    const m = this.members.get(ws);
    if (!m) return;
    this.members.delete(ws);
    this.host.leave(m.pid);
  }
  step() {
    if (!this.members.size) {
      this.empty += 1 / TICK;
      if (this.empty > 30) rooms.delete(this.code);
      return;
    }
    this.host.step();
    if (this.host.doneT > BREAK) {
      const o = this.opts;
      if (o.mode === 'ops') {
        if (this.host.over.winner === 0) o.mission = (o.mission + 1) % MISSIONS.length;
        o.map = 'op:' + o.mission;
      } else {
        const maps = mapsFor(o.mode);
        o.map = maps[(maps.indexOf(o.map) + 1) % maps.length];
      }
      this.start();
    }
  }
  info() {
    return {
      code: this.code,
      mode: this.opts.mode,
      map: this.opts.map,
      mission: this.opts.mission,
      players: this.members.size,
      max: seatsFor(this.opts),
    };
  }
}
const listing = () => [...rooms.values()].filter((r) => r.pub && r.members.size).map((r) => r.info());

/** Every file read once, with a compressed copy for text, until it changes on disk. */
const kept = new Map(),
  squeeze = promisify(gzip);
async function asset(file) {
  const s = await stat(file);
  if (!s.isFile()) throw 0;
  const tag = `W/"${s.size.toString(36)}-${Math.round(s.mtimeMs).toString(36)}"`;
  if (kept.get(file)?.tag === tag) return kept.get(file);
  const body = await readFile(file),
    type = TYPES[extname(file)] || 'application/octet-stream',
    a = { tag, type, body, small: /^text|json|svg/.test(type) ? await squeeze(body) : null };
  kept.set(file, a);
  return a;
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.method !== 'GET' && req.method !== 'HEAD') throw 0;
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path === '/rooms') {
      // Anyone may read the list, so a copy of the game hosted elsewhere can find this server's rooms.
      res.writeHead(200, {
        'content-type': 'application/json',
        'cache-control': 'no-store',
        'access-control-allow-origin': '*',
      });
      return res.end(JSON.stringify(listing()));
    }
    const file = normalize(join(ROOT, path === '/' ? 'index.html' : path));
    if (!file.startsWith(ROOT + sep)) throw 0;
    const a = await asset(file),
      zip = a.small && /\bgzip\b/.test(req.headers['accept-encoding'] || '');
    const head = { etag: a.tag, 'cache-control': 'no-cache', vary: 'accept-encoding' };
    if (req.headers['if-none-match'] === a.tag) {
      res.writeHead(304, head);
      return res.end();
    }
    if (zip) head['content-encoding'] = 'gzip';
    res.writeHead(200, { ...head, 'content-type': a.type, 'x-content-type-options': 'nosniff' });
    res.end(zip ? a.small : a.body);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('Not found');
  }
});

const wss = new WebSocketServer({ server, path: '/play', maxPayload: 8192 });
wss.on('connection', (ws) => {
  let room = null,
    budget = 120,
    last = Date.now();
  ws.alive = true;
  const say = (m) => ws.readyState === 1 && ws.send(JSON.stringify(m));
  ws.on('pong', () => {
    ws.alive = true;
  });
  ws.on('error', () => {});
  ws.on('close', () => room?.drop(ws));
  ws.on('message', (raw, bin) => {
    const now = Date.now();
    budget = Math.min(120, budget + (now - last) * 0.09);
    last = now;
    if (--budget < 0) {
      if (budget < -600) ws.terminate();
      return;
    }
    if (bin) return;
    let m;
    try {
      m = JSON.parse(raw);
    } catch {
      return;
    }
    if (!m || typeof m !== 'object') return;
    if (m.t === 'ping') return say({ t: 'pong', n: +m.n || 0 });
    if (m.t === 'list') return say({ t: 'list', rooms: listing() });
    const info = m.info && typeof m.info === 'object' ? m.info : {};
    if (m.t === 'create' || m.t === 'join' || m.t === 'quick') {
      if (room) return;
      let r = null;
      if (m.t === 'join') {
        r = rooms.get(String(m.code || '').toUpperCase());
        if (!r) return say({ t: 'err', m: 'No room with that code' });
      } else if (m.t === 'quick')
        r = [...rooms.values()]
          .filter((q) => q.pub && q.members.size && q.opts.mode !== 'ops' && q.members.size < seatsFor(q.opts))
          .sort((a, b) => b.members.size - a.members.size)[0];
      if (!r) {
        if (rooms.size >= MAX_ROOMS) return say({ t: 'err', m: 'The server is full. Try again in a minute.' });
        const o = cleanOpts(m.opts || {});
        if (MODES[o.mode].big && [...rooms.values()].filter((q) => MODES[q.opts.mode].big).length >= MAX_BIG)
          return say({ t: 'err', m: 'All the big battlefields are busy. Join one, or try a smaller mode.' });
        r = new Room(o, m.pub !== false);
      }
      if (r.members.size >= r.info().max) return say({ t: 'err', m: 'That room is full' });
      room = r;
      r.add(ws, info);
      return;
    }
    if (m.t === 'leave') {
      room?.drop(ws);
      room = null;
      return;
    }
    const me = room?.members.get(ws);
    if (me) room.host.message(me.pid, m);
  });
});
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.alive) {
      ws.terminate();
      continue;
    }
    ws.alive = false;
    ws.ping();
  }
}, 15000).unref();

// One clock for every room, catching up when the machine hiccups.
let next = performance.now();
const clock = setInterval(() => {
  const now = performance.now();
  if (now - next > 500) next = now;
  while (next <= now) {
    next += 1000 / TICK;
    for (const r of [...rooms.values()]) {
      try {
        r.step();
      } catch (e) {
        console.error('room', r.code, e);
        r.host.all({ t: 'err', m: 'This match crashed. Please make a new room.' });
        rooms.delete(r.code);
      }
    }
  }
}, 8);

const PORT = process.env.PORT ?? 8989;
wss.on('error', (e) => {
  if (e.code !== 'EADDRINUSE') throw e;
  console.error(`Port ${PORT} is taken. Pick another, for example: PORT=${+PORT + 1} npm start`);
  process.exit(1);
});
server.listen(PORT, () => {
  const port = server.address().port;
  console.log(`Magenta Line is on the air: http://localhost:${port}`);
  if (process.env.QUIET) return;
  for (const list of Object.values(networkInterfaces()))
    for (const a of list)
      if (a.family === 'IPv4' && !a.internal) console.log(`  friends on your network: http://${a.address}:${port}`);
});
export const close = () => {
  clearInterval(clock);
  for (const ws of wss.clients) ws.terminate();
  wss.close();
  server.close();
};
export { server };
