# Contributing

Bug reports, balance opinions, maps and code are all welcome. For anything big, open an issue first so nobody builds the same thing twice.

One rule matters more than the others: **everything in Magenta Line is original.** Ideas about how games work are free to use. Names, art, sound, maps and characters from other games, films or brands are not, and neither are real places.

## Get going

```
npm install
npm start          # http://localhost:8989
npm test           # about ten seconds
npm run format     # Prettier, the same settings everyone uses
```

There is no build step: edit a file in `public/` and reload the page. Restart the server after changing anything in `public/js/shared/`, because it runs that code too.

`npm run test:browser` plays the real page in Chromium. It needs Playwright, which is not installed by default because of its size:

```
npm install --no-save playwright
npx playwright install chromium
npm run test:browser              # everything, three to four minutes
node tests/browser.mjs phone      # or one of: solo, phone, career, ends, elsewhere, server, shared
```

Every push to `main` that passes the tests also updates the [play link](https://theupdoge.github.io/magenta-line/).

## Where things go

| To add | Edit |
|---|---|
| A weapon | `WEAPONS` in `shared/defs.js`, then give it to a class in `KITS`. Its sound is in `client/audio.js` |
| A vehicle | `VEHICLES` in `shared/defs.js`, its model in `client/models.js`, one line of help in `VEH` in `client/ui.js`, and a parking space on a map |
| A map | A function in `shared/maps.js`, listed in `MAPS` and `MAP_NAMES`, plus `BIG_IDS` if it is for 64 a side. Its music is in `MOODS` in `client/audio.js` |
| A mode | `MODES` in `shared/defs.js` and its rules in `shared/modes.js` |
| A mission | `MISSIONS` in `shared/maps.js` |
| Squad radio in another language | `client/chatter.js` |

The tests will tell you if a map is uneven, a tower cannot be reached, a parking space is blocked, or something has no model or sound.

## Things that are easy to get wrong

- **Add to the end.** Weapons, classes and vehicles travel over the network by their position in the list, so new ones go last.
- **`shared/` runs everywhere.** The server, the worker and the page's own prediction all use it. Keep the browser and Node out of it, and take randomness from the world's own `rng`.
- **Two sides, one map.** Battle maps are mirrored through the middle. Build with the helpers that place both halves and it stays fair.
- **Phones first.** Check anything on screen at about 400 by 780 pixels, and keep the middle of the picture clear.
- **Saved careers must keep loading.** People's progress lives in their browser. Add fields, never rename or remove them.
