// The computer players. They only ever use what a person in that seat could see.
import { type Card, type State, captures, clone, isDiamond, knock, knockFor, play, rank, scoreHand, sideOf, value, MATTA, SETTEBELLO, PRIMIERA } from './engine';
export interface Move { card: Card; take: Card[] }
export type Level = 'easy' | 'hard';

const worth = (c: Card) => 0.05 + (isDiamond(c) ? 0.22 : 0) + (c === SETTEBELLO ? 1 : 0) + (isDiamond(c) && rank(c) <= 3 ? 0.45 : 0)
  + (isDiamond(c) && rank(c) >= 8 ? 0.5 : 0) + (PRIMIERA[rank(c)]! >= 16 ? 0.12 : 0) + (c === MATTA ? 0.05 : 0);

export function moves(s: State, seat = s.turn): Move[] {
  return s.hands[seat]!.flatMap(c => { const o = captures(s.table, c, s.matta); return o.length ? o.map(take => ({ card: c, take })) : [{ card: c, take: [] }]; });
}
/** Quick judgement of one move from the open cards only. */
export function quick(s: State, m: Move): number {
  const left = m.take.length ? s.table.filter(c => !m.take.includes(c)) : [...s.table, m.card];
  let v = m.take.length ? worth(m.card) + m.take.reduce((a, c) => a + worth(c), 0) : -worth(m.card);
  if (m.take.length && !left.length) return v + 1;
  const t = left.reduce((a, c) => a + value(c, s.matta), 0), aces = left.some(c => value(c, s.matta) === 1);
  let sweeps = aces ? 0 : 1; // any ace sweeps a table without aces
  if (t <= 10) sweeps++;
  if (t >= 5 && t <= 14 && 15 - t !== t) sweeps++;
  v -= sweeps * 0.22;
  return v;
}
function best(s: State, rng: () => number, noise: number): Move {
  let b: Move | undefined, bv = -1e9;
  for (const m of moves(s)) { const v = quick(s, m) + rng() * noise; if (v > bv) { bv = v; b = m; } }
  return b!;
}
/** Deals the unseen cards at random among the hidden hands and the stock. */
export function guessHidden(s: State, seat: number, rng: () => number): State {
  const g = clone(s), pool: Card[] = g.stock.slice();
  g.hands.forEach((h, i) => { if (i !== seat && !g.shown[i]) pool.push(...h); });
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [pool[i], pool[j]] = [pool[j]!, pool[i]!]; }
  g.hands = g.hands.map((h, i) => (i !== seat && !g.shown[i] ? pool.splice(0, h.length) : h));
  g.stock = pool;
  return g;
}
export function choose(s: State, level: Level, rng: () => number = Math.random, samples = 36): Move {
  const ms = moves(s);
  if (ms.length === 1) return ms[0]!;
  if (level === 'easy') return best(s, rng, 0.9);
  const seat = s.turn, side = sideOf(s, seat), tot = ms.map(m => quick(s, m) * 0.1);
  for (let k = 0; k < samples; k++) {
    const g = guessHidden(s, seat, rng);
    ms.forEach((m, i) => {
      const r = clone(g);
      play(r, m.card, m.take);
      while (r.phase === 'play') { knock(r, r.turn); const b = best(r, rng, 0.05); play(r, b.card, b.take); }
      const sc = scoreHand(r);
      tot[i]! += (sc[side]!.total + (sc[side]!.cappotto ? 40 : 0) - sc[1 - side]!.total - (sc[1 - side]!.cappotto ? 40 : 0)) / samples;
    });
  }
  return ms[tot.indexOf(Math.max(...tot))]!;
}
/** The matta value a computer player declares when knocking: the one that gives it the best next card. */
export function declareMatta(s: State): number | undefined {
  const k = knockFor(s.hands[s.turn]!, s.rules);
  if (!k?.mattas.length) return undefined;
  let b = k.mattas[0]!, bv = -1e9;
  for (const v of k.mattas) { const g = { ...s, matta: v }, q = Math.max(...moves(g).map(x => quick(g, x))); if (q > bv) { bv = q; b = v; } }
  return b;
}
