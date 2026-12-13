// audio.js — every sound is synthesized with WebAudio; no audio files, no network.
let ctx = null;
let muted = false;
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur = 0.12, type = 'sine', vol = 0.16, slide = 0, delay = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(); const g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t); o.stop(t + dur + 0.02);
}
export const sfx = {
  click: () => tone(660, 0.06, 'triangle', 0.08),
  card: () => { tone(520, 0.09, 'triangle', 0.12, 260); tone(880, 0.08, 'sine', 0.07, 0, 0.04); },
  hit: () => tone(160, 0.16, 'sawtooth', 0.14, -90),
  bigHit: () => { tone(110, 0.28, 'sawtooth', 0.2, -60); tone(55, 0.3, 'square', 0.12, -20, 0.02); },
  block: () => tone(340, 0.12, 'square', 0.07, 120),
  hurt: () => tone(220, 0.2, 'sawtooth', 0.15, -130),
  coin: () => { tone(990, 0.07, 'square', 0.06); tone(1320, 0.12, 'square', 0.06, 0, 0.07); },
  power: () => [440, 554, 659, 880].forEach((f, i) => tone(f, 0.16, 'triangle', 0.1, 0, i * 0.07)),
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, 0, i * 0.11)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, 'sine', 0.14, -30, i * 0.16)),
  draw: () => tone(740, 0.05, 'sine', 0.05, 180),
  turn: () => tone(440, 0.1, 'triangle', 0.09, -110),
};
