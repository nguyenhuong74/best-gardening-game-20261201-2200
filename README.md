# Moonseed Terrace — a gardening game

[![make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/nguyenhuong74/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/nguyenhuong74/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A complete, original gardening game that plays offline in a desktop browser from its own static files. Tend 24 raised beds through a four-season calendar (7 days each): plant seven crops — Snap Peas, Honey Carrots, Ember Tomatoes, Star Berries, Lantern Pumpkins, Moon Melons and Frost Kale — each with its own growing schedule and favourite season. Water with the can in hand so soil moisture carries overnight (only watered crops grow, and rain soaks every bed), harvest ripe crops that glow gold, fill festival orders, buy seed packets, and sell your basket at the terrace market.

## How to play

- **Mouse:** click a bed to use the tool in hand; click the tool belt, seed rows, buy buttons, market and Sleep button in the side panels.
- **Keyboard:** WASD / arrows walk the gardener, `1`–`4` switch tools (seeds, watering can, basket, hoe), `Q`/`E` cycle seed packets, `Space` uses the highlighted bed, `Enter` sleeps to the next day.
- Crops grow over several nights through five visible stages (seed, sprout, leafy, budding, ripe). In-season crops grow faster and sell for 35% more, so what you plant now is a real choice against what the season rewards. Energy limits each day; sleeping ends it cleanly.

## Run it

Serve the `game/` folder with any static file server and open `index.html`, or open `game/index.html` directly in desktop Chrome — it makes no network requests.

Hand in / verify the entry bundle with Node 22:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` to the output directory and writes `dossier.json` using `vendor/makefun-game.ts`.

<sub>Entered on [make.fun](https://make.fun/?ref=6nfavmbn&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
