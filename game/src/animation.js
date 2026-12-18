// animation.js — floating damage numbers, shakes, lunges and the lantern flourish.
export function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function fxLayer() {
  return document.getElementById("fx");
}

// A damage/heal number that rises from an element's centre.
export function floatText(anchorEl, text, kind = "") {
  if (!anchorEl) return;
  const stage = document.getElementById("stage").getBoundingClientRect();
  const r = anchorEl.getBoundingClientRect();
  const el = document.createElement("div");
  el.className = "floater " + kind;
  el.textContent = text;
  el.style.left = `${r.left - stage.left + r.width / 2 - 16}px`;
  el.style.top = `${r.top - stage.top + r.height / 3}px`;
  fxLayer().appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

export function shakeCard(el) {
  if (!el) return;
  el.classList.remove("shake");
  void el.offsetWidth; // restart the animation
  el.classList.add("shake");
}

export function lungeCard(el, direction) {
  if (!el) return;
  const cls = direction === "down" ? "lunge-down" : "lunge-up";
  el.classList.remove("lunge-down", "lunge-up");
  void el.offsetWidth;
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), 460);
}

// Victory: a sky full of rising paper lanterns.
export function lanternFlourish(count = 26) {
  const fx = fxLayer();
  for (let i = 0; i < count; i++) {
    const el = document.createElement("div");
    el.className = "rising-lantern";
    el.style.left = `${4 + Math.random() * 92}%`;
    el.style.setProperty("--drift", `${(Math.random() * 120 - 60).toFixed(0)}px`);
    el.style.animationDelay = `${(Math.random() * 1.1).toFixed(2)}s`;
    const size = 14 + Math.random() * 16;
    el.style.width = `${size}px`;
    el.style.height = `${size * 1.35}px`;
    fx.appendChild(el);
    setTimeout(() => el.remove(), 5200);
  }
}
