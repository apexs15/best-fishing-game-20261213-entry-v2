// Tiny WebAudio synth: cast whoosh, bite plip, reel clicks, catch chime. No audio files.
let ctx = null;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export const sfx = {
  cast() { tone(300, 0.35, 'sine', 0.08, 900); },
  splash() { tone(180, 0.18, 'triangle', 0.12, 70); },
  bite() { tone(880, 0.12, 'square', 0.05, 1320); },
  hook() { tone(520, 0.15, 'triangle', 0.14, 780); },
  reel() { tone(1400, 0.03, 'square', 0.015); },
  surge() { tone(160, 0.3, 'sawtooth', 0.05, 90); },
  snap() { tone(1200, 0.25, 'sawtooth', 0.1, 200); },
  caught(big) {
    tone(659, 0.16, 'triangle', 0.14);
    setTimeout(() => tone(880, 0.2, 'triangle', 0.14), 110);
    if (big) setTimeout(() => tone(1318, 0.34, 'triangle', 0.16), 240);
  },
  coin() { tone(1568, 0.09, 'square', 0.04); setTimeout(() => tone(2093, 0.14, 'square', 0.04), 70); },
  quest() { tone(784, 0.14, 'triangle', 0.12); setTimeout(() => tone(1046, 0.22, 'triangle', 0.12), 120); },
};
