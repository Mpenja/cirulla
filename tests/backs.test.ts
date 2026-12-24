import { existsSync } from 'node:fs';
import { expect, test } from 'vitest';
import { BACKS, backFor } from '../src/backs';
import { DECKS } from '../src/decks';
test('every deck has six backs, all different, and every picture exists', () => {
  const all = DECKS.flatMap(d => { expect(BACKS[d.id]?.length, d.id).toBe(6); return BACKS[d.id]!.map(b => b.id); });
  expect(new Set(all).size).toBe(84); for (const id of all) expect(existsSync(`public/backs/${id}.webp`), id).toBe(true);
});
test('a deck keeps its own back and ignores one from elsewhere', () => {
  expect(backFor({ genovesi: 'risseu' }, 'genovesi')).toBe('risseu'); expect(backFor({ genovesi: 'pizza' }, 'genovesi')).toBe('lanterna'); expect(backFor({}, 'napoletane')).toBe('vesuvio');
});
