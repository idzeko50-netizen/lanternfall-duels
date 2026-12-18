// main.js — Lanternfall Duels orchestration: screens, turns and the clash sequence.
import { makeInstance } from "./cards.js";
import { newMatch, checkWinner, logEvent } from "./state.js";
import { beginTurn, playCard, resolveClash } from "./combat.js";
import { planIntent, executeIntent } from "./ai.js";
import { renderAll, cardElement, boardCardEl, heroBarEl } from "./render.js";
import { floatText, shakeCard, lungeCard, lanternFlourish, wait } from "./animation.js";
import { playSound, toggleMute, isMuted } from "./audio.js";
import { bindKeyboard } from "./input.js";

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
let difficulty = "standard";
let state = newMatch(difficulty, seedFromUrl());
let helpOpen = false;

function seedFromUrl() {
  const raw = Number(params.get("seed"));
  return Number.isFinite(raw) && raw > 0 ? raw : Math.floor(Math.random() * 1e9) + 1;
}

function refresh() {
  renderAll(state, { onHandCard: selectCard, onLane: chooseLane });
}

function showTitleFan() {
  const fan = $("title-fan");
  fan.innerHTML = "";
  ["magma-colossus", "leviathan", "falling-star", "oak-sentinel", "comet-rider"].forEach((id, i) => {
    const el = cardElement(makeInstance(id));
    el.style.setProperty("--tilt", `${(i - 2) * 5}deg`);
    fan.appendChild(el);
  });
}

function startDuel() {
  state = newMatch(difficulty, seedFromUrl());
  state.phase = "player";
  state.turn = 1;
  state.stats.turns = 1;
  beginTurn(state, "player"); // draws the 5th card; energy grows 2,3,4... to 6
  state.player.maxEnergy = 2;
  state.player.energy = 2;
  state.enemy.maxEnergy = 2; // Vesper answers with 3: she moves second
  planIntent(state);
  logEvent(state, "The lanterns rise. Chain a suit, guard your lanes, read Vesper's intent.");
  $("title-screen").classList.add("hidden");
  $("end-screen").classList.add("hidden");
  playSound("deal");
  refresh();
}

function selectCard(index) {
  if (state.phase !== "player" || index >= state.player.hand.length) return;
  state.selected = state.selected === index ? -1 : index;
  playSound("deal");
  refresh();
}

function chooseLane(lane) {
  if (state.phase !== "player" || state.selected < 0) return;
  const card = state.player.hand[state.selected];
  if (!card) return;
  if (state.player.board[lane]) { logEvent(state, `Lane ${lane + 1} is occupied.`); refresh(); return; }
  if (card.cost > state.player.energy) {
    logEvent(state, `${card.name} costs ${card.cost} — you have ${state.player.energy} energy.`);
    refresh();
    return;
  }
  const chainBefore = state.chainCount;
  const played = playCard(state, "player", state.selected, lane);
  state.selected = -1;
  if (played) {
    playSound(state.chainCount > chainBefore && state.chainCount >= 2 ? "combo" : "play");
    if (played.ability === "heal") playSound("heal");
    refresh();
    if (state.chainCount >= 2) floatText(boardCardEl("player", lane), `Combo x${state.chainCount}!`, "info");
    if (checkWinner(state)) endDuel();
  }
}

async function animateClash(side) {
  const hero = state[side];
  for (let lane = 0; lane < 3; lane++) {
    if (hero.board[lane]) {
      lungeCard(boardCardEl(side, lane), side === "player" ? "up" : "down");
      await wait(300);
    }
  }
  const events = resolveClash(state, side);
  refresh();
  for (const ev of events) {
    const defenderSide = side === "player" ? "enemy" : "player";
    if (ev.type === "hero-hit") {
      floatText(heroBarEl(defenderSide), `-${ev.dealt}`);
      playSound("hero-hit");
    } else {
      floatText(boardCardEl(defenderSide, ev.lane) || heroBarEl(defenderSide), `-${ev.dealt}`);
      shakeCard(boardCardEl(defenderSide, ev.lane));
      shakeCard(boardCardEl(side, ev.lane));
      playSound("hit");
    }
  }
  await wait(events.length ? 650 : 150);
}

async function endTurn() {
  if (state.phase !== "player") return;
  state.phase = "busy";
  state.selected = -1;
  playSound("turn");
  logEvent(state, "Your lanes clash!");
  refresh();
  await animateClash("player");
  if (checkWinner(state)) return endDuel();

  // Vesper's turn: upkeep, her telegraphed plays one by one, then her clash.
  state.turn += 0; // turn counter advances when play returns to you
  beginTurn(state, "enemy");
  logEvent(state, "Vesper plays as promised…");
  refresh();
  await wait(550);
  await executeIntent(state, async (card, lane) => {
    playSound("play");
    refresh();
    floatText(boardCardEl("enemy", lane), card.name, "info");
    await wait(650);
  });
  refresh();
  if (checkWinner(state)) return endDuel();
  logEvent(state, "Vesper's lanes clash!");
  refresh();
  await animateClash("enemy");
  if (checkWinner(state)) return endDuel();

  state.turn += 1;
  state.stats.turns = state.turn;
  beginTurn(state, "player");
  state.phase = "player";
  planIntent(state);
  logEvent(state, `Turn ${state.turn}. Energy ${state.player.energy} — chain a suit!`);
  playSound("deal");
  refresh();
  if (checkWinner(state)) endDuel();
}

function endDuel() {
  state.phase = "over";
  const won = state.winner === "player";
  $("end-title").textContent = won ? "Victory — the dusk is yours" : "Defeat — the lanterns dim";
  $("end-line").textContent = won
    ? "Vesper bows as a hundred lanterns rise over the river."
    : "Vesper keeps the dusk tonight. Shuffle up and duel again.";
  $("end-stats").innerHTML = `
    <div><b>${state.stats.turns}</b>turns</div>
    <div><b>x${Math.max(1, state.stats.biggestCombo)}</b>biggest combo</div>
    <div><b>${state.stats.damageDealt}</b>hero damage</div>
    <div><b>${state.stats.cardsPlayed}</b>cards played</div>`;
  const screen = $("end-screen");
  screen.classList.toggle("defeat", !won);
  screen.classList.remove("hidden");
  playSound(won ? "win" : "lose");
  if (won) lanternFlourish();
  refresh();
}

function toggleHelp(force) {
  helpOpen = force !== undefined ? force : !helpOpen;
  $("help-screen").classList.toggle("hidden", !helpOpen);
}

function updateMuteButton() {
  $("mute-btn").textContent = isMuted() ? "Sound off (M)" : "Sound on (M)";
}

// ---- wiring ----
document.querySelectorAll(".difficulty button").forEach((btn) => {
  btn.addEventListener("click", () => {
    difficulty = btn.dataset.diff;
    document.querySelectorAll(".difficulty button").forEach((b) => b.classList.toggle("chosen", b === btn));
    playSound("deal");
  });
});
$("start-btn").addEventListener("click", startDuel);
$("rematch-btn").addEventListener("click", startDuel);
$("title-btn").addEventListener("click", () => {
  $("end-screen").classList.add("hidden");
  $("title-screen").classList.remove("hidden");
  state = newMatch(difficulty, seedFromUrl());
  planIntent(state);
  refresh();
});
$("end-turn").addEventListener("click", endTurn);
$("help-btn").addEventListener("click", () => toggleHelp(true));
$("help-close").addEventListener("click", () => toggleHelp(false));
$("mute-btn").addEventListener("click", () => { toggleMute(); updateMuteButton(); });

bindKeyboard({
  selectCard,
  chooseLane,
  confirm() {
    if (helpOpen) { toggleHelp(false); return; }
    if (!$("title-screen").classList.contains("hidden")) startDuel();
    else if (!$("end-screen").classList.contains("hidden")) startDuel();
    else endTurn();
  },
  toggleMute() { toggleMute(); updateMuteButton(); },
  toggleHelp() { toggleHelp(); },
  closeOverlays() { toggleHelp(false); state.selected = -1; refresh(); },
});

// Opening tableau behind the title: a dealt table so the cover of the
// title already promises a real game.
state.phase = "title";
beginTurn(state, "player");
state.player.maxEnergy = 2;
state.player.energy = 2;
planIntent(state);
logEvent(state, "The lanterns rise over three lanes.");
showTitleFan();
refresh();
