[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/wahyunp26-source/best-roguelike-deckbuilder-game-20261212-1600-entry/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/wahyunp26-source/best-roguelike-deckbuilder-game-20261212-1600-entry/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

# 🤿 Abyssal Ledger — 73-card, 3-act roguelike deckbuilder: 24 relics, 18 foes, two-phase boss

The vault of a drowned bank sleeps **1,560 metres** down, guarded by things
that glow. You are the salvage diver sent to settle its ledger: descend a
branching chart of hunts, elites, air pockets, shell markets and strange
currents, build your deck card by card, and face the **Mother of Pearls** —
a clam the size of a cathedral with a pearl for a heart.

Entry for the [make.fun bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600):
*Make the best roguelike deckbuilder game*.

## ▶️ How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No network, no build step — every file the game loads lives
under `game/`, and every sound is synthesized live with WebAudio.

- 🗺️ **Descend the chart.** Glowing rooms are in reach; every path ends at
  the Vault. Choose which dangers to buy: ⚔️ hunts earn cards, 💀 elites
  carry relics, 🔥 air pockets heal or upgrade, 🐚 the Shell Market sells
  cards/relics/tonics (and snips cards from your deck), ❓ strange currents
  are gambles, 💎 caches are free treasure.
- 🃏 **Fight with cards.** Each turn you draw 5 and refill your ⚡ **Air**
  (energy). Click a card to play it; cards that need a target ask you to
  click a creature. Draw / discard / exhaust piles are always on screen.
- ⚔️ **Read the intents.** The pill above each foe is exactly what it does
  next turn — block the 12-damage slam, race the buff, eat the small hit.
- ☠️ **Build a plan.** 73 cards with rarities and upgrades across 3 acts (Sunlit Wrecks → Drowned Bank → Trench of Teeth): Venom builds
  that melt bosses, Block builds that turn defence into damage
  (*Pressure Spike*), Air engines (*Iron Lung*, *The Black Pearl*),
  Strength scaling, multi-hit harpoons. 24 relics and 10 tonics bend the
  rules further.
- 👑 **Settle the ledger.** Beat the two-phase Mother of Pearls (she enrages at half health) for the win screen and
  a dive score. Die, and the deep keeps you — but the seed is shareable, so
  the same dive can be replayed exactly.

**Keywords:** 🛡️ Block absorbs damage and fades each turn · ☠️ Venom ticks
for damage at the start of the victim's turn · 🎯 Exposed = +50% attack
damage taken · 💤 Weak = −25% attack damage dealt · 💪 Strength adds damage
to every hit · 🔥 Exhaust removes the card for the fight.

**Controls:** mouse for everything · <kbd>1</kbd>–<kbd>9</kbd> play a card
from hand · <kbd>E</kbd> / <kbd>Space</kbd> end turn · <kbd>D</kbd> deck
view · <kbd>M</kbd> mute · <kbd>Esc</kbd> cancel/close.

## 🧭 Source map

Plain ES modules under `game/src/`, one clear job each:

| File | Job |
| --- | --- |
| `cards.js` | The 73-card pool, relics and tonics as data; card text is generated from the effect fields |
| `enemies.js` | The abyssal bestiary: 18 creatures, 6 elites, the two-phase boss, their intent patterns |
| `art.js` | Every creature, the diver and card icon as hand-drawn inline SVG |
| `state.js` | One dive: run state, the branching descent chart, loot rolls, events |
| `combat.js` | The turn engine: Air, piles, damage maths, statuses, enemy turns |
| `render.js` | State → stage HTML: title, chart, arena, reward/shop/rest/event, deck modal |
| `audio.js` | All sound synthesized with WebAudio oscillators and noise |
| `rng.js` | Seeded RNG — every dive reproducible from its seed |
| `main.js` | The conductor: input routing, fx theatre, screenshot staging (`?shot=combat\|map\|reward\|boss`) |

`main.ts` (Node 22, standard library only) hands the entry in: it copies
`game/` and `screenshots/` to `/output` and writes `/output/dossier.json`
with the vendored make.fun library. Outside the grader:
`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

## 📸 Screenshots

`screenshots/1-combat.jpg` (cover) · `2-map.jpg` · `3-reward.jpg` ·
`4-boss.jpg` — real renders of the game staged via its `?shot=` scenes.
