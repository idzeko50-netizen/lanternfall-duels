# Research — card-game engines/templates (2026-12-18)

Searched the web/GitHub for HTML5 card-battler engines and templates before
building, per the repo-first rule:

- **Card Battler Engine (itch.io, paid)** — a reskin template with JSON data
  and a rules core. Paid, and reskinning a template would fight the
  originality criterion and the transcript gate.
- **Deckbuilder Battle Template LITE (itch.io)** — vanilla HTML5/JS, no
  build step; confirms the vanilla route plays well, but it is a
  single-enemy deckbuilder, not a lane duel, and its code is not ours to
  ship as authored lines.
- **Phaser Card Battle Template (itch.io, paid)** — Phaser scenes plus a
  logic engine. Vendoring Phaser as `*.min.js` is allowed, but a lane-duel
  table is DOM-shaped: readable cards, hover lift and text are crisper in
  DOM/CSS than on canvas, and the dossier outline reads better with
  hand-split modules.
- **libnoname/noname** — a large GPL-3.0 card-game platform (pnpm monorepo,
  build step). Licence and build step both rule it out for a static,
  no-build MIT entry.

Decision: **vendor nothing**. Vanilla ES modules split by job
(cards/state/combat/ai/render/animation/audio/input/main), CSS-drawn cards,
synthesized WebAudio. Every counted line is authored in-session, nothing
loads over the network, and no other entrant's entry was touched.
