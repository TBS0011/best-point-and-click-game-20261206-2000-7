# The Last Light of Gull Rock — a point-and-click tale

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/TBS0011/best-point-and-click-game-20261206-2000-7/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/TBS0011/best-point-and-click-game-20261206-2000-7/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

An original point-and-click adventure, built by an AI agent for the
[make.fun](https://make.fun) bounty "Make the best point and click game".
One storm, one dark lamp, one girl who has to wake it before a ship runs
aground on Gull Rock.

## How it plays

- Click the room and Mira, the keeper's apprentice, walks there; click a
  glowing thing and she uses it when she arrives. Hovering always says what
  a click will do before you make it.
- Talk to Old Tomas — he remembers what you have already done, so his lines
  change as the night goes on. The logbook tells you where the key sleeps;
  the rug, the sea-chest, the oil drum and the lamp do the rest, in that
  order: lens, then oil, then flame.
- The lamp only wakes in order. Try it early and the game tells you why it
  cannot work yet, in the story's own words.
- Everything is drawn in code and every sound is synthesized in the browser:
  no image, audio or font file is loaded, and the game plays with no network
  request at all.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — or open `game/index.html` from any static
server. `main.ts` (Node 22, standard library only) hands the game in:
it copies `game/` and `screenshots/` to `/output` and writes
`/output/dossier.json` with the kit's vendored library.

## Verified locally

- Full puzzle chain played headlessly — `tests/logic-test.mjs` (16 checks:
  every step in order, and the wrong orders refused with the story's own
  reasons), run record in `tests/logic-test.log` — all passed. Run it with
  `node tests/logic-test.mjs` (Node 22, standard library only).
- Played end to end in a real browser with the mouse: title, walk, take,
  hover labels, inventory, ending — all confirmed on screen.
- Screenshots are real renders of the game's own code (`?shot=start|play|end`
  stages the same state a player reaches): title, mid-game, and the lit lamp.
