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
/** A broom on a stone floor: filtered noise that swells and trails off, roughened by the bristles. `strokes` are [start, length, loudness] in seconds. */
export function sweep(rate: number, strokes: [number, number, number][] = [[0, 0.36, 0.85], [0.34, 0.46, 1]]): Float32Array<ArrayBuffer> {
  const out = new Float32Array(Math.ceil(rate * Math.max(...strokes.map(([t, l]) => t + l))));
  for (const [start, len, vol] of strokes) {
    const from = Math.round(start * rate), n = Math.floor(len * rate); let low = 0, band = 0, rasp = 0, next = 0, target = 1;
    for (let i = 0; i < n && from + i < out.length; i++) {
      const x = i / n, env = x < 0.3 ? Math.sin(x / 0.3 * Math.PI / 2) ** 2 : ((1 - x) / 0.7) ** 1.7;
      if (i >= next) { target = 0.35 + Math.random() * 0.9; next = i + rate * (0.003 + Math.random() * 0.009); } // each clump of bristles catching
      rasp += (target - rasp) * 400 / rate;
      const f = 2 * Math.sin(Math.PI * (1500 + 2300 * Math.sin(Math.PI * Math.min(1, x * 1.15))) / rate); // brighter in mid stroke, when the broom moves fastest
      low += f * band; const high = Math.random() * 2 - 1 - low - 1.1 * band; band += f * high;
      out[from + i]! += band * env * rasp * vol;
    }
  }
  const peak = out.reduce((m, v) => Math.max(m, Math.abs(v)), 0) || 1; return out.map(v => v / peak);
}
function samples(make: (rate: number) => Float32Array<ArrayBuffer>, at: number, vol: number) {
  if (!ctx) return;
  const d = make(ctx.sampleRate), b = ctx.createBuffer(1, d.length, ctx.sampleRate), s = ctx.createBufferSource(), g = ctx.createGain();
  b.copyToChannel(d, 0); s.buffer = b; g.gain.value = vol; s.connect(g).connect(ctx.destination); s.start(ctx.currentTime + at);
}
/** A card slapped flat on the table: mostly the thud of the wood, with a soft pat of paper on top. The thud sits above 200 Hz, where a phone speaker can still play it. `pitch` shifts it a little so no two are alike. */
export function slap(rate: number, pitch = 1): Float32Array<ArrayBuffer> {
  const d = new Float32Array(Math.ceil(rate * 0.16)); let low = 0, band = 0, last = 0, phase = 0;
  const f = 2 * Math.sin(Math.PI * 620 * pitch / rate);
  for (let i = 0; i < d.length; i++) {
    const t = i / rate, w = Math.random() * 2 - 1, rise = Math.min(1, t / 0.004);
    low += f * band; band += f * (w - low - 0.9 * band);
    phase += 2 * Math.PI * pitch * (215 + 150 * Math.exp(-t / 0.012)) / rate;
    d[i] = rise * ((w - last) * 0.1 * Math.exp(-t / 0.003) + band * 2.2 * Math.exp(-t / 0.024) + (Math.sin(phase) + 0.35 * Math.sin(2 * phase)) * 0.5 * Math.exp(-t / 0.032)) * Math.min(1, (0.16 - t) / 0.02);
    last = w;
  }
  const peak = d.reduce((m, v) => Math.max(m, Math.abs(v)), 0) || 1; return d.map(v => v / peak);
}
const chime = (at: number, vol: number) => [523, 659, 784].forEach((f, i) => tone(at + i * 0.09, f, f, 0.35, vol, 'triangle'));
const on = () => soundOn && ctx?.state === 'running';
export const sfx = {
  /** Waits for the card to arrive. */
  card() { if (on()) samples(r => slap(r, 0.92 + Math.random() * 0.16), 0.13, 0.24); },
  take() { if (on()) { noise(0, 0.09, 1500, 0.4); noise(0.06, 0.09, 1900, 0.35); } },
  deal(n: number) { if (on()) for (let i = 0; i < n; i++) noise(i * 0.07, 0.05, 3000, 0.3); },
  knock() { if (on()) for (const t of [0, 0.17]) { tone(t, 190, 70, 0.13, 0.8); noise(t, 0.04, 700, 0.8); } },
  /** Scopa means broom, so it sweeps. */
  scopa() { if (on()) { samples(r => sweep(r), 0, 0.6); chime(0.62, 0.12); } },
  win() { if (on()) chime(0, 0.16); },
};
