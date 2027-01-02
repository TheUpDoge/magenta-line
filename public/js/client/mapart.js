// Paints a map from above, one pixel per cell. Used for the minimap and the map picker.
import { G, S, ENTRY } from '../shared/map.js';
import { TEAMS } from '../shared/defs.js';

// The floor and the outside landing share the ENTRY bit. Use the same opening on
// the field and on the paper map, including the flipped half of a battle map.
export function* doorways(map) {
  for (const b of map.buildings) {
    if (b.solid) continue;
    const x = b.x + (b.w >> 1),
      y = b.y + (b.h >> 1);
    for (const [cx, cy, dx, dy] of [
      [x, b.y, 0, -1],
      [b.x + b.w, y, 1, 0],
      [x, b.y + b.h, 0, 1],
      [b.x, y, -1, 0],
    ]) {
      const inside = map.idx(cx - dx * 0.5, cy - dy * 0.5);
      const outside = map.idx(cx + dx * 0.5, cy + dy * 0.5);
      if (map.keep[inside] & map.keep[outside] & ENTRY) yield { x: cx, y: cy, dx, dy };
    }
  }
}

const GR = {
    beach: '#88995d',
    city: '#697653',
    desert: '#c69a65',
    snow: '#dbe6e3',
    pier: '#707d55',
    night: '#566a50',
    dusk: '#949249',
    marsh: '#62814e',
  },
  SA = {
    beach: '#e7cb92',
    city: '#b6a579',
    desert: '#e3b878',
    snow: '#c8d2d3',
    pier: '#c6a97c',
    night: '#a39779',
    dusk: '#e0b77d',
    marsh: '#a4a675',
  };
const FLAT = {
  [G.ROAD]: '#4d524e',
  [G.CONCRETE]: '#959b93',
  [G.DIRT]: '#aa815d',
  [G.SHALLOW]: '#5e9a9f',
  [G.DEEP]: '#285266',
  [G.BRIDGE]: '#956848',
  [G.SNOW]: '#e2edef',
  [G.ICE]: '#93bfd2',
  [G.FLOOR]: '#c4ad8a',
  [G.BOARDS]: '#9f6c4d',
  [G.ROCK]: '#77644c',
};
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export function mapImage(map, c = document.createElement('canvas')) {
  c.width = map.w;
  c.height = map.h;
  const g = c.getContext('2d'),
    im = g.createImageData(map.w, map.h),
    pal = {};
  for (const k in FLAT) pal[k] = rgb(FLAT[k]);
  pal[G.GRASS] = rgb(GR[map.theme]);
  pal[G.SAND] = rgb(SA[map.theme]);
  for (let i = 0; i < map.w * map.h; i++) {
    let [r, q, b] = pal[map.ground[i]] || [69, 77, 57];
    const s = map.solid[i];
    if (map.mesa[i])
      [r, q, b] = map.theme === 'snow' ? [166, 182, 184] : map.theme === 'desert' ? [168, 72, 60] : [109, 94, 75];
    else if (s === S.FULL) [r, q, b] = [22, 30, 25];
    else if (s === S.LOW) {
      r *= 0.6;
      q *= 0.6;
      b *= 0.7;
    } else if (s === S.TREE) {
      r *= 0.55;
      q *= 0.75;
      b *= 0.65;
    }
    if (map.crater[i]) {
      r *= 0.75;
      q *= 0.75;
      b *= 0.8;
    }
    im.data[i * 4] = r;
    im.data[i * 4 + 1] = q;
    im.data[i * 4 + 2] = b;
    im.data[i * 4 + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  for (const B of map.buildings) {
    g.fillStyle = 'rgba(255,242,193,.34)';
    g.fillRect(B.x, B.y, B.w, B.h);
  }
  g.strokeStyle = '#ffe3a0';
  g.lineWidth = 1;
  g.setLineDash([2, 1]);
  for (const r of map.rails) {
    g.beginPath();
    r.pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y));
    g.stroke();
  }
  g.setLineDash([]);
  // Print the grid under unit and objective markers, once per map.
  g.fillStyle = 'rgba(255,248,222,.16)';
  for (let x = 16; x < map.w; x += 16) g.fillRect(x, 0, 1, map.h);
  for (let y = 16; y < map.h; y += 16) g.fillRect(0, y, map.w, 1);
  g.fillStyle = '#fff0bb';
  for (const { x, y } of doorways(map)) g.fillRect(x - 1, y - 1, 2, 2);
  return c;
}

// Only the map picker needs fixed start positions. Live HUD symbols are drawn separately.
export function mapPreview(map) {
  const c = mapImage(map);
  const g = c.getContext('2d');
  const r = Math.max(5, Math.round(map.w / 27));
  for (const [i, base] of map.bases.entries()) {
    if (map.id.startsWith('op:') && i > 0) break;
    g.save();
    g.translate(base.x, base.y);
    if (i === 1) g.rotate(Math.PI / 4);
    g.fillStyle = '#151e1a';
    g.fillRect(-r, -r, r * 2, r * 2);
    g.fillStyle = TEAMS[i].color;
    g.fillRect(2 - r, 2 - r, r * 2 - 4, r * 2 - 4);
    g.restore();
  }
  return c;
}
