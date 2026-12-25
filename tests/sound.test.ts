import { expect, test } from 'vitest';
import { slap, sweep } from '../src/sound';
test('the broom makes two strokes, stays in range and ends quietly', () => {
  const r = 44100, d = sweep(r), rms = (a: number, b: number) => Math.sqrt(d.slice(a * r, b * r).reduce((s, v) => s + v * v, 0) / ((b - a) * r));
  expect(d.length / r).toBeCloseTo(0.8, 2); expect(d.every(v => Number.isFinite(v) && Math.abs(v) <= 1)).toBe(true);
  expect(rms(0.07, 0.15)).toBeGreaterThan(rms(0.31, 0.36) * 2); expect(rms(0.45, 0.55)).toBeGreaterThan(rms(0.31, 0.36) * 2); expect(rms(0.77, 0.8)).toBeLessThan(0.02);
});
test('a played card is one short hit that dies away', () => {
  const r = 44100, d = slap(r), rms = (a: number, b: number) => Math.sqrt(d.slice(a * r, b * r).reduce((s, v) => s + v * v, 0) / ((b - a) * r));
  expect(d.every(v => Number.isFinite(v) && Math.abs(v) <= 1)).toBe(true); expect(rms(0, 0.02)).toBeGreaterThan(rms(0.06, 0.1) * 4); expect(rms(0.15, 0.16)).toBeLessThan(0.02);
});
