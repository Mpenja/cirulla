import { expect, test } from 'vitest';
import { DEFAULT_RULES as R, MATTA, card, knockFor, rank } from '../src/engine';
test('two 2s and a 7 only knock when the 7 is the matta', () => {
  for (const s of ['d7', 's7', 'b7']) expect(knockFor([card('d2'), card('s2'), card(s)], R)).toBeNull();
  expect(knockFor([card('d2'), card('s2'), card('c7')], R)).toEqual({ kind: 'decino', points: 10, mattas: [2] });
});
test('every possible hand agrees with trying all ten matta values', () => {
  let n = 0;
  for (let a = 0; a < 40; a++) for (let b = a + 1; b < 40; b++) for (let c = b + 1; c < 40; c++) {
    const h = [a, b, c]; let want = 0;
    for (const v of h.includes(MATTA) ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] : [0]) {
      const r = h.map(x => (x === MATTA ? v : rank(x)));
      if (r[0] === r[1] && r[1] === r[2]) want = 10; else if (r[0]! + r[1]! + r[2]! <= 9) want = Math.max(want, 3);
    }
    expect(knockFor(h, R)?.points ?? 0).toBe(want); n++;
  }
  expect(n).toBe(9880);
});
