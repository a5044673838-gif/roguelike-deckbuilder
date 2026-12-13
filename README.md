# roguelike-deckbuilder
[![best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/a5044673838-gif/roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/a5044673838-gif/roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

## Emberline — The Ashen Express

An original roguelike deckbuilder in the browser. You are Wren, Lantern
Conductor, crossing eight haunted train cars. Every battle is a hand of cards,
an Energy budget, and enemies who telegraph their **intent** — Attack, Block,
Buff, Hex, Summon — before they act. Win, draft one of three cards into your
deck, choose your route on the branching room map (battles, elites for relics,
rest cars, shops, mystery cars), and face **The Furnace Warden** in the final
car, where the run ends one way or the other.

- 24 cards: Attacks, Skills and Powers with Burn, Weak, Vulnerable, Strength,
  Thorns, multi-hit, area damage, draw and Energy engines; cards upgrade.
- 8 enemy kinds with rotating intent patterns, elites, and a boss that summons.
- 8 relics that bend the rules; gold, shops, rest upgrades, gamble events.
- Seeded runs: add `?seed=42` for a reproducible route, deck and rewards.
- Mouse and keyboard: click cards, or `1`–`9` to play, `←`/`→` to pick a
  target, `Space` to end the turn, `Enter` to travel.
- No network, no libraries, no build step: plain HTML, CSS and ES modules,
  with synthesized WebAudio sound effects.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. Or simply open
`game/index.html` directly — everything the game loads lives under `game/`.

Screenshot scenes used for `screenshots/` are built into the game, for example
`game/index.html?shot=cover&seed=7` (also `map`, `combat`, `reward`); see
`shots.json`.

## Layout

- `game/src/cards.js` — the card pool as data
- `game/src/enemies.js` — enemies and their telegraphed intents
- `game/src/combat.js` — run state, draw/discard/reshuffle, energy, statuses
- `game/src/map.js` — the branching route of rooms ending at the boss
- `game/src/render.js` / `style.css` — big, glance-readable presentation
- `game/src/input.js`, `audio.js`, `shots.js`, `relics.js`, `random.js`
- `main.ts` — hands `game/` and `screenshots/` in with a dossier
