// audio.js — every sound is a WebAudio oscillator or filtered noise burst,
// synthesized live. No audio files, nothing to download.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur, { type = 'sine', gain = 0.12, slide = 0, delay = 0 } = {}) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, { gain = 0.1, freq = 900, delay = 0 } = {}) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.06, { type: 'triangle', gain: 0.05 }); },
  cardPlay() { noiseBurst(0.16, { gain: 0.07, freq: 1400 }); tone(420, 0.12, { type: 'triangle', gain: 0.05, slide: 260 }); },
  hit() { noiseBurst(0.12, { gain: 0.14, freq: 380 }); tone(120, 0.16, { type: 'square', gain: 0.06, slide: -60 }); },
  bigHit() { noiseBurst(0.3, { gain: 0.2, freq: 240 }); tone(70, 0.35, { type: 'sawtooth', gain: 0.1, slide: -35 }); },
  block() { tone(880, 0.14, { type: 'triangle', gain: 0.08 }); tone(1320, 0.2, { type: 'sine', gain: 0.05, delay: 0.04 }); },
  poison() { tone(300, 0.3, { type: 'sine', gain: 0.07, slide: -180 }); noiseBurst(0.25, { gain: 0.04, freq: 2400 }); },
  coin() { tone(1560, 0.09, { type: 'square', gain: 0.04 }); tone(2090, 0.16, { type: 'square', gain: 0.04, delay: 0.07 }); },
  heal() { [523, 659, 784].forEach((f, i) => tone(f, 0.22, { type: 'sine', gain: 0.06, delay: i * 0.09 })); },
  power() { tone(196, 0.4, { type: 'sawtooth', gain: 0.05, slide: 196 }); tone(392, 0.4, { type: 'triangle', gain: 0.07, delay: 0.08 }); },
  enemyDie() { tone(520, 0.45, { type: 'sawtooth', gain: 0.07, slide: -430 }); noiseBurst(0.4, { gain: 0.08, freq: 500 }); },
  hurt() { tone(220, 0.2, { type: 'square', gain: 0.08, slide: -110 }); },
  turn() { tone(494, 0.1, { type: 'triangle', gain: 0.05 }); tone(740, 0.14, { type: 'triangle', gain: 0.05, delay: 0.08 }); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, { type: 'triangle', gain: 0.09, delay: i * 0.14 })); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, { type: 'sine', gain: 0.09, delay: i * 0.2 })); },
};
