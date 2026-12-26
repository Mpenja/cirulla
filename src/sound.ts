// The cards and knocks were recorded at a real card table (public/sounds). The chime is made on the spot, and so is a stand-in
// for each recording in case it can't be loaded.
const NAMES = [...[1, 2, 3, 4, 5, 6].flatMap(i => [`card${i}`, `deal${i}`]), 'take', 'knock', 'slap', 'sweep', 'shuffle'];
const files = new Map<string, Promise<ArrayBuffer | null>>();
/** Fetched once, and again later if it didn't work. */
function file(n: string) {
  let f = files.get(n);
  if (!f) files.set(n, f = fetch(`${import.meta.env.BASE_URL}sounds/${n}.wav`).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null).then(b => { if (!b) files.delete(n); return b; }));
  return f;
}
if (typeof fetch === 'function' && typeof document !== 'undefined') NAMES.forEach(n => void file(n));
const clips = new Map<string, AudioBuffer>();
let decodedBy: AudioContext | null = null;
let ctx: AudioContext | null = null;
/** True once the app has been away. iOS then cuts the sound off, often while still calling it "running", so the next tap starts afresh. */
let stale = false;
let waking = -1e9;
export let soundOn = true;
export const setSound = (v: boolean) => { soundOn = v; };
/** Call from a tap: phones only allow sound to start there. */
export function unlock() {
  try {
    const now = performance.now();
    if (ctx && (stale || (ctx.state !== 'running' && now - waking > 600))) { ctx.onstatechange = null; ctx.close().catch(() => {}); ctx = null; }
    if (!ctx) { const c = ctx = new AudioContext(); c.onstatechange = () => { if ((c.state as string) === 'interrupted') stale = true; }; }
    stale = false;
    if (ctx.state !== 'running') { waking = now; ctx.resume().catch(() => {}); }
    decode(ctx);
  } catch { /* no sound */ }
}
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') stale = true; else void ctx?.resume().catch(() => {}); });
  addEventListener('pageshow', e => { if (e.persisted) stale = true; });
  for (const t of ['touchend', 'click', 'keydown']) addEventListener(t, () => { if (stale || (ctx && ctx.state !== 'running')) unlock(); }, { capture: true, passive: true });
}
function decode(c: AudioContext) {
  if (decodedBy === c || clips.size === NAMES.length) return; decodedBy = c;
  NAMES.forEach(async n => { if (clips.has(n)) return; const b = await file(n); if (b) try { clips.set(n, await c.decodeAudioData(b.slice(0))); } catch { /* the stand-in plays */ } });
}
/** Plays a recording. Says whether it could. */
function clip(name: string, at = 0, vol = 1) {
  const b = clips.get(name); if (!ctx || !b) return false;
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g).connect(ctx.destination); s.start(ctx.currentTime + at); return true;
}
let last = 0;
const other = () => { let i; do i = 1 + Math.floor(Math.random() * 6); while (i === last); return last = i; };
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
/** Just after a tap the sound may still be waking up; what is asked for then plays a moment later. */
const on = () => soundOn && !!ctx && (ctx.state === 'running' || performance.now() - waking < 600);
export const sfx = {
  card() { if (on() && !clip(`card${other()}`)) noise(0, 0.07, 2600, 0.5); },
  take() { if (on() && !clip('take')) { noise(0, 0.09, 1500, 0.4); noise(0.06, 0.09, 1900, 0.35); } },
  deal(n: number) { if (on()) for (let i = 0; i < n; i++) if (!clip(`deal${1 + i * 5 % 6}`, i * 0.065, 0.7)) noise(i * 0.07, 0.05, 3000, 0.3); },
  knock() { if (on() && !clip('knock')) for (const t of [0, 0.17]) { tone(t, 190, 70, 0.13, 0.8); noise(t, 0.04, 700, 0.8); } },
  /** The card that clears the table, slapped down. */
  slap() { if (on() && !clip('slap')) noise(0, 0.07, 2600, 0.5); },
  /** The table swept clean, then the chime. */
  scopa() { if (on()) { clip('sweep'); chime(0.12); } },
  chime() { if (on()) chime(0); },
  /** Says whether it is heard, so that the deal can wait for it. */
  shuffle() { return on() && clip('shuffle'); },
};
function chime(at: number) { [523, 659, 784].forEach((f, i) => tone(at + i * 0.09, f, f, 0.35, 0.16, 'triangle')); }
