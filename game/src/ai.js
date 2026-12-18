// ai.js — Vesper's readable brain: she plans openly, then keeps her word.
import { playCard } from "./combat.js";
import { logEvent } from "./state.js";

function laneThreat(state, lane) {
  const foe = state.player.board[lane];
  return foe ? foe.atk : 0;
}

function scorePlay(state, card, lane, difficulty) {
  const foe = state.player.board[lane];
  let score = card.atk * 2 + card.hp + card.cost;
  if (!foe) score += card.atk * 1.6;                 // open lane = hero damage
  else if (card.atk >= foe.hp) score += 5;           // a clean kill
  else if (foe.atk >= card.hp) score -= 3;            // trades down
  if (card.ability === "guard" && state.enemy.life <= 10) score += 4;
  if (card.ability === "heal" && state.enemy.life <= 12) score += 3;
  if (card.ability === "draw") score += 2;
  if (difficulty === "fierce" && laneThreat(state, lane) >= 4 && !state.enemy.board[lane]) score += 3;
  if (difficulty === "calm") score += state.rng() * 7; // whimsical, beatable
  return score;
}

// Choose this turn's plays (respecting next turn's energy) and say them out loud.
export function planIntent(state) {
  const hero = state.enemy;
  const energyNext = Math.min(6, hero.maxEnergy + 1);
  const emptyLanes = [0, 1, 2].filter((l) => !hero.board[l]);
  const hand = [...hero.hand];
  const plan = [];
  let energy = energyNext;
  let lastSuit = null;

  while (emptyLanes.length > 0) {
    let best = null;
    hand.forEach((card) => {
      if (card.cost > energy) return;
      emptyLanes.forEach((lane) => {
        let s = scorePlay(state, card, lane, state.difficulty);
        if (state.difficulty !== "calm" && card.suit === lastSuit) s += 4; // chain the combo
        if (!best || s > best.score) best = { card, lane, score: s };
      });
    });
    if (!best) break;
    // Fierce Vesper banks energy for a finisher instead of dribbling it away.
    if (state.difficulty === "fierce" && plan.length === 0 && best.card.cost <= 1 &&
        hand.some((c) => c.cost >= 5) && energyNext < 5) break;
    plan.push({ uid: best.card.uid, lane: best.lane, name: best.card.name, suit: best.card.suit });
    energy -= best.card.cost;
    lastSuit = best.card.suit;
    hand.splice(hand.indexOf(best.card), 1);
    emptyLanes.splice(emptyLanes.indexOf(best.lane), 1);
    if (state.difficulty === "calm" && plan.length >= 1 && state.rng() < 0.45) break;
  }

  state.intentPlan = plan;
  state.intent = describeIntent(state, plan, energyNext);
  return plan;
}

function describeIntent(state, plan, energyNext) {
  if (plan.length === 0) {
    const saving = state.enemy.hand.some((c) => c.cost > energyNext);
    return saving
      ? "Intent: Vesper is saving energy for a big card."
      : "Intent: Vesper will hold her hand this turn.";
  }
  const parts = plan.map((p) => `${p.name} → lane ${p.lane + 1}`);
  const chained = plan.length > 1 && plan.every((p) => p.suit === plan[0].suit);
  return `Intent: ${parts.join(", ")}${chained ? " — a suit combo!" : "."}`;
}

// Execute the telegraphed plan; replan only where the board changed under her.
// onPlay(card, lane) is awaited after each card so the UI can animate her turn.
export async function executeIntent(state, onPlay) {
  const hero = state.enemy;
  const played = [];
  for (const step of state.intentPlan) {
    const idx = hero.hand.findIndex((c) => c.uid === step.uid);
    if (idx < 0) continue;
    let lane = step.lane;
    if (hero.board[lane]) lane = [0, 1, 2].find((l) => !hero.board[l]);
    if (lane === undefined) break;
    const card = playCard(state, "enemy", idx, lane);
    if (card) {
      played.push({ card, lane });
      if (onPlay) await onPlay(card, lane);
    }
  }
  if (played.length === 0) logEvent(state, "Vesper keeps her lanterns low and waits.");
  return played;
}
