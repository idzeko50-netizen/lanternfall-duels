// state.js — match state, seeded shuffle, drawing and the combat log.
import { buildDeck, makeInstance } from "./cards.js";

// Small deterministic rng so a ?seed= link replays the same shuffle.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function freshHero(name, rng) {
  return {
    name, life: 20, maxLife: 20,
    energy: 0, maxEnergy: 0,
    deck: buildDeck(rng), hand: [], discard: [],
    board: [null, null, null],
    fatigue: 0, lastAbility: null,
  };
}

export function newMatch(difficulty, seed) {
  const rng = mulberry32(seed);
  const state = {
    difficulty, seed, rng,
    player: freshHero("You", rng),
    enemy: freshHero("Vesper", rng),
    turn: 0, phase: "title", selected: -1,
    chainSuit: null, chainCount: 0,
    intent: "", intentPlan: [],
    log: [],
    stats: { turns: 0, biggestCombo: 0, damageDealt: 0, cardsPlayed: 0 },
    winner: null,
  };
  drawCards(state, state.player, 4);
  drawCards(state, state.enemy, 4);
  return state;
}

export function logEvent(state, text) {
  state.log.push(text);
  if (state.log.length > 7) state.log.splice(0, state.log.length - 7);
}

// Draw n cards; an empty deck deals escalating fatigue to the hero instead.
export function drawCards(state, hero, n) {
  const drawn = [];
  for (let i = 0; i < n; i++) {
    if (hero.deck.length === 0) {
      hero.fatigue += 1;
      hero.life -= hero.fatigue;
      logEvent(state, `${hero.name} is fatigued for ${hero.fatigue}.`);
      continue;
    }
    const card = makeInstance(hero.deck.pop());
    hero.hand.push(card);
    drawn.push(card);
  }
  return drawn;
}

export function heroOf(state, side) {
  return side === "player" ? state.player : state.enemy;
}
export function foeOf(state, side) {
  return side === "player" ? state.enemy : state.player;
}
export function otherSide(side) {
  return side === "player" ? "enemy" : "player";
}

export function checkWinner(state) {
  if (state.enemy.life <= 0 && state.player.life > 0) state.winner = "player";
  else if (state.player.life <= 0 && state.enemy.life > 0) state.winner = "enemy";
  else if (state.player.life <= 0 && state.enemy.life <= 0) {
    state.winner = state.player.life >= state.enemy.life ? "player" : "enemy";
  }
  if (state.winner) state.phase = "over";
  return state.winner;
}
