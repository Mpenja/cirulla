import { describe, expect, test } from 'vitest';
import { DEFAULT_RULES as R, SETTEBELLO, captures, card, cardId, finishHand, knock, knockFor, newMatch, openingBonus, piccola, play, primiera, scoreHand, startHand, takeOpening, type State } from '../src/engine';
import { choose, guessHidden, moves } from '../src/ai';
const cs = (s: string) => s.split(' ').filter(Boolean).map(card);
const ids = (o: number[][]) => o.map(x => x.map(cardId).sort().join('+')).sort();
export const rng = (seed: number) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const at = (o: Partial<State>): State => ({ ...newMatch(2, R, rng(1), 1), turn: 0, stock: cs('d2 d3 d4 d5 d6 c2'), ...o });

describe('captures', () => {
  test('equal card, sum, and fifteen', () => {
    expect(ids(captures(cs('d5 c2 s3 b10'), card('b5')))).toEqual(['b10', 'c2+d5+s3', 'c2+s3', 'd5']);
    expect(ids(captures(cs('d4 c4'), card('s7')))).toEqual(['c4+d4'].sort());
  });
  test('an ace sweeps a table with no ace', () => expect(ids(captures(cs('d5 c2 s10'), card('b1')))).toEqual(['c2+d5+s10']));
  test('with an ace on the table it takes that ace or a fifteen', () => expect(ids(captures(cs('d1 c10 s4 b2'), card('b1')))).toEqual(['c10+s4', 'd1']));
  test('an ace on an empty table stays there', () => expect(captures([], card('b1'))).toEqual([]));
  test('nothing to take', () => expect(captures(cs('d2'), card('s9'))).toEqual([]));
});
describe('opening table', () => {
  test('15 and 30', () => { expect(openingBonus(cs('d2 c3 s4 b6'))).toBe(1); expect(openingBonus(cs('d10 c9 s8 b3'))).toBe(2); expect(openingBonus(cs('d2 c2 s2 b2'))).toBe(0); });
  test('the matta fills the gap', () => { expect(openingBonus(cs('c7 d2 s3 b4'))).toBe(1); expect(openingBonus(cs('c7 d10 s9 b5'))).toBe(2); expect(openingBonus(cs('c7 d10 s5 b2'))).toBe(0); });
  test('goes to the dealer', () => { const s = at({ table: cs('d10 c9 s8 b3'), dealer: 1 }); takeOpening(s); expect(s.scope).toEqual([0, 2]); expect(s.table).toEqual([]); });
});
describe('knocking', () => {
  test('9 or less is 3, three alike is 10', () => {
    expect(knockFor(cs('d2 c3 s4'), R)?.points).toBe(3); expect(knockFor(cs('d2 c3 s5'), R)).toBeNull();
    expect(knockFor(cs('d10 c10 s10'), R)?.points).toBe(10); expect(knockFor(cs('d3 c3 s3'), R)?.points).toBe(10);
    expect(knockFor(cs('d3 c3 s3'), { ...R, stackKnocks: true })?.points).toBe(13);
  });
  test('the matta is wild', () => {
    expect(knockFor(cs('c7 d4 s4'), R)).toEqual({ kind: 'decino', points: 10, mattas: [4] });
    expect(knockFor(cs('c7 d6 s2'), R)).toEqual({ kind: 'barsega', points: 3, mattas: [1] }); expect(knockFor(cs('c7 d6 s3'), R)).toBeNull();
  });
  test('only before your first card of the deal', () => {
    const s = at({ hands: [cs('d1 c2 s3'), cs('b8 b9 b10')], table: cs('s10') });
    play(s, card('c2')); play(s, card('b8')); expect(knock(s, 0)).toBeNull();
  });
});
describe('a declared matta', () => {
  const s0 = (table: string) => at({ hands: [cs('c7 d2 s3'), cs('b8 b9 b10')], table: cs(table) });
  test('may be any value that keeps the hand at 9 or less', () => expect(knockFor(cs('c7 d2 s3'), R)?.mattas).toEqual([1, 2, 3, 4]));
  test('declared an ace, it sweeps the table', () => { const s = s0('d10 s4'); knock(s, 0, 1); expect(play(s, card('c7'), cs('d10 s4')).scopa).toBe(true); });
  test('declared a 4, it takes a 4 or makes 15, not a 7', () => { const s = s0('d4 s7 b10 c1'); knock(s, 0, 4); expect(ids(captures(s.table, card('c7'), s.matta))).toEqual(['b10+c1', 'd4', 'd4+s7']); });
  test('keeps its value on the table for everyone', () => {
    const s = s0('d10'); knock(s, 0, 4); play(s, card('c7')); s.hands[1] = cs('b4 b9 b10');
    expect(ids(captures(s.table, card('b4'), s.matta))).toContain('c7');
  });
  test('is a 7 again when counting primiera, and a plain 7 if you do not knock', () => {
    expect(primiera(cs('c7 d7 s7 b7'))).toBe(84); expect(ids(captures(cs('d7'), card('c7'), 0))).toEqual(['d7']);
  });
  test('cannot be declared too high', () => expect(() => knock(s0('d10'), 0, 5)).toThrow());
});
describe('play', () => {
  test('clearing the table is a scopa', () => { const s = at({ hands: [cs('s5 s9 s10'), cs('b8 b9 b10')], table: cs('d10') }); expect(play(s, card('s5'), cs('d10')).scopa).toBe(true); expect(s.scope[0]).toBe(1); });
  test('a capture cannot be skipped', () => { const s = at({ hands: [cs('s5'), cs('b8')], table: cs('d10') }); expect(() => play(s, card('s5'))).toThrow(); });
  test('the last card is never a scopa, and leftovers go to the last taker', () => {
    const s = at({ stock: [], hands: [cs('s5'), []], table: cs('d5') }); s.piles = [[], []];
    expect(play(s, card('s5'), cs('d5')).scopa).toBe(false); expect(s.phase).toBe('handOver');
    const t = at({ stock: [], hands: [cs('s9'), []], table: cs('d2'), lastTaker: 1 }); t.piles = [[], []];
    play(t, card('s9')); expect(t.piles[1]!.length).toBe(2);
  });
});
describe('scoring', () => {
  test('piccola and grande', () => {
    expect(piccola(cs('d1 d2'), R)).toBe(0); expect(piccola(cs('d1 d2 d3 d5'), R)).toBe(3); expect(piccola(cs('d1 d2 d3 d4 d5 d6 d7'), R)).toBe(6);
    expect(piccola(cs('d1 d2 d3 d4 d5 d6 d7'), { ...R, piccolaTo7: true })).toBe(7);
  });
  test('primiera needs every suit', () => { expect(primiera(cs('d7 c7 s7 b7'))).toBe(84); expect(primiera(cs('d7 c7 s7'))).toBeNull(); });
  test('a whole hand adds up', () => {
    const s = at({ scope: [3, 1] }); s.piles = [cs('d1 d2 d3 d7 d8 d9 d10 c7 s7 b7'), cs('d4 d5 d6 c1 s1 b1')];
    const [a, b] = scoreHand(s);
    expect(a.total).toBe(3 + 1 + 1 + 1 + 3 + 5); expect(b.total).toBe(1);
  });
  test('knocks are counted apart from sweeps, and once only', () => {
    const s = at({ hands: [cs('d1 c2 s3'), cs('b8 b9 b10')], table: cs('s10') }); knock(s, 0); s.scope[0]! += 2; s.piles = [[], []];
    const [a] = scoreHand(s); expect([a.knocks, a.scope, a.total]).toEqual([3, 2, 5]);
  });
  test('all the diamonds wins at once', () => {
    const s = at({ hands: [cs('d10 s2 s3'), cs('b8 b9 b10')], table: cs('s10 c4') }); s.piles = [cs('d1 d2 d3 d4 d5 d6 d7 d8 d9'), []];
    expect(play(s, card('d10'), cs('s10')).cappotto).toBe(0); expect(finishHand(s)).toBe(0); expect(s.phase).toBe('gameOver');
  });
  test('a tie at 51 plays on', () => { const s = at({ totals: [60, 60] }); s.piles = [[], []]; s.scope = [0, 0]; expect(finishHand(s)).toBe(-1); });
});
describe('whole matches', () => {
  for (const n of [2, 4] as const) test(`${n} players: 40 cards always accounted for`, () => {
    const r = rng(7 + n);
    for (let g = 0; g < 60; g++) {
      const s = newMatch(n, R, r);
      for (let h = 0; ; h++) {
        expect(h).toBeLessThan(80); takeOpening(s);
        while (s.phase === 'play') {
          const all = [...s.stock, ...s.table, ...s.hands.flat(), ...s.piles.flat()];
          expect(new Set(all).size).toBe(40);
          knock(s, s.turn); const m = choose(s, 'easy', r); play(s, m.card, m.take);
        }
        if (finishHand(s) >= 0) break;
        startHand(s, r);
      }
    }
  });
  test('the hard player beats the easy one and never needs hidden cards', () => {
    const r = rng(5); let diff = 0;
    for (let g = 0; g < 60; g++) {
      const s = newMatch(2, R, r, g % 2); takeOpening(s);
      while (s.phase === 'play') { knock(s, s.turn); const m = choose(s, s.turn ? 'hard' : 'easy', r, 16); play(s, m.card, m.take); }
      const [a, b] = scoreHand(s); diff += b.total - a.total;
    }
    console.log('hard minus easy per hand', diff / 60); expect(diff).toBeGreaterThan(0);
    const s = newMatch(2, R, r), g = guessHidden(s, 0, r);
    expect(g.hands[0]).toEqual(s.hands[0]); expect([...g.stock, ...g.hands.flat(), ...g.table].length).toBe(40); expect(moves(s).length).toBeGreaterThan(0); expect(SETTEBELLO).toBe(6);
  });
});

test('a deal with two or more aces on the table is thrown in, remembered, and dealt again by the same dealer', () => {
  let seed = 7; const rng = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  let thrown = 0; const aces = (t: number[]) => t.filter(c => c % 10 === 0).length;
  for (let i = 0; i < 3000; i++) {
    const s = newMatch(2, R, rng, i % 2); expect(s.dealer).toBe(i % 2); expect(aces(s.table)).toBeLessThan(2);
    for (const d of s.misdeals!) { thrown++; expect(aces(d.table)).toBeGreaterThan(1); expect(new Set([...d.table, ...d.stock, ...d.hands.flat()]).size).toBe(40); }
  }
  expect(thrown / 3000).toBeGreaterThan(0.03); expect(thrown / 3000).toBeLessThan(0.06); // about one in 23
});
