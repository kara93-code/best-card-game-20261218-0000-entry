// Tiny WebAudio chimes, synthesized — no files, no network.
let ctx = null;
let muted = false;

export function toggleMute() { muted = !muted; return muted; }

function tone(freq, dur, type, gain, when) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime + (when || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(ctx.destination);
    osc.start(t); osc.stop(t + dur);
  } catch (e) { /* sound is decoration */ }
}

export const sfx = {
  play() { tone(520, 0.14, 'triangle', 0.12); tone(780, 0.18, 'triangle', 0.09, 0.06); },
  hit() { tone(160, 0.22, 'sawtooth', 0.14); tone(90, 0.3, 'square', 0.08, 0.03); },
  hurt() { tone(220, 0.25, 'sawtooth', 0.12); tone(150, 0.3, 'sawtooth', 0.1, 0.1); },
  lantern() { tone(880, 0.3, 'sine', 0.12); tone(1320, 0.4, 'sine', 0.09, 0.09); },
  block() { tone(340, 0.16, 'triangle', 0.11); },
  heal() { tone(660, 0.3, 'sine', 0.1); tone(990, 0.35, 'sine', 0.08, 0.1); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.45, 'triangle', 0.13, i * 0.13)); },
  loss() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.5, 'triangle', 0.11, i * 0.16)); },
};
