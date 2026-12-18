// combat.js — playing cards, abilities, combo chains and the lane clash.
import { drawCards, foeOf, heroOf, logEvent, otherSide } from "./state.js";

// Damage to a board card: shield soaks first. Returns true if it died.
export function damageCard(state, side, lane, amount) {
  const hero = heroOf(state, side);
  const card = hero.board[lane];
  if (!card || amount <= 0) return false;
  const soaked = Math.min(card.shield, amount);
  card.shield -= soaked;
  card.hp -= amount - soaked;
  if (card.hp <= 0) {
    hero.board[lane] = null;
    hero.discard.push(card.id);
    logEvent(state, `${card.name} is snuffed out.`);
    return true;
  }
  return false;
}

// Hero damage is intercepted by a guard card if one stands.
export function damageHero(state, side, amount, sourceSide) {
  const hero = heroOf(state, side);
  if (amount <= 0) return 0;
  const guardLane = hero.board.findIndex((c) => c && c.guard);
  if (guardLane >= 0) {
    logEvent(state, `${hero.board[guardLane].name} guards ${hero.name}.`);
    damageCard(state, side, guardLane, amount);
    return 0;
  }
  hero.life -= amount;
  if (sourceSide === "player") state.stats.damageDealt += amount;
  return amount;
}

function applyAbility(state, side, lane, card, strength) {
  const hero = heroOf(state, side);
  const foe = foeOf(state, side);
  switch (card.ability) {
    case "shield":
      card.shield += 2 * strength;
      logEvent(state, `${card.name} raises Shield ${2 * strength}.`);
      break;
    case "burn": {
      const target = foe.board[lane];
      if (target) { target.burn += strength; logEvent(state, `${target.name} starts to smoulder.`); }
      else { damageHero(state, otherSide(side), strength, side); logEvent(state, `${card.name} scorches ${foe.name} for ${strength}.`); }
      break;
    }
    case "draw":
      drawCards(state, hero, strength);
      logEvent(state, `${hero.name} draws ${strength === 1 ? "a card" : strength + " cards"}.`);
      break;
    case "heal": {
      const healed = Math.min(hero.maxLife - hero.life, 3 * strength);
      hero.life += healed;
      logEvent(state, `${card.name} mends ${hero.name} for ${healed}.`);
      break;
    }
    case "guard":
      card.guard = true;
      logEvent(state, `${card.name} stands guard in lane ${lane + 1}.`);
      break;
    case "surge":
      if (state.chainCount >= 2) {
        card.atk += 2;
        logEvent(state, `${card.name} surges to ${card.atk} attack!`);
      } else logEvent(state, `${card.name} waits for a chain to surge.`);
      break;
    case "echo": {
      const last = hero.lastAbility;
      if (last && last !== "echo" && last !== "none") {
        const echoCard = { ...card, ability: last };
        logEvent(state, `${card.name} echoes ${last}.`);
        applyAbility(state, side, lane, echoCard, 1);
      } else logEvent(state, `${card.name} echoes silence.`);
      break;
    }
    default:
      break;
  }
  if (card.ability !== "none" && card.ability !== "echo") hero.lastAbility = card.ability;
}

// Play hand[handIndex] into an empty lane. Returns the played card or null.
export function playCard(state, side, handIndex, lane) {
  const hero = heroOf(state, side);
  const card = hero.hand[handIndex];
  if (!card || hero.board[lane] || card.cost > hero.energy) return null;
  hero.hand.splice(handIndex, 1);
  hero.energy -= card.cost;
  hero.board[lane] = card;

  // Combo chain: consecutive same-suit plays in one turn gain attack.
  if (state.chainSuit === card.suit) state.chainCount += 1;
  else { state.chainSuit = card.suit; state.chainCount = 1; }
  if (state.chainCount >= 2) {
    card.comboBonus = state.chainCount - 1;
    card.atk += card.comboBonus;
    if (side === "player") {
      state.stats.biggestCombo = Math.max(state.stats.biggestCombo, state.chainCount);
    }
    logEvent(state, `Combo x${state.chainCount}! ${card.name} gains +${card.comboBonus} attack.`);
  }
  if (side === "player") state.stats.cardsPlayed += 1;
  logEvent(state, `${hero.name} plays ${card.name} in lane ${lane + 1}.`);
  applyAbility(state, side, lane, card, 1);
  return card;
}

export function resetChain(state) {
  state.chainSuit = null;
  state.chainCount = 0;
}

// Burn ticks at the start of the owner's turn.
export function tickBurn(state, side) {
  const hero = heroOf(state, side);
  hero.board.forEach((card, lane) => {
    if (card && card.burn > 0) {
      logEvent(state, `${card.name} burns for ${card.burn}.`);
      damageCard(state, side, lane, card.burn);
    }
  });
}

// One side's board attacks lane by lane. Returns animation events for the UI.
export function resolveClash(state, side) {
  const attacker = heroOf(state, side);
  const defenderSide = otherSide(side);
  const defender = foeOf(state, side);
  const events = [];
  for (let lane = 0; lane < 3; lane++) {
    const card = attacker.board[lane];
    if (!card) continue;
    const target = defender.board[lane];
    if (target) {
      const retaliation = target.atk;
      events.push({ type: "clash", side, lane, dealt: card.atk, taken: retaliation });
      damageCard(state, defenderSide, lane, card.atk);
      damageCard(state, side, lane, retaliation);
      logEvent(state, `Lane ${lane + 1}: ${card.name} trades blows (${card.atk} vs ${retaliation}).`);
    } else {
      events.push({ type: "hero-hit", side, lane, dealt: card.atk });
      const landed = damageHero(state, defenderSide, card.atk, side);
      if (landed > 0) logEvent(state, `${card.name} strikes ${defender.name} for ${landed}!`);
    }
    if (defender.life <= 0 || attacker.life <= 0) break;
  }
  return events;
}

// Start-of-turn upkeep: energy grows to 6, refill, burn, draw.
export function beginTurn(state, side, draw = true) {
  const hero = heroOf(state, side);
  hero.maxEnergy = Math.min(6, hero.maxEnergy + 1);
  hero.energy = hero.maxEnergy;
  resetChain(state);
  tickBurn(state, side);
  if (draw) drawCards(state, hero, 1);
}
