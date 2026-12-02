// Tiny synthesized garden sounds — no audio files, nothing to download.
let ctx = null;
function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(freq, at, length, type, gainValue) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime + at);
  gain.gain.setValueAtTime(gainValue, ac.currentTime + at);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + length);
  osc.connect(gain).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + length + 0.02);
}
export function playGardenSound(kind) {
  try {
    if (kind === "plant") { tone(392, 0, 0.12, "sine", 0.08); tone(587, 0.08, 0.14, "sine", 0.07); }
    else if (kind === "water") { tone(880, 0, 0.2, "triangle", 0.04); tone(660, 0.1, 0.24, "triangle", 0.035); tone(990, 0.2, 0.18, "sine", 0.03); }
    else if (kind === "harvest") { tone(659, 0, 0.12, "triangle", 0.08); tone(880, 0.09, 0.14, "triangle", 0.08); tone(1175, 0.18, 0.2, "sine", 0.07); }
    else if (kind === "coin") { tone(1319, 0, 0.1, "square", 0.03); tone(1760, 0.08, 0.16, "square", 0.025); }
    else if (kind === "night") { tone(523, 0, 0.3, "sine", 0.06); tone(392, 0.22, 0.4, "sine", 0.06); tone(784, 0.5, 0.35, "sine", 0.05); }
    else if (kind === "click") tone(740, 0, 0.06, "sine", 0.04);
  } catch (err) { /* sound is decoration; never break the game for it */ }
}
