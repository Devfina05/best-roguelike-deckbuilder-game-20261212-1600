# 📬 Orbital Post — a roguelike deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Devfina05/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Devfina05/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**One courier. One parcel. Ten stops of hostile space.**

You are the last courier of the Orbital Post, carrying the one parcel that
**THE UNDELIVERABLE** — a boss-sized box at the end of the star chart — swears
cannot be delivered. Draft a deck of stamps, packing tape, confetti cannons and
orbital drops, choose your route across a branching map of battles, elites,
rest stops, shops, mysteries and treasure, and deliver it anyway.

![Combat: hand, energy, enemy intents](screenshots/1-combat.jpg)
![The branching star chart](screenshots/2-map.jpg)

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). No build step, no network, no downloads.

- **Mouse:** click a glowing stop on the star chart to travel; click an enemy to
  target it; click a card in your hand to play it; click **End Turn** when done.
- **Keyboard:** `1`–`9` play cards, `Space`/`Enter` ends the turn, `←`/`→`/`Tab`
  switch target, `D` views your deck, `H` shows help, `Esc` pauses.
- Each turn you draw **5 cards** and get **3 Energy ⚡**. The badge over each
  enemy is its **intent** — exactly what it will do after your turn — so block
  the big hits and race the ones powering up.
- **Block 🛡** absorbs damage for a turn. **Marked** enemies take +50% damage,
  **Jammed** ones deal −25%, **Leaking** bleeds every turn, **Overclock** adds
  damage. Powers stay up for the whole fight.
- Win fights to draft 1 of 3 cards (or skip and stay lean). Elites and treasure
  grant **relics** with permanent powers; rest stops heal or upgrade a card;
  shops sell cards, relics, snacks and card removal; mystery stops gamble.
- Add `?seed=anything` to the URL to replay the same route.

## What's inside

- **34 original cards** (starter/common/uncommon/rare, all upgradeable):
  Stamp Slam, Bubble Wrap, Priority Post, Leaking Ink, Double Postage,
  Orbital Drop, Big Red Button, Time-Loop Tuesday…
- **11 enemies with telegraphed intents**, including two elites (Captain
  Postage Due, The Shredder) and the boss, THE UNDELIVERABLE.
- **12 relics**, 4 one-use snacks, 4 mystery events, rest/shop/treasure stops,
  and a 10-stop branching star chart that always ends at the boss.
- Title, pause, help, deck viewer, game-over and victory screens with run stats.
- Synthesized WebAudio sound effects (mutable), animated starfield, damage
  floaters, card fan with hover lift — all art and names original.
- Source split one job per file under `game/src/`: `data-cards.js`,
  `data-enemies.js`, `state.js` (run + map), `combat.js` (turns/intents),
  `render.js` (screens), `audio.js`, `rng.js` (seeded runs), `main.js` (input).

## Entry program

`main.ts` (Node 22, standard library only) hands the entry in: it copies
`game/` and `screenshots/` to the output directory (`/output`, or
`MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with the vendored make.fun
library in `vendor/makefun-game.ts`.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed — see `LICENSE`.
