// render.js — paints the whole table from state; cards read at thumbnail size.
import { SUITS } from "./cards.js";

const $ = (id) => document.getElementById(id);

export function cardElement(card, opts = {}) {
  const el = document.createElement("div");
  el.className = `card suit-${card.suit}` + (opts.board ? " on-board" : "") +
    (opts.enemy ? " enemy-card" : "") + (opts.selected ? " selected" : "") +
    (opts.unaffordable ? " unaffordable" : "");
  el.dataset.uid = card.uid;
  const suit = SUITS[card.suit];
  const badges = [
    card.shield > 0 ? `<span class="badge shield">Shield ${card.shield}</span>` : "",
    card.burn > 0 ? `<span class="badge burn">Burn ${card.burn}</span>` : "",
    card.guard ? `<span class="badge guard">Guard</span>` : "",
  ].join("");
  el.innerHTML = `
    <div class="suit-band"></div>
    <div class="cost" title="Energy cost">${card.cost}</div>
    <div class="suit-glyph" title="${suit.name}">${suit.glyph}</div>
    <div class="art">${card.art}</div>
    <div class="card-name">${card.name}</div>
    <div class="ability">${card.text}</div>
    <div class="badges">${badges}</div>
    <div class="stats">
      <span class="stat atk" title="Attack">${card.atk} ⚔</span>
      <span class="stat hp ${card.hp < card.maxHp ? "hurt" : ""}" title="Health">${card.hp} ♥</span>
    </div>
    ${opts.keyNum ? `<div class="key-num">key ${opts.keyNum}</div>` : ""}`;
  el.title = `${card.name} — ${suit.name}, cost ${card.cost}, ${card.atk} attack, ${card.hp} health. ${card.text}`;
  return el;
}

function renderHeroBar(state, side) {
  const hero = state[side];
  $(`${side}-life`).textContent = Math.max(0, hero.life);
  $(`${side}-life-fill`).style.width = `${Math.max(0, (hero.life / hero.maxLife) * 100)}%`;
  $(`${side}-piles`).textContent = `Deck ${hero.deck.length} · Discard ${hero.discard.length} · Hand ${hero.hand.length}`;
}

export function renderAll(state, handlers) {
  renderHeroBar(state, "player");
  renderHeroBar(state, "enemy");
  $("intent").textContent = state.intent || "Vesper is studying the lanes…";

  // Enemy hand: backs only, count visible.
  const enemyHand = $("enemy-hand");
  enemyHand.innerHTML = "";
  state.enemy.hand.forEach(() => {
    const back = document.createElement("div");
    back.className = "card-back";
    enemyHand.appendChild(back);
  });

  // Energy orbs.
  const energy = $("energy");
  energy.innerHTML = `<span>Energy ${state.player.energy}/${state.player.maxEnergy}</span>`;
  for (let i = 0; i < state.player.maxEnergy; i++) {
    const orb = document.createElement("span");
    orb.className = "orb" + (i < state.player.energy ? " full" : "");
    energy.appendChild(orb);
  }

  // Lanes: enemy slot, clash mark, player slot.
  const lanes = $("lanes");
  lanes.innerHTML = "";
  const selectedCard = state.selected >= 0 ? state.player.hand[state.selected] : null;
  for (let lane = 0; lane < 3; lane++) {
    const col = document.createElement("div");
    col.className = "lane";
    const label = document.createElement("div");
    label.className = "lane-label";
    label.textContent = `Lane ${lane + 1} · ${"QWE"[lane]}`;
    col.appendChild(label);

    const foeSlot = document.createElement("div");
    foeSlot.className = "slot foe-slot";
    foeSlot.dataset.lane = lane;
    if (state.enemy.board[lane]) foeSlot.appendChild(cardElement(state.enemy.board[lane], { board: true, enemy: true }));
    else foeSlot.textContent = "✦";
    col.appendChild(foeSlot);

    const clash = document.createElement("div");
    clash.className = "clash-mark";
    clash.textContent = state.enemy.board[lane] && state.player.board[lane] ? "⚔ clash ⚔" : "· · ·";
    col.appendChild(clash);

    const mySlot = document.createElement("div");
    mySlot.className = "slot my-slot";
    mySlot.dataset.lane = lane;
    if (state.player.board[lane]) mySlot.appendChild(cardElement(state.player.board[lane], { board: true }));
    else {
      mySlot.textContent = "✦";
      const legal = state.phase === "player" && selectedCard && selectedCard.cost <= state.player.energy;
      if (legal) mySlot.classList.add("legal");
    }
    mySlot.addEventListener("click", () => handlers.onLane(lane));
    col.appendChild(mySlot);
    lanes.appendChild(col);
  }

  // Player hand, large and readable.
  const hand = $("hand");
  hand.innerHTML = "";
  state.player.hand.forEach((card, i) => {
    const el = cardElement(card, {
      keyNum: i + 1,
      selected: state.selected === i,
      unaffordable: card.cost > state.player.energy,
    });
    el.style.animationDelay = `${i * 70}ms`;
    el.addEventListener("click", () => handlers.onHandCard(i));
    hand.appendChild(el);
  });
  if (state.player.hand.length === 0) {
    hand.innerHTML = `<div style="color:var(--muted);font-style:italic;padding-bottom:70px">Your hand is empty — end the turn to draw.</div>`;
  }

  // Banner, combo, log, button.
  $("turn-banner").textContent =
    state.phase === "player" ? `Turn ${state.turn} — your move` :
    state.phase === "over" ? "The duel is decided" : `Turn ${state.turn} — Vesper moves`;
  const combo = $("combo-meter");
  if (state.chainCount >= 2) {
    combo.className = "combo-on";
    combo.id = "combo-meter";
    combo.textContent = `Combo x${state.chainCount} — ${SUITS[state.chainSuit].name} ${SUITS[state.chainSuit].glyph} chain!`;
  } else if (state.chainCount === 1) {
    combo.className = "";
    combo.textContent = `Chain started: ${SUITS[state.chainSuit].name} ${SUITS[state.chainSuit].glyph} — play another for Combo`;
  } else {
    combo.className = "";
    combo.textContent = "Combo — chain one suit";
  }
  $("log").innerHTML = state.log.map((line) => `<p>${line}</p>`).join("");
  $("end-turn").disabled = state.phase !== "player";
}

export function boardCardEl(side, lane) {
  const slot = document.querySelector(`.${side === "player" ? "my" : "foe"}-slot[data-lane="${lane}"]`);
  return slot ? slot.querySelector(".card") : null;
}
export function heroBarEl(side) {
  return $(`${side}-bar`);
}
