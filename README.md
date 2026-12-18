# lanternfall-duels

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/idzeko50-netizen/lanternfall-duels/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/idzeko50-netizen/lanternfall-duels/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Lanternfall Duels** — a three-lane card duel against Vesper, Keeper of the
Dusk. Chain one suit (Ember ▲, Tide ●, Thorn ❧, Star ✦) in a turn to build a
Combo, guard the lane Vesper telegraphs, and clash every lane when you end
your turn. First hero to 0 of 20 life falls. Original cards, art (pure CSS),
sounds (synthesized WebAudio) and names; no network, no build step, no
library — vanilla HTML/CSS/ES modules under `game/`.

## How to play

- Pick Calm / Standard / Fierce, then **Start Duel** (Enter).
- Click a card in your hand, then a glowing lane — or keys `1`–`5` then
  `Q`/`W`/`E`. Energy refills each turn and grows to 6; you draw each turn.
- Same-suit plays in one turn chain: the 2nd gains +1 attack, the 3rd +2.
  Abilities: Shield, Burn, Draw, Heal, Guard, Surge, Echo.
- Vesper's intent is written at the top of the table — she keeps her word,
  so counter the lane she names or punish the one she leaves open.
- **End Turn** (Space) clashes all three lanes; empty lanes strike the hero.
  `M` mutes, `?` opens help, rematch is one click after victory or defeat.
- Add `?seed=12345` to the URL to replay the same shuffle.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 in desktop Chrome
```

Hand-in (copies `game/` + `screenshots/` and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

`game/src/cards.js` (the 24-card pool) · `state.js` (match state, seeded
shuffle, fatigue) · `combat.js` (abilities, combo, lane clash) · `ai.js`
(Vesper's telegraphed planning) · `render.js` (the table) · `animation.js`
(damage numbers, lantern flourish) · `audio.js` (WebAudio chimes) ·
`input.js` (keyboard) · `main.js` (screens and turn flow) ·
`game/css/table.css` (dusk table, parchment cards).

---

<sub>Entered on [make.fun](https://make.fun/?ref=ad0wkz82&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
