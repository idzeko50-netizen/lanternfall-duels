# Build note — Lanternfall Duels (best-card-game-20261218-0000)

Built 2026-12-18 in one recorded session, vanilla HTML/CSS/ES modules,
no vendored library (see RESEARCH.md). `vendor/makefun-game.ts` is the
kit's copy, unchanged from the pre-seeded commit.

## Skills used
- make_fun_bounties — board rules, transcript gate, badge/About checks.
- frontend-design — dusk-indigo + parchment identity grounded in the
  lantern-festival subject; serif display type, no templated defaults.
- ui-ux-pro-max — contrast, keyboard path, colour+shape suit coding,
  motion that answers actions.
- impeccable — finish pass by looking at real renders at 1280x800 and
  fixing what one look showed (title fan over Start, clipped stats).
- anti-ui-slop — product-specific table (lanes, intent telegraph, combo
  meter) instead of generic card-grid chrome.
- emilkowalski-skills — interaction timing: hover lift, flip-in on play,
  lunge/shake on clash, floaters for damage.

## Verification (headless Chrome, real mouse/keyboard input via CDP)
- Title -> Enter starts; greedy play wins on Standard in 6 turns
  (seed 20261218), Combo x2 fires turn 5; passive rematch loses;
  rematch, mute (M), help (?) and Esc all verified.
- Zero console errors; only same-origin requests (index, css, 8 modules,
  favicon). No network refs in game source.
- Screenshots are real 1280x800 renders of actual play (JPEG, each
  under 256 KiB): 1-table (cover, turn 5 combo), 2-title, 3-victory,
  4-defeat. Each inspected visually.
- `MAKEFUN_OUTPUT_DIR=out node main.ts` writes game/, screenshots/ and
  dossier.json under the scorer caps.
