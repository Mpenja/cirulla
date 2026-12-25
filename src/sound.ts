// All sounds are made on the spot, so there is nothing to download.
let ctx: AudioContext | null = null;
export let soundOn = true;
export const setSound = (v: boolean) => { soundOn = v; };
export function unlock() { try { ctx ??= new AudioContext(); if (ctx.state !== 'running') void ctx.resume(); } catch { /* no sound */ } }
function noise(at: number, len: number, freq: number, vol: number) {
  if (!ctx) return;
  const b = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8; g.gain.value = vol;
  s.connect(f).connect(g).connect(ctx.destination); s.start(ctx.currentTime + at);
}
function tone(at: number, from: number, to: number, len: number, vol: number, type: OscillatorType = 'sine') {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len);
}
const on = () => soundOn && ctx?.state === 'running';
export const sfx = {
  card() { if (on()) noise(0, 0.07, 2600, 0.5); },
  take() { if (on()) { noise(0, 0.09, 1500, 0.4); noise(0.06, 0.09, 1900, 0.35); } },
  deal(n: number) { if (on()) for (let i = 0; i < n; i++) noise(i * 0.07, 0.05, 3000, 0.3); },
  knock() { if (on()) for (const t of [0, 0.17]) { tone(t, 190, 70, 0.13, 0.8); noise(t, 0.04, 700, 0.8); } },
  scopa() { if (on()) [523, 659, 784].forEach((f, i) => tone(i * 0.09, f, f, 0.35, 0.16, 'triangle')); },
};
