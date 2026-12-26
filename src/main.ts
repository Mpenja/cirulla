import { TABLES, tableById, tableUrl, type TableId } from './tables';
import '@fontsource/bodoni-moda/600.css'; import '@fontsource/bodoni-moda/600-italic.css'; import '@fontsource/bodoni-moda/700-italic.css';
import '@fontsource/playfair-display/cyrillic-600.css'; import '@fontsource/playfair-display/cyrillic-700-italic.css';
import '@fontsource/noto-nastaliq-urdu/arabic-400.css'; import '@fontsource/noto-nastaliq-urdu/arabic-700.css';
import '@fontsource/playfair-display/latin-600.css'; import '@fontsource/playfair-display/vietnamese-600.css';
import '@fontsource/molle/latin-400-italic.css';
import './style.css';
import { choose, declareMatta, type Level } from './ai';
import { DEFAULT_RULES, MATTA, PRIMIERA, SETTEBELLO, bestFour, captures, card, cardId, finishHand, knock, knockFor, newMatch, openingBonus, play, rank, scoreHand, sideOf, startHand, takeOpening, value, type Card, type Knock, type Rules, type SideScore, type State } from './engine';
import { BACKS, backFor, backUrl } from './backs';
import { ENDING_MS, drop, lanterna } from './ending';
import { DECKS, cardUrl, deckById, type Deck } from './decks';
import { LANGS, RTL, cardText, digits, first, list, loadLang, rankName, setSuits, t } from './i18n';
import { setSound, sfx, unlock } from './sound';
import { BUILT, check, keepFresh, renew, wasAtTable } from './update';

interface Settings { lang: string; deck: string; backs: Record<string, string>; level: Level; n: 2 | 4; rules: Rules; sound: boolean; table: TableId; fast: boolean }
interface Saved { s: State; opening: boolean; result: { sc: [SideScore, SideScore]; winner: number } | null; level: Level }
const load = <T,>(k: string): T | null => { try { return JSON.parse(localStorage.getItem(k) ?? 'null') as T; } catch { return null; } };
const store = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: play on without saving */ } };
const got = load<Partial<Settings>>('cirulla:settings') ?? {};
const set: Settings = { lang: 'en-US', deck: 'genovesi', backs: {}, level: 'hard', n: 2, sound: true, table: 'verde', fast: false, ...got, rules: { ...DEFAULT_RULES, ...got.rules } };
const app = document.getElementById('app')!;
let game: Saved | null = load<Saved>('cirulla:game');
if (game) { game.s.matta ??= 0; game.s.knocks ??= [0, 0]; game.result?.sc.forEach(x => { x.knocks ??= 0; }); } // games saved by older versions
let run = 0;            // changes whenever the table is left, so old animations stop
let screen: 'home' | 'table' = 'home';
const apply = () => {
  const tb = tableById(set.table), root = document.documentElement; set.table = root.dataset.table = tb.id; setSuits(deckById(set.deck).french);
  root.style.setProperty('--felt2', tb.edge); root.style.setProperty('--cloth', `url("${tableUrl(tb.id)}")`);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', tb.edge);
  setSound(set.sound); store('cirulla:settings', set);
};
const save = () => store('cirulla:game', game);
const NAMES = (n: number) => [t('you'), ...list('names')].slice(0, n);
const cardName = (d: Deck, id: string) => cardText(id, d.french);

type Kid = Node | string | null | false;
function h(tag: string, props: Record<string, unknown> = {}, ...kids: Kid[]): HTMLElement {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'on') e.addEventListener('click', v as () => void);
    else if (k === 'class') e.className = String(v);
    else if (v !== undefined && v !== false) e.setAttribute(k, String(v));
  }
  for (const k of kids) if (k) e.append(k);
  return e;
}
const wait = (ms: number) => new Promise<void>(r => setTimeout(r, set.fast ? ms * 0.5 : ms));
const img = (id: string, deck = set.deck) => h('img', { src: cardUrl(deck, id), alt: first(cardName(deckById(deck), id)), draggable: 'false' });

// ───────── home ─────────
const PIPS = {
  d: 'M12 2Q15 8 20 12Q15 16 12 22Q9 16 4 12Q9 8 12 2Z',
  c: 'M12 21C5 15 3 12 3 8.4C3 5.4 5.2 3.4 7.7 3.4C9.6 3.4 11.2 4.5 12 6.2C12.8 4.5 14.4 3.4 16.3 3.4C18.8 3.4 21 5.4 21 8.4C21 12 19 15 12 21Z',
};
const ICONS = {
  decks: '<rect x="3.5" y="6" width="10" height="14" rx="1.6" transform="rotate(-10 8 13)"/><rect x="10" y="4.5" width="10" height="14" rx="1.6" transform="rotate(8 15 12)" fill="var(--tile)"/>',
  options: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
  rules: '<path d="M12 6.5C10 5 7 4.6 3.5 5v13c3.5-.4 6.500 0 8.500 1.500c2-1.500 5-1.900 8.500-1.500V5C17 4.600 14 5 12 6.500zM12 6.500v13"/>',
  credits: '<path d="M4 20c1-6 5-12 15-16c0 8-5 12-11 12M4 20l5-6"/>',
};
/** Inline drawing, only ever from the fixed strings in this file. */
function svg(box: string, inner: string, cls = ''): Element { const tp = document.createElement('template'); tp.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" class="${cls}" aria-hidden="true">${inner}</svg>`; return tp.content.firstElementChild!; }
/** CIRULLA in Cinzel Decorative, as shapes (tools/title.py): as text, Safari cuts the gold off the tail of the A. */
const WORD = 'M84.3 55.5Q84.7 58.1 84.7 61.1Q84.7 64 83.9 67.2Q81.4 77.2 72 81.1Q67.5 82.9 62.1 82.9Q47.2 82.9 39.2 76.5Q31.2 70 31.2 59Q31.2 48 39.5 41.4Q47.8 34.9 62.1 34.9Q72 34.9 79.1 37.9L78.4 50.5H77.8Q74.4 38.2 62.4 38.2Q54.4 38.2 50 43.6Q45.7 48.9 45.7 58.4Q45.7 67.9 50.2 73.7Q54.8 79.4 63.4 79.6Q72.8 79.6 78.3 73.5Q83.8 67.4 83.8 57.1Q83.8 56.3 83.8 55.5ZM115.5 81.3H116.3V82H92.6V81.3H93.5Q95.2 81.3 96.4 80.1Q97.6 78.9 97.7 77.2V39.1L92 39.3Q86.4 39.5 86 43.4Q86 43.6 86 43.8Q86 45.6 87.3 46.8Q88.5 47.9 90.4 47.9Q90.8 47.9 91.2 47.9V48.3Q89.8 49.1 88.4 49.1Q86.9 49.1 85.5 48.2Q82.7 46.6 82.7 43.3Q82.7 40.3 85.1 38.3Q87.5 36.3 92.5 36.1Q93.3 36 97.2 35.9Q101.1 35.7 104 35.7Q112.2 35.3 116.3 34.5L116.4 35.1Q112.7 35.7 111.8 38.3Q111.3 39.6 111.2 41.5V77.2Q111.2 78.9 112.5 80.1Q113.7 81.3 115.5 81.3ZM165.7 48.7Q165.7 52.3 163.8 55.3Q161.8 58.3 159.1 59.5Q156.3 60.7 153.6 60.7Q152.8 60.7 152.1 60.7Q156.2 61.5 159.7 65.8Q161.3 67.7 163.2 70.7Q165.2 73.8 166 74.9Q170 80.5 173.9 84.1Q182.4 91.8 195.6 92.6V93.2Q192 95.8 186.5 96.9Q183.3 97.6 180.1 97.6Q176.9 97.6 173.3 96.7Q169.8 95.7 166.3 93.9Q162.9 92 159.4 88.5Q155.8 85 153.6 81.4Q151.4 77.7 149.7 74.4Q148.1 71 146.6 67.8Q145.1 64.6 144.8 63.8Q142.8 59.9 141.3 59.4V58.8H142.4Q146.7 58.8 149.4 55.4Q151 53.5 151.3 51.4Q151.6 49.3 151.6 48.7Q151.6 43.8 148.6 41.5Q145.7 39.2 142 39.2H139.1V77.2Q139.1 78.9 140.4 80.1Q141.7 81.3 143.4 81.3H144.2V82H120.5V81.3H121.3Q123 81.3 124.3 80.2Q125.5 79 125.5 77.2V40.6Q125.5 38.2 123.4 37Q122.4 36.5 121.3 36.5H120.5V35.8H146.3Q156.1 35.8 161.2 39.2Q165.7 42.3 165.7 48.7ZM231.2 21.1Q232.1 21.1 233.1 21.2V21.9Q227.1 22.6 224.1 27.5Q221.1 32.4 221.1 40.4V65Q220.9 73.8 215.5 78.3Q210 82.9 199.3 82.9Q188.6 82.9 182.5 78.2Q176.4 73.4 176.4 65.5Q176.4 65.3 176.4 65.1V39.7Q176.4 38.3 175.3 37.4Q174.3 36.5 172.9 36.5H171.8V35.8H194.5V36.5H193.4Q191.4 36.5 190.4 38Q190 38.8 189.9 39.6V64.8Q189.9 71.7 193.4 75.6Q196.8 79.6 202.6 79.6Q202.6 79.6 202.7 79.6Q202.7 79.6 202.8 79.6Q208.2 79.6 211.8 75.9Q215.3 72.2 215.3 65.7V40.4Q215.3 32.2 220.1 26.4Q222.3 23.7 225.3 22.4Q228.3 21.1 231.2 21.1ZM284.7 90.8Q293 90.8 296.2 87.9L296.7 88.4Q293.8 94.7 288.4 97.7Q285 99.6 278.5 99.6Q277.8 99.6 276.2 99.5Q274.6 99.4 271 98.4Q267.4 97.4 264.9 96.6Q262.5 95.7 258.8 94Q254.2 91.8 250 89.6Q245.7 87.4 243.8 86.4Q241.8 85.4 239.7 84.5Q237.6 83.7 233.9 82.8Q230.2 82 226.4 82V81.3H227.3Q229.6 81.3 230.9 79.3Q231.4 78.4 231.5 77.2V40.6Q231.4 38.2 229.3 37Q228.4 36.5 227.3 36.5H226.4V35.8H250.1V36.5H249.5Q247.6 36.5 246.3 37.6Q245.1 38.8 245 40.6V79Q245 82.1 247.5 82.9Q273.1 90.8 284.7 90.8ZM314.1 90.8Q322.4 90.8 325.5 87.9L326.1 88.4Q323.2 94.7 317.7 97.7Q314.4 99.6 307.8 99.6Q307.2 99.6 305.6 99.5Q303.9 99.4 300.4 98.4Q296.8 97.4 294.3 96.6Q291.9 95.7 288.2 94Q283.6 91.8 279.3 89.6Q275.1 87.4 273.2 86.4Q271.2 85.4 269.1 84.5Q267 83.7 263.3 82.8Q259.6 82 255.8 82V81.3H256.6Q259 81.3 260.3 79.3Q260.8 78.4 260.8 77.2V40.6Q260.8 38.2 258.7 37Q257.7 36.5 256.6 36.5H255.8V35.8H279.5V36.5H278.9Q277 36.5 275.7 37.6Q274.4 38.8 274.4 40.6V79Q274.4 82.1 276.9 82.9Q302.4 90.8 314.1 90.8ZM347.7 93.3Q342.6 96.3 337.3 96.3Q332.1 96.3 327.3 94.3Q322.6 92.3 318.1 87.4Q313.6 82.5 310.7 75.4L308.9 71H294.8L292.1 77.2Q291.8 78 291.8 78.6Q291.8 79.1 292 79.7Q292.3 80.3 293 80.8Q293.8 81.3 294.6 81.3H295.2V82H280.5V81.3H281.1Q282.6 81.3 284.1 80.4Q285.6 79.6 286.6 77.8L300.1 48.2Q298.1 42.7 296.8 40.8Q295.5 39 294.6 38Q293.1 36.1 290.7 35.3Q289.8 34.9 288.5 34.9Q287.2 34.9 285.7 35.5L285.5 34.9Q290.8 31.8 295.6 31.8Q302.8 31.8 308.5 38.8Q311.4 42.4 313.7 47.5L324.3 71.8Q327.2 78.4 328.6 80.7Q330 83 331 84.6Q332.1 86.2 333.2 87.4Q334.2 88.6 335.5 89.7Q337.7 91.7 341 92.7Q342.4 93.2 344 93.2Q345.7 93.2 347.6 92.6ZM296.2 67.7H307.6L303.4 57.5Q302.9 56.3 302.2 54.1Z';
function title(): HTMLElement {
  const word = (dy: number, attr: string) => `<path transform="translate(0 ${dy})" d="${WORD}" ${attr}/>`;
  return h('h1', { class: 'mark', 'aria-label': 'Cirulla' }, svg('0 0 360 168', `
    <defs><linearGradient id="gold" gradientUnits="userSpaceOnUse" x1="0" y1="17.6" x2="0" y2="106.6"><stop offset=".15" stop-color="#fff3c9"/><stop offset=".6" stop-color="#e4b554"/><stop offset="1" stop-color="#b98327"/></linearGradient></defs>
    <g class="word">${word(6, 'fill="#06180f" opacity=".45"')}${word(2.5, 'fill="#4a1512"')}${word(0, 'fill="url(#gold)"')}</g>
    <g stroke="#3a2408" stroke-width="1.600" stroke-linejoin="round"><path d="M80 128L48 136L60 142L52 154L92 148zM280 128L312 136L300 142L308 154L268 148z" fill="#c08f2c"/><path d="M72 116H288V145H72z" fill="#f1cd68"/></g>
    <text class="motto" x="180" y="137" text-anchor="middle" fill="#3a2408">Ciapachinze!</text>`));
}

function home() {
  if (renew()) return;
  run++; screen = 'home'; app.replaceChildren();
  const fan = h('div', { class: 'fan' });
  (deckById(set.deck).french ? ['b8', 'c10', 'd7', 's9', 'd8'] : ['b1', 'd1', 'd7', 's1', 'c1']).forEach((id, i) => { const e = img(id); e.style.transform = `translateX(-50%) rotate(${(i - 2) * 16}deg)`; fan.append(e); });
  const live = game && game.s.phase !== 'gameOver';
  const start = () => { unlock(); game = { s: newMatch(set.n, set.rules, Math.random), opening: true, result: null, level: set.level }; save(); table(true); };
  app.append(h('div', { class: 'home' },
    h('div', {}, title(), fan),
    h('div', {},
      seg<2 | 4>(t('players'), [[t('v1'), 2], [t('v2'), 4]], set.n, v => { set.n = v; }),
      seg<Level>(t('computer'), [[t('easy'), 'easy'], [t('hard'), 'hard']], set.level, v => { set.level = v; }),
      live && plaque(t('continue'), t('score', { a: game!.s.totals[0], b: game!.s.totals[1] }), () => { unlock(); table(false); }),
      plaque(t('newGame'), '', start, !!live),
      h('nav', { class: 'tiles' }, tile(t('decks'), ICONS.decks, decks), tile(t('options'), ICONS.options, options), tile(t('howTo'), ICONS.rules, rules), tile(t('credits'), ICONS.credits, credits)))));
}
function plaque(text: string, note: string, on: () => void, quiet = false) {
  const pip = (d: string) => svg('0 0 24 24', `<path d="${d}" fill="currentColor"/>`, 'pip');
  const b = h('button', { class: `plaque${quiet ? ' quiet' : ''}`, on });
  b.append(pip(PIPS.d), h('span', {}, h('b', { class: 'serif' }, text), note ? h('small', {}, note) : null), pip(PIPS.c)); return b;
}
const tile = (text: string, icon: string, on: () => void) => { const b = h('button', { on, class: text.length > 10 ? 'long' : undefined }); b.append(svg('0 0 24 24', `<g fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round">${icon}</g>`), text); return b; };
function seg<T>(label: string, opts: [string, T][], cur: T, pick: (v: T) => void) {
  const box = h('div', { class: 'seg', role: 'group', 'aria-label': label });
  opts.forEach(([text, v]) => box.append(h('button', { 'aria-pressed': v === cur, on: () => { pick(v); apply(); [...box.children].forEach((c, i) => c.setAttribute('aria-pressed', String(opts[i]![1] === v))); } }, text)));
  return box;
}

// ───────── sheets ─────────
function sheet(title: string, ...kids: Kid[]) {
  const e = h('section', { class: 'sheet', role: 'dialog', 'aria-label': title }, h('header', {}, h('h1', { class: 'serif' }, title), h('button', { class: 'done', on: () => { e.remove(); if (screen === 'home') home(); } }, t('done'))), ...kids);
  app.append(e); return e;
}
const backImg = (id: string, aspect = 0.62) => { const i = h('img', { class: 'bkimg', src: backUrl(id), alt: '', loading: 'lazy', draggable: 'false' }); i.style.aspectRatio = String(aspect); return i; };
/** The six backs of one deck. Each deck remembers its own choice. */
function backPicker(deck: string) {
  const d = deckById(deck), box = h('div', { class: 'backs', role: 'group', 'aria-label': t('backsOf', { deck: d.name }) });
  const notes = list(`b.${deck}`);
  BACKS[deck]!.forEach((b, i) => box.append(h('button', { 'aria-pressed': backFor(set.backs, deck) === b.id, 'data-back': b.id, on: () => {
    set.backs[deck] = b.id; apply(); box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.back === b.id)));
  } }, backImg(b.id, d.aspect), h('b', {}, b.name), h('small', {}, notes[i]!))));
  requestAnimationFrame(() => { const on = box.querySelector<HTMLElement>('[aria-pressed=true]'); if (on) box.scrollLeft += on.getBoundingClientRect().left - box.getBoundingClientRect().left - 78; });
  return box;
}
const whereIs = (d: Deck) => list('where')[DECKS.indexOf(d)]!;
function allBacks() {
  const mine = [deckById(set.deck), ...DECKS.filter(d => d.id !== set.deck)];
  sheet(t('backs'), h('p', {}, t('backsIntro')),
    ...mine.flatMap(d => [h('h2', { class: 'serif' }, d.name, h('small', { class: 'where' }, whereIs(d))), backPicker(d.id)]));
}
function decks() {
  const box = h('div');
  const e = sheet(t('decks'), box);
  DECKS.forEach(d => box.append(h('button', { class: 'deck', 'aria-pressed': d.id === set.deck, 'data-deck': d.id, on: () => {
    set.deck = d.id; apply(); e.remove(); if (screen === 'home') home(); else { buildCards(); layout(); }
  } }, h('span', { class: 'n' }, h('b', { class: 'serif' }, d.name), h('small', {}, whereIs(d))), h('span', { class: 'p' }, backImg(backFor(set.backs, d.id), d.aspect), ...['c1', 's9', 'b10'].map(id => { const i = img(id, d.id); i.setAttribute('loading', 'lazy'); return i; })))));
}
function toggle(label: string, note: string, cur: boolean, f: (v: boolean) => void) {
  const b = h('button', { class: 'row', role: 'switch', 'aria-checked': cur, on: () => { cur = !cur; b.setAttribute('aria-checked', String(cur)); f(cur); apply(); } }, h('span', {}, label, h('small', {}, note)), h('span', { class: 'sw' }));
  return b;
}
/** Which version this is, and a way to ask for a newer one. */
function version() {
  const says = h('small', { 'aria-live': 'polite' }, t('upThis', { when: BUILT.toLocaleString(set.lang, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) }));
  return h('button', { class: 'row', 'data-update': '1', on: async () => { says.textContent = t('upLook'); const c = await check(); says.textContent = t(c === 'latest' ? 'upLatest' : c === 'offline' ? 'upOffline' : 'upGetting'); } }, h('span', {}, t('upCheck'), says));
}
function tablePicker() {
  const box = h('div', { class: 'backs cloths', role: 'group', 'aria-label': t('table') }), notes = list('tables');
  TABLES.forEach((c, i) => box.append(h('button', { 'aria-pressed': set.table === c.id, 'data-cloth': c.id, on: () => {
    set.table = c.id; apply(); box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.cloth === c.id)));
  } }, h('span', { class: 'cloth', style: `background-image:url("${tableUrl(c.id)}")` }, img('c7'), img('d7')), h('b', {}, c.name), h('small', {}, notes[i]!))));
  requestAnimationFrame(() => { const on = box.querySelector<HTMLElement>('[aria-pressed=true]'); if (on) box.scrollLeft += on.getBoundingClientRect().left - box.getBoundingClientRect().left - 78; });
  return box;
}
const H = (text: string) => h('h2', { class: 'serif' }, text);
const P = (key: string) => h('p', {}, t(key));
function languages() {
  sheet(t('language'), h('div', { class: 'langs' }, ...LANGS.map(([id, name]) => h('button', { class: 'row', lang: id, dir: RTL.has(id) ? 'rtl' : 'ltr', 'aria-pressed': set.lang === id, 'data-lang': id, on: async () => {
    set.lang = await loadLang(id); document.getElementById('rotate')!.textContent = t('rotate'); apply(); home(); options();
  } }, h('span', {}, name)))));
}
function options() {
  const row = h('button', { class: 'row lang', 'data-languages': '1', on: languages }), globe = svg('0 0 24 24', '<g fill="none" stroke="currentColor" stroke-width="1.700"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3.500 9h17M3.500 15h17"/></g>');
  row.append(globe, h('span', {}, t('language'), h('small', {}, LANGS.find(l => l[0] === set.lang)?.[1] ?? '')), h('span', { class: 'go' }, '›'));
  const e = sheet(t('options'), row,
    H(t('table')), tablePicker(),
    H(t('backsOf', { deck: deckById(set.deck).name })), backPicker(set.deck),
    h('button', { class: 'row', 'data-all-backs': '1', on: allBacks }, h('span', {}, t('allBacks'), h('small', {}, t('allBacksNote'))), h('span', { class: 'go' }, '›')),
    H(t('play')),
    toggle(t('sound'), t('soundNote'), set.sound, v => { set.sound = v; unlock(); }),
    toggle(t('fast'), t('fastNote'), set.fast, v => { set.fast = v; }),
    H(t('house')), P('houseNote'),
    h('p', { class: 'lab' }, t('target')), seg(t('target'), ([26, 51, 101] as const).map(v => [digits(v), v] as [string, number]), set.rules.target, v => { set.rules.target = v; }),
    toggle(t('low13'), t('low13Note'), set.rules.stackKnocks, v => { set.rules.stackKnocks = v; }),
    toggle(t('pic7'), t('pic7Note'), set.rules.piccolaTo7, v => { set.rules.piccolaTo7 = v; }),
    H(t('updates')), version());
  e.dataset.options = '1';
}
function rules() {
  const li = (key: string) => h('ul', {}, ...list(key).map(x => h('li', {}, x)));
  sheet(t('howTo'), P('intro'),
    H(t('hTake')), P('take1'), li('takeList'), P('take2'),
    H(t('hKnock')), P('knock1'), li('knockList'), P('knock2'),
    H(t('hLuck')), P('luck'), h('p', {}, t('monte'), ' (genovese: ', h('i', { lang: 'lij' }, 'va a-o muggio'), ')'),
    H(t('hCount')), P('count1'), li('countList'));
}
/** The makers' credits stay in English, as they were written. */
function credits() {
  const links = (l: [string, string][]) => h('p', { class: 'src' }, ...l.map(([text, u]) => h('a', { href: u, target: '_blank', rel: 'noopener' }, text)));
  sheet(t('credits'), P('crIntro'), links([[t('crReport'), 'https://github.com/Mpenja/cirulla/issues']]),
    ...DECKS.flatMap(d => [H(d.name), h('p', { lang: 'en', dir: 'ltr' }, d.credit), links(d.links)]),
    H(t('backs')), P('crBacks'),
    H(t('hRules')), P('crRules'), links([['pagat.com', 'https://www.pagat.com/fishing/cirulla.html'], ['Wikipedia', 'https://it.wikipedia.org/wiki/Cirulla'], ['sbiro.eu', 'https://sbiro.eu/cirolla.html']]),
    H(t('hLic')), P('crLic'),
    links([['CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'], ['CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'], ['CC0', 'https://creativecommons.org/publicdomain/zero/1.0/'], ['Open Font License', 'https://openfontlicense.org/']]));
}

// ───────── table ─────────
let board: HTMLElement, scoreEl: HTMLElement, tags: HTMLElement[] = [], els: HTMLElement[] = [];
let busy = true, pick: { c: Card; opts: Card[][] } | null = null, trayEl: HTMLElement | null = null, knockEl: HTMLElement | null = null;
let hot = new Set<Card>(), floating: { c: Card; x: number; y: number; k: number } | null = null, z = 100;

function table(fresh: boolean) {
  run++; screen = 'table'; app.replaceChildren(); pick = null; trayEl = knockEl = null; hot.clear(); floating = null;
  scoreEl = h('div', { class: 'score', 'aria-live': 'polite' });
  const icon = (d: string) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', '24'); s.innerHTML = `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`; return s; };
  board = h('div', { class: 'board' });
  app.append(h('div', { class: 'bar' }, h('button', { 'aria-label': t('back'), on: home }, icon('M15 5l-7 7 7 7')), scoreEl, h('button', { 'aria-label': t('changeDeck'), on: decks }, icon('M4 7l9-3 4 13-9 3zM15 5h5v14h-4'))), board);
  buildCards();
  if (fresh || game!.opening) void dealIn(); else { layout(); if (game!.result) results(); else void loop(); }
}
function buildCards() {
  board.querySelectorAll('.card,.tag').forEach(e => e.remove());
  board.style.setProperty('--back', `url("${backUrl(backFor(set.backs, set.deck))}")`);
  els = Array.from({ length: 40 }, (_, c) => {
    const e = h('div', { class: 'card', 'data-card': cardId(c), on: () => tap(c) }, h('div', { class: 'bk' }), img(cardId(c)), c === MATTA ? h('i', { class: 'val' }) : null); board.append(e); return e;
  });
  tags = NAMES(game!.s.n).map(() => { const g = h('div', { class: 'tag' }); board.append(g); return g; });
}
interface Geo { W: number; H: number; a: number; hh: number; top: number; bandY: number; handY: number; tx: number; tw: number; ty: number; th: number }
function geo(): Geo {
  const W = board.clientWidth, H = board.clientHeight, a = deckById(set.deck).aspect, four = game!.s.n === 4;
  const hh = Math.min(H * 0.27, (W - 40) / 3 / a, 230), top = Math.min(H * 0.135, 100);
  const handY = H - hh - 12, bandY = handY - 62;
  const side = four ? Math.max(52, Math.min(top * 0.8, 74) * a + 14) : 10;
  return { W, H, a, hh, top, bandY, handY, tx: side, tw: W - side * 2, ty: top + 34, th: bandY - top - 42 };
}
function tableSpots(g: Geo, n: number): { x: number; y: number; h: number }[] {
  if (!n) return [];
  const gap = 8; let b = { h: 0, cols: 1 };
  for (let cols = Math.min(n, 3); cols <= Math.max(3, Math.min(n, 7)); cols++) {
    const rows = Math.ceil(n / cols), ch = Math.min((g.th - gap * (rows - 1)) / rows, (g.tw - gap * (cols - 1)) / cols / g.a, g.hh * 0.95);
    if (ch > b.h + 1) b = { h: ch, cols };
  }
  const rows = Math.ceil(n / b.cols), w = b.h * g.a, totalH = rows * b.h + (rows - 1) * gap;
  return Array.from({ length: n }, (_, i) => {
    const r = Math.floor(i / b.cols), inRow = Math.min(b.cols, n - r * b.cols);
    return { x: g.tx + (g.tw - inRow * w - (inRow - 1) * gap) / 2 + (i % b.cols) * (w + gap), y: g.ty + (g.th - totalH) / 2 + r * (b.h + gap), h: b.h };
  });
}
/** Puts every card where the state says it is; the style sheet does the moving. */
function layout(delay?: (c: Card) => number) {
  if (screen !== 'table') return;
  const g = geo(), s = game!.s, hw = g.hh * g.a;
  board.style.setProperty('--h', `${g.hh}px`); board.style.setProperty('--w', `${hw}px`);
  const put = (c: Card, x: number, y: number, ht: number, up: boolean, zi: number, rot = 0) => {
    const e = els[c]!; e.style.transitionDelay = delay ? `${delay(c)}ms` : '0ms';
    e.style.transform = `translate(${x}px,${y}px) scale(${ht / g.hh}) rotate(${rot}deg)`; e.style.zIndex = String(zi);
    e.classList.toggle('up', up); e.classList.toggle('hot', hot.has(c)); e.classList.toggle('dim', !!pick && s.table.includes(c) && !pick.opts.some(o => o.includes(c)));
    const mine = s.hands[0]!.includes(c); e.classList.toggle('mine', mine); e.classList.toggle('wait', mine && (busy || s.turn !== 0));
    if (mine) { e.setAttribute('role', 'button'); e.setAttribute('tabindex', '0'); e.setAttribute('aria-label', t('playCard', { card: cardName(deckById(set.deck), cardId(c)) })); } else { e.removeAttribute('role'); e.removeAttribute('tabindex'); e.removeAttribute('aria-label'); }
  };
  s.stock.forEach((c, i) => put(c, 14 + i * 0.35, 8 - i * 0.2, g.top, false, i));
  const spots = tableSpots(g, s.table.length); s.table.forEach((c, i) => { const p = spots[i]!; put(c, p.x, p.y, p.h, true, 40 + i); });
  const w3 = s.hands[0]!.length; s.hands[0]!.forEach((c, i) => put(c, (g.W - w3 * hw - (w3 - 1) * 9) / 2 + i * (hw + 9), g.handY - (pick?.c === c ? 14 : 0), g.hh, true, 60 + i));
  const across = s.n === 2 ? 1 : 2, o = s.hands[across]!, ow = g.top * g.a, step = Math.min(ow * 0.72, 40) * (s.shown[across] ? 1.35 : 1);
  o.forEach((c, i) => put(c, (g.W - ow - step * (o.length - 1)) / 2 + i * step, 8, g.top, !!s.shown[across], 20 + i));
  if (s.n === 4) for (const seat of [1, 3]) {
    const sh = Math.min(g.top * 0.8, 74), hd = s.hands[seat]!, st = sh * (s.shown[seat] ? 0.86 : 0.42), tot = sh + st * (hd.length - 1);
    hd.forEach((c, i) => put(c, seat === 1 ? g.W - sh * g.a - 5 : 5, g.ty + (g.th - tot) / 2 + i * st, sh, !!s.shown[seat], 20 + i));
  }
  const ph = [54, Math.min(g.top, 84)], px = [g.W - 14 - 54 * g.a, g.W - 14 - ph[1]! * g.a], py = [g.bandY + 4, 8];
  s.piles.forEach((p, side) => p.forEach((c, i) => put(c, px[side]! - Math.min(i, 20) * 0.3, py[side]! - Math.min(i, 20) * 0.25, ph[side]!, false, i)));
  const val = els[MATTA]!.querySelector<HTMLElement>('.val')!, showVal = s.matta > 0 && !s.piles.some(p => p.includes(MATTA));
  val.hidden = !showVal; val.textContent = showVal ? `= ${s.matta === 1 ? list('short')[0] : s.matta < 8 ? digits(s.matta) : list('short')[s.matta - 7]}` : '';
  if (floating) { put(floating.c, floating.x, floating.y, floating.k, true, 75); }
  const nm = NAMES(s.n), at: [number, number][] = s.n === 2 ? [[g.W / 2, g.bandY + 20], [g.W / 2, g.top + 12]] : [[g.W / 2, g.bandY + 20], [g.W - 34, g.ty + g.th / 2 - 96], [g.W / 2, g.top + 12], [30, g.ty + g.th / 2 - 96]];
  const geoW = g.W;
  tags.forEach((g, i) => {
    const on = s.turn === i && s.phase === 'play', who = i === 0 && on && !busy ? t('yourTurn') : nm[i]!; g.className = `tag${on ? ' on' : ''}`;
    g.textContent = s.dealer !== i ? who : s.n === 4 && i % 2 ? `${who}\n${t('deals')}` : t(i ? 'dealer' : 'dealerYou', { who });
    g.style.visibility = i === 0 && knockEl ? 'hidden' : ''; const half = g.offsetWidth / 2 + 4; g.style.left = `${Math.min(Math.max(at[i]![0], half), geoW - half)}px`; g.style.top = `${at[i]![1]}px`;
  });
  badge(0, px[0]! - 6, py[0]! + 16, s); badge(1, px[1]! + ph[1]! * g.a / 2, py[1]! + ph[1]! + 4, s);
  const [us, them] = s.n === 2 ? [nm[0]!, nm[1]!] : list('usThem');
  scoreEl.replaceChildren(h('span', {}, us!, h('b', {}, digits(s.totals[0]))), h('span', {}, them!, h('b', {}, digits(s.totals[1]))), h('i', {}, t('to', { n: s.rules.target })));
}
function badge(side: number, x: number, y: number, s: State) {
  let b = board.querySelector<HTMLElement>(`.tag.b${side}`);
  if (!b) { b = h('div', { class: `tag b${side}` }); board.append(b); }
  b.replaceChildren(...(s.scope[side] ? [h('em', { title: t('bonus') }, `+${digits(s.scope[side]!)}`)] : []));
  b.style.left = `${x - (side ? 0 : 18)}px`; b.style.top = `${y}px`;
}
/** The gold ribbon from the title, for the big moments. It carries its own background, so it reads over white cards. */
const ribbon = (text: string) => svg('0 0 390 112', `<defs><linearGradient id="say-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9e08f"/><stop offset="1" stop-color="#d3a13e"/></linearGradient></defs><path d="M6 38l54-8v64l-54 8l20-33zM384 38l-54-8v64l54 8l-20-33z" fill="#a8741f"/><path d="M40 18q155-22 310 0v70q-155-22-310 0z" fill="url(#say-gold)" stroke="#7a4a12" stroke-width="2"/><path id="say-line" d="M40 ${text.length > 10 ? 67 : 74}q155-22 310 0" fill="none"/><text text-anchor="middle"><textPath href="#say-line" startOffset="50%"${text.length > 10 ? ' style="font-size:30px"' : ''}>${text}</textPath></text>`);
async function say(big: string, small = '', ms = 1350) { const e = h('div', { class: 'say', role: 'status', 'aria-label': `${big} ${small}` }, ribbon(big), small ? h('span', {}, small) : null); board.append(e); await wait(ms); e.remove(); }

async function dealIn() {
  const me = run, s = game!.s; busy = true;
  type Deal = Pick<State, 'hands' | 'table' | 'stock'>;
  // draws a deal without leaving it in the game, so that a save at any moment holds the real one
  const show = (d: Deal, delay?: (c: Card) => number) => { const real = { hands: s.hands, table: s.table, stock: s.stock }; Object.assign(s, d); layout(delay); Object.assign(s, real); };
  const full = (d: Deal): Deal => ({ stock: [...d.stock, ...d.table, ...d.hands.flat()], table: [], hands: d.hands.map(() => []) });
  let shuffled = set.fast; // fast play goes straight to the deal
  const deal = async (d: Deal) => {
    show(full(d)); await wait(450); if (me !== run) return;
    if (!shuffled) { shuffled = true; if (sfx.shuffle()) await wait(2250); if (me !== run) return; }
    const order: Card[] = []; for (let i = 1; i <= s.n; i++) order.push(...d.hands[(s.dealer + i) % s.n]!); order.push(...d.table);
    show(d, c => Math.max(0, order.indexOf(c)) * 65); sfx.deal(order.length); await wait(order.length * 65 + 650);
  };
  for (const d of s.misdeals ?? []) {
    await deal(d); if (me !== run) return;
    const aces = d.table.filter(c => rank(c) === 1); hot = new Set(aces); show(d);
    await say('Smazzata a monte!', t(s.dealer ? 'misdeal' : 'misdealYou', { n: aces.length, who: NAMES(s.n)[s.dealer]! }), 2600); if (me !== run) return;
    hot.clear(); sfx.take(); show(full(d)); await wait(550); if (me !== run) return;
  }
  await deal({ hands: s.hands, table: s.table, stock: s.stock }); if (me !== run) return;
  const b = openingBonus(s.table);
  if (b) {
    hot = new Set(s.table); layout(); sfx.chime();
    await say(b === 2 ? 'Trenta!' : 'Quindici!', t(`deal${b * 15}${s.dealer ? '' : 'You'}`, { who: NAMES(s.n)[s.dealer]! }), 1900); if (me !== run) return;
    hot.clear(); const mine = s.table.includes(SETTEBELLO); takeOpening(s);
    if (mine) { layout(); await wait(350); if (me !== run) return; await bello(s.dealer); if (me !== run) return; }
  }
  game!.opening = false; s.misdeals = []; save(); layout(); await wait(400); if (me !== run) return;
  void loop();
}
async function doKnock(seat: number, matta?: number) {
  const s = game!.s, k = knock(s, seat, matta); if (!k) return;
  knockEl?.remove(); knockEl = null; sfx.knock(); save(); layout();
  const v = k.mattas.length ? s.matta : 0, wild = v ? `\n${t('wild', { v: rankName(v) })}` : '';
  const text = t(`${k.kind === 'decino' ? 'three' : 'low9'}${seat ? '' : 'You'}`, { who: NAMES(s.n)[seat]!, p: k.points });
  await say(k.kind === 'decino' ? 'Da dieci!' : 'Bussa!', text + wild, seat || wild ? 2600 : 1500);
}
/** The knock always waits for your tap. With the matta in a hand of 9 or less you also say what it is worth. */
function offerKnock(k: Knock) {
  const me = run, shown = performance.now();
  const claim = async (matta?: number) => { if (busy) return; busy = true; closeTray(); await doKnock(0, matta); if (me === run) { busy = false; layout(); } };
  knockEl = h('button', { class: 'knock', on: () => {
    if (busy || performance.now() - shown < 350) return; // a quick tap meant for a card is not a knock
    if (k.mattas.length < 2) { void claim(k.mattas[0]); return; }
    closeTray(); layout();
    trayEl = h('div', { class: 'tray', role: 'dialog', 'aria-label': t('mattaAsk') },
      h('header', {}, h('span', {}, t('mattaAsk')), h('button', { on: () => { closeTray(); layout(); } }, t('cancel'))),
      h('div', { class: 'minis' }, ...game!.s.hands[0]!.map(c => img(cardId(c)))),
      P('mattaNote'),
      h('div', { class: 'opts vals' }, ...k.mattas.map(v => h('button', { 'data-matta': v, on: () => void claim(v) }, first(rankName(v))))));
    board.append(trayEl);
  } }, `Bussa! +${digits(k.points)}`);
  knockEl.style.top = `${geo().bandY + 8}px`; board.append(knockEl); tags[0]!.style.visibility = 'hidden'; // the button says it is your turn
}
/** Runs the computer's turns until it is yours. */
async function loop() {
  const me = run;
  for (;;) {
    const s = game!.s;
    if (s.phase !== 'play') return endHand();
    if (s.turn === 0) {
      const k = s.canKnock[0] ? knockFor(s.hands[0]!, s.rules) : null;
      busy = false; layout();
      if (k) offerKnock(k);
      return;
    }
    busy = true; layout(); await wait(520); if (me !== run) return;
    if (s.canKnock[s.turn] && knockFor(s.hands[s.turn]!, s.rules)) { await doKnock(s.turn, declareMatta(s)); if (me !== run) return; }
    const m = choose(s, game!.level); await wait(120); if (me !== run) return;
    await move(m.card, m.take); if (me !== run) return;
  }
}
/** The gold ribbon for the seven of coins, however it was won. */
const bello = (seat: number) => say('Settebello!', t(seat ? 'bello' : 'belloYou', { who: NAMES(game!.s.n)[seat]! }), 1700);
async function move(c: Card, take: Card[]) {
  const me = run, s = game!.s, g = geo(); busy = true; knockEl?.remove(); knockEl = null; pick = null;
  const seat = s.turn, spots = tableSpots(g, take.length ? s.table.length : s.table.length + 1);
  if (take.length) {
    const p = spots[s.table.indexOf(take[0]!)]!; floating = { c, x: p.x + p.h * g.a * 0.28, y: Math.min(p.y + p.h * 0.34, g.bandY - p.h * 0.7), k: p.h };
    hot = new Set([...take, c]); layout(); if (play(structuredClone(s), c, take).scopa) sfx.slap(); else sfx.card(); await wait(seat ? 1050 : 620); if (me !== run) return;
  }
  const won = take.length > 0 && [...take, c].includes(SETTEBELLO), r = play(s, c, take); floating = null; hot.clear(); save();
  // when this play also dealt new cards, show them arriving afterwards
  if (r.dealt || r.swept.length) {
    const hands = s.hands, stock = s.stock, piles = s.piles.map(p => p.slice());
    if (r.dealt) { s.stock = [...stock, ...hands.flat()]; s.hands = hands.map(() => []); }
    if (r.swept.length) { const sd = sideOf(s, r.sweptTo); s.piles[sd] = piles[sd]!.filter(x => !r.swept.includes(x)); s.table = r.swept; }
    layout(); if (r.scopa) sfx.scopa(); else if (take.length) sfx.take(); else sfx.card();
    if (r.scopa) await say('Scopa!', t(seat ? 'clear' : 'clearYou', { who: NAMES(s.n)[seat]! })); else await wait(620);
    if (won && me === run) await bello(seat);
    s.hands = hands; s.stock = stock; s.piles = piles; if (r.swept.length) s.table = [];
    if (me !== run) return;
    if (r.dealt) { const order: Card[] = []; for (let i = 1; i <= s.n; i++) order.push(...hands[(s.dealer + i) % s.n]!); layout(x => Math.max(0, order.indexOf(x)) * 65); sfx.deal(order.length); await wait(order.length * 65 + 420); } else { layout(); await wait(700); if (r.swept.includes(SETTEBELLO) && me === run) await bello(r.sweptTo); }
    return;
  }
  layout(); if (r.scopa) sfx.scopa(); else if (take.length) sfx.take(); else sfx.card();
  if (r.scopa) await say('Scopa!', t(seat ? 'clear' : 'clearYou', { who: NAMES(s.n)[seat]! })); else await wait(seat ? 480 : 380);
  if (won && me === run) await bello(seat);
}
function closeTray() { trayEl?.remove(); trayEl = null; pick = null; }
async function go(c: Card, take: Card[]) { const me = run; closeTray(); await move(c, take); if (me === run) void loop(); }
function tap(c: Card) {
  const s = game!.s; unlock();
  if (busy || s.turn !== 0 || s.phase !== 'play') return;
  if (pick && s.table.includes(c)) { const o = pick.opts.filter(x => x.includes(c)); if (o.length === 1) void go(pick.c, o[0]!); return; }
  if (!s.hands[0]!.includes(c)) return;
  if (pick?.c === c) { closeTray(); layout(); return; }
  closeTray();
  const opts = captures(s.table, c, s.matta);
  if (opts.length < 2) { void go(c, opts[0] ?? []); return; }
  pick = { c, opts }; layout();
  const d = deckById(set.deck), v = value(c, s.matta);
  const ask = first(t('takeAsk', { card: cardName(d, cardId(c)) }));
  trayEl = h('div', { class: 'tray', role: 'dialog', 'aria-label': ask },
    h('header', {}, h('span', {}, ask), h('button', { on: () => { closeTray(); layout(); } }, t('cancel'))),
    h('div', { class: 'opts' }, ...opts.map(o => { const sum = o.reduce((a, x) => a + value(x, s.matta), 0);
      return h('button', { 'data-take': o.map(cardId).join('+'), on: () => void go(c, o) }, h('div', {}, ...o.map(x => img(cardId(x)))), o.length === s.table.length ? 'Scopa!' : sum === v ? (o.length === 1 ? t('same') : t('adds', { n: v })) : t('makes15')); })));
  board.append(trayEl);
}
async function endHand() {
  const me = run, s = game!.s; busy = true; layout();
  const sc = scoreHand(s), capp = sc[0].cappotto || sc[1].cappotto;
  const winner = finishHand(s); game!.result = { sc, winner }; save();
  if (capp) { sfx.chime(); await say('Cappotto!', t('cappotto'), 2400); } else await wait(500);
  if (winner >= 0 && me === run) await ending(winner === 0);
  if (me === run) results();
}
/** The whole game is over: this fills the screen, and only its own button leads on to the score card. */
function ending(win: boolean) {
  const s = game!.s, two = s.n === 2, big = `${two ? 'Hai' : 'Avete'} ${win ? 'vinto' : 'perso'}!`, who = two ? NAMES(2) : list('sides');
  return new Promise<void>(done => {
    const go = h('button', { class: 'go-on', disabled: '', on: () => { box.remove(); done(); } }, 'Vedi i punti') as HTMLButtonElement;
    const rib = h('div', { class: 'rib' }, ribbon(big)), pts = h('div', { class: 'pts' }, ...[0, 1].map(i => h('span', {}, who[i]!, h('b', {}, digits(s.totals[i]!)))));
    const box = h('section', { class: `ending ${win ? 'win' : 'lose'}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': `${big} ${t('score', { a: s.totals[0], b: s.totals[1] })}` });
    app.append(box); lanterna(box, win); box.append(rib, pts, go); drop(rib, pts, win);
    setTimeout(() => { go.disabled = false; go.focus({ preventScroll: true }); }, ENDING_MS);
  });
}
/** The score card is in Italian. Tapping a row explains it in English and gives the Genoese name (from sbiro.eu). */
function results() {
  const s = game!.s, { sc, winner } = game!.result!, [us, them] = s.n === 2 ? ['Tu', 'Baciccia'] : ['Noi', 'Loro'], [a, b] = sc;
  const en = s.n === 2 ? NAMES(2) : list('sides');
  const dia = [0, 1].map(i => s.piles[i]!.filter(c => c < 10).sort((x, y) => x - y));
  const minis = (cs: (Card | null)[]) => h('div', { class: 'minis' }, ...cs.map(c => (c === null ? h('span', { class: 'none' }, '?') : img(cardId(c)))));
  const both = (f: (i: 0 | 1) => Kid[]) => ([0, 1] as const).map(i => h('div', { class: 'side' }, h('b', {}, en[i]!), ...f(i)));
  const text = (x: string) => h('span', {}, x), zen = (w: string) => [' (genovese: ', h('i', { lang: 'lij' }, w), ')'];
  const runTop = s.rules.piccolaTo7 ? 7 : 6;
  const row = (name: string, zena: string, meaning: string, x: number, y: number, explain: () => Kid[], dx = '', dy = '') => h('tr', { class: 'ex', on: () => explainer(name, zena, meaning, explain()) },
    h('td', {}, h('button', { 'aria-label': t('explain', { name }) }, name)), h('td', { class: 'pt' }, String(x), dx ? h('small', {}, dx) : null), h('td', { class: 'pt' }, String(y), dy ? h('small', {}, dy) : null));
  const title = winner < 0 ? `Mano ${s.handNo}` : winner === 0 ? (s.n === 2 ? 'Hai vinto!' : 'Avete vinto!') : (s.n === 2 ? `Vince ${them}` : 'Vincono loro');
  const e = h('section', { class: 'sheet points', role: 'dialog', 'aria-label': t('scoreCard'), dir: 'ltr' }, h('header', {}, h('h1', { class: 'serif' }, title)),
    h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, ''), h('th', {}, us), h('th', {}, them))), h('tbody', {},
      a.cappotto || b.cappotto ? row('Cappotto', 'cappòtto', t('xCap'), 0, 0, () => [P('xCap1')], a.cappotto ? '★' : '', b.cappotto ? '★' : '') : null,
      row('Scope', 'sgobbe', t('xScope'), a.scope, b.scope, () => [P('xScope1'), P('xScope2')]),
      row('Bussate', 'boñe', t('xBus'), a.knocks, b.knocks, () => [P('xBus1'), h('ul', {}, h('li', {}, t('xBus9'), ...zen('barsega')), h('li', {}, t(s.rules.stackKnocks ? 'xBus13' : 'xBus10'), ...zen('barsegon'))), P('xBus2')]),
      row('Carte', 'carte', t('xCarte'), a.cardsPt, b.cardsPt, () => [P('xCarte1'), ...both(i => [text(t('cardsN', { n: sc[i].cards }))])], String(a.cards), String(b.cards)),
      row('Denari', 'dinæ', t('xDen'), a.diamondsPt, b.diamondsPt, () => [P('xDen1'), ...both(i => [dia[i]!.length ? minis(dia[i]!) : text(t('none'))])], String(a.diamonds), String(b.diamonds)),
      row('Settebello', 'settebello', t('xSet'), a.settebello, b.settebello, () => [P('xSet1'), minis([6]), h('p', {}, t('took', { who: en[a.settebello ? 0 : 1]! }))]),
      row('Primiera', 'primmea', t('xPri'), a.primieraPt, b.primieraPt, () => [P('xPri1'),
        h('p', { class: 'vals' }, ...[7, 6, 1, 5, 4, 3, 2].map(v => h('span', {}, `${rankName(v)} = ${digits(PRIMIERA[v]!)}`)), h('span', {}, `${[8, 9, 10].map(v => rankName(v)).join(' / ')} = ${digits(PRIMIERA[8]!)}`)), P('xPri2'),
        ...both(i => [minis(bestFour(s.piles[i]!)), text(sc[i].primiera === null ? t('missing') : t('totalN', { n: sc[i].primiera! }))])], a.primiera === null ? '–' : String(a.primiera), b.primiera === null ? '–' : String(b.primiera)),
      row('Piccola', 'scâ bassa', t('xPic'), a.piccola, b.piccola, () => [h('p', {}, t('xPic1', { n: runTop })), ...both(i => { const p = sc[i].piccola; return [p ? minis(dia[i]!.slice(0, p)) : text(t('noRun'))]; })]),
      row('Grande', 'scâ erta', t('xGra'), a.grande, b.grande, () => [P('xGra1'), minis([7, 8, 9]), ...both(i => [h('span', { dir: 'ltr' }, digits(`${dia[i]!.filter(c => c >= 7).length} / 3`))])]),
      h('tr', { class: 'sum' }, h('td', {}, 'Totale'), h('td', {}, String(a.total)), h('td', {}, String(b.total))))),
    h('div', { class: 'race' }, ...[us, them].flatMap((n, i) => { const pts = s.totals[i]!, bar = h('i'); bar.style.width = `${Math.min(100, pts / s.rules.target * 100)}%`; return [h('div', {}, h('span', { style: 'all:unset' }, n!), h('span', { style: 'all:unset' }, `${pts} / ${s.rules.target}`)), h('span', { class: i ? 'them' : '' }, bar)]; })),
    h('button', { class: winner < 0 ? 'big' : 'big again', 'data-next': '1', on: () => {
      unlock(); game!.result = null;
      if (winner < 0) startHand(s, Math.random); else game = { s: newMatch(s.n, set.rules, Math.random), opening: true, result: null, level: set.level };
      game!.opening = true; save(); table(true);
    } }, winner < 0 ? 'Prossima mano' : 'Rivincita'),
    h('button', { class: 'big alt', on: home }, 'Menu'));
  app.append(e);
}
function explainer(name: string, zena: string, meaning: string, body: Kid[]) {
  const back = document.activeElement as HTMLElement | null;
  const close = () => { veil.remove(); removeEventListener('keydown', esc); back?.focus?.({ preventScroll: true }); };
  const esc = (ev: KeyboardEvent) => { if (ev.key === 'Escape') close(); };
  const ok = h('button', { class: 'big', on: close }, t('gotIt'));
  const box = h('div', { class: 'excard', role: 'dialog', 'aria-modal': 'true', 'aria-label': name }, h('h2', { class: 'serif' }, name), h('p', { class: 'zena', dir: 'ltr' }, 'genovese: ', h('i', { lang: 'lij' }, zena)), h('p', { class: 'mean' }, meaning), ...body, ok);
  const veil = h('div', { class: 'veil' }, box);
  veil.addEventListener('click', ev => { if (ev.target === veil) close(); });
  addEventListener('keydown', esc); app.append(veil); ok.focus({ preventScroll: true });
}
addEventListener('dblclick', ev => ev.preventDefault(), { passive: false }); // some versions of Safari zoom on a double tap whatever the style says
addEventListener('resize', () => { if (screen === 'table') layout(); });
addEventListener('keydown', ev => { const el = ev.target as HTMLElement; if ((ev.key === 'Enter' || ev.key === ' ') && el.classList?.contains('card')) { ev.preventDefault(); tap(card(el.dataset.card!)); } });
if (location.hash === '#test') (window as unknown as { cirulla: unknown }).cirulla = { get game() { return game; }, set game(g) { game = g; }, table, set, home };
const rotate = document.getElementById('rotate')!;
void loadLang(set.lang).then(id => { set.lang = id; rotate.textContent = t('rotate'); apply();
  // a new version may take over on the title screen, or when checking in Options; at the table it waits until you leave or come back
  keepFresh(() => screen === 'home' && !app.querySelector('.sheet:not([data-options])'), () => screen === 'table');
  if (wasAtTable() && game) table(false); else home();
  document.body.dataset.ready = '1';
});
