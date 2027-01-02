// The battle maps and the eight campaign maps. Battle maps are built once and rotated 180 degrees,
// so neither side ever starts with the better hill.
import { GameMap, G } from './map.js';
import { MODES } from './defs.js';

const T = Math.PI / 2;

/** Keep the pads that are already down clear of walls and scenery. */
const room = (m) => {
  const s = m.sym;
  m.sym = false;
  for (const p of m.pads) m.reserve(p.x, p.y, 2.9);
  m.sym = s;
};

function keys() {
  const m = new GameMap({
    id: 'keys',
    name: 'Flamingo Keys',
    w: 128,
    h: 128,
    theme: 'beach',
    seed: 8801,
    sym: true,
    base: G.DEEP,
  });
  const isle = (x, y, r, ry = r) => {
    m.blob(x, y, r + 3.5, G.SHALLOW, { ry: ry + 3.5 });
    m.blob(x, y, r, G.SAND, { ry });
    m.blob(x, y, r - 4.5, G.GRASS, { ry: ry - 4.5, wobble: 0.4 });
  };
  isle(22, 104, 17);
  isle(28, 40, 15, 17);
  isle(64, 106, 13, 11);
  isle(64, 64, 20, 18);
  m.road(
    [
      [22, 104],
      [27, 72],
      [28, 40],
    ],
    5,
  );
  m.road(
    [
      [22, 104],
      [44, 107],
      [64, 106],
    ],
    5,
  );
  m.road(
    [
      [28, 40],
      [44, 54],
      [64, 64],
    ],
    5,
  );
  m.road(
    [
      [64, 106],
      [62, 84],
      [64, 64],
    ],
    5,
  );
  m.road(
    [
      [28, 40],
      [44, 27],
      [64, 22],
    ],
    5,
  );
  m.baseA(20, 106, 9);
  m.towers.length = 0;
  m.tower('Heron Point', 28, 40);
  m.tower('Marina', 64, 106);
  m.tower('Hotel Coral', 64, 64);
  m.tower('Lighthouse', 64, 22);
  m.tower('Cabanas', 100, 88);
  for (const t of m.towers) if (t.x !== 64 || t.y !== 64) m.reserve(t.x, t.y, 3.5);
  m.building(50, 46, 13, 8, {
    style: 1,
    doors: 'nsw',
    inside: [
      ['shelf', 3, 3],
      ['shelf', 9, 4],
      ['crate', 6, 2],
    ],
    sign: 'HOTEL',
  });
  m.building(20, 28, 8, 6, { style: 2, doors: 'se' });
  m.building(35, 37, 7, 6, { style: 0, doors: 'nw' });
  m.building(56, 110, 8, 5, { style: 3, doors: 'ne' });
  m.building(9, 93, 8, 6, { style: 2, doors: 'se' });
  m.nest(38, 49, -0.6);
  m.nest(62, 97, -1.6);
  m.nest(72, 63, 0);
  m.nest(29, 90, -1.3);
  m.line('sandbag', 60, 71, 64, 71);
  m.scatter('crate', 9, { on: [G.SAND, G.GRASS] });
  m.scatter('barrel', 6, { on: [G.SAND, G.GRASS] });
  m.scatter('umbrella', 12, { on: [G.SAND], gap: 1 });
  m.scatter('palm', 70, { on: [G.SAND, G.GRASS], gap: 1 });
  m.scatter('bush', 45, { on: [G.GRASS] });
  m.pad('buggy', 27, 99, 0, -T);
  m.pad('buggy', 27, 109, 0, 0);
  m.pad('hauler', 13, 107, 0, -T);
  m.pad('skimmer', 34, 112, 0, 0);
  m.pad('dragonfly', 12, 112, 0, -T);
  m.pad('skimmer', 45, 38, -1, 0);
  m.pad('slab', 31, 31, -1, 1);
  m.pad('flak', 18, 98, 0, -0.7);
  m.pad('swan', 28, 115, 0, 0);
  m.pad('softserve', 22, 113, 0, 0);
  m.pad('swan', 52, 80, -1, -0.8);
  m.pad('bounce', 58, 74, -1, 0);
  room(m);
  m.tapes = [
    { x: 14, y: 105 },
    { x: 114, y: 23 },
  ];
  m.sectors = [
    [
      [28, 36],
      [58, 106],
    ],
    [
      [59, 52],
      [70, 75],
    ],
    [
      [100, 92],
      [70, 22],
    ],
  ];
  return m;
}

function mall() {
  const m = new GameMap({
    id: 'mall',
    name: 'Dead Mall',
    w: 120,
    h: 120,
    theme: 'city',
    seed: 1989,
    sym: true,
    base: G.CONCRETE,
  });
  for (let i = 0; i < 26; i++)
    m.blob(m.rng.range(6, 114), m.rng.range(6, 114), m.rng.range(3, 6), G.GRASS, { wobble: 0.5 });
  m.rect(38, 44, 44, 32, G.ROAD);
  for (const r of [
    [
      [6, 104],
      [60, 104],
      [114, 104],
    ],
    [
      [16, 6],
      [16, 114],
    ],
    [
      [6, 34],
      [60, 34],
      [104, 34],
    ],
    [
      [60, 6],
      [60, 36],
    ],
    [
      [38, 34],
      [38, 104],
    ],
  ])
    m.road(r, 6);
  m.baseA(14, 106, 9);
  // The mall: a big shell with shops along the inside.
  const shops = [];
  for (const x of [5, 6, 11, 12, 22, 23, 28, 29]) shops.push(['wall', x, 6], ['wall', x, 15]);
  for (const x of [8, 14, 20, 26]) shops.push(['arcade', x, 3], ['arcade', x, 18]);
  for (const y of [9, 12]) shops.push(['shelf', 9, y], ['shelf', 25, y]);
  m.sym = false;
  m.building(43, 49, 34, 22, { style: 1, doors: 'nsew', tall: 3.6, inside: shops, sign: 'GALLERIA' });
  m.sym = true;
  m.building(22, 3, 11, 9, { style: 4, solid: true, tall: 9 });
  m.building(36, 2, 12, 10, {
    style: 2,
    doors: 'se',
    inside: [
      ['shelf', 4, 4],
      ['shelf', 8, 4],
    ],
    sign: 'VIDEO',
  });
  m.building(66, 3, 13, 9, { style: 0, doors: 'sw', sign: 'DINER' });
  m.building(80, 3, 12, 9, { style: 5, solid: true, tall: 11 });
  m.building(22, 42, 11, 9, { style: 3, doors: 'es' });
  m.building(21, 58, 9, 11, { style: 4, solid: true, tall: 7 });
  m.building(22, 73, 11, 9, { style: 0, doors: 'ew' });
  m.building(55, 72, 12, 9, { style: 5, solid: true, tall: 10 });
  m.building(3, 50, 9, 12, { style: 2, doors: 'en' });
  m.building(3, 74, 9, 9, { style: 1, doors: 'ne' });
  m.building(64, 22, 14, 7, { style: 3, solid: true, tall: 6 });
  m.building(22, 22, 10, 7, { style: 1, doors: 'sn' });
  m.tower('Food Court', 60, 60);
  m.tower('Video Store', 28, 35);
  m.tower('Bus Loop', 38, 96);
  m.tower('Drive-Up', 92, 85);
  m.tower('Parking C', 82, 24);
  for (const t of m.towers) m.reserve(t.x, t.y, 3);
  for (const [x, y] of [
    [41, 46],
    [47, 45],
    [54, 45],
    [71, 45],
    [44, 77],
    [88, 60],
    [31, 63],
    [24, 97],
    [50, 37],
  ])
    m.put('wreck', x, y, { force: true, offRoute: true, rot: m.rng.int(0, 1) * T, v: m.rng.int(0, 3) });
  m.nest(40, 60, 0);
  m.nest(60, 41, -1.57);
  m.nest(20, 66, -1.57);
  m.nest(50, 100, 0);
  m.line('fence', 41, 42, 52, 42, { force: true });
  m.scatter('lamp', 18, { on: [G.CONCRETE, G.GRASS], gap: 2 });
  m.scatter('crate', 14, { on: [G.CONCRETE] });
  m.scatter('barrel', 8, { on: [G.CONCRETE] });
  m.scatter('palm', 24, { on: [G.GRASS], gap: 1 });
  m.scatter('bush', 30, { on: [G.GRASS] });
  m.pad('buggy', 21, 99, 0, -T);
  m.pad('hauler', 25, 110, 0, 0);
  m.pad('slab', 8, 98, 0, -T);
  m.pad('strutter', 42, 40, -1, 0);
  m.pad('buggy', 33, 70, -1, T);
  m.pad('flak', 9, 113, 0, -0.7);
  m.pad('softserve', 11, 94, 0, -T);
  m.pad('press', 52, 74, -1, 0);
  m.pad('bounce', 27, 55, -1, -T);
  room(m);
  m.tapes = [
    { x: 9, y: 108 },
    { x: 111, y: 12 },
  ];
  m.sectors = [
    [
      [28, 38],
      [46, 104],
    ],
    [
      [50, 60],
      [70, 60],
    ],
    [
      [92, 84],
      [80, 16],
    ],
  ];
  return m;
}

function canyon() {
  const m = new GameMap({
    id: 'canyon',
    name: 'Chrome Canyon',
    w: 140,
    h: 140,
    theme: 'desert',
    seed: 7707,
    sym: true,
    base: G.SAND,
  });
  for (let i = 0; i < 30; i++)
    m.blob(m.rng.range(4, 136), m.rng.range(4, 136), m.rng.range(4, 9), G.DIRT, { wobble: 0.6 });
  m.road(
    [
      [4, 64],
      [30, 58],
      [52, 66],
      [70, 70],
    ],
    7,
    G.DIRT,
  ); // the dry river
  for (const [x, y, r, h] of [
    [44, 100, 9, 4],
    [24, 76, 8, 3],
    [50, 44, 9, 5],
    [76, 30, 9, 4],
    [14, 32, 9, 5],
    [70, 96, 7, 3],
    [92, 58, 7, 3],
    [36, 16, 7, 4],
    [6, 92, 6, 3],
    [70, 54, 5, 3],
    [58, 118, 8, 4],
    [96, 12, 9, 5],
  ])
    m.blob(x, y, r, null, { mesa: h, wobble: 0.45, ry: r * 0.8 });
  m.road(
    [
      [20, 120],
      [34, 88],
      [32, 44],
      [58, 18],
      [104, 16],
    ],
    6,
  );
  m.road(
    [
      [20, 120],
      [72, 110],
      [104, 100],
    ],
    6,
  );
  m.road(
    [
      [32, 60],
      [70, 70],
    ],
    6,
  );
  m.road(
    [
      [56, 72],
      [58, 98],
      [66, 110],
    ],
    5,
    G.DIRT,
  );
  m.baseA(18, 122, 10);
  m.tower('Mile Marker 88', 32, 46);
  m.tower('Drive-In', 60, 84);
  m.tower('Chrome Diner', 70, 70);
  m.tower('Radio Rock', 80, 56);
  m.tower('Truck Stop', 108, 94);
  for (const t of m.towers) m.reserve(t.x, t.y, 5);
  m.building(20, 48, 8, 7, { style: 2, doors: 'es' });
  m.building(27, 29, 9, 7, { style: 3, doors: 'sw', sign: 'GAS' });
  m.building(62, 59, 7, 6, { style: 1, doors: 'nsw', sign: 'EAT' });
  m.building(46, 81, 7, 9, { style: 0, doors: 'es' });
  m.building(86, 122, 9, 7, { style: 2, doors: 'nw' });
  m.building(6, 104, 8, 7, { style: 3, doors: 'se' });
  for (const [x, y] of [
    [26, 40],
    [64, 79],
    [83, 110],
    [39, 66],
  ])
    m.put('wreck', x, y, { force: true, offRoute: true, rot: m.rng.int(0, 1) * T, v: 1 });
  m.nest(38, 50, 0.4);
  m.nest(58, 76, -0.8);
  m.nest(32, 92, -1.6);
  m.nest(74, 105, -0.6);
  m.line('sandbag', 66, 78, 70, 78);
  m.scatter('rock', 40, { on: [G.SAND, G.DIRT], gap: 1 });
  m.scatter('cactus', 60, { on: [G.SAND, G.DIRT], gap: 1 });
  m.scatter('bush', 50, { on: [G.SAND, G.DIRT] });
  m.scatter('barrel', 9, { on: [G.SAND] });
  m.scatter('crate', 9, { on: [G.SAND] });
  m.pad('slab', 28, 124, 0, -0.4);
  m.pad('slab', 17, 111, 0, -T);
  m.pad('buggy', 30, 110, 0, -0.8);
  m.pad('hauler', 24, 130, 0, 0);
  m.pad('dragonfly', 9, 126, 0, -T);
  m.pad('buggy', 40, 50, -1, 0);
  m.pad('strutter', 54, 92, -1, -T);
  m.pad('flak', 12, 116, 0, -0.7);
  m.pad('lights', 34, 112, 0, 0);
  m.pad('softserve', 16, 132, 0, 0);
  m.pad('press', 60, 58, -1, 0);
  m.pad('bounce', 72, 96, -1, 0);
  room(m);
  m.tapes = [
    { x: 11, y: 119 },
    { x: 129, y: 21 },
  ];
  m.sectors = [
    [
      [32, 44],
      [64, 110],
    ],
    [
      [56, 82],
      [84, 56],
    ],
    [
      [108, 90],
      [80, 17],
    ],
  ];
  return m;
}

function ridge() {
  const m = new GameMap({
    id: 'ridge',
    name: 'Static Ridge',
    w: 128,
    h: 128,
    theme: 'snow',
    seed: 4242,
    sym: true,
    base: G.SNOW,
  });
  for (let i = 0; i < 18; i++)
    m.blob(m.rng.range(4, 124), m.rng.range(4, 124), m.rng.range(3, 7), G.DIRT, { wobble: 0.6 });
  m.blob(64, 64, 17, G.ICE, { ry: 13 });
  m.blob(50, 64, 4, G.SHALLOW);
  m.blob(50, 64, 2.5, G.DEEP);
  for (const [x, y, r, h] of [
    [44, 44, 8, 4],
    [40, 88, 8, 4],
    [14, 62, 9, 5],
    [68, 98, 8, 4],
    [22, 22, 9, 5],
    [58, 14, 7, 4],
    [54, 118, 7, 3],
    [80, 38, 6, 3],
  ])
    m.blob(x, y, r, null, { mesa: h, wobble: 0.5, ry: r * 0.75 });
  m.road(
    [
      [18, 110],
      [28, 84],
      [28, 48],
      [40, 26],
      [66, 26],
      [100, 18],
    ],
    5,
  );
  m.road(
    [
      [18, 110],
      [54, 106],
      [84, 104],
    ],
    5,
  );
  m.road(
    [
      [28, 66],
      [48, 78],
      [64, 64],
    ],
    5,
    G.SNOW,
  );
  m.road(
    [
      [54, 106],
      [56, 84],
      [64, 64],
    ],
    5,
    G.SNOW,
  );
  m.baseA(16, 112, 9);
  m.tower('Dish Array', 64, 64);
  m.tower('Ski Lodge', 28, 46);
  m.tower('Pump House', 56, 104);
  m.tower('Ranger Post', 100, 82);
  m.tower('Ice Road', 72, 24);
  for (const t of m.towers) m.reserve(t.x, t.y, 4);
  m.building(14, 38, 9, 7, { style: 3, doors: 'es', sign: 'LODGE' });
  m.building(33, 54, 8, 7, { style: 2, doors: 'nw' });
  m.building(60, 109, 9, 6, { style: 0, doors: 'nw' });
  m.building(44, 95, 7, 7, { style: 3, doors: 'se' });
  m.building(58, 50, 7, 5, { style: 4, doors: 'sw' });
  m.building(6, 92, 8, 7, { style: 2, doors: 'se' });
  m.building(77, 12, 8, 6, { style: 1, doors: 'se' });
  m.nest(34, 47, 0);
  m.nest(54, 97, -1.6);
  m.nest(56, 58, 3.6);
  m.nest(26, 74, -1.6);
  m.scatter('pine', 230, { on: [G.SNOW, G.DIRT], gap: 1 });
  m.scatter('rock', 22, { on: [G.SNOW, G.DIRT], gap: 1 });
  m.scatter('crate', 9, { on: [G.SNOW] });
  m.scatter('barrel', 7, { on: [G.SNOW] });
  m.pad('slab', 26, 104, 0, -T);
  m.pad('skimmer', 25, 114, 0, 0);
  m.pad('buggy', 12, 102, 0, -T);
  m.pad('hauler', 20, 120, 0, 0);
  m.pad('strutter', 37, 64, -1, 0);
  m.pad('dragonfly', 8, 118, 0, -T);
  m.pad('flak', 8, 108, 0, -0.7);
  m.pad('softserve', 14, 119, 0, 0);
  m.pad('press', 48, 71, -1, 0);
  m.pad('scoot', 30, 105, 0, 0);
  room(m);
  m.tapes = [
    { x: 9, y: 113 },
    { x: 119, y: 15 },
  ];
  m.sectors = [
    [
      [28, 42],
      [56, 108],
    ],
    [
      [57, 60],
      [72, 68],
    ],
    [
      [100, 86],
      [76, 25],
    ],
  ];
  return m;
}

function boardwalk() {
  const m = new GameMap({
    id: 'boardwalk',
    name: 'Boardwalk Zero',
    w: 120,
    h: 120,
    theme: 'pier',
    seed: 5150,
    sym: true,
    base: G.DEEP,
  });
  m.blob(16, 104, 20, G.SAND, { wobble: 0.2 });
  m.blob(16, 104, 23, null);
  m.blob(38, 82, 14, G.SAND);
  m.blob(24, 60, 10, G.SHALLOW);
  m.blob(60, 100, 12, G.SHALLOW);
  const deck = (x, y, w, h) => m.rect(x, y, w, h, G.BOARDS);
  deck(36, 44, 48, 32);
  deck(8, 28, 34, 20);
  deck(44, 92, 34, 18);
  m.road(
    [
      [16, 104],
      [38, 82],
      [60, 60],
    ],
    7,
    G.BOARDS,
    G.BOARDS,
  );
  m.road(
    [
      [16, 104],
      [20, 70],
      [22, 38],
    ],
    6,
    G.BOARDS,
    G.BOARDS,
  );
  m.road(
    [
      [16, 104],
      [44, 104],
      [62, 101],
    ],
    6,
    G.BOARDS,
    G.BOARDS,
  );
  m.road(
    [
      [24, 38],
      [44, 50],
    ],
    6,
    G.BOARDS,
    G.BOARDS,
  );
  m.road(
    [
      [60, 100],
      [58, 72],
    ],
    6,
    G.BOARDS,
    G.BOARDS,
  );
  m.road(
    [
      [24, 36],
      [44, 22],
      [62, 18],
    ],
    6,
    G.BOARDS,
    G.BOARDS,
  );
  m.baseA(14, 106, 9);
  m.tower('Big Wheel', 60, 60);
  m.tower('Arcade Hall', 24, 38);
  m.tower('Ghost Train', 62, 101);
  m.tower('Tilt House', 96, 82);
  m.tower('Aquarium', 58, 19);
  for (const t of m.towers) m.reserve(t.x, t.y, 4);
  m.building(9, 30, 10, 7, {
    style: 1,
    doors: 'es',
    inside: [
      ['arcade', 2, 2],
      ['arcade', 4, 2],
      ['arcade', 6, 2],
      ['arcade', 2, 4],
    ],
    sign: 'ARCADE',
  });
  m.building(33, 34, 8, 6, { style: 5, doors: 'nw' });
  m.building(46, 92, 9, 7, { style: 2, doors: 'es', sign: 'PIZZA' });
  m.building(66, 103, 9, 6, { style: 0, doors: 'nw' });
  m.building(45, 53, 9, 7, { style: 3, doors: 'es', inside: [['shelf', 4, 3]] });
  m.building(38, 62, 8, 8, { style: 1, doors: 'ne' });
  m.building(49, 45, 9, 5, { style: 5, doors: 'sn', sign: 'PRIZES' });
  m.decor.push({ t: 'wheel', x: 60, y: 53.5 });
  m.nest(52, 58, 0.2);
  m.nest(30, 86, -0.8);
  m.nest(24, 50, -1.6);
  m.nest(48, 106, 0);
  m.scatter('crate', 14, { on: [G.BOARDS] });
  m.scatter('barrel', 9, { on: [G.BOARDS, G.SAND] });
  m.scatter('lamp', 18, { on: [G.BOARDS], gap: 2 });
  m.scatter('umbrella', 12, { on: [G.SAND], gap: 1 });
  m.scatter('palm', 26, { on: [G.SAND], gap: 1 });
  m.pad('buggy', 28, 99, 0, -0.8);
  m.pad('strutter', 25, 108, 0, 0);
  m.pad('skimmer', 32, 113, 0, 0);
  m.pad('skimmer', 10, 82, 0, -T);
  m.pad('hauler', 11, 96, 0, -T);
  m.pad('dragonfly', 8, 112, 0, -T);
  m.pad('strutter', 52, 74, -1, 0);
  m.pad('flak', 8, 100, 0, -0.7);
  m.pad('swan', 25, 114, 0, 0);
  m.pad('softserve', 21, 109, 0, 0);
  m.pad('bounce', 42, 57, -1, 0);
  m.pad('swan', 64, 88, -1, 0);
  room(m);
  m.tapes = [
    { x: 9, y: 106 },
    { x: 111, y: 14 },
  ];
  m.sectors = [
    [
      [24, 34],
      [64, 98],
    ],
    [
      [53, 60],
      [67, 60],
    ],
    [
      [96, 86],
      [58, 23],
    ],
  ];
  return m;
}

/* ---------------- the big ones: 256 by 160, seven towers, built for 64 a side ---------------- */
/** Vehicle pads with room to turn around on. */
const park = (m, team, list) => {
  for (const [t, x, y, a] of list) {
    m.reserve(x, y, t === 'blimp' ? 4.6 : t === 'scoot' ? 1.8 : 2.9);
    m.pad(t, x, y, team, a);
  }
};

function mile() {
  const m = new GameMap({
    id: 'mile',
    name: 'Magenta Mile',
    w: 256,
    h: 160,
    theme: 'beach',
    seed: 1988,
    sym: true,
    base: G.GRASS,
  });
  // Sea along the top and the bottom, a lagoon cutting in from each side, and one long strip between them.
  m.blob(128, 176, 190, G.SHALLOW, { ry: 35, wobble: 0.1 });
  m.blob(128, 176, 190, G.DEEP, { ry: 30, wobble: 0.1 });
  for (let x = 6; x < 256; x += 13) m.blob(x, 139 + ((x * 7) % 5), 9, G.SAND, { ry: 5, wobble: 0.3 });
  m.blob(92, 128, 17, G.SHALLOW, { ry: 21 });
  m.blob(92, 131, 13, G.DEEP, { ry: 18 });
  m.blob(84, 96, 11, G.SHALLOW, { ry: 14 });
  m.blob(85, 99, 7, G.DEEP, { ry: 11 });
  for (let i = 0; i < 22; i++)
    m.blob(m.rng.range(10, 246), m.rng.range(30, 130), m.rng.range(4, 8), G.DIRT, { wobble: 0.6 });
  m.rect(96, 62, 64, 36, G.CONCRETE);
  m.rect(40, 54, 26, 24, G.CONCRETE);
  m.rect(150, 104, 34, 24, G.CONCRETE);
  // The mile itself, the two coast roads, and the streets that tie them together.
  m.road(
    [
      [18, 80],
      [70, 84],
      [128, 80],
    ],
    8,
  );
  m.road(
    [
      [22, 84],
      [44, 122],
      [70, 134],
    ],
    6,
  );
  m.road(
    [
      [22, 76],
      [40, 46],
      [84, 36],
      [136, 38],
      [186, 28],
    ],
    6,
  );
  m.road(
    [
      [70, 134],
      [110, 130],
      [150, 124],
      [172, 116],
    ],
    6,
  );
  m.road(
    [
      [52, 66],
      [54, 100],
      [48, 122],
    ],
    5,
  );
  m.road(
    [
      [104, 36],
      [104, 124],
    ],
    6,
  );
  m.road(
    [
      [84, 38],
      [78, 82],
    ],
    5,
  );
  m.road(
    [
      [128, 60],
      [128, 100],
    ],
    7,
  );
  m.road(
    [
      [150, 122],
      [152, 82],
    ],
    6,
  );
  m.baseA(20, 80, 12);
  m.tower('Grand Arcade', 128, 80, 9);
  m.tower('Pastel Motel', 54, 60, 8);
  m.tower('Ferry Dock', 66, 128, 8);
  m.tower('Roller Rink', 104, 40, 8);
  m.tower('Mirror Hotel', 202, 100, 8);
  m.tower('Sunken Garden', 190, 32, 8);
  m.tower('Water Park', 152, 120, 8);
  for (const t of m.towers) m.reserve(t.x, t.y, 4.5);
  m.decor.push({ t: 'wheel', x: 128, y: 67 });
  const shelf = [
      ['shelf', 3, 3],
      ['shelf', 9, 4],
      ['crate', 6, 2],
    ],
    arc = [
      ['arcade', 2, 2],
      ['arcade', 4, 2],
      ['arcade', 6, 2],
      ['arcade', 2, 5],
      ['arcade', 4, 5],
    ];
  m.building(110, 66, 12, 10, { style: 1, doors: 'nsew', inside: arc, sign: 'ARCADE' });
  m.building(110, 87, 12, 9, { style: 5, doors: 'ne', inside: shelf, sign: 'TAPES' });
  m.building(92, 63, 8, 8, { style: 4, solid: true, tall: 9 });
  m.building(90, 88, 11, 8, { style: 2, doors: 'se' });
  m.building(112, 100, 10, 8, { style: 3, doors: 'ns', sign: 'DINER' });
  m.building(40, 51, 11, 8, { style: 2, doors: 'se', inside: shelf, sign: 'MOTEL' });
  m.building(60, 48, 8, 12, { style: 2, doors: 'ws' });
  m.building(60, 68, 10, 8, { style: 0, doors: 'nw' });
  m.building(36, 66, 9, 7, { style: 4, solid: true, tall: 7 });
  m.building(54, 116, 9, 7, { style: 0, doors: 'es' });
  m.building(70, 114, 8, 7, { style: 3, doors: 'sw', sign: 'FERRY' });
  m.building(39, 100, 9, 8, { style: 1, doors: 'ne' });
  m.building(60, 94, 10, 8, { style: 5, doors: 'ws' });
  m.building(69, 44, 11, 8, { style: 1, doors: 'ne', inside: arc, sign: 'ROLLER' });
  m.building(92, 22, 10, 7, { style: 3, doors: 'se' });
  m.building(118, 22, 12, 7, { style: 2, doors: 'sw' });
  m.building(66, 24, 9, 8, { style: 0, doors: 'es' });
  m.building(158, 106, 9, 8, { style: 3, doors: 'sw', sign: 'SPLASH' });
  m.building(138, 110, 8, 7, { style: 1, doors: 'se' });
  m.building(166, 128, 9, 6, { style: 0, doors: 'nw' });
  m.building(126, 110, 9, 8, { style: 4, solid: true, tall: 8 });
  m.building(26, 32, 9, 8, { style: 5, doors: 'se' });
  m.building(46, 32, 9, 7, { style: 0, doors: 'se' });
  for (const [x, y, a] of [
    [116, 78, 3.1],
    [64, 60, 0],
    [46, 64, 1.6],
    [62, 136, 1.6],
    [74, 122, -0.6],
    [104, 50, 1.6],
    [96, 34, 3.1],
    [146, 114, 3.6],
    [160, 126, 0.8],
    [76, 78, 0],
    [90, 80, 0],
    [44, 92, 0],
    [104, 110, 0],
    [34, 78, 0],
  ])
    m.nest(x, y, a);
  for (const [x, y] of [
    [70, 88],
    [92, 74],
    [108, 85],
    [56, 92],
    [108, 58],
    [107, 104],
    [83, 60],
    [149, 127],
    [44, 112],
  ])
    m.put('wreck', x, y, { force: true, offRoute: true, rot: m.rng.int(0, 1) * T, v: m.rng.int(0, 3) });
  park(m, 0, [
    ['slab', 31, 72, 0],
    ['slab', 31, 88, 0],
    ['woofer', 10, 86, 0],
    ['hauler', 19, 61, -T],
    ['hauler', 23, 97, T],
    ['buggy', 35, 75, 0],
    ['buggy', 18, 94, T],
    ['buggy', 18, 66, -T],
    ['scoot', 32, 76, 0],
    ['scoot', 35, 86, 0],
    ['scoot', 14, 68, -T],
    ['strutter', 12, 62, 0],
    ['dragonfly', 8, 72, 0],
    ['dragonfly', 8, 96, 0],
    ['blimp', 14, 104, 0],
    ['skimmer', 40, 131, 0],
    ['flak', 28, 58, 0],
    ['flak', 34, 97, 0],
    ['softserve', 28, 105, 0],
    ['lights', 9, 80, 0],
    ['skywriter', 8, 54, 0],
    ['swan', 30, 128, 0],
    ['bounce', 24, 60, -T],
  ]);
  park(m, -1, [
    ['buggy', 58, 77, 0],
    ['scoot', 71, 128, 0],
    ['skimmer', 94, 112, 0],
    ['slab', 99, 74, 0],
    ['scoot', 110, 30, 0],
    ['flak', 122, 58, 1.5],
    ['buggy', 142, 130, 0],
    ['woofer', 65, 34, 0],
    ['press', 110, 99, 0],
    ['bounce', 109, 116, 0],
    ['swan', 96, 118, 0],
  ]);
  m.scatter('crate', 26, { on: [G.CONCRETE, G.GRASS] });
  m.scatter('barrel', 18, { on: [G.CONCRETE, G.GRASS] });
  m.scatter('lamp', 26, { on: [G.CONCRETE], gap: 2 });
  m.scatter('umbrella', 24, { on: [G.SAND], gap: 1 });
  m.scatter('palm', 210, { on: [G.GRASS, G.SAND], gap: 1 });
  m.scatter('bush', 150, { on: [G.GRASS] });
  m.scatter('rock', 14, { on: [G.GRASS, G.SAND], gap: 1 });
  m.tapes = [
    { x: 10, y: 80 },
    { x: 246, y: 80 },
  ];
  m.sectors = [
    [
      [54, 64],
      [66, 124],
    ],
    [
      [122, 80],
      [134, 80],
    ],
    [
      [202, 96],
      [190, 36],
    ],
  ];
  return m;
}

function basin() {
  const m = new GameMap({
    id: 'basin',
    name: 'Afterglow Basin',
    w: 256,
    h: 160,
    theme: 'desert',
    seed: 6160,
    sym: true,
    base: G.SAND,
  });
  for (let i = 0; i < 60; i++)
    m.blob(m.rng.range(4, 252), m.rng.range(4, 156), m.rng.range(4, 10), G.DIRT, { wobble: 0.6 });
  // What is left of a lake, and the river bed that used to feed it.
  m.blob(128, 80, 32, G.GRASS, { ry: 24, wobble: 0.35 });
  m.road(
    [
      [60, 158],
      [74, 132],
      [70, 104],
      [92, 88],
      [110, 84],
    ],
    9,
    G.DIRT,
  );
  m.blob(116, 94, 13, G.SHALLOW, { ry: 9 });
  m.blob(115, 95, 9, G.DEEP, { ry: 6 });
  for (const [x, y, r, h] of [
    [52, 108, 10, 5],
    [84, 118, 9, 4],
    [48, 34, 10, 5],
    [86, 60, 9, 4],
    [72, 18, 9, 4],
    [104, 14, 8, 3],
    [118, 130, 10, 5],
    [150, 140, 9, 4],
    [106, 108, 6, 3],
    [34, 142, 9, 5],
    [96, 142, 7, 3],
    [12, 30, 9, 5],
    [10, 132, 8, 4],
    [70, 76, 5, 3],
    [150, 48, 7, 3],
  ])
    m.blob(x, y, r, null, { mesa: h, wobble: 0.5, ry: r * 0.78 });
  m.road(
    [
      [20, 80],
      [56, 88],
      [94, 74],
      [128, 80],
    ],
    7,
  );
  m.road(
    [
      [20, 84],
      [36, 120],
      [64, 128],
      [104, 122],
      [136, 116],
      [170, 122],
    ],
    6,
  );
  m.road(
    [
      [20, 76],
      [30, 54],
      [62, 48],
      [104, 38],
      [140, 28],
      [196, 30],
    ],
    6,
  );
  m.road(
    [
      [62, 48],
      [60, 88],
    ],
    5,
  );
  m.road(
    [
      [104, 38],
      [112, 62],
      [128, 80],
    ],
    5,
  );
  m.road(
    [
      [64, 128],
      [66, 92],
    ],
    5,
    G.DIRT,
  );
  m.road(
    [
      [136, 116],
      [128, 80],
    ],
    5,
  );
  m.rect(20, 8, 44, 14, G.CONCRETE);
  m.road(
    [
      [30, 54],
      [40, 16],
    ],
    5,
  );
  m.baseA(20, 80, 12);
  m.tower('Dry Lake Tower', 128, 80, 9);
  m.tower('Rocket Motel', 62, 50, 8);
  m.tower('Pipe Yard', 64, 126, 8);
  m.tower('Sunset Drive-In', 106, 36, 8);
  m.tower('Chrome Refinery', 194, 110, 8);
  m.tower('Silo Nine', 192, 34, 8);
  m.tower('Radio Mesa', 150, 124, 8);
  for (const t of m.towers) m.reserve(t.x, t.y, 5);
  m.building(48, 55, 10, 8, {
    style: 3,
    doors: 'en',
    inside: [
      ['shelf', 3, 3],
      ['crate', 6, 4],
    ],
    sign: 'MOTEL',
  });
  m.building(66, 34, 9, 7, { style: 2, doors: 'sw' });
  m.building(66, 56, 8, 7, { style: 0, doors: 'nw' });
  m.building(52, 114, 10, 8, { style: 4, doors: 'es' });
  m.building(76, 106, 8, 6, { style: 4, solid: true, tall: 8 });
  m.building(78, 135, 9, 7, { style: 2, doors: 'nw' });
  m.building(92, 26, 10, 7, { style: 1, doors: 'se', sign: 'MOVIES' });
  m.building(112, 23, 9, 7, { style: 3, doors: 'sw' });
  m.building(94, 48, 7, 6, { style: 0, doors: 'ne' });
  m.building(101, 63, 9, 8, { style: 2, doors: 'se', sign: 'GAS' });
  m.building(137, 104, 7, 7, { style: 3, doors: 'es' });
  m.building(166, 126, 9, 7, { style: 4, doors: 'sw' });
  m.building(26, 10, 11, 8, {
    style: 5,
    doors: 'se',
    inside: [
      ['crate', 3, 3],
      ['crate', 6, 4],
    ],
  });
  m.building(48, 10, 10, 8, { style: 4, solid: true, tall: 6 });
  m.building(34, 96, 9, 7, { style: 0, doors: 'ne' });
  m.building(36, 60, 8, 7, { style: 2, doors: 'se' });
  for (const [x, y, a] of [
    [116, 78, 3.1],
    [70, 48, 0],
    [54, 46, 3.1],
    [72, 124, 0],
    [58, 134, 1.6],
    [98, 34, 3.1],
    [106, 46, 1.6],
    [142, 128, 2.5],
    [158, 124, 0],
    [80, 82, 0],
    [104, 78, 0],
    [46, 86, 0],
    [88, 100, 0],
    [36, 80, 0],
  ])
    m.nest(x, y, a);
  for (const [x, y] of [
    [54, 70],
    [90, 79],
    [122, 88],
    [43, 115],
    [90, 44],
    [112, 113],
    [134, 94],
  ])
    m.put('wreck', x, y, { force: true, offRoute: true, rot: m.rng.int(0, 1) * T, v: 1 });
  park(m, 0, [
    ['slab', 32, 72, 0],
    ['slab', 31, 88, 0],
    ['slab', 21, 100, T],
    ['woofer', 9, 88, 0],
    ['hauler', 31, 66, -T],
    ['hauler', 16, 98, T],
    ['buggy', 36, 78, 0],
    ['buggy', 18, 64, -T],
    ['scoot', 33, 76, 0],
    ['scoot', 35, 89, 0],
    ['scoot', 12, 66, -T],
    ['strutter', 10, 58, 0],
    ['strutter', 10, 102, 0],
    ['dragonfly', 8, 70, 0],
    ['dragonfly', 7, 94, 0],
    ['blimp', 14, 112, 0],
    ['flak', 25, 56, 0],
    ['flak', 34, 106, 0],
    ['softserve', 39, 90, 0],
    ['lights', 9, 79, 0],
    ['skywriter', 30, 12, 0],
    ['press', 38, 74, 0],
    ['bounce', 22, 108, T],
  ]);
  park(m, -1, [
    ['buggy', 56, 82, 0],
    ['scoot', 78, 122, 0],
    ['slab', 98, 66, 0],
    ['strutter', 44, 16, 0],
    ['scoot', 124, 47, 0],
    ['flak', 120, 60, 1.5],
    ['buggy', 152, 109, 0],
    ['woofer', 78, 38, 0],
    ['press', 87, 83, 0],
    ['bounce', 81, 73, 0],
    ['skywriter', 60, 14, 0],
  ]);
  m.scatter('rock', 90, { on: [G.SAND, G.DIRT], gap: 1 });
  m.scatter('cactus', 150, { on: [G.SAND, G.DIRT], gap: 1 });
  m.scatter('palm', 40, { on: [G.GRASS], gap: 1 });
  m.scatter('bush', 140, { on: [G.SAND, G.DIRT, G.GRASS] });
  m.scatter('barrel', 22, { on: [G.SAND, G.CONCRETE] });
  m.scatter('crate', 26, { on: [G.SAND, G.CONCRETE] });
  m.tapes = [
    { x: 10, y: 80 },
    { x: 246, y: 80 },
  ];
  m.sectors = [
    [
      [62, 54],
      [64, 122],
    ],
    [
      [122, 80],
      [134, 80],
    ],
    [
      [194, 106],
      [192, 38],
    ],
  ];
  return m;
}

/** A canal is a road for boats. */
const cut = (m, pts, w) => m.road(pts, w, G.DEEP, G.DEEP);

function canal() {
  const m = new GameMap({
    id: 'canal',
    name: 'Canal Nine',
    w: 256,
    h: 160,
    theme: 'night',
    seed: 9090,
    sym: true,
    base: G.CONCRETE,
  });
  for (let i = 0; i < 26; i++)
    m.blob(m.rng.range(6, 250), m.rng.range(6, 154), m.rng.range(4, 9), G.GRASS, { wobble: 0.5 });
  // Two long canals, two cross cuts, and the basin in the middle where they meet.
  cut(
    m,
    [
      [-6, 34],
      [60, 31],
      [128, 37],
      [196, 31],
      [262, 35],
    ],
    11,
  );
  cut(
    m,
    [
      [78, 31],
      [80, 80],
      [76, 128],
    ],
    10,
  );
  cut(
    m,
    [
      [80, 80],
      [110, 80],
    ],
    9,
  );
  m.blob(128, 80, 25, G.DEEP, { ry: 19, wobble: 0.05 });
  m.blob(128, 80, 13, G.CONCRETE, { ry: 11, wobble: 0.05 });
  m.road(
    [
      [20, 80],
      [38, 58],
      [128, 57],
      [216, 58],
      [236, 78],
    ],
    7,
  );
  m.road(
    [
      [24, 70],
      [30, 16],
      [128, 14],
      [222, 15],
      [230, 66],
    ],
    6,
  );
  m.road(
    [
      [54, 15],
      [54, 145],
    ],
    6,
  );
  m.road(
    [
      [101, 14],
      [101, 146],
    ],
    6,
  );
  m.road(
    [
      [128, 57],
      [128, 103],
    ],
    7,
  );
  m.baseA(20, 80, 12);
  m.tower('Lock Nine', 128, 80, 9);
  m.tower('Night Market', 58, 46, 8);
  m.tower('Ice House', 58, 114, 8);
  m.tower('Tunnel Club', 114, 22, 8);
  m.tower('Water Taxi', 198, 46, 8);
  m.tower('Coin Laundry', 198, 114, 8);
  m.tower('Pump Station', 142, 138, 8);
  for (const t of m.towers) m.reserve(t.x, t.y, 4.5);
  const shelf = [
      ['shelf', 3, 3],
      ['shelf', 8, 4],
      ['crate', 6, 2],
    ],
    arc = [
      ['arcade', 2, 2],
      ['arcade', 4, 2],
      ['arcade', 6, 2],
      ['arcade', 2, 5],
    ];
  m.building(60, 63, 11, 9, { style: 1, doors: 'wsn', inside: shelf, sign: 'NOODLES' });
  m.building(61, 75, 9, 8, { style: 4, solid: true, tall: 10 });
  m.building(60, 87, 11, 9, { style: 5, doors: 'wn', inside: arc, sign: 'PACHI' });
  m.building(87, 62, 9, 8, { style: 3, doors: 'es' });
  m.building(87, 88, 9, 9, { style: 4, solid: true, tall: 12 });
  m.building(86, 43, 10, 9, { style: 0, solid: true, tall: 11 });
  m.building(107, 44, 12, 9, { style: 2, doors: 'sw', inside: shelf, sign: 'KARAOKE' });
  m.building(135, 45, 12, 8, { style: 5, solid: true, tall: 9 });
  m.building(37, 64, 11, 8, { style: 0, doors: 'ne' });
  m.building(38, 87, 11, 9, { style: 2, doors: 'es', sign: 'ROOMS' });
  m.building(36, 40, 10, 9, { style: 3, doors: 'es' });
  m.building(37, 20, 11, 6, { style: 1, solid: true, tall: 6 });
  m.building(62, 3, 12, 7, { style: 5, doors: 'sw' });
  m.building(82, 3, 13, 7, { style: 4, solid: true, tall: 8 });
  m.building(107, 3, 13, 7, { style: 1, doors: 'sw', inside: arc, sign: 'CLUB' });
  m.building(134, 3, 12, 7, { style: 2, doors: 'se' });
  m.building(164, 3, 14, 7, { style: 0, solid: true, tall: 7 });
  m.building(184, 3, 12, 7, { style: 3, doors: 'sw' });
  m.building(136, 20, 11, 8, { style: 3, doors: 'nw', sign: 'TAXI' });
  m.building(84, 20, 11, 5, { style: 2, doors: 'ne' });
  for (const [x, y, a] of [
    [118, 80, 3.1],
    [64, 40, 0],
    [50, 48, 3.1],
    [64, 118, 0],
    [50, 110, 3.1],
    [106, 20, 3.1],
    [122, 26, 0.8],
    [92, 58, 0],
    [72, 58, 0],
    [44, 58, 0],
    [44, 102, 0],
    [92, 102, 0],
    [101, 70, 0],
  ])
    m.nest(x, y, a);
  for (const [x, y] of [
    [66, 50],
    [94, 106],
    [57, 78],
    [104, 24],
    [148, 17],
    [120, 50],
    [44, 106],
  ])
    m.place('wreck', x, y, { force: true, offRoute: true, rot: m.rng.int(0, 1) * T, v: m.rng.int(0, 3) });
  park(m, 0, [
    ['slab', 32, 75, 0],
    ['slab', 31, 85, 0],
    ['woofer', 9, 88, 0],
    ['hauler', 19, 60, -T],
    ['hauler', 20, 97, T],
    ['buggy', 34, 80, 0],
    ['bounce', 15, 63, -T],
    ['scoot', 33, 71, 0],
    ['scoot', 23, 91, 0],
    ['scoot', 14, 68, -T],
    ['strutter', 10, 58, 0],
    ['dragonfly', 8, 70, 0],
    ['skywriter', 8, 100, 0],
    ['blimp', 14, 110, 0],
    ['swan', 25, 119, T],
    ['swan', 40, 119, T],
    ['skimmer', 12, 44, -T],
    ['softserve', 33, 104, 0],
    ['lights', 10, 80, 0],
    ['flak', 30, 61, 0],
    ['flak', 31, 99, 0],
  ]);
  park(m, -1, [
    ['bounce', 63, 108, 0],
    ['scoot', 60, 21, 0],
    ['swan', 83, 52, 0],
    ['press', 108, 96, 0],
    ['skimmer', 96, 27, 0],
    ['flak', 128, 48, 1.5],
    ['buggy', 114, 97, 0],
    ['scoot', 150, 24, 0],
  ]);
  m.scatter('lamp', 90, { on: [G.CONCRETE], gap: 1 });
  m.scatter('crate', 40, { on: [G.CONCRETE] });
  m.scatter('barrel', 24, { on: [G.CONCRETE] });
  m.scatter('palm', 90, { on: [G.GRASS], gap: 1 });
  m.scatter('bush', 70, { on: [G.GRASS] });
  m.scatter('arcade', 16, { on: [G.CONCRETE], gap: 1 });
  m.scatter('umbrella', 16, { on: [G.CONCRETE], gap: 1 });
  m.tapes = [
    { x: 10, y: 80 },
    { x: 246, y: 80 },
  ];
  m.sectors = [
    [
      [58, 50],
      [58, 110],
    ],
    [
      [122, 80],
      [134, 80],
    ],
    [
      [198, 110],
      [198, 50],
    ],
  ];
  return m;
}

function terminal() {
  const m = new GameMap({
    id: 'terminal',
    name: 'Velvet Terminal',
    w: 256,
    h: 160,
    theme: 'dusk',
    seed: 7470,
    sym: true,
    base: G.GRASS,
  });
  for (let i = 0; i < 26; i++)
    m.blob(m.rng.range(8, 248), m.rng.range(8, 152), m.rng.range(4, 9), G.DIRT, { wobble: 0.6 });
  // Runways north and south, the apron between them, one road round the outside.
  m.rect(74, 58, 108, 44, G.CONCRETE);
  m.rect(40, 96, 40, 26, G.CONCRETE);
  m.rect(110, 12, 36, 14, G.CONCRETE);
  m.road(
    [
      [40, 34],
      [218, 34],
    ],
    13,
  );
  m.road(
    [
      [64, 40],
      [68, 62],
    ],
    8,
    G.CONCRETE,
  );
  m.road(
    [
      [182, 40],
      [178, 58],
    ],
    8,
    G.CONCRETE,
  );
  m.road(
    [
      [20, 80],
      [50, 86],
      [86, 98],
      [168, 98],
      [196, 110],
      [236, 84],
    ],
    7,
  );
  m.road(
    [
      [20, 74],
      [22, 40],
      [38, 12],
      [128, 8],
      [218, 12],
      [234, 42],
      [236, 72],
    ],
    6,
  );
  m.road(
    [
      [62, 92],
      [62, 148],
    ],
    6,
  );
  m.road(
    [
      [128, 10],
      [128, 62],
    ],
    6,
  );
  m.rail([
    [25, 64],
    [34, 53],
    [56, 50],
    [90, 49],
    [128, 51],
    [166, 49],
    [198, 51],
    [214, 51],
    [225, 52],
    [232, 60],
  ]);
  m.baseA(20, 80, 12);
  m.tower('Baggage Hall', 128, 80, 9);
  m.tower('Control Tower', 74, 68, 8);
  m.tower('Hangar Row', 60, 110, 8);
  m.tower('Layover Inn', 128, 19, 8);
  m.tower('Duty Free', 182, 92, 8);
  m.tower('Fuel Farm', 196, 50, 8);
  m.tower('Long Stay', 128, 141, 8);
  for (const t of m.towers) if (t.x !== 128 || t.y !== 80) m.reserve(t.x, t.y, 4.5);
  m.sym = false;
  m.building(116, 72, 24, 16, {
    style: 3,
    doors: 'nsew',
    inside: [
      ['shelf', 4, 4],
      ['shelf', 4, 10],
      ['shelf', 19, 5],
      ['shelf', 19, 11],
      ['crate', 8, 3],
      ['crate', 15, 12],
      ['crate', 8, 12],
      ['crate', 15, 3],
    ],
    sign: 'ARRIVALS',
  });
  m.sym = true;
  m.building(96, 76, 14, 8, { style: 4, solid: true, tall: 5 });
  m.building(78, 81, 11, 8, {
    style: 5,
    doors: 'ne',
    inside: [
      ['shelf', 3, 3],
      ['shelf', 7, 4],
    ],
    sign: 'DUTY FREE',
  });
  m.building(80, 72, 9, 8, { style: 1, doors: 'nw' });
  m.building(66, 74, 6, 6, { style: 4, solid: true, tall: 10 });
  m.building(42, 96, 14, 9, {
    style: 2,
    doors: 'es',
    inside: [
      ['crate', 3, 3],
      ['crate', 9, 5],
      ['barrel', 6, 3],
    ],
    sign: 'HANGAR 1',
  });
  m.building(42, 113, 14, 6, {
    style: 0,
    doors: 'en',
    inside: [
      ['crate', 4, 3],
      ['barrel', 8, 3],
    ],
    sign: 'HANGAR 2',
  });
  m.building(48, 134, 10, 7, { style: 3, doors: 'nw' });
  m.building(110, 12, 12, 9, {
    style: 5,
    doors: 'es',
    inside: [
      ['shelf', 3, 3],
      ['crate', 8, 4],
    ],
    sign: 'LAYOVER',
  });
  m.building(135, 12, 11, 8, { style: 1, doors: 'sw' });
  m.building(92, 14, 11, 8, { style: 2, doors: 'se', sign: 'CAR HIRE' });
  m.building(40, 20, 9, 7, { style: 0, doors: 'se' });
  m.building(38, 69, 10, 8, { style: 5, doors: 'es' });
  m.building(157, 14, 11, 8, { style: 4, solid: true, tall: 7 });
  m.reserve(128, 69.5, 3);
  m.reserve(113, 80, 2.5);
  m.jet(98, 69);
  m.jet(154, 69, Math.PI);
  m.jet(180, 24);
  for (const [x, y, r] of [
    [84, 116.5, 2.6],
    [70, 104, 2.6],
    [91, 105, 2.2],
  ])
    m.silo(x, y, r);
  for (let i = 0; i < 3; i++)
    for (const y of [135, 139, 143]) if (i !== 1 || y !== 139) m.place('wreck', 90 + i * 6, y, { rot: 0, v: i });
  for (const [x, y, a] of [
    [112, 80, 3.1],
    [82, 66, 0],
    [68, 64, 3.1],
    [66, 104, 0],
    [52, 126, 1.6],
    [120, 24, 2.4],
    [136, 24, 0.8],
    [96, 34, 3.1],
    [140, 34, 0],
    [78, 34, 3.1],
    [92, 96, 0],
    [44, 84, 0],
    [112, 58, 3.1],
    [146, 62, 0],
  ])
    m.nest(x, y, a);
  park(m, 0, [
    ['slab', 31, 76, 0],
    ['slab', 32, 90, 0],
    ['woofer', 9, 88, 0],
    ['hauler', 14, 66, -T],
    ['hauler', 15, 102, T],
    ['buggy', 36, 78, 0],
    ['bounce', 15, 97, T],
    ['scoot', 34, 72, 0],
    ['scoot', 28, 94, 0],
    ['scoot', 10, 72, -T],
    ['strutter', 10, 58, 0],
    ['dragonfly', 8, 78, 0],
    ['skywriter', 46, 34, 0],
    ['skywriter', 44, 126, 0],
    ['blimp', 14, 110, 0],
    ['softserve', 30, 100, 0],
    ['lights', 9, 98, 0],
    ['press', 38, 90, 0],
    ['flak', 37, 58, 0],
    ['flak', 34, 105, 0],
  ]);
  m.pad('tram', 27, 61, 0, -0.8);
  park(m, -1, [
    ['bounce', 68, 98, 0],
    ['scoot', 104, 26, 0],
    ['lights', 84, 53, 0],
    ['softserve', 68, 117, 0],
    ['skywriter', 126, 34, 0],
    ['flak', 106, 56, 1.5],
    ['buggy', 136, 104, 0],
    ['scoot', 66, 140, 0],
  ]);
  m.scatter('cone', 60, { on: [G.CONCRETE] });
  m.scatter('crate', 46, { on: [G.CONCRETE] });
  m.scatter('barrel', 20, { on: [G.CONCRETE] });
  m.scatter('lamp', 34, { on: [G.CONCRETE], gap: 2 });
  m.scatter('palm', 170, { on: [G.GRASS], gap: 1 });
  m.scatter('bush', 150, { on: [G.GRASS, G.DIRT] });
  m.scatter('fence', 30, { on: [G.GRASS] });
  m.scatter('rock', 12, { on: [G.GRASS], gap: 1 });
  m.tapes = [
    { x: 10, y: 80 },
    { x: 246, y: 80 },
  ];
  m.sectors = [
    [
      [74, 72],
      [60, 106],
    ],
    [
      [122, 80],
      [134, 80],
    ],
    [
      [182, 88],
      [196, 54],
    ],
  ];
  return m;
}

function aurora() {
  const m = new GameMap({
    id: 'aurora',
    name: 'Aurora Works',
    w: 256,
    h: 160,
    theme: 'snow',
    seed: 5150,
    sym: true,
    base: G.SNOW,
  });
  // A frozen lake with two holes in it, the river that feeds it, and heavy industry on every shore.
  m.blob(128, 80, 40, G.ICE, { ry: 26, wobble: 0.2 });
  m.road(
    [
      [96, 98],
      [76, 124],
      [80, 166],
    ],
    10,
    G.ICE,
    G.ICE,
  );
  m.blob(109, 91, 8, G.DEEP, { ry: 6 });
  m.blob(112, 62, 6, G.DEEP, { ry: 5 });
  m.blob(128, 80, 9, G.SNOW, { ry: 8 });
  for (const [x, y, r, h] of [
    [40, 34, 9, 5],
    [84, 46, 9, 4],
    [80, 84, 8, 4],
    [38, 128, 10, 5],
    [102, 140, 9, 4],
    [142, 16, 9, 4],
    [10, 30, 9, 5],
    [168, 48, 8, 4],
    [12, 134, 9, 5],
    [70, 100, 5, 3],
    [120, 116, 6, 3],
  ])
    m.blob(x, y, r, null, { mesa: h, wobble: 0.5, ry: r * 0.8 });
  m.rect(44, 48, 32, 24, G.CONCRETE);
  m.rect(46, 102, 22, 22, G.CONCRETE);
  m.rect(90, 12, 38, 18, G.CONCRETE);
  m.road(
    [
      [20, 80],
      [54, 82],
      [92, 70],
      [128, 80],
    ],
    7,
  );
  m.road(
    [
      [20, 76],
      [34, 54],
      [60, 54],
      [104, 36],
      [140, 34],
      [186, 40],
      [214, 52],
      [234, 74],
    ],
    6,
  );
  m.road(
    [
      [20, 86],
      [40, 106],
      [58, 116],
      [94, 118],
      [128, 126],
      [128, 146],
    ],
    6,
  );
  m.road(
    [
      [60, 54],
      [58, 116],
    ],
    6,
  );
  m.road(
    [
      [108, 36],
      [108, 14],
    ],
    6,
  );
  m.rail([
    [26, 62],
    [27, 46],
    [22, 26],
    [34, 14],
    [60, 12],
    [84, 24],
    [106, 26],
    [128, 22],
    [160, 30],
    [190, 24],
    [216, 30],
    [230, 46],
    [232, 60],
  ]);
  m.baseA(20, 80, 12);
  m.tower('The Derrick', 128, 80, 9);
  m.tower('Smelter', 60, 62, 8);
  m.tower('Slag Heap', 58, 112, 8);
  m.tower('Tram Depot', 114, 20, 8);
  m.tower('Ski Lodge', 198, 48, 8);
  m.tower('Cold Storage', 196, 98, 8);
  m.tower('Weather Station', 142, 140, 8);
  for (const t of m.towers) m.reserve(t.x, t.y, 4.5);
  m.building(44, 58, 9, 10, { style: 4, solid: true, tall: 8 });
  m.building(66, 60, 11, 8, {
    style: 0,
    doors: 'ws',
    inside: [
      ['crate', 3, 3],
      ['barrel', 6, 5],
    ],
    sign: 'SMELTER',
  });
  m.building(45, 70, 10, 7, { style: 3, doors: 'ne' });
  m.building(72, 101, 10, 8, {
    style: 2,
    doors: 'ws',
    sign: 'CANTEEN',
    inside: [
      ['shelf', 3, 3],
      ['shelf', 6, 4],
    ],
  });
  m.building(51, 120, 9, 7, { style: 1, doors: 'ne' });
  m.building(62, 124, 9, 7, { style: 4, solid: true, tall: 6 });
  m.building(92, 12, 12, 8, {
    style: 5,
    doors: 'es',
    inside: [
      ['crate', 3, 3],
      ['crate', 8, 4],
      ['arcade', 5, 2],
    ],
    sign: 'DEPOT',
  });
  m.building(112, 4, 10, 8, { style: 3, doors: 'sw' });
  m.building(94, 44, 9, 7, { style: 2, doors: 'ne' });
  m.building(206, 38, 10, 7, { style: 1, doors: 'sw', sign: 'LODGE' });
  m.building(186, 52, 9, 7, { style: 5, doors: 'ne' });
  m.building(36, 88, 9, 7, { style: 0, doors: 'ne' });
  for (const [x, y, r] of [
    [69, 43, 3.2],
    [77, 55, 2.4],
    [50, 47, 2.6],
    [50, 96, 3],
    [66, 97, 2.4],
    [88, 16, 2.2],
    [122, 29, 2.4],
    [206, 56, 3],
  ])
    m.silo(x, y, r);
  for (const [x, y, a] of [
    [118, 80, 3.1],
    [66, 66, 0],
    [52, 60, 3.1],
    [64, 112, 0],
    [50, 114, 3.1],
    [106, 18, 3.1],
    [90, 72, 0],
    [98, 38, 3.1],
    [44, 82, 0],
    [88, 118, 0],
    [128, 68, -1.6],
    [150, 34, 0],
    [148, 146, 0.8],
  ])
    m.nest(x, y, a);
  park(m, 0, [
    ['slab', 32, 73, 0],
    ['slab', 33, 86, 0],
    ['slab', 28, 102, T],
    ['woofer', 9, 88, 0],
    ['hauler', 14, 66, -T],
    ['hauler', 18, 98, T],
    ['buggy', 41, 76, 0],
    ['buggy', 10, 96, T],
    ['scoot', 33, 67, 0],
    ['scoot', 33, 92, 0],
    ['scoot', 8, 74, -T],
    ['strutter', 10, 58, 0],
    ['strutter', 10, 104, 0],
    ['dragonfly', 7, 82, 0],
    ['skywriter', 34, 100, 0],
    ['blimp', 16, 114, 0],
    ['softserve', 37, 73, 0],
    ['lights', 20, 106, 0],
    ['press', 38, 66, 0],
    ['flak', 37, 60, 0],
    ['flak', 40, 98, 0],
  ]);
  m.pad('tram', 26, 58, 0, -T);
  park(m, -1, [
    ['buggy', 54, 88, 0],
    ['scoot', 75, 113, 0],
    ['press', 84, 62, 0],
    ['bounce', 100, 114, 0],
    ['softserve', 128, 40, 0],
    ['flak', 116, 48, 1.5],
    ['skimmer', 104, 79, 0],
    ['strutter', 86, 34, 0],
  ]);
  m.scatter('pine', 320, { on: [G.SNOW], gap: 1 });
  m.scatter('rock', 36, { on: [G.SNOW], gap: 1 });
  m.scatter('crate', 44, { on: [G.CONCRETE, G.SNOW] });
  m.scatter('barrel', 34, { on: [G.CONCRETE, G.SNOW] });
  m.scatter('lamp', 24, { on: [G.CONCRETE], gap: 2 });
  m.tapes = [
    { x: 10, y: 80 },
    { x: 246, y: 80 },
  ];
  m.sectors = [
    [
      [60, 66],
      [58, 108],
    ],
    [
      [122, 80],
      [134, 80],
    ],
    [
      [196, 94],
      [198, 52],
    ],
  ];
  return m;
}

/* ---------------- three more small ones ---------------- */
function speedway() {
  const m = new GameMap({
    id: 'speedway',
    name: 'Velour Speedway',
    w: 140,
    h: 116,
    theme: 'dusk',
    seed: 2002,
    sym: true,
    base: G.GRASS,
  });
  for (let i = 0; i < 16; i++)
    m.blob(m.rng.range(4, 136), m.rng.range(4, 112), m.rng.range(4, 8), G.DIRT, { wobble: 0.6 });
  const oval = Array.from({ length: 41 }, (_, i) => {
    const a = (i / 40) * Math.PI * 2,
      c = Math.cos(a),
      s = Math.sin(a),
      k = (v, n) => Math.sign(v) * Math.abs(v) ** n;
    return [70 + k(c, 0.72) * 50, 58 + k(s, 0.72) * 36];
  });
  m.road(oval, 13, G.SAND);
  m.road(oval, 11);
  m.roads.length = 1;
  m.rect(48, 42, 44, 32, G.CONCRETE);
  m.road(
    [
      [70, 26],
      [70, 90],
    ],
    6,
    G.CONCRETE,
  );
  m.road(
    [
      [16, 100],
      [30, 84],
    ],
    6,
  );
  m.road(
    [
      [24, 58],
      [50, 58],
    ],
    6,
    G.CONCRETE,
  );
  m.decor.push({ t: 'grid', x: 70, y: 94, w: 11, ang: 0 }, { t: 'grid', x: 70, y: 22, w: 11, ang: 0 });
  m.baseA(15, 101, 9);
  m.tower("Winner's Circle", 70, 58);
  m.tower('Start Line', 70, 94);
  m.tower('Turn Three', 28, 32);
  m.tower('Turn One', 112, 84);
  m.tower('Back Straight', 70, 22);
  for (const t of m.towers) m.reserve(t.x, t.y, 4);
  m.building(50, 46, 11, 8, {
    style: 1,
    doors: 'es',
    inside: [
      ['crate', 3, 3],
      ['tire', 7, 4],
      ['tire', 7, 5],
    ],
    sign: 'PIT ONE',
  });
  m.building(50, 62, 11, 8, {
    style: 3,
    doors: 'en',
    inside: [
      ['shelf', 3, 3],
      ['tire', 7, 4],
    ],
    sign: 'TYRES',
  });
  m.building(38, 104, 24, 6, { style: 5, solid: true, tall: 6, sign: 'GRANDSTAND' });
  m.building(80, 104, 18, 6, { style: 1, solid: true, tall: 5 });
  m.building(6, 60, 7, 14, { style: 2, solid: true, tall: 5 });
  m.building(6, 80, 8, 7, { style: 0, doors: 'se' });
  m.building(27, 6, 9, 7, { style: 2, doors: 'se', sign: 'HOT DOGS' });
  for (const [x0, y0, x1, y1] of [
    [46, 84, 60, 84],
    [80, 84, 94, 84],
    [36, 46, 36, 54],
    [36, 62, 36, 70],
    [44, 34, 56, 34],
  ])
    m.line('tire', x0, y0, x1, y1);
  m.nest(62, 58, 3.1);
  m.nest(60, 92, 3.1);
  m.nest(34, 38, 0.8);
  m.nest(22, 26, 3.8);
  m.nest(46, 76, 2.4);
  m.place('wreck', 91, 99, { force: true, offRoute: true, rot: 0, v: 1 });
  m.place('wreck', 42, 32, { force: true, offRoute: true, rot: T, v: 2 });
  m.pad('bounce', 25, 98, 0, -0.6);
  m.pad('buggy', 18, 90, 0, -T);
  m.pad('scoot', 12, 90, 0, -T);
  m.pad('scoot', 26, 104, 0, 0);
  m.pad('slab', 29, 95, 0, -0.6);
  m.pad('lights', 9, 96, 0, -T);
  m.pad('dragonfly', 7, 109, 0, -T);
  m.pad('softserve', 30, 108, 0, 0);
  m.pad('press', 62, 76, -1, 0);
  m.pad('bounce', 46, 63, -1, 0);
  m.pad('strutter', 78, 78, -1, 0);
  m.pad('flak', 60, 38, -1, -T);
  room(m);
  m.scatter('tire', 30, { on: [G.CONCRETE, G.GRASS] });
  m.scatter('cone', 34, { on: [G.CONCRETE, G.SAND] });
  m.scatter('crate', 14, { on: [G.CONCRETE] });
  m.scatter('barrel', 12, { on: [G.CONCRETE, G.GRASS] });
  m.scatter('lamp', 12, { on: [G.CONCRETE], gap: 2 });
  m.scatter('palm', 70, { on: [G.GRASS], gap: 1 });
  m.scatter('bush', 50, { on: [G.GRASS] });
  m.tapes = [
    { x: 9, y: 102 },
    { x: 131, y: 14 },
  ];
  m.sectors = [
    [
      [28, 36],
      [66, 90],
    ],
    [
      [62, 58],
      [78, 58],
    ],
    [
      [112, 80],
      [74, 26],
    ],
  ];
  return m;
}

function docks() {
  const m = new GameMap({
    id: 'docks',
    name: 'Container Bay',
    w: 136,
    h: 124,
    theme: 'city',
    seed: 4040,
    sym: true,
    base: G.CONCRETE,
  });
  // Sea on two sides, and a slip on each side long enough for a barge.
  m.rect(1, 1, 134, 15, G.DEEP);
  cut(
    m,
    [
      [46, 6],
      [46, 42],
    ],
    19,
  );
  m.rect(41, 14, 10, 27, G.BOARDS);
  m.road(
    [
      [34, 34],
      [58, 34],
    ],
    5,
    G.ROAD,
  );
  m.road(
    [
      [46, 40],
      [46, 50],
    ],
    6,
    G.ROAD,
  );
  m.road(
    [
      [15, 92],
      [20, 62],
      [22, 30],
    ],
    7,
  );
  m.road(
    [
      [15, 92],
      [46, 96],
      [70, 96],
    ],
    7,
  );
  m.road(
    [
      [20, 62],
      [68, 62],
    ],
    7,
  );
  m.road(
    [
      [46, 50],
      [46, 96],
    ],
    6,
  );
  m.road(
    [
      [70, 20],
      [68, 62],
    ],
    6,
  );
  m.baseA(15, 96, 9);
  m.tower('Crane One', 68, 62);
  m.tower('Slow Barge', 46, 25);
  m.tower('Customs', 21, 46);
  m.tower('Cold Store', 115, 78);
  m.tower('Banana Boat', 90, 99);
  for (const t of m.towers) m.reserve(t.x, t.y, 4);
  // Containers in rows with lanes between them, stacked where it blocks a view worth blocking.
  let c = 0;
  for (const [x, y, n, up] of [
    [28, 48, 1, 0],
    [28, 52, 2, 1],
    [28, 70, 2, 1],
    [28, 74, 2, 0],
    [28, 80, 1, 1],
    [28, 84, 2, 0],
    [51, 70, 2, 1],
    [51, 75, 1, 0],
    [51, 80, 2, 0],
    [51, 86, 1, 1],
    [74, 24, 2, 0],
    [74, 30, 1, 1],
    [80, 38, 2, 1],
    [74, 46, 2, 0],
    [92, 26, 2, 1],
    [92, 32, 1, 0],
    [6, 60, 1, 1],
    [6, 66, 1, 0],
    [6, 74, 1, 1],
    [100, 40, 2, 0],
    [100, 20, 1, 0],
  ])
    for (let i = 0; i < n; i++) m.place('container', x + i * 6, y, { v: ((c++ * 7) % 12) + up * 12 });
  for (const [x, y] of [
    [42, 15],
    [42, 19],
  ])
    m.place('container', x, y, { force: true, v: c++ % 12 });
  for (const [x, y] of [
    [62, 38],
    [62, 44],
    [60, 24],
    [26, 26],
  ])
    m.place('container', x, y, { rot: T, v: c++ % 12 });
  m.crane(46, 9);
  m.crane(75, 81, T);
  m.building(6, 34, 10, 8, {
    style: 2,
    doors: 'es',
    inside: [
      ['shelf', 3, 3],
      ['crate', 6, 4],
    ],
    sign: 'CUSTOMS',
  });
  m.building(6, 48, 9, 7, { style: 5, doors: 'en' });
  m.building(78, 66, 9, 7, { style: 3, doors: 'ne', sign: 'RADIO' });
  m.nest(61, 60, 3.1);
  m.nest(75, 64, 0);
  m.nest(27, 44, 0);
  m.nest(46, 32, 1.6);
  m.nest(34, 62, 0);
  m.nest(56, 96, 0);
  m.pad('buggy', 24, 88, 0, 0);
  m.pad('press', 25, 100, 0, 0);
  m.pad('hauler', 9, 85, 0, -T);
  m.pad('scoot', 21, 84, 0, -T);
  m.pad('swan', 10, 108, 0, 0);
  m.pad('softserve', 33, 89, 0, 0);
  m.pad('dragonfly', 6, 100, 0, -T);
  m.pad('slab', 33, 100, 0, 0);
  m.pad('skimmer', 24, 108, 0, 0);
  m.pad('swan', 58, 20, -1, T);
  m.pad('bounce', 41, 56, -1, 0);
  m.pad('lights', 62, 70, -1, 0);
  m.pad('flak', 22, 21, -1, -T);
  room(m);
  m.scatter('crate', 34, { on: [G.CONCRETE] });
  m.scatter('barrel', 18, { on: [G.CONCRETE] });
  m.scatter('cone', 20, { on: [G.CONCRETE] });
  m.scatter('lamp', 20, { on: [G.CONCRETE], gap: 2 });
  m.scatter('palm', 10, { on: [G.CONCRETE], gap: 2 });
  m.tapes = [
    { x: 9, y: 97 },
    { x: 127, y: 27 },
  ];
  m.sectors = [
    [
      [21, 50],
      [44, 62],
    ],
    [
      [62, 62],
      [74, 62],
    ],
    [
      [115, 74],
      [92, 62],
    ],
  ];
  return m;
}

function marsh() {
  const m = new GameMap({
    id: 'marsh',
    name: 'Glow Marsh',
    w: 132,
    h: 132,
    theme: 'marsh',
    seed: 6464,
    sym: true,
    base: G.SHALLOW,
  });
  for (const [x, y, r] of [
    [46, 88, 9],
    [84, 108, 11],
    [46, 22, 10],
    [12, 64, 10],
    [42, 54, 7],
    [66, 86, 6],
    [30, 126, 8],
    [100, 60, 8],
  ])
    m.blob(x, y, r, G.DEEP, { wobble: 0.6, ry: r * 0.8 });
  const isle = (x, y, r, ry = r) => {
    m.blob(x, y, r, G.DIRT, { ry, wobble: 0.4 });
    m.blob(x, y, r - 2, G.GRASS, { ry: ry - 2, wobble: 0.5 });
  };
  isle(18, 112, 16, 15);
  isle(28, 40, 14);
  isle(66, 66, 17, 15);
  isle(64, 110, 13, 11);
  isle(26, 80, 9, 7);
  isle(48, 70, 8);
  isle(48, 38, 7);
  isle(86, 84, 7);
  isle(8, 20, 9);
  isle(66, 128, 12, 6);
  const plank = (...p) => m.road(p, 5, G.BOARDS, G.BOARDS);
  plank([18, 108], [26, 80], [28, 40]);
  plank([22, 112], [44, 112], [64, 110]);
  plank([28, 40], [48, 54], [66, 66]);
  plank([64, 110], [62, 88], [66, 66]);
  plank([28, 40], [48, 28], [66, 22]);
  m.baseA(17, 113, 9);
  m.tower('Frog Hotel', 66, 66);
  m.tower('Lantern Dock', 28, 40);
  m.tower('Sunken Bus', 64, 110);
  m.tower('Moth House', 104, 92);
  m.tower('Heron Radio', 68, 22);
  for (const t of m.towers) m.reserve(t.x, t.y, 4);
  m.building(50, 65, 11, 8, {
    style: 3,
    doors: 'es',
    inside: [
      ['shelf', 3, 3],
      ['crate', 7, 4],
    ],
    sign: 'FROG HOTEL',
  });
  m.building(16, 28, 9, 7, { style: 1, doors: 'es' });
  m.building(38, 38, 8, 6, { style: 5, doors: 'nw' });
  m.building(68, 114, 9, 6, { style: 0, doors: 'nw' });
  m.building(6, 98, 8, 6, { style: 2, doors: 'es' });
  m.place('wreck', 56, 104, { force: true, offRoute: true, rot: 0, v: 1 });
  m.place('wreck', 78, 23, { force: true, offRoute: true, rot: 0, v: 1 });
  m.nest(58, 66, 3.1);
  m.nest(34, 36, 0);
  m.nest(24, 46, 2);
  m.nest(58, 112, 3.1);
  m.nest(70, 106, 0);
  m.nest(28, 78, -0.6);
  m.nest(48, 70, -0.6);
  m.pad('swan', 27, 119, 0, 0);
  m.pad('skimmer', 9, 88, 0, -T);
  m.pad('skimmer', 32, 106, 0, 0);
  m.pad('strutter', 10, 106, 0, -T);
  m.pad('bounce', 25, 103, 0, -0.8);
  m.pad('hauler', 22, 120, 0, 0);
  m.pad('softserve', 13, 121, 0, 0);
  m.pad('dragonfly', 7, 116, 0, -T);
  m.pad('scoot', 24, 116, 0, 0);
  m.pad('swan', 50, 82, -1, -0.7);
  m.pad('skimmer', 46, 60, -1, 0);
  m.pad('lights', 43, 73, -1, 0);
  m.pad('flak', 18, 44, -1, -0.7);
  room(m);
  m.scatter('shroom', 90, { on: [G.GRASS, G.DIRT], gap: 1 });
  m.scatter('palm', 34, { on: [G.GRASS], gap: 1 });
  m.scatter('bush', 60, { on: [G.GRASS, G.DIRT] });
  m.scatter('rock', 12, { on: [G.DIRT], gap: 1 });
  m.scatter('crate', 14, { on: [G.GRASS, G.BOARDS] });
  m.scatter('barrel', 9, { on: [G.GRASS, G.BOARDS] });
  for (let i = 0; i < 150; i++) {
    const x = m.rng.range(3, 129),
      y = m.rng.range(3, 129),
      k = m.idx(x, y);
    if (m.ground[k] === G.SHALLOW && !m.keep[k] && m.prop[k] < 0)
      m.place('reed', Math.floor(x), Math.floor(y), { force: true, rot: m.rng.next() * 6 });
  }
  m.tapes = [
    { x: 9, y: 112 },
    { x: 123, y: 20 },
  ];
  m.sectors = [
    [
      [28, 36],
      [60, 110],
    ],
    [
      [58, 66],
      [74, 66],
    ],
    [
      [104, 96],
      [72, 22],
    ],
  ];
  return m;
}

/* ---------------- campaign ---------------- */
// Each mission builds its own map, then lists what stands on it. Types in `foes`:
//   [count, x, y, kit, mood]  mood: guard | patrol | hunt
const op = (o) => o;

export const MISSIONS = [
  op({
    name: 'Cold Open',
    time: '3:10',
    brief: 'A Static patrol came ashore at Mango Beach and cut the supply line. Clear the beach.',
    goals: ['Clear every Static trooper'],
    build(m) {
      m.blob(48, 92, 60, G.SHALLOW, { ry: 14 });
      m.blob(48, 97, 60, G.DEEP, { ry: 13 });
      m.blob(48, 74, 60, G.SAND, { ry: 14, wobble: 0.15 });
      m.road(
        [
          [2, 40],
          [40, 44],
          [94, 36],
        ],
        5,
      );
      m.reserve(14, 72, 6);
      m.building(38, 28, 10, 8, { style: 1, doors: 'se', sign: 'SURF' });
      m.building(66, 50, 9, 7, { style: 2, doors: 'wn' });
      m.nest(56, 66, 3.1);
      m.nest(76, 40, 2.6);
      m.scatter('palm', 60, { gap: 1, on: [G.GRASS, G.SAND] });
      m.scatter('umbrella', 16, { on: [G.SAND], gap: 1 });
      m.scatter('bush', 40, { on: [G.GRASS] });
      m.scatter('crate', 8, {});
      m.scatter('barrel', 5, {});
    },
    size: [96, 96],
    theme: 'beach',
    base: G.GRASS,
    start: [14, 72],
    kill: true,
    foes: [
      [3, 44, 70, 'vanguard', 'patrol'],
      [3, 58, 66, 'vanguard', 'guard'],
      [2, 42, 31, 'vanguard', 'guard'],
      [3, 70, 53, 'breaker', 'guard'],
      [4, 78, 38, 'vanguard', 'patrol'],
    ],
    pads: [],
  }),
  op({
    name: 'Dead Air',
    time: '4:05',
    brief: 'The Static are printing troopers out of two jammer dens in the pines. Grenades open a den fastest.',
    goals: ['Destroy both jammer dens'],
    build(m) {
      m.blob(50, 20, 12, G.ICE);
      m.road(
        [
          [8, 86],
          [40, 70],
          [48, 44],
          [84, 24],
        ],
        5,
        G.SNOW,
      );
      m.road(
        [
          [40, 70],
          [80, 76],
        ],
        5,
        G.SNOW,
      );
      m.blob(24, 50, 10, null, { mesa: 4, wobble: 0.5 });
      m.blob(64, 58, 7, null, { mesa: 3, wobble: 0.5 });
      m.blob(66, 92, 8, null, { mesa: 4 });
      m.reserve(9, 86, 6);
      m.reserve(82, 24, 8);
      m.reserve(80, 76, 8);
      m.building(44, 80, 8, 7, { style: 3, doors: 'ne' });
      m.building(56, 27, 8, 6, { style: 2, doors: 'sw' });
      m.nest(74, 72, 3.1);
      m.nest(76, 30, 2.4);
      m.scatter('pine', 230, { gap: 1, on: [G.SNOW] });
      m.scatter('rock', 14, { gap: 1 });
      m.scatter('crate', 8, {});
      m.scatter('barrel', 8, {});
    },
    size: [96, 96],
    theme: 'snow',
    base: G.SNOW,
    start: [9, 86],
    dens: [
      [82, 22],
      [82, 77],
    ],
    foes: [
      [3, 40, 66, 'vanguard', 'patrol'],
      [3, 74, 74, 'vanguard', 'guard'],
      [2, 48, 46, 'longshot', 'guard'],
      [3, 74, 28, 'vanguard', 'guard'],
    ],
    pads: [],
  }),
  op({
    name: 'Drive-Thru',
    time: '4:40',
    brief: 'Somebody left the keys in a Scout 4×4. Three dens, one long road, and sentries that do not take orders.',
    goals: ['Destroy all three dens'],
    build(m) {
      m.road(
        [
          [10, 104],
          [30, 80],
          [30, 40],
          [60, 24],
          [104, 22],
        ],
        6,
      );
      m.road(
        [
          [30, 72],
          [68, 70],
          [104, 82],
        ],
        6,
      );
      for (const [x, y, r] of [
        [50, 48, 10],
        [14, 56, 8],
        [80, 48, 9],
        [54, 92, 11],
        [86, 104, 8],
        [84, 6, 7],
      ])
        m.blob(x, y, r, null, { mesa: 4, wobble: 0.5, ry: r * 0.8 });
      m.reserve(10, 104, 7);
      for (const [x, y] of [
        [62, 24],
        [102, 24],
        [102, 80],
      ])
        m.reserve(x, y, 8);
      m.building(34, 23, 9, 7, { style: 1, doors: 'se', sign: 'EAT' });
      m.building(66, 76, 9, 7, { style: 3, doors: 'nw', sign: 'GAS' });
      m.nest(56, 68, 3.1);
      m.nest(54, 28, 2.8);
      m.nest(94, 78, 3.1);
      m.scatter('cactus', 70, { gap: 1 });
      m.scatter('rock', 24, { gap: 1 });
      m.scatter('bush', 40, {});
      m.scatter('barrel', 12, {});
      m.scatter('crate', 10, {});
    },
    size: [112, 112],
    theme: 'desert',
    base: G.SAND,
    start: [10, 104],
    dens: [
      [62, 20],
      [104, 20],
      [104, 84],
    ],
    guns: [
      [56, 26],
      [94, 28],
      [96, 82],
    ],
    foes: [
      [4, 32, 50, 'vanguard', 'patrol'],
      [3, 60, 70, 'breaker', 'guard'],
      [3, 58, 26, 'vanguard', 'guard'],
      [4, 96, 24, 'vanguard', 'guard'],
      [3, 96, 80, 'heavy', 'guard'],
    ],
    pads: [
      ['buggy', 19, 101, 0, -0.8],
      ['buggy', 84, 28, 1, 3.1],
    ],
  }),
  op({
    name: 'Lost Signal',
    time: '4:20',
    brief: 'Four radio techs are hiding in the old town. Reach each one, then walk them back to the Troop Carrier.',
    goals: ['Bring at least three techs home'],
    build(m) {
      m.road(
        [
          [8, 92],
          [92, 92],
        ],
        6,
      );
      m.road(
        [
          [20, 6],
          [20, 92],
        ],
        6,
      );
      m.road(
        [
          [20, 50],
          [92, 50],
        ],
        6,
      );
      m.road(
        [
          [70, 6],
          [70, 92],
        ],
        6,
      );
      m.reserve(10, 90, 6);
      const b = [
        [28, 10, 12, 9, 1, 'sw'],
        [46, 8, 14, 12, 4, ''],
        [28, 26, 11, 9, 2, 'ws'],
        [46, 28, 13, 10, 3, 'sn'],
        [76, 10, 11, 10, 0, 'ws'],
        [76, 30, 12, 10, 5, ''],
        [28, 58, 12, 10, 5, ''],
        [46, 58, 14, 10, 1, 'nsew'],
        [28, 74, 12, 9, 3, 'ns'],
        [48, 74, 13, 9, 2, 'ne'],
        [76, 58, 11, 11, 2, 'wn'],
        [76, 76, 11, 9, 4, ''],
        [4, 20, 10, 10, 3, 'es'],
        [4, 56, 10, 10, 1, 'en'],
      ];
      for (const [x, y, w, h, s, d] of b) m.building(x, y, w, h, { style: s, doors: d, solid: !d, tall: d ? 3 : 8 });
      m.nest(40, 50, 3.1);
      m.nest(70, 42, 1.6);
      m.nest(60, 50, 3.1);
      m.scatter('lamp', 26, { gap: 2 });
      m.scatter('crate', 14, {});
      m.scatter('barrel', 9, {});
      m.scatter('palm', 20, { gap: 1 });
      for (const [x, y] of [
        [34, 43],
        [63, 61],
        [23, 34],
        [50, 85],
      ])
        m.place('wreck', x, y, { force: true, offRoute: true });
    },
    size: [96, 98],
    theme: 'city',
    base: G.CONCRETE,
    start: [10, 90],
    techs: [
      [34, 14],
      [52, 33],
      [82, 63],
      [81, 15],
    ],
    need: 3,
    extract: [10, 90],
    foes: [
      [3, 20, 40, 'vanguard', 'patrol'],
      [3, 50, 50, 'smgless', 'patrol'],
      [3, 70, 30, 'vanguard', 'patrol'],
      [2, 32, 17, 'breaker', 'guard'],
      [3, 52, 38, 'vanguard', 'guard'],
      [2, 80, 66, 'heavy', 'guard'],
      [3, 80, 20, 'vanguard', 'guard'],
      [2, 64, 80, 'longshot', 'guard'],
    ],
    pads: [['hauler', 8, 84, 0, 0]],
  }),
  op({
    name: 'Island Hop',
    time: '5:00',
    brief: 'Three dens on three islands and no ferry. Take the Skimmer. Mind the flak nest on the far key.',
    goals: ['Destroy all three dens'],
    build(m) {
      for (const [x, y, r] of [
        [14, 98, 13],
        [54, 84, 14],
        [94, 92, 13],
        [30, 44, 14],
        [82, 40, 17],
        [54, 14, 9],
      ]) {
        m.blob(x, y, r + 3, G.SHALLOW);
        m.blob(x, y, r, G.SAND);
        m.blob(x, y, r - 4, G.GRASS, { wobble: 0.4 });
      }
      m.reserve(13, 99, 6);
      for (const [x, y] of [
        [56, 84],
        [30, 42],
        [84, 38],
      ])
        m.reserve(x, y, 6);
      m.building(88, 88, 9, 7, { style: 2, doors: 'wn' });
      m.building(22, 48, 8, 6, { style: 3, doors: 'ne' });
      m.building(74, 46, 10, 7, { style: 1, doors: 'nw', sign: 'HOTEL' });
      m.nest(50, 90, 2.4);
      m.nest(36, 50, 1);
      m.nest(78, 32, 3.6);
      m.scatter('palm', 90, { on: [G.SAND, G.GRASS], gap: 1 });
      m.scatter('bush', 40, { on: [G.GRASS] });
      m.scatter('umbrella', 14, { on: [G.SAND], gap: 1 });
      m.scatter('crate', 14, { on: [G.SAND, G.GRASS] });
      m.scatter('barrel', 10, { on: [G.SAND, G.GRASS] });
    },
    size: [112, 112],
    theme: 'beach',
    base: G.DEEP,
    start: [13, 99],
    dens: [
      [57, 82],
      [29, 38],
      [86, 36],
    ],
    guns: [
      [48, 78],
      [76, 38],
    ],
    foes: [
      [4, 54, 88, 'vanguard', 'guard'],
      [3, 32, 48, 'vanguard', 'patrol'],
      [4, 80, 44, 'vanguard', 'guard'],
      [2, 92, 92, 'longshot', 'guard'],
      [3, 88, 40, 'breaker', 'guard'],
    ],
    pads: [
      ['skimmer', 26, 100, 0, -0.5],
      ['skimmer', 6, 86, 0, -T],
      ['flak', 90, 46, 1, 2],
    ],
  }),
  op({
    name: 'Last Call',
    time: '5:30',
    brief: 'The mall transmitter needs four minutes to warm up. The Static would rather it did not. Keep it standing.',
    goals: ['Keep the transmitter alive for four minutes'],
    build(m) {
      for (let i = 0; i < 14; i++)
        m.blob(m.rng.range(6, 90), m.rng.range(6, 90), m.rng.range(3, 6), G.GRASS, { wobble: 0.5 });
      // Ring road around the transmitter. Keep all four approaches open to the entrances.
      m.road(
        [
          [4, 48],
          [28, 48],
        ],
        6,
      );
      m.road(
        [
          [68, 48],
          [92, 48],
        ],
        6,
      );
      m.road(
        [
          [48, 4],
          [48, 32],
        ],
        6,
      );
      m.road(
        [
          [48, 64],
          [48, 92],
        ],
        6,
      );
      m.road(
        [
          [28, 48],
          [28, 36],
          [32, 32],
          [64, 32],
          [68, 36],
          [68, 60],
          [64, 64],
          [32, 64],
          [28, 60],
          [28, 48],
        ],
        6,
      );
      m.building(33, 37, 30, 22, {
        style: 1,
        doors: 'nsew',
        tall: 3.6,
        sign: 'GALLERIA',
        inside: [
          ['arcade', 4, 4],
          ['arcade', 6, 4],
          ['arcade', 24, 4],
          ['shelf', 6, 16],
          ['shelf', 8, 16],
          ['shelf', 22, 16],
          ['crate', 12, 6],
          ['crate', 18, 14],
        ],
      });
      m.building(10, 12, 12, 10, { style: 4, solid: true, tall: 9 });
      m.building(72, 10, 13, 10, { style: 5, solid: true, tall: 11 });
      m.building(10, 74, 12, 10, { style: 2, doors: 'ne' });
      m.building(74, 74, 12, 10, { style: 3, doors: 'nw' });
      m.nest(39, 29, -1.57, 3);
      m.nest(57, 67, 1.57, 3);
      m.nest(25, 56, 3.14, 3);
      m.nest(71, 40, 0, 3);
      m.scatter('wreck', 7, { on: [G.CONCRETE] });
      m.scatter('lamp', 16, { gap: 2 });
      m.scatter('crate', 12, {});
      m.scatter('barrel', 10, {});
    },
    size: [96, 96],
    theme: 'city',
    base: G.CONCRETE,
    start: [48, 52],
    hold: { x: 48, y: 47, secs: 240 },
    waves: [
      [4, 48],
      [92, 48],
      [48, 5],
      [48, 91],
    ],
    foes: [],
    pads: [
      ['flak', 40, 68, 0, 1],
      ['strutter', 58, 68, 0, 1],
    ],
  }),
  op({
    name: 'Whiteout',
    time: '5:15',
    brief: 'There is a Slab in the snow with your name on it. The Static have two of their own. Break the ridge.',
    goals: ['Destroy both dens', 'Destroy the Static armour'],
    build(m) {
      m.road(
        [
          [12, 108],
          [36, 92],
          [44, 60],
          [84, 50],
          [106, 20],
        ],
        7,
        G.SNOW,
      );
      m.road(
        [
          [44, 60],
          [24, 28],
        ],
        6,
        G.SNOW,
      );
      m.road(
        [
          [84, 50],
          [88, 88],
        ],
        6,
        G.SNOW,
      );
      for (const [x, y, r] of [
        [22, 66, 11],
        [64, 80, 11],
        [58, 34, 10],
        [100, 66, 8],
        [66, 108, 9],
        [8, 40, 8],
        [84, 24, 8],
        [40, 10, 8],
      ])
        m.blob(x, y, r, null, { mesa: 5, wobble: 0.5, ry: r * 0.8 });
      m.blob(84, 100, 9, G.ICE);
      m.reserve(12, 108, 7);
      m.reserve(26, 26, 9);
      m.reserve(104, 22, 9);
      m.building(28, 101, 8, 7, { style: 3, doors: 'nw' });
      m.building(92, 82, 9, 8, { style: 2, doors: 'wn' });
      m.nest(34, 34, 0.8);
      m.nest(96, 28, 2.4);
      m.nest(48, 66, 1.8);
      m.scatter('pine', 200, { gap: 1, on: [G.SNOW] });
      m.scatter('rock', 20, { gap: 1 });
      m.scatter('barrel', 10, {});
      m.scatter('crate', 9, {});
    },
    size: [116, 116],
    theme: 'snow',
    base: G.SNOW,
    start: [12, 108],
    dens: [
      [24, 24],
      [106, 20],
    ],
    guns: [
      [32, 30],
      [98, 30],
    ],
    armor: true,
    foes: [
      [4, 44, 62, 'breaker', 'guard'],
      [3, 30, 32, 'vanguard', 'guard'],
      [4, 86, 52, 'vanguard', 'patrol'],
      [4, 98, 26, 'heavy', 'guard'],
      [3, 88, 84, 'longshot', 'guard'],
    ],
    pads: [
      ['slab', 22, 109, 0, -0.6],
      ['slab', 70, 59, 1, 3],
      ['strutter', 99, 37, 1, 2.4],
      ['buggy', 38, 40, 1, 1.4],
    ],
  }),
  op({
    name: 'The Magenta Line',
    time: '6:40',
    brief: 'The Jammer Core sits at the end of the pier. Break it and every radio on the coast comes back on.',
    goals: ['Destroy the Jammer Core'],
    build(m) {
      m.blob(22, 100, 24, G.SAND);
      m.blob(22, 100, 28, null);
      m.rect(34, 40, 48, 36, G.BOARDS);
      m.rect(66, 6, 42, 38, G.BOARDS);
      m.road(
        [
          [16, 104],
          [38, 84],
          [48, 64],
        ],
        8,
        G.BOARDS,
        G.BOARDS,
      );
      m.road(
        [
          [60, 56],
          [80, 34],
        ],
        8,
        G.BOARDS,
        G.BOARDS,
      );
      m.reserve(14, 104, 8);
      m.reserve(88, 22, 9);
      m.building(38, 44, 10, 8, {
        style: 1,
        doors: 'es',
        sign: 'ARCADE',
        inside: [
          ['arcade', 3, 2],
          ['arcade', 5, 2],
        ],
      });
      m.building(64, 62, 12, 9, { style: 2, doors: 'nw' });
      m.building(70, 10, 8, 8, { style: 5, doors: 'es' });
      m.building(97, 32, 8, 8, { style: 0, doors: 'nw' });
      m.decor.push({ t: 'wheel', x: 56, y: 45 });
      m.nest(52, 60, 2.4);
      m.nest(74, 40, 2.4);
      m.nest(82, 28, 2.4);
      m.nest(36, 80, 2.2);
      m.scatter('lamp', 20, { on: [G.BOARDS], gap: 2 });
      m.scatter('crate', 16, { on: [G.BOARDS] });
      m.scatter('barrel', 14, { on: [G.BOARDS] });
      m.scatter('palm', 40, { on: [G.SAND], gap: 1 });
    },
    size: [112, 112],
    theme: 'pier',
    base: G.DEEP,
    start: [14, 104],
    core: [90, 20],
    dens: [
      [76, 66],
      [44, 56],
    ],
    guns: [
      [80, 24],
      [96, 28],
      [66, 48],
      [84, 14],
    ],
    foes: [
      [4, 40, 78, 'vanguard', 'guard'],
      [4, 56, 58, 'breaker', 'guard'],
      [3, 44, 50, 'heavy', 'guard'],
      [4, 76, 38, 'vanguard', 'patrol'],
      [4, 88, 28, 'heavy', 'guard'],
      [3, 98, 24, 'longshot', 'guard'],
    ],
    pads: [
      ['slab', 27, 103, 0, -0.6],
      ['hauler', 10, 94, 0, -T],
      ['dragonfly', 30, 108, 0, -T],
      ['strutter', 60, 49, 1, 2.4],
      ['strutter', 84, 30, 1, 2.4],
    ],
  }),
];
for (const ms of MISSIONS) for (const f of ms.foes) if (f[3] === 'smgless') f[3] = 'vanguard';

export const MAPS = {
  keys,
  mall,
  canyon,
  ridge,
  boardwalk,
  speedway,
  docks,
  marsh,
  mile,
  basin,
  canal,
  terminal,
  aurora,
};
export const BIG_IDS = ['mile', 'basin', 'canal', 'terminal', 'aurora'],
  MAP_IDS = Object.keys(MAPS).filter((id) => !BIG_IDS.includes(id));
export const MAP_NAMES = {
  keys: 'Flamingo Keys',
  mall: 'Dead Mall',
  canyon: 'Chrome Canyon',
  ridge: 'Static Ridge',
  boardwalk: 'Boardwalk Zero',
  speedway: 'Velour Speedway',
  docks: 'Container Bay',
  marsh: 'Glow Marsh',
  mile: 'Magenta Mile',
  basin: 'Afterglow Basin',
  canal: 'Canal Nine',
  terminal: 'Velvet Terminal',
  aurora: 'Aurora Works',
};
/** Which maps a mode can be played on. */
export const mapsFor = (mode) => (MODES[mode]?.big ? BIG_IDS : MAP_IDS);

/** Build any map by id: 'keys', or 'op:3' for the fourth campaign mission. */
export function buildMap(id) {
  if (id.startsWith('op:')) {
    const n = +id.slice(3),
      ms = MISSIONS[n];
    const m = new GameMap({
      id,
      name: ms.name,
      w: ms.size[0],
      h: ms.size[1],
      theme: ms.theme,
      seed: 900 + n * 37,
      base: ms.base,
    });
    // Hold the marks open before trees go down.
    for (const [x, y] of [...(ms.techs || []), ...(ms.guns || [])]) m.reserve(x, y, 1.6);
    for (const f of ms.foes) m.reserve(f[1], f[2], 2.5);
    for (const p of ms.pads) m.reserve(p[1], p[2], 3);
    ms.build(m);
    for (const p of ms.pads) {
      m.pads.push({ type: p[0], x: p[1], y: p[2], team: p[3], ang: p[4] });
    }
    m.bases = [
      { x: ms.start[0], y: ms.start[1], r: 6 },
      { x: ms.start[0], y: ms.start[1], r: 6 },
    ];
    return m;
  }
  const m = MAPS[id]();
  for (const p of m.pads) {
    const s = m.sym;
    m.sym = false;
    if (m.groundAt(p.x, p.y) !== G.DEEP)
      for (let j = -2; j <= 2; j++)
        for (let i = -2; i <= 2; i++) {
          const k = m.idx(p.x + i, p.y + j);
          if (m.prop[k] >= 0 && !['wall', 'window'].includes(m.props[m.prop[k]].t)) m.removeProp(m.prop[k]);
        }
    m.sym = s;
  }
  return m;
}
