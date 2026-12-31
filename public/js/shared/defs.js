// Every number a designer would want to tune lives here: weapons, kits, vehicles, call-ins, modes.
export const TICK = 30;
export const DT = 1 / TICK;

export const TEAMS = [
  { id: 0, name: 'Flamingo Brigade', short: 'Flamingo', color: '#ff4fa3' },
  { id: 1, name: 'Cyan Tide', short: 'Tide', color: '#29d3e6' },
];

// Button bits in an input frame.
export const B = { FIRE: 1, ALT: 2, SPRINT: 4, RELOAD: 8, USE: 16, GADGET: 32, AIR: 64 };

/* Weapons. dmg per hit · rof shots per second · speed units per second · spread radians (half cone)
   range units · kind: bullet | rocket | lob | flame · at: damage multiplier against armour */
export const WEAPONS = {
  carbine:  { name: 'Palmetto Carbine', dmg: 23, rof: 8, speed: 62, spread: 0.035, range: 31, mag: 30, reload: 1.6, snd: 'rifle' },
  burst:    { name: 'Triplet', dmg: 21, rof: 15, burst: 3, gap: 0.3, speed: 66, spread: 0.02, range: 34, mag: 27, reload: 1.7, snd: 'rifle' },
  smg:      { name: 'Rollerskate SMG', dmg: 16, rof: 13, speed: 52, spread: 0.08, range: 20, mag: 36, reload: 1.3, snd: 'smg' },
  shotgun:  { name: 'Boombox 12', dmg: 13, rof: 1.4, pellets: 8, speed: 50, spread: 0.15, range: 13, mag: 7, reload: 2.1, snd: 'shotgun' },
  dmr:      { name: 'Laserdisc DMR', dmg: 58, rof: 2, speed: 96, spread: 0.007, range: 48, mag: 8, reload: 2.1, snd: 'dmr' },
  lmg:      { name: 'Big Chorus LMG', dmg: 19, rof: 11, speed: 58, spread: 0.07, range: 32, mag: 90, reload: 3.8, snd: 'lmg' },
  flamer:   { name: 'Hairspray', dmg: 8, rof: 15, kind: 'flame', speed: 17, spread: 0.17, range: 8.5, mag: 90, reload: 2.6, burn: 2.5, at: 0.8, snd: 'flame' },
  pulse:    { name: 'Sine Rifle', dmg: 27, rof: 5.2, speed: 42, spread: 0.018, range: 34, mag: 22, reload: 1.5, at: 1.8, glow: 1, snd: 'pulse' },

  // Guns a class earns by levelling up. Each one trades something away.
  slowjam:  { name: 'Slow Jam', dmg: 41, rof: 4, speed: 78, spread: 0.014, range: 40, mag: 14, reload: 1.9, snd: 'dmr' },
  double:   { name: 'Double Feature', dmg: 17, rof: 2.6, pellets: 7, speed: 50, spread: 0.11, range: 14, mag: 2, reload: 1.5, snd: 'shotgun' },
  softfocus: { name: 'Soft Focus', dmg: 20, rof: 8.5, speed: 60, spread: 0.028, range: 29, mag: 28, reload: 1.5, quiet: true, snd: 'hush' },
  nailer:   { name: 'Nail Salon', dmg: 14, rof: 10, speed: 46, spread: 0.05, range: 23, mag: 40, reload: 1.8, at: 2.6, snd: 'smg' },
  bolt:     { name: 'Long Distance', dmg: 104, rof: 0.75, speed: 120, spread: 0.003, range: 62, mag: 4, reload: 2.6, snd: 'dmr' },
  hinrg:    { name: 'Hi-NRG', dmg: 14, rof: 18, speed: 56, spread: 0.095, range: 26, mag: 140, reload: 4.6, snd: 'lmg' },
  strobe:   { name: 'Strobe', dmg: 17, rof: 11, speed: 54, spread: 0.055, range: 19, mag: 26, reload: 1.1, quiet: true, snd: 'hush' },

  frag:     { name: 'Pineapple Mixer', blurb: 'A grenade. Bring it to a wall fight', kind: 'lob', dmg: 115, blast: 4, throwRange: 17, rof: 1.1, mag: 3, at: 0.7, snd: 'throw' },
  smoke:    { name: 'Fog Machine', blurb: 'A cloud nobody can see or aim through', kind: 'lob', dmg: 0, blast: 0, throwRange: 17, rof: 1, mag: 2, spawns: 'smoke', snd: 'throw' },
  emp:      { name: 'Tape Eraser', blurb: 'Stops vehicles and sentries dead for a while', kind: 'lob', dmg: 15, blast: 5, emp: 4.5, throwRange: 17, rof: 1, mag: 2, snd: 'throw' },
  rocket:   { name: 'Skyrocket', blurb: 'Hits armour hard, chases aircraft', kind: 'rocket', dmg: 330, blast: 3, splash: 85, speed: 27, range: 42, rof: 0.6, mag: 4, at: 1, snd: 'rocket' },
  boommic:  { name: 'Boom Mic', blurb: 'Small shells, straight and fast', kind: 'rocket', dmg: 62, blast: 2.6, splash: 62, speed: 24, range: 24, rof: 1.2, mag: 5, at: 0.5, snd: 'throw' },
  bside:    { name: 'B-Side Rockets', blurb: 'Twice the rockets, half the punch', kind: 'rocket', dmg: 150, blast: 2.2, splash: 50, speed: 40, range: 40, rof: 1.6, mag: 8, at: 1, snd: 'rocket' },
  aloe:     { name: 'Aloe Bomb', blurb: 'A cloud that heals your side', kind: 'lob', dmg: 0, blast: 0, throwRange: 17, rof: 1, mag: 3, spawns: 'aloe', snd: 'throw' },
  flare:    { name: 'Road Flare', blurb: 'Lights up everyone hiding near it', kind: 'lob', dmg: 0, blast: 0, throwRange: 26, rof: 1, mag: 3, spawns: 'flare', snd: 'throw' },
  subwoof:  { name: 'Subwoofer', blurb: 'A mortar. Over walls, long range', kind: 'lob', dmg: 95, blast: 4.6, throwRange: 30, rof: 0.8, mag: 3, at: 0.8, snd: 'cannon' },
  charge:   { name: 'Demo Tape', blurb: 'Set it down, walk away, five seconds', kind: 'place', dep: 'charge', rof: 2, mag: 2, snd: 'place' },

  vmg:      { name: 'Buggy gun', dmg: 19, rof: 11, speed: 60, spread: 0.05, range: 32, mag: 80, reload: 2.4, at: 1.4, snd: 'lmg' },
  auto:     { name: 'Autocannon', dmg: 34, blast: 1.4, splash: 16, rof: 4.5, speed: 55, spread: 0.03, range: 36, mag: 24, reload: 2.4, at: 3.2, snd: 'auto' },
  shell:    { name: 'Main gun', kind: 'rocket', dmg: 380, blast: 4, splash: 120, speed: 58, range: 46, rof: 0.45, mag: 1, reload: 2.2, at: 1, snd: 'cannon' },
  coax:     { name: 'Coax gun', dmg: 18, rof: 11, speed: 60, spread: 0.05, range: 32, mag: 100, reload: 2.6, snd: 'lmg' },
  chain:    { name: 'Chain gun', dmg: 15, rof: 14, speed: 64, spread: 0.055, range: 34, mag: 120, reload: 2.6, at: 1.3, snd: 'lmg' },
  pods:     { name: 'Rocket pods', kind: 'rocket', dmg: 95, blast: 2.8, splash: 60, speed: 34, range: 38, rof: 4, mag: 8, reload: 4.2, spread: 0.05, at: 1, snd: 'rocket' },
  plasma:   { name: 'Neon thrower', dmg: 36, blast: 1.6, splash: 18, rof: 3.6, speed: 38, spread: 0.03, range: 32, mag: 16, reload: 2, at: 3, glow: 1, snd: 'pulse' },
  flak:     { name: 'Flak battery', dmg: 42, blast: 2.6, splash: 30, rof: 5, speed: 60, spread: 0.05, range: 46, mag: 30, reload: 2.6, at: 1.8, snd: 'auto' },
  woof:     { name: 'Woofer shells', kind: 'lob', dmg: 150, blast: 5, throwRange: 62, near: 13, rof: 0.55, mag: 4, reload: 6, at: 1, snd: 'cannon' },
  sentry:   { name: 'Sentry', dmg: 11, rof: 8, speed: 56, spread: 0.05, range: 24, mag: 999, reload: 0, snd: 'smg' },
  ram:      { name: 'Roadkill' }, fire: { name: 'Burned' }, barrel: { name: 'Fuel drum', dmg: 120, blast: 4.2, at: 0.8 },
  mine:     { name: 'Tripwire', dmg: 420, blast: 3.4, splash: 90, at: 1 }, demo: { name: 'Demo Tape', dmg: 520, blast: 5, splash: 170, at: 1.1 },
  // Party crate specials: one or two uses, no manners.
  disco:    { name: 'Disco Ball', kind: 'roll', dmg: 190, blast: 5.2, splash: 190, speed: 15, fuse: 3.4, rof: 1, mag: 2, at: 1.2, snd: 'throw' },
  windup:   { name: 'Wind-Up Flamingo', kind: 'place', dep: 'windup', dmg: 240, blast: 4.4, rof: 1, mag: 2, at: 1.4, snd: 'place' },
  confetti: { name: 'Confetti Bomb', kind: 'lob', dmg: 70, blast: 3, throwRange: 20, rof: 1, mag: 2, at: 0.7, split: 7, snd: 'throw' },
  shard:    { name: 'Confetti', kind: 'lob', dmg: 70, blast: 2.6, throwRange: 9, at: 0.7 },
  piano:    { name: 'Grand Piano', kind: 'sky', dmg: 700, blast: 6.5, splash: 420, rof: 1, mag: 1, at: 1.4, snd: 'throw' },
  strike:   { name: 'Fireworks show', dmg: 240, blast: 4.6, splash: 130, at: 1 }, wreck: { name: 'Wreck', dmg: 90, blast: 3.6, splash: 60 },
  world:    { name: 'The coast' },
  // What the second garage brought with it.
  scoop:    { name: 'Scoop cannon', dmg: 28, blast: 1.7, splash: 16, chill: 2.4, rof: 2.8, speed: 36, spread: 0.03, range: 30, mag: 12, reload: 2.2, at: 1.6, snd: 'scoop' },
  laser:    { name: 'Laser rack', dmg: 13, rof: 12, speed: 125, spread: 0.022, range: 54, mag: 60, reload: 2.4, at: 2.4, glow: 1, snd: 'laser' },
  wax:      { name: 'Hot wax', dmg: 10, rof: 15, kind: 'flame', speed: 19, spread: 0.2, range: 10.5, mag: 90, reload: 2.8, burn: 2.5, at: 1.1, snd: 'flame' },
  quill:    { name: 'Feather cannon', dmg: 21, rof: 2.4, pellets: 4, speed: 56, spread: 0.08, range: 34, mag: 10, reload: 2.2, at: 1.9, snd: 'shotgun' },
  honk:     { name: 'Honk', kind: 'honk', dmg: 14, range: 11, rof: 0.5, mag: 1, reload: 5, snd: 'honk' },
  bomb:     { name: 'Paint bombs', kind: 'lob', dmg: 130, blast: 4.4, throwRange: 22, rof: 2.6, mag: 4, reload: 8, at: 1.1, snd: 'throw' },
  script:   { name: 'Skywriting', kind: 'trail', spawns: 'smoke', rof: 1.9, mag: 6, reload: 14, snd: 'jet' },
  stomp:    { name: 'Bounce', dmg: 58, blast: 3.1, splash: 58, at: 0.9 },
};
export const WEAPON_IDS = Object.keys(WEAPONS);
WEAPON_IDS.forEach((id, i) => { WEAPONS[id].id = id; WEAPONS[id].n = i; WEAPONS[id].kind ??= 'bullet'; });

/* Classes. Everyone sprints on the same energy bar; jet troopers spend it on jumps instead.
   The first gun, alt and gadget come with the class; the rest open as it levels up (see progress.js). */
export const KITS = {
  vanguard: { name: 'Vanguard', blurb: 'Rifles and grenades. Good at everything, spare smoke for the crossing.', hp: 100, speed: 5.4, guns: ['carbine', 'burst', 'slowjam'], alts: ['frag', 'boommic'], gads: ['smoke', 'stim'] },
  breaker:  { name: 'Breaker', blurb: 'Rockets for armour, tripwires for the road it came in on.', hp: 100, speed: 5.3, guns: ['smg', 'shotgun', 'double'], alts: ['rocket', 'bside'], gads: ['mine', 'ammo'] },
  patch:    { name: 'Patch', blurb: 'Heals anyone standing close. Can bring a lost trooper back.', hp: 100, speed: 5.5, guns: ['burst', 'smg', 'softfocus'], alts: ['frag', 'aloe'], gads: ['medkit', 'encore'], aura: 5 },
  wrench:   { name: 'Wrench', blurb: 'Fixes vehicles by standing next to them. Builds sentries and pit stops.', hp: 105, speed: 5.2, guns: ['shotgun', 'carbine', 'nailer'], alts: ['emp', 'charge'], gads: ['turret', 'station'], repair: 42 },
  longshot: { name: 'Longshot', blurb: 'Reaches out past everyone else and shows hidden enemies.', hp: 90, speed: 5.4, guns: ['dmr', 'burst', 'bolt'], alts: ['charge', 'flare'], gads: ['scanner', 'mine'] },
  heavy:    { name: 'Heavy', blurb: 'Slow, loud, hard to drop. Carries ammo or cover for the squad.', hp: 135, speed: 4.6, guns: ['lmg', 'flamer', 'hinrg'], alts: ['frag', 'subwoof'], gads: ['ammo', 'roadcase'] },
  drifter:  { name: 'Drifter', blurb: 'Jet boots clear walls and rivers. Erases vehicle electronics.', hp: 90, speed: 5.6, guns: ['pulse', 'smg', 'strobe'], alts: ['emp', 'smoke'], gads: ['jet', 'cloak'] },
};
export const KIT_IDS = Object.keys(KITS);
KIT_IDS.forEach((id, i) => { KITS[id].id = id; KITS[id].n = i; });

export const GADGETS = {
  smoke:   { name: 'Fog Machine', cd: 16, blurb: 'A cloud nobody can see or aim through' }, mine: { name: 'Tripwire', cd: 14, max: 3, blurb: 'Waits for the next vehicle or boot' },
  medkit:  { name: 'First aid cooler', cd: 26, blurb: 'Heals everyone around it' }, turret: { name: 'Sentry', cd: 40, max: 1, blurb: 'A gun that watches the door for you' },
  scanner: { name: 'Scanner', cd: 24, blurb: 'Shows hidden enemies nearby' }, ammo: { name: 'Ammo crate', cd: 26, blurb: 'Restocks grenades and rockets' },
  jet:     { name: 'Jet boots', cd: 0, energy: 42, blurb: 'Jump walls and rivers on sprint energy' },
  stim:    { name: 'Energy drink', cd: 22, blurb: 'Full energy and 45 health, right now' },
  encore:  { name: 'Encore', cd: 36, blurb: 'Brings one lost squadmate back beside you' },
  station: { name: 'Pit stop', cd: 34, max: 1, blurb: 'Mends vehicles parked next to it' },
  roadcase: { name: 'Road case', cd: 18, blurb: 'Drops a wall of cover in front of you' },
  cloak:   { name: 'Dead channel', cd: 26, blurb: 'Hard to see for seven seconds, until you fire' },
};
export const CLOAK = 7;

/* Perks. One each, and the whole squad gets it. lv = career level that opens it. */
export const PERKS = {
  hightops:  { name: 'High-Tops', lv: 1, blurb: 'Your squad moves 6% faster.' },
  pads:      { name: 'Shoulder Pads', lv: 2, blurb: 'Explosions do 30% less damage to your squad.' },
  rewind:    { name: 'Fast Rewind', lv: 4, blurb: 'Reloads take a quarter less time.' },
  fanny:     { name: 'Fanny Pack', lv: 6, blurb: 'One more grenade or rocket each, and they restock faster.' },
  aerobics:  { name: 'Aerobics', lv: 8, blurb: 'Sprint energy comes back 50% faster.' },
  bandaids:  { name: 'Band-Aids', lv: 11, blurb: 'Wounds start closing after 4 seconds instead of 7.' },
  gloves:    { name: 'Driving Gloves', lv: 14, blurb: 'Vehicles your squad drives slowly mend themselves.' },
  fanclub:   { name: 'Fan Club', lv: 17, blurb: 'Squad replacements arrive 40% sooner.' },
  soles:     { name: 'Soft Soles', lv: 20, blurb: 'Firing does not put your squad on enemy maps.' },
  royalties: { name: 'Royalties', lv: 24, blurb: 'A quarter more tokens and scrap.' },
};
export const PERK_IDS = Object.keys(PERKS);
PERK_IDS.forEach((id, i) => { PERKS[id].id = id; PERKS[id].n = i; });
/** Turn whatever a player sent into a loadout this class really has. */
export function cleanLoadout(kit, lo) {
  const K = KITS[kit], o = lo && typeof lo === 'object' ? lo : {}, n = (v, list) => (Number.isInteger(+v) && list[+v] ? +v : 0);
  return { gun: n(o.gun, K.guns), alt: n(o.alt, K.alts), gad: n(o.gad, K.gads), perk: typeof o.perk === 'string' && PERKS[o.perk] ? o.perk : '' };
}

/* What earns experience, and what it says on screen. Score and tokens follow the same table. */
export const AWARDS = {
  kill: ['Takedown', 100, 25], mate: ['Squad takedown', 60, 15], assist: ['Assist', 30, 8], far: ['Long distance', 25], multi: ['Combo', 50], streak: ['On a roll', 100, 25], tower: ['Tower fight', 25],
  capture: ['Tower taken', 200, 60], clear: ['Tower cleared', 75, 20], onair: ['On the air', 100, 40], wreck: ['Vehicle destroyed', 250, 75], hurtride: ['Vehicle hit', 15, 4], demolish: ['Demolition', 75, 20],
  heal: ['Healing', 20, 5], repair: ['Repairs', 25, 6], resupply: ['Resupply', 15, 4], revive: ['Encore', 60, 10], spot: ['Spotted', 10, 2], ride: ['Drop-in', 25, 8], supply: ['Supplies', 30, 0],
  plant: ['Tape planted', 250, 80], pull: ['Tape pulled', 250, 80], blast: ['Uplink down', 200, 60], steal: ['Tape stolen', 100, 30], home: ['Tape home', 500, 200], back: ['Tape recovered', 150, 40], tech: ['Tech rescued', 200, 40],
};

/* Things standing on the field that are not soldiers or vehicles. */
export const DEPLOYS = {
  mine: { hp: 20, life: 180 }, medkit: { hp: 60, life: 22, r: 4.5 }, ammo: { hp: 60, life: 22, r: 4.5 }, turret: { hp: 170, life: 90 },
  charge: { hp: 30, life: 120 }, smoke: { hp: 0, life: 11, r: 4.6 }, crate: { hp: 90, life: 60 }, guard: { hp: 260, life: 1e9, soft: 0.4 },
  den: { hp: 750, life: 1e9, big: 1.7, soft: 0.3 }, tech: { hp: 80, life: 1e9 }, tape: { hp: 0, life: 1e9 }, core: { hp: 4200, life: 1e9, big: 3, soft: 0.2 },
  scan: { hp: 0, life: 6, r: 24 }, aloe: { hp: 0, life: 7, r: 4 }, flare: { hp: 0, life: 12, r: 15 }, station: { hp: 130, life: 35, r: 7 }, windup: { hp: 45, life: 14 }, party: { hp: 0, life: 70 }, beacon: { hp: 160, life: 1e9 }, hq: { hp: 5200, life: 1e9, big: 2.8, soft: 0.1 },
};
export const DEPLOY_IDS = Object.keys(DEPLOYS);

/* Vehicles. armor = share of small-arms damage that gets through. circ = collision circles along the hull.
   face = what gets through from the front, the side and behind. guns: alt and gad say which button fires
   them, own means the driver cannot work it from their seat. */
export const VEHICLES = {
  buggy:  { name: 'Coupe', hp: 260, armor: 0.5, speed: 15, accel: 15, turn: 3.1, grip: 5, drive: 'wheel', seats: 4, r: 0.85, circ: [-0.75, 0.75], len: 3.1, wid: 1.7, guns: [{ seat: 1, w: 'vmg' }], zoom: 1.2 },
  hauler: { name: 'Tour Bus', hp: 760, armor: 0.14, speed: 10.5, accel: 8, turn: 2, grip: 8, drive: 'wheel', seats: 6, r: 1.1, circ: [-1.3, 0, 1.3], len: 4.9, wid: 2.3, guns: [{ seat: 1, w: 'auto' }], spawn: true, zoom: 1.2 },
  slab:   { name: 'Slab', hp: 1050, armor: 0.05, speed: 7.6, accel: 9, turn: 1.9, grip: 12, drive: 'track', seats: 3, r: 1.3, circ: [-0.9, 0.9], len: 4.4, wid: 2.8, guns: [{ seat: 0, w: 'shell' }, { seat: 1, w: 'coax' }], crush: true, face: [0.8, 1, 1.35], zoom: 1.3, wait: 38, pay: 350 },
  // Walks on two long legs, or folds them and flies. In the air it can winch up a friendly vehicle.
  strutter: { name: 'Strutter', hp: 560, armor: 0.12, speed: 5.6, fly: 14.5, accel: 16, turn: 4, grip: 9, drive: 'walk', seats: 3, r: 0.95, circ: [0], len: 1.9, wid: 1.9, guns: [{ seat: 0, w: 'coax' }, { seat: 0, w: 'pods', alt: true }], crush: true, zoom: 1.2 },
  skimmer: { name: 'Skimmer', hp: 340, armor: 0.35, speed: 13.5, accel: 11, turn: 3.4, grip: 1.5, drive: 'hover', seats: 4, r: 1.05, circ: [-0.8, 0.8], len: 3.6, wid: 2.1, guns: [{ seat: 0, w: 'plasma' }], swims: true, zoom: 1.25 },
  dragonfly: { name: 'Dragonfly', hp: 430, armor: 0.3, speed: 17, accel: 15, turn: 4, grip: 1, drive: 'air', seats: 4, r: 1.2, circ: [0], len: 4.6, wid: 2, guns: [{ seat: 0, w: 'chain' }, { seat: 0, w: 'pods', alt: true }], air: true, zoom: 1.45 },
  nest:   { name: 'Field gun', hp: 260, armor: 0.3, speed: 0, accel: 0, turn: 0, grip: 20, drive: 'fixed', seats: 1, r: 0.8, circ: [0], len: 1.7, wid: 1.6, guns: [{ seat: 0, w: 'vmg' }], zoom: 1.25 },
  flak:   { name: 'Flak nest', hp: 420, armor: 0.25, speed: 0, accel: 0, turn: 0, grip: 20, drive: 'fixed', seats: 1, r: 1.1, circ: [0], len: 2.2, wid: 2.2, guns: [{ seat: 0, w: 'flak' }], zoom: 1.35 },
  scoot:  { name: 'Scoot', hp: 130, armor: 0.8, speed: 17.5, accel: 20, turn: 4.2, grip: 6, drive: 'wheel', seats: 2, r: 0.55, circ: [-0.3, 0.3], len: 2, wid: 0.8, guns: [{ seat: 1, w: 'smg' }], zoom: 1.2, pay: 100 },
  // Artillery made out of a sound system. Shells land where you point, however far that is.
  woofer: { name: 'Woofer', hp: 520, armor: 0.2, speed: 8.6, accel: 7, turn: 1.8, grip: 9, drive: 'wheel', seats: 3, r: 1.15, circ: [-1.2, 0, 1.2], len: 4.6, wid: 2.3, guns: [{ seat: 0, w: 'woof' }], zoom: 1.75, arty: true, wait: 45, pay: 300 },
  // Slow, huge and lovely. Your side can jump out of it.
  blimp:  { name: 'Blimp', hp: 1700, armor: 0.3, speed: 6.4, accel: 4, turn: 1.1, grip: 1, drive: 'air', seats: 8, r: 1.9, circ: [-2.4, 0, 2.4], len: 8.5, wid: 4, guns: [{ seat: 1, w: 'chain' }, { seat: 2, w: 'chain' }], air: true, spawn: true, zoom: 1.6, wait: 100, pay: 500 },
  // A lowrider with too much hydraulics. Jumps walls, ditches and other cars, and lands on people.
  bounce: { name: 'Bounce', hp: 360, armor: 0.4, speed: 13.5, accel: 13, turn: 2.9, grip: 6, drive: 'wheel', seats: 4, r: 0.95, circ: [-0.95, 0.95], len: 3.8, wid: 1.9, guns: [{ seat: 1, w: 'vmg' }], hops: true, zoom: 1.25 },
  // Heals, rearms and repairs whoever is near it, slowly. The gun slows people down.
  softserve: { name: 'Soft Serve', hp: 640, armor: 0.2, speed: 10.5, accel: 9, turn: 2.2, grip: 8, drive: 'wheel', seats: 4, r: 1.1, circ: [-1.1, 0, 1.1], len: 4.4, wid: 2.2, guns: [{ seat: 0, w: 'scoop' }], aura: 8, zoom: 1.2, wait: 36, pay: 250 },
  // Lasers for aircraft, and a mirror ball that shows its side whoever is hiding.
  lights: { name: 'Light Show', hp: 480, armor: 0.2, speed: 9.6, accel: 8, turn: 2, grip: 8, drive: 'wheel', seats: 3, r: 1.1, circ: [-1.1, 0, 1.1], len: 4.4, wid: 2.2, guns: [{ seat: 0, w: 'laser' }], scan: 26, zoom: 1.5, wait: 36, pay: 250 },
  // A steamroller. Nothing in front of it stays standing, walls included, and it hardly notices being shot in the face.
  press:  { name: 'Vinyl Press', hp: 1400, armor: 0.06, speed: 5, accel: 5, turn: 1.35, grip: 12, drive: 'track', seats: 3, r: 1.45, circ: [-0.95, 0.95], len: 4.8, wid: 3, guns: [{ seat: 0, w: 'wax' }, { seat: 1, w: 'coax' }], crush: true, flat: true, face: [0.4, 1, 1.5], zoom: 1.25, wait: 45, pay: 400 },
  // Fast on water. On land it waddles.
  swan:   { name: 'Swan Song', hp: 600, armor: 0.22, speed: 14.5, land: 0.42, accel: 11, turn: 2.7, grip: 2.4, drive: 'hover', seats: 5, r: 1.1, circ: [-1.1, 0, 1.1], len: 4.4, wid: 2.2, guns: [{ seat: 0, w: 'quill' }, { seat: 0, w: 'honk', alt: true }, { seat: 1, w: 'vmg', own: true }], swims: true, zoom: 1.35, wait: 34, pay: 250 },
  // A biplane. It never stops in the air, so everything it does is a pass.
  skywriter: { name: 'Skywriter', hp: 300, armor: 0.4, speed: 21, accel: 12, turn: 1.95, grip: 1, drive: 'air', seats: 2, r: 1.1, circ: [0], len: 4.2, wid: 2, guns: [{ seat: 0, w: 'chain' }, { seat: 0, w: 'bomb', alt: true, drop: true }, { seat: 0, w: 'script', gad: true }, { seat: 1, w: 'coax', own: true }], air: true, glide: 0.55, zoom: 1.6, wait: 40, pay: 250 },
  // Runs on rails, so everybody knows where it is going. Eight seats, two guns, and your side can come back in on it.
  tram:   { name: 'Night Tram', hp: 1500, armor: 0.1, speed: 10.5, accel: 5, turn: 3, grip: 20, drive: 'rail', seats: 8, r: 1.25, circ: [-3.3, -1.1, 1.1, 3.3], len: 9.2, wid: 2.5, guns: [{ seat: 1, w: 'auto' }, { seat: 2, w: 'auto' }], spawn: true, zoom: 1.45, wait: 70, pay: 400 },
};
export const VEHICLE_IDS = Object.keys(VEHICLES);
VEHICLE_IDS.forEach((id, i) => { VEHICLES[id].id = id; VEHICLES[id].n = i; });

/* Requisitions: spend tokens earned in the match. */
export const CALLINS = {
  squad:  { name: 'Reinforce squad', cost: 150, blurb: 'Missing troopers parachute in', self: true },
  drop:   { name: 'Supply drop', cost: 100, blurb: 'Heals and rearms whoever opens it' },
  sweep:  { name: 'Radar sweep', cost: 200, blurb: 'Shows every enemy for 12 seconds', self: true },
  ride:   { name: 'Coupe delivery', cost: 250, blurb: 'A fresh Coupe, by parachute' },
  strike: { name: 'Fireworks show', cost: 500, blurb: 'Seven shells on the spot you point at' },
};

/* Things any trooper can build with scrap. Scrap refills at bases, held towers and crates. */
export const BUILDS = {
  bags:   { name: 'Sandbags', cost: 12, blurb: 'Three bags wide. Cover that anyone can use.' },
  dugout: { name: 'Dugout', cost: 15, blurb: 'A hole to fight from. Cover on every side.' },
  nest:   { name: 'Field gun', cost: 55, blurb: 'A machine gun that needs somebody behind it.' },
  beacon: { name: 'Boombox beacon', cost: 60, blurb: 'Your squad can come back in here until it breaks.' },
};

/* Long Wave: units you order from headquarters. They follow a standing order until they break. */
export const UNITS = {
  rifles: { name: 'Rifle squad', cost: 90, squad: ['vanguard', 'vanguard', 'patch', 'heavy'] },
  hunters: { name: 'Rocket squad', cost: 140, squad: ['breaker', 'breaker', 'wrench'] },
  coupe:  { name: 'Coupe', cost: 170, squad: ['vanguard', 'vanguard'], veh: 'buggy' },
  slab:   { name: 'Slab', cost: 420, squad: ['wrench', 'vanguard'], veh: 'slab' },
  bus:    { name: 'Supply bus', cost: 160, squad: ['wrench', 'vanguard'], veh: 'hauler', order: 'haul' },
  roller: { name: 'Vinyl press', cost: 360, squad: ['wrench', 'heavy'], veh: 'press' },
  show:   { name: 'Light show', cost: 240, squad: ['vanguard', 'longshot'], veh: 'lights' },
};
export const ORDERS = { capture: 'Take towers', guard: 'Guard this spot', assault: 'Attack the HQ', haul: 'Run supplies' };

export const MODES = {
  spectrum: { name: 'Full Spectrum', blurb: 'The big one: 64 troopers a side, seven towers, every vehicle on the coast. One tower at a time goes on the air and counts for three.', teams: true, minutes: 18, big: true },
  longwave: { name: 'Long Wave', blurb: 'Towers pay for units, buses feed the towers, and the war ends when one headquarters falls.', teams: true, minutes: 25 },
  signal:   { name: 'Signal War', blurb: 'Hold the relay towers. The side with fewer loses bandwidth every second.', teams: true, minutes: 12 },
  breach:   { name: 'Breach', blurb: 'Flamingo plants demo tapes on the uplinks. Tide holds the line, sector by sector.', teams: true, minutes: 14 },
  tape:     { name: 'Tape Run', blurb: 'Steal the other side\u2019s master tape and get it home. First to three.', teams: true, minutes: 12 },
  skirmish: { name: 'Skirmish', blurb: 'No towers, no tapes. First side to the kill target.', teams: true, minutes: 10 },
  ops:      { name: 'Operations', blurb: 'The campaign. Your squad, named troopers, no second takes.', teams: false },
};

export const SKILLS = [
  { name: 'Rookie', react: 0.8, err: 0.24, fire: 0.4, nade: 0.4 },
  { name: 'Regular', react: 0.5, err: 0.15, fire: 0.55, nade: 0.6 },
  { name: 'Veteran', react: 0.3, err: 0.085, fire: 0.75, nade: 0.85 },
  { name: 'Headliner', react: 0.16, err: 0.045, fire: 0.92, nade: 1 },
];

export const RANKS = ['Recruit', 'Roadie', 'Runner', 'Sergeant', 'Captain', 'Major', 'Headliner'];

export const CALLSIGNS = ('Dex Roxy Moss Tico Pilar Ozzie Juno Blip Nando Kit Marlow Sable Rook Dot Vito Lark Pepper Gus Wren Bash ' +
  'Coco Milo Zuzu Hank Ines Pogo Tamsin Rafa Birdie Flint Olive Chip Noor Benji Sunny Ash Lupe Frankie Teo Mina Boone Cass Iggy Paz ' +
  'Remy Skip Toto Vera Wolfie Yaz Abel Bibi Clem Duke Etta Fitz Gigi Hugo Ivo Jojo Koa Lola Mack Nell Otto Pia Quill Rosa Sal Tuck ' +
  'Uma Vince Willa Xiomara Yuri Zeke').split(' ');
export const BOT_NAMES = ('Rewind Hi-Fi Lo-Fi Cassingle Moondial Tracking Afterglow Dial-Up Side-B Overdub Phaser Tremolo Turnpike Neon-Nate ' +
  'Pastel Sundown Arcade-Ana Chrome-Cody Palmetto Nightdrive Static-Stan Reverb Cul-de-Sac Poolside Payphone Laserdee Megamall ' +
  'Vapor-Val Low-Battery Hotline').split(' ');

// Players send these names over the network. Without a prototype, only real entries can be looked up.
for (const table of [WEAPONS, KITS, GADGETS, PERKS, AWARDS, DEPLOYS, VEHICLES, CALLINS, BUILDS, UNITS, ORDERS, MODES]) Object.setPrototypeOf(table, null);
