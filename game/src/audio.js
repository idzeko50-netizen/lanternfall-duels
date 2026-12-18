// audio.js — tiny WebAudio chimes, synthesized live; no audio files needed.
let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, length, type = "sine", gain = 0.12) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t = ac.currentTime + start;
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + length + 0.02);
}

export function playSound(name) {
  if (muted) return;
  switch (name) {
    case "deal": tone(520, 0, 0.09, "triangle", 0.06); tone(780, 0.05, 0.09, "triangle", 0.05); break;
    case "play": tone(660, 0, 0.12, "triangle", 0.1); tone(990, 0.07, 0.16, "sine", 0.09); break;
    case "combo": [880, 1108, 1318].forEach((f, i) => tone(f, i * 0.07, 0.18, "sine", 0.1)); break;
    case "hit": tone(150, 0, 0.16, "square", 0.07); tone(90, 0.02, 0.2, "sine", 0.12); break;
    case "hero-hit": tone(196, 0, 0.25, "sawtooth", 0.06); tone(392, 0.05, 0.2, "triangle", 0.08); break;
    case "heal": tone(784, 0, 0.2, "sine", 0.08); tone(1046, 0.1, 0.24, "sine", 0.08); break;
    case "turn": tone(440, 0, 0.1, "triangle", 0.06); break;
    case "win": [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.13, 0.4, "triangle", 0.11)); break;
    case "lose": [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.18, 0.42, "sine", 0.1)); break;
    default: break;
  }
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() {
  return muted;
}
