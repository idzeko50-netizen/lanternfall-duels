// cards.js — the original Lanternfall card pool: four suits told apart by colour AND shape.
export const SUITS = {
  ember: { name: "Ember", glyph: "▲", colour: "#d8452e" },
  tide: { name: "Tide", glyph: "●", colour: "#2477c9" },
  thorn: { name: "Thorn", glyph: "❧", colour: "#2e9e57" },
  star: { name: "Star", glyph: "✦", colour: "#d99a16" },
};

// ability: shield | burn | draw | heal | surge | guard | echo | none
export const CARD_POOL = [
  { id: "cinder-imp", name: "Cinder Imp", suit: "ember", cost: 1, atk: 2, hp: 2, art: "▲", ability: "burn", text: "Burn: foe opposite smoulders for 1." },
  { id: "ash-lancer", name: "Ash Lancer", suit: "ember", cost: 2, atk: 3, hp: 3, art: "♞", ability: "surge", text: "Surge: +2 attack in a combo chain." },
  { id: "pyre-warden", name: "Pyre Warden", suit: "ember", cost: 3, atk: 3, hp: 5, art: "♜", ability: "guard", text: "Guard: hero damage hits this first." },
  { id: "spark-duelist", name: "Spark Duelist", suit: "ember", cost: 2, atk: 4, hp: 2, art: "⚔", ability: "none", text: "All spark, no patience." },
  { id: "ember-oracle", name: "Ember Oracle", suit: "ember", cost: 3, atk: 2, hp: 4, art: "☀", ability: "draw", text: "Draw a card when played." },
  { id: "magma-colossus", name: "Magma Colossus", suit: "ember", cost: 5, atk: 6, hp: 7, art: "♟", ability: "burn", text: "Burn: foe opposite smoulders for 1." },
  { id: "tide-sprite", name: "Tide Sprite", suit: "tide", cost: 1, atk: 1, hp: 3, art: "●", ability: "draw", text: "Draw a card when played." },
  { id: "reef-knight", name: "Reef Knight", suit: "tide", cost: 2, atk: 2, hp: 5, art: "♞", ability: "shield", text: "Shield 2: absorbs the first hits." },
  { id: "mist-archer", name: "Mist Archer", suit: "tide", cost: 3, atk: 4, hp: 3, art: "➶", ability: "none", text: "Arrows arrive before the mist does." },
  { id: "undertow", name: "Undertow Adept", suit: "tide", cost: 3, atk: 3, hp: 4, art: "≈", ability: "echo", text: "Echo: repeat your last ability, weaker." },
  { id: "pearl-medic", name: "Pearl Medic", suit: "tide", cost: 2, atk: 1, hp: 4, art: "✚", ability: "heal", text: "Heal your hero for 3." },
  { id: "leviathan", name: "Lantern Leviathan", suit: "tide", cost: 6, atk: 7, hp: 8, art: "♜", ability: "shield", text: "Shield 2: absorbs the first hits." },
  { id: "thorn-scout", name: "Thorn Scout", suit: "thorn", cost: 1, atk: 2, hp: 1, art: "❧", ability: "surge", text: "Surge: +2 attack in a combo chain." },
  { id: "briar-bear", name: "Briar Bear", suit: "thorn", cost: 3, atk: 4, hp: 5, art: "♟", ability: "none", text: "Mostly briar. Partly bear." },
  { id: "grove-keeper", name: "Grove Keeper", suit: "thorn", cost: 2, atk: 2, hp: 4, art: "♣", ability: "heal", text: "Heal your hero for 3." },
  { id: "venom-vine", name: "Venom Vine", suit: "thorn", cost: 2, atk: 2, hp: 3, art: "⌇", ability: "burn", text: "Burn: foe opposite smoulders for 1." },
  { id: "oak-sentinel", name: "Oak Sentinel", suit: "thorn", cost: 4, atk: 3, hp: 8, art: "♜", ability: "guard", text: "Guard: hero damage hits this first." },
  { id: "night-bloom", name: "Night Bloom", suit: "thorn", cost: 4, atk: 5, hp: 4, art: "❀", ability: "echo", text: "Echo: repeat your last ability, weaker." },
  { id: "star-moth", name: "Star Moth", suit: "star", cost: 1, atk: 1, hp: 2, art: "✦", ability: "draw", text: "Draw a card when played." },
  { id: "comet-rider", name: "Comet Rider", suit: "star", cost: 3, atk: 5, hp: 3, art: "☄", ability: "surge", text: "Surge: +2 attack in a combo chain." },
  { id: "dawn-herald", name: "Dawn Herald", suit: "star", cost: 2, atk: 3, hp: 3, art: "☀", ability: "heal", text: "Heal your hero for 3." },
  { id: "astral-warden", name: "Astral Warden", suit: "star", cost: 4, atk: 4, hp: 6, art: "♜", ability: "shield", text: "Shield 2: absorbs the first hits." },
  { id: "void-seer", name: "Void Seer", suit: "star", cost: 3, atk: 3, hp: 3, art: "☾", ability: "echo", text: "Echo: repeat your last ability, weaker." },
  { id: "falling-star", name: "The Falling Star", suit: "star", cost: 6, atk: 8, hp: 6, art: "★", ability: "guard", text: "Guard: hero damage hits this first." },
];

export function cardById(id) {
  return CARD_POOL.find((c) => c.id === id);
}

let uidCounter = 1;
export function makeInstance(cardId) {
  const base = cardById(cardId);
  return {
    uid: uidCounter++, id: base.id, name: base.name, suit: base.suit,
    cost: base.cost, atk: base.atk, hp: base.hp, maxHp: base.hp,
    art: base.art, ability: base.ability, text: base.text,
    shield: 0, burn: 0, guard: false, comboBonus: 0,
  };
}

// A 24-card deck: the whole pool, shuffled with the match rng.
export function buildDeck(rng) {
  const deck = CARD_POOL.map((c) => c.id);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
