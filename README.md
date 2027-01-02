# Magenta Line

[![Tests](https://github.com/TheUpDoge/magenta-line/actions/workflows/test.yml/badge.svg)](https://github.com/TheUpDoge/magenta-line/actions/workflows/test.yml)
[![MIT licence](https://img.shields.io/badge/licence-MIT-465333)](LICENSE)

A top-down squad shooter for the browser, drawn like a 1980s adventure comic. Lead a small squad through a campaign, or join a battlefield with 64 troopers a side, sixteen vehicles, seven classes and a career that grows with every match. Bots fill every empty place, so it is a full battle even when you are alone.

![The illustrated Coastal Command field manual and a live battle](public/share.png)

The field manual uses olive ink on a khaki map grid. In battle the Flamingo Brigade wears red and Blue Tide wears blue. Their score bars are solid and striped respectively. In Operations the Static wear grey. Gold rings mark the tower on the air.

This is an original game. Its world, factions, maps, weapons, characters, models, sound and music were made for it. It takes genre ideas from squad shooters, large-scale vehicle battlers, transforming-mech strategy games, logistics war games and artillery comedies, and copies no content from any of them.

## Play

**[Play it in your browser](https://theupdoge.github.io/magenta-line/)**, on a computer or a phone. The campaign, bot battles and your career all work there with nothing to install.

To play with friends, run your own copy. You need [Node.js](https://nodejs.org) 20 or newer.

```
git clone https://github.com/TheUpDoge/magenta-line.git
cd magenta-line
npm install
npm start
```

Open the address it prints. Friends on the same network open the second one, on a computer or a phone. There is no build step.

<p>
  <img src="docs/field-title.png" width="240" alt="Phone title menu with the illustrated field manual" />
  <img src="docs/field-battle.png" width="240" alt="Full Spectrum on a phone with touch controls" />
</p>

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
- **Operations**: eight missions with a platoon that remembers. Survivors earn promotions. The fallen stay on the roll of honour.
- **Signal War**: hold relay towers. **Breach**: attack or defend uplinks sector by sector. **Tape Run**: steal the other side's master tape. **Skirmish**: first to 200 kills. **Long Wave**: a longer war where towers pay for units you order from headquarters, supply trucks restock the towers, and it ends when an HQ falls.
- Thirteen battle maps and eight mission maps, all destructible: props break, explosions dig craters, and rock can be opened.
- Sixteen vehicles, most of them with a trick nothing else has, and flak guns to shoot the flying ones down.
- Building with scrap, call-ins, and party crates with things like a disco ball that rolls.
- Bots at four skill levels that capture, crew vehicles, repair, heal, plant, defend and lead squads.
- Squad radio in English, Spanish, Portuguese, French, German, Italian or Japanese, with the English underneath.

### Vehicles

![Nine updated vehicle models from the in-game field manual](docs/vehicles.png)

| Vehicle | Role |
|---|---|
| Scout 4×4, Dispatch Bike | Fast and thin-skinned. The Scout 4×4 has a gun for whoever rides shotgun |
| Troop Carrier | Carries six, and your side can come back in at it. Feeds towers in Long Wave |
| Slab | Slow armour with a cannon. Weakest from behind |
| Strutter | A walker that folds its legs and flies. In the air it winches up other vehicles |
| Skimmer | A hovercraft |
| Dragonfly | Chain gun and rockets from above |
| Mortar Truck | Mobile mortar with a 60-metre reach |
| Blimp | Eight seats, two gunners, and your side can jump out of it |
| Jackal | A scout buggy that jumps walls and lands on enemies |
| Field Support | Repairs and resupplies allies and slows enemies with foam |
| Radar Truck | Lasers and a rotating radar array. Enemies near it show up on your side's map |
| Breach Roller | An armoured roller. Shrugs off shells from the front, flattens walls, soft behind |
| River Patrol | Quick on water, slow on land, and its sonic horn throws people off their feet |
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

## Host it

`npm start` runs the whole thing, game files and match rooms, from one process. It keeps nothing on disk.

| Setting | What it does |
|---|---|
| `PORT` | The port to listen on, 8989 unless you say otherwise |
| `BIG_ROOMS` | How many 64 a side rooms may run at once, 4 unless you say otherwise. One costs as much as several small rooms |

Behind a proxy that adds https, let WebSocket connections through to `/play`.

The `public/` folder also works by itself on any static host, in any folder: the campaign, bot battles and career need no server. To play online from such a copy, open **Play online** and enter the address of a running server. If the copy is on https, as the play link above is, the server has to be too.

## How it is put together

| Path | What it does |
|---|---|
| `public/js/shared/` | The whole simulation at 30 ticks a second, with no browser or Node code in it. `defs.js` has every number worth tuning, `maps.js` the maps and missions, `modes.js` the rules, `progress.js` levels, unlocks and medals, `bots.js` the AI, `world.js` the rest. |
| `public/js/shared/host.js` | Runs one match and talks to its players. Used by the server, by solo play (in a worker) and by shared-page rooms. |
| `public/js/client/` | Rendering (Three.js), prediction, HUD, menus, input, sound and music. |
| `server.mjs` | Static files and match rooms over WebSocket. |

The server decides everything. Clients send inputs, predict their own trooper or vehicle with the same movement code, and replay unconfirmed inputs when an update arrives. In Full Spectrum each player is sent what is within about 60 metres (45 in a page room), plus map dots for the rest of their side and any enemy somebody has spotted. Slow devices give up sparks, shadow detail and finally pixels, one step at a time, until they keep up; Settings can turn that off.

Want to change something? [CONTRIBUTING.md](CONTRIBUTING.md) says where things go. What changed and when is in [CHANGELOG.md](CHANGELOG.md).

## Licence

The game is under the [MIT licence](LICENSE). The following components keep their own licences:

- Three.js 0.186.1, MIT, in `public/vendor/`
- [Archivo](public/fonts/Archivo.LICENSE.txt), [Saira Stencil One](public/fonts/SairaStencilOne.LICENSE.txt) and [VT323](public/fonts/VT323.LICENSE.txt), SIL Open Font License 1.1, in `public/fonts/`. These fonts load locally.
