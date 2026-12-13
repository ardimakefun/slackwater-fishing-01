// Procedural WebAudio: water, cast whoosh, bite plip, reel clicks, catch chime.
let ctx = null, muted = false;
export function toggleMute() { muted = !muted; return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', vol = 0.12, slide = 0) {
  if (muted) return; const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur);
}
function noise(dur, vol, freq) {
  if (muted) return; const c = ac(); if (!c) return;
  const len = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = c.createGain(); g.gain.setValueAtTime(vol, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  src.connect(f).connect(g).connect(c.destination); src.start();
}
export const sfx = {
  cast() { noise(0.35, 0.10, 900); },
  splash() { noise(0.25, 0.14, 500); tone(320, 0.18, 'sine', 0.06, -180); },
  nibble() { tone(700, 0.07, 'sine', 0.05); },
  bite() { tone(980, 0.12, 'triangle', 0.14); noise(0.2, 0.16, 700); },
  reel() { tone(1400 + Math.random() * 300, 0.03, 'square', 0.02); },
  surge() { tone(180, 0.4, 'sawtooth', 0.05, 220); },
  snap() { noise(0.15, 0.2, 2400); tone(1200, 0.2, 'square', 0.08, -900); },
  caught() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.28, 'triangle', 0.11), i * 90)); },
  coin() { tone(1320, 0.1, 'triangle', 0.1); setTimeout(() => tone(1760, 0.16, 'triangle', 0.1), 70); },
  lost() { tone(330, 0.4, 'sine', 0.09, -160); },
};
