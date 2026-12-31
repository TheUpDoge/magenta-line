# Magenta Line

A top-down squad shooter for the browser, set in a retrowave war over the airwaves. You lead a small squad of named troopers through a campaign, or join a battlefield with 64 troopers a side, vehicles, seven classes and a career that grows with every match. Bots fill every empty place.

![Two sides fight over a radio tower in a 64 a side battle](docs/battle.png)

This is an original game. Its world, factions, maps, weapons, characters, models, sound and music were made for it. It takes genre ideas from squad shooters, large-scale vehicle battlers, transforming-mech strategy games, logistics war games and artillery comedies, and copies no content from any of them.

## Play

```
npm install
npm start
```

Open the address it prints. Friends on the same network open the second address. There is no build step and nothing is stored on the server.

Solo play needs no server features, so `public/` also works on any static host. A static copy can still join online rooms: put the address of a running server into Play online.

| | Mouse and keyboard | Touch | Gamepad |
|---|---|---|---|
| Move | W A S D | drag anywhere on the left half | left stick |
| Aim, fire | mouse, left button | right half, push further to fire | right stick, right trigger |
| Sprint | Shift | push the stick to its edge | right bumper |
| Throw or second weapon | right button | bottom right button | left trigger |
| Gadget, or the vehicle's own trick | Space | gadget button | left bumper |
| Get in, plant, pull | E | button appears | A |
| Squad hold or follow, attack | Q, F | Hold here, Kit bag | B, d-pad up |
| Build, call in, units | B, V, T | Kit bag | d-pad |
| Swap trooper, seat, reload | X, C, R | Swap, Seat | Y, none, X |

Settings has a classic mouse scheme as well: left walks, right fires, both throw.

## What is in it

- **Full Spectrum**: 64 troopers a side on maps more than twice the usual size, with seven towers and every vehicle. Squads of up to four make 16 commanders a side, people or bots. Towers drain the other side, and one tower at a time goes *on the air* and counts for three. A battle takes about twelve minutes. 32 and 48 a side are there for slower devices.
- **Operations**: eight missions with a platoon that remembers. Survivors are promoted, the fallen go on a shelf of tapes and stay there.
- **Signal War**: hold relay towers. **Breach**: attack or defend uplinks sector by sector. **Tape Run**: steal the other side's master tape. **Skirmish**: first to 200 kills. **Long Wave**: a longer war where towers pay for units you order from headquarters, supply buses feed the towers, and it ends when an HQ falls.
- Thirteen battle maps and eight mission maps, all destructible: props break, explosions dig craters, rock can be opened.
- Sixteen vehicles, most of them with a trick nothing else has, and flak guns to shoot the flying ones down.
- Building with scrap, call-ins, and party crates with things like a disco ball that rolls.
- Bots at four skill levels that capture, crew vehicles, repair, heal, plant, defend and lead squads.
- Squad radio in English, Spanish, Portuguese, French, German, Italian or Japanese, with the English underneath.

### Vehicles

![The whole motor pool on the start line at Velour Speedway](docs/vehicles.png)

| | |
|---|---|
| Coupe, Scoot | Fast and thin-skinned. The Coupe has a gun for whoever rides shotgun |
| Tour Bus | Carries six, and your side can come back in at it. Feeds towers in Long Wave |
| Slab | Slow armour with a cannon. Weakest from behind |
| Strutter | A walker that folds its legs and flies. In the air it winches up other vehicles |
| Skimmer | A hovercraft |
| Dragonfly | Chain gun and rockets from above |
| Woofer | Artillery made from a sound system, good for 60 metres |
| Blimp | Eight seats, two gunners, and your side can jump out of it |
| Bounce | A lowrider that jumps walls and lands on people |
| Soft Serve | An ice cream van: patches up and restocks friends, slows enemies down with scoops |
| Light Show | Lasers and a mirror ball. Enemies near it show up on your side's map |
| Vinyl Press | A road roller. Shrugs off shells from the front, flattens walls, soft behind |
| Swan Song | Quick on water, slow on land, and its honk throws people off their feet |
| Skywriter | A biplane that never stops: paint bombs and smoke |
| Night Tram | Runs on rails with two gunners. Nothing can push it, and your side can come back in at it |

### Maps

- **Full Spectrum**, seven towers: Magenta Mile, Afterglow Basin, Canal Nine (a night city cut up by waterways), Velvet Terminal (an airport with two tram lines), Aurora Works (a foundry around a frozen lake).
- **The other modes**, five towers: Flamingo Keys, Dead Mall, Chrome Canyon, Static Ridge, Boardwalk Zero, Velour Speedway (a race track), Container Bay (docks under two gantry cranes), Glow Marsh (islands, boardwalks and mushrooms).

### Classes, levels and career

| Class | Guns | Second weapon | Gadget |
|---|---|---|---|
| Vanguard | Palmetto Carbine, Triplet, Slow Jam | Pineapple Mixer, Boom Mic | Fog Machine, Energy drink |
| Breaker | Rollerskate SMG, Boombox 12, Double Feature | Skyrocket, B-Side Rockets | Tripwire, Ammo crate |
| Patch | Triplet, Rollerskate SMG, Soft Focus | Pineapple Mixer, Aloe Bomb | First aid cooler, Encore |
| Wrench | Boombox 12, Palmetto Carbine, Nail Salon | Tape Eraser, Demo Tape | Sentry, Pit stop |
| Longshot | Laserdisc DMR, Triplet, Long Distance | Demo Tape, Road Flare | Scanner, Tripwire |
| Heavy | Big Chorus LMG, Hairspray, Hi-NRG | Pineapple Mixer, Subwoofer | Ammo crate, Road case |
| Drifter | Sine Rifle, Rollerskate SMG, Strobe | Tape Eraser, Fog Machine | Jet boots, Dead channel |

The first item in each cell is there from the start; playing the class opens the rest, up to class level 8 of 20. Career levels (50 of them) open ten perks, one of which your whole squad wears. You earn XP for takedowns, assists, towers, healing, repairs, driving people about and more, plus a quarter extra for a win and extra against better bots. The career page keeps your numbers, favourite weapons and rides, 16 medals and your last matches.

Careers and campaigns are saved in the browser you play in. There are no accounts, so they do not follow you to another device, and the server takes each player's word for their level and unlocks.

## How it is put together

| Path | What it does |
|---|---|
| `public/js/shared/` | The whole simulation at 30 ticks a second, with no browser or Node code in it. `defs.js` has every number worth tuning, `maps.js` the maps and missions, `modes.js` the rules, `progress.js` levels, unlocks and medals, `bots.js` the AI, `world.js` the rest. |
| `public/js/shared/host.js` | Runs one match and talks to its players. Used by the server, by solo play (in a worker) and by shared-page rooms. |
| `public/js/client/` | Rendering (Three.js), prediction, HUD, menus, input, sound and music. |
| `server.mjs` | Static files and match rooms over WebSocket. `PORT` sets the port, default 8989. `BIG_ROOMS` limits how many 64 a side rooms run at once, default 4. |

The server decides everything. Clients send inputs, predict their own trooper or vehicle with the same movement code, and replay unconfirmed inputs when an update arrives. In Full Spectrum each player is sent what is within about 60 metres (45 in a page room), plus map dots for the rest of their side and any enemy somebody has spotted. Slow devices give up sparks, shadow detail and finally pixels, one step at a time, until they keep up; Settings can turn that off.

To add a weapon, add an entry in `defs.js` and give it to a kit. To add a map, add a function in `maps.js` and list it in `MAPS` and `MAP_NAMES`. The tests check that it is even for both sides, that every tower can be reached and that nothing on it lacks a model or a sound.

## Tests

```
npm test                 # simulation, maps, modes, every vehicle's trick, career sums, hostile input, a 32 person server room, a 6 person page room
npm run test:browser     # plays the page in Chromium; needs Playwright. Rooms on a shared page run against a stand-in
```

## Licence

The game is under the [MIT licence](LICENSE). Three things in it belong to other people and keep their own licences:

- Three.js 0.186.1, MIT, in `public/vendor/`
- Archivo and VT323, SIL Open Font License 1.1, in `public/fonts/`
- Permanent Marker, Apache License 2.0, in `public/fonts/`
