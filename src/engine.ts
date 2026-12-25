// The rules of Cirulla. No drawing here: every function takes a state and changes it, so it can be tested and simulated.
export type Suit = 'd' | 'c' | 's' | 'b'; // diamonds/coins, hearts/cups, spades/swords, clubs/batons
/** A card is a number 0-39: suit index * 10 + (rank - 1). Rank 8 jack, 9 knight or queen, 10 king. */
export type Card = number;
export const SUITS: Suit[] = ['d', 'c', 's', 'b'];
export const rank = (c: Card) => (c % 10) + 1;
export const suitIx = (c: Card) => Math.floor(c / 10);
export const isDiamond = (c: Card) => c < 10;
export const cardId = (c: Card) => `${SUITS[suitIx(c)]}${rank(c)}`;
export const card = (id: string): Card => SUITS.indexOf(id[0] as Suit) * 10 + Number(id.slice(1)) - 1;
export const SETTEBELLO = card('d7');
export const MATTA = card('c7');

export interface Rules {
  target: number;          // 51 is standard
  stackKnocks: boolean;    // three equal cards that also total 9 or less score 13 instead of 10
  piccolaTo7: boolean;     // the small run counts up to the 7 (7 points) instead of stopping at the 6
}
export const DEFAULT_RULES: Rules = { target: 51, stackKnocks: false, piccolaTo7: false };

/** `mattas` lists the values the matta may be declared as; empty when the hand has no matta. */
export interface Knock { kind: 'barsega' | 'decino'; points: number; mattas: number[] }
/** A deal thrown in for two or more aces on the table. Kept only so that it can be shown. */
export type Misdeal = Pick<State, 'hands' | 'table' | 'stock'>;
export interface State {
  misdeals?: Misdeal[];
  n: 2 | 4; rules: Rules;
  dealer: number; turn: number;
  stock: Card[]; hands: Card[][]; table: Card[];
  piles: Card[][];         // one per side
  scope: number[];         // one per side: sweeps, knocks and dealer bonuses this hand
  knocks: number[];        // one per side: how many of those points came from knocking
  shown: boolean[];        // seats whose cards are face up after a knock
  canKnock: boolean[];     // seats still waiting for their first turn of this deal
  matta: number;           // value declared for the matta when knocking; it keeps it while in play. 0 when undeclared (a plain 7)
  lastTaker: number;       // seat, or -1
  totals: number[];        // match score per side
  handNo: number;
  phase: 'play' | 'handOver' | 'gameOver';
}
export const sideOf = (s: { n: number }, seat: number) => (s.n === 2 ? seat : seat % 2);
export const nextSeat = (s: { n: number }, seat: number) => (seat + 1) % s.n; // seat 1 sits on your right: play runs anticlockwise
/** What a card is worth in play: its rank, except for a declared matta. */
export const value = (c: Card, matta = 0) => (c === MATTA && matta ? matta : rank(c));
const sum = (cs: Card[]) => cs.reduce((a, c) => a + rank(c), 0);

export function shuffled(rng: () => number): Card[] {
  const d = Array.from({ length: 40 }, (_, i) => i);
  for (let i = 39; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [d[i], d[j]] = [d[j]!, d[i]!]; }
  return d;
}

/** 0, 1 or 2 sweeps for the dealer when the four opening cards make 15 or 30; the matta may stand for any value here. */
export function openingBonus(table: Card[]): 0 | 1 | 2 {
  const t = sum(table);
  if (t === 30) return 2;
  if (t === 15) return 1;
  if (table.includes(MATTA)) {
    const rest = t - 7;
    if (30 - rest >= 1 && 30 - rest <= 10) return 2;
    if (15 - rest >= 1 && 15 - rest <= 10) return 1;
  }
  return 0;
}

export function knockFor(hand: Card[], rules: Rules): Knock | null {
  if (hand.length !== 3) return null;
  const wild = hand.includes(MATTA);
  const others = wild ? hand.filter(c => c !== MATTA) : hand;
  const v = others.map(rank);
  const equal = v.every(x => x === v[0]);
  const low = v.reduce((a, b) => a + b, 0) + (wild ? 1 : 0) <= 9;
  if (equal) {
    const both = v[0]! * 3 <= 9;
    return { kind: 'decino', points: rules.stackKnocks && both ? 13 : 10, mattas: wild ? [v[0]!] : [] };
  }
  if (!low) return null;
  const room = 9 - v.reduce((a, b) => a + b, 0);
  return { kind: 'barsega', points: 3, mattas: wild ? Array.from({ length: room }, (_, i) => i + 1) : [] };
}

/** Every set of table cards that `c` may take. Sorted with the biggest first. */
export function captures(table: Card[], c: Card, matta = 0): Card[][] {
  if (!table.length) return [];
  const v = value(c, matta);
  if (v === 1 && !table.some(t => value(t, matta) === 1)) return [table.slice()];
  const out: Card[][] = [];
  const n = table.length;
  for (let m = 1; m < 1 << n; m++) {
    let t = 0;
    for (let i = 0; i < n; i++) if (m >> i & 1) t += value(table[i]!, matta);
    if (t === v || t + v === 15) out.push(table.filter((_, i) => m >> i & 1));
  }
  return out.sort((a, b) => b.length - a.length);
}

export function newMatch(n: 2 | 4, rules: Rules, rng: () => number, dealer = Math.floor(rng() * n)): State {
  const s: State = {
    n, rules: { ...rules }, dealer, turn: 0, stock: [], hands: [], table: [], piles: [[], []], scope: [0, 0], knocks: [0, 0],
    shown: [], canKnock: [], matta: 0, lastTaker: -1, totals: [0, 0], handNo: 0, phase: 'play',
  };
  startHand(s, rng);
  return s;
}

/** Shuffles and deals. Returns how many times the cards were thrown in for two or more aces on the table. */
export function startHand(s: State, rng: () => number): number {
  s.misdeals = [];
  s.handNo++; s.piles = [[], []]; s.scope = [0, 0]; s.knocks = [0, 0]; s.matta = 0; s.lastTaker = -1; s.phase = 'play';
  for (;;) {
    s.stock = shuffled(rng);
    dealThree(s);
    s.table = s.stock.splice(0, 4);
    if (s.table.filter(c => rank(c) === 1).length < 2) break;
    s.misdeals.push({ hands: s.hands, table: s.table, stock: s.stock });
  }
  return s.misdeals.length;
}

export function dealThree(s: State) {
  s.hands = Array.from({ length: s.n }, () => []);
  for (let i = 1; i <= s.n; i++) s.hands[(s.dealer + i) % s.n] = s.stock.splice(0, 3);
  s.shown = Array(s.n).fill(false); s.canKnock = Array(s.n).fill(true);
  s.turn = nextSeat(s, s.dealer);
}

/** Pays the dealer for an opening table of 15 or 30. */
export function takeOpening(s: State): 0 | 1 | 2 {
  const b = openingBonus(s.table);
  if (b) {
    const side = sideOf(s, s.dealer);
    s.scope[side]! += b; s.piles[side]!.push(...s.table); s.table = []; s.lastTaker = s.dealer;
  }
  return b;
}

/** `matta` is the value declared for the matta; without one, the lowest allowed. */
export function knock(s: State, seat: number, matta?: number): Knock | null {
  if (seat !== s.turn || !s.canKnock[seat]) return null;
  const k = knockFor(s.hands[seat]!, s.rules);
  if (!k) return null;
  if (k.mattas.length) {
    if (matta !== undefined && !k.mattas.includes(matta)) throw new Error('illegal matta value');
    s.matta = matta ?? k.mattas[0]!;
  }
  s.scope[sideOf(s, seat)]! += k.points; s.knocks[sideOf(s, seat)]! += k.points; s.shown[seat] = true; s.canKnock[seat] = false;
  return k;
}

export interface Played { seat: number; card: Card; taken: Card[]; scopa: boolean; lastCard: boolean; swept: Card[]; sweptTo: number; dealt: boolean; cappotto: number }
/** Plays a card for the seat whose turn it is. `take` must be one of captures(), or empty when nothing can be taken. */
export function play(s: State, c: Card, take: Card[] = []): Played {
  const seat = s.turn, side = sideOf(s, seat), hand = s.hands[seat]!;
  if (s.phase !== 'play' || !hand.includes(c)) throw new Error('not your card');
  const opts = captures(s.table, c, s.matta);
  const key = (x: Card[]) => x.slice().sort((a, b) => a - b).join();
  if (opts.length ? !opts.some(o => key(o) === key(take)) : take.length) throw new Error('illegal capture');
  hand.splice(hand.indexOf(c), 1); s.canKnock[seat] = false;
  const lastCard = !s.stock.length && s.hands.every(h => !h.length);
  let scopa = false;
  if (take.length) {
    s.table = s.table.filter(t => !take.includes(t)); s.piles[side]!.push(...take, c); s.lastTaker = seat;
    scopa = !s.table.length && !lastCard;
    if (scopa) s.scope[side]!++;
  } else s.table.push(c);
  const r: Played = { seat, card: c, taken: take, scopa, lastCard, swept: [], sweptTo: -1, dealt: false, cappotto: -1 };
  s.turn = nextSeat(s, seat);
  if (lastCard) {
    if (s.table.length && s.lastTaker >= 0) { r.swept = s.table; r.sweptTo = s.lastTaker; s.piles[sideOf(s, s.lastTaker)]!.push(...s.table); s.table = []; }
    s.phase = 'handOver';
  }
  const capp = [0, 1].find(p => s.piles[p]!.filter(isDiamond).length === 10);
  if (capp !== undefined) { r.cappotto = capp; s.phase = 'handOver'; }
  if (s.phase === 'play' && s.hands.every(h => !h.length)) { dealThree(s); r.dealt = true; }
  return r;
}

export const PRIMIERA = [0, 16, 12, 13, 14, 15, 18, 21, 10, 10, 10];
/** The strongest card in each suit, or null where the suit is missing. */
export const bestFour = (pile: Card[]) => [0, 1, 2, 3].map(i => pile.filter(c => suitIx(c) === i).sort((a, b) => PRIMIERA[rank(b)]! - PRIMIERA[rank(a)]!)[0] ?? null);
export function primiera(pile: Card[]): number | null {
  let t = 0;
  for (let i = 0; i < 4; i++) {
    const best = Math.max(0, ...pile.filter(c => suitIx(c) === i).map(c => PRIMIERA[rank(c)]!));
    if (!best) return null;
    t += best;
  }
  return t;
}
export function piccola(pile: Card[], rules: Rules): number {
  let k = 0;
  while (k < (rules.piccolaTo7 ? 7 : 6) && pile.includes(k)) k++;
  return k >= 3 ? k : 0;
}
export const grande = (pile: Card[]) => ([7, 8, 9].every(c => pile.includes(c)) ? 5 : 0);

export interface SideScore { scope: number; knocks: number; cards: number; cardsPt: number; diamonds: number; diamondsPt: number; settebello: number; primiera: number | null; primieraPt: number; piccola: number; grande: number; total: number; cappotto: boolean }
export function scoreHand(s: State): [SideScore, SideScore] {
  const prim = s.piles.map(primiera);
  const one = (p: 0 | 1): SideScore => {
    const mine = s.piles[p]!, q = 1 - p, dia = mine.filter(isDiamond).length;
    const a = prim[p] ?? null, b = prim[q] ?? null;
    const r = {
      scope: s.scope[p]! - s.knocks[p]!, knocks: s.knocks[p]!, cards: mine.length, cardsPt: mine.length > 20 ? 1 : 0, diamonds: dia, diamondsPt: dia > 5 ? 1 : 0,
      settebello: mine.includes(SETTEBELLO) ? 1 : 0, primiera: a, primieraPt: a !== null && (b === null || a > b) ? 1 : 0,
      piccola: piccola(mine, s.rules), grande: grande(mine), total: 0, cappotto: dia === 10,
    };
    r.total = r.scope + r.knocks + r.cardsPt + r.diamondsPt + r.settebello + r.primieraPt + r.piccola + r.grande;
    return r;
  };
  return [one(0), one(1)];
}

/** Adds the hand to the match. Returns the winning side, or -1 when another hand is needed. */
export function finishHand(s: State): number {
  const sc = scoreHand(s);
  s.totals[0]! += sc[0].total; s.totals[1]! += sc[1].total;
  s.dealer = nextSeat(s, s.dealer);
  let w = sc[0].cappotto ? 0 : sc[1].cappotto ? 1 : -1;
  if (w < 0 && Math.max(...s.totals) >= s.rules.target && s.totals[0] !== s.totals[1]) w = s.totals[0]! > s.totals[1]! ? 0 : 1;
  s.phase = w >= 0 ? 'gameOver' : 'handOver';
  return w;
}

export const clone = (s: State): State => ({
  ...s, stock: s.stock.slice(), hands: s.hands.map(h => h.slice()), table: s.table.slice(), piles: s.piles.map(p => p.slice()),
  scope: s.scope.slice(), knocks: s.knocks.slice(), shown: s.shown.slice(), canKnock: s.canKnock.slice(), totals: s.totals.slice(),
});
