// Procedural WebAudio chimes — no sound files, nothing to download.
let ctx = null;
function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(freq, at, dur, type = "sine", gain = 0.16) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}
export function playFound(streak) {
  const base = 660 + Math.min(streak, 6) * 60;
  tone(base, 0, 0.22, "triangle", 0.2);
  tone(base * 1.5, 0.07, 0.3, "triangle", 0.18);
  tone(base * 2, 0.14, 0.36, "sine", 0.12);
}
export function playWrong() {
  tone(196, 0, 0.22, "square", 0.07);
  tone(147, 0.09, 0.3, "square", 0.07);
}
export function playHint() {
  tone(880, 0, 0.18, "sine", 0.12);
  tone(1174, 0.1, 0.26, "sine", 0.12);
}
export function playWin() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.42, "triangle", 0.18));
}
export function playTick() {
  tone(1180, 0, 0.07, "sine", 0.06);
}
