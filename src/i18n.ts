/** Every word the game shows, one text file per language in src/lang.
 *  "key: text" per line, " ; " between list items, {x} for values, [a|b] for French-suited | Italian-suited decks. */
import english from './lang/en-US.txt?raw';
const files = import.meta.glob<string>('./lang/*.txt', { query: '?raw', import: 'default' });
/** In the order shown to the player, each under its own name. */
export const LANGS: [string, string][] = [
  ['en-US', 'English (US)'], ['en-GB', 'English (UK)'], ['sco', 'Scots'], ['ga', 'Gaeilge'], ['gd', 'Gàidhlig'], ['cy', 'Cymraeg'], ['it', 'Italiano'], ['ca', 'Català'], ['es-419', 'Español (Latinoamérica)'], ['fr', 'Français'],
  ['de', 'Deutsch'], ['nl', 'Nederlands'], ['da', 'Dansk'], ['nb', 'Norsk (bokmål)'], ['sv', 'Svenska'], ['fi', 'Suomi'], ['pl', 'Polski'],
  ['el', 'Ελληνικά'], ['ru', 'Русский'], ['uk', 'Українська'], ['ka', 'ქართული'], ['ar', 'العربية'], ['hi', 'हिन्दी'], ['ur', 'اردو'], ['fa', 'فارسی'], ['fa-AF', 'دری'], ['ps', 'پښتو'], ['ja', '日本語'], ['zh-Hans', '中文（简体）'], ['ko', '한국어'], ['vi', 'Tiếng Việt'], ['th', 'ไทย'],
];
/** Written right to left. */
export const RTL = new Set(['ar', 'ur', 'fa', 'fa-AF', 'ps']);
type Words = Record<string, string>;
export const parse = (s: string): Words => Object.fromEntries(s.split('\n').filter(l => l.includes(': ')).map(l => { const i = l.indexOf(': '); return [l.slice(0, i), l.slice(i + 2).trim()]; }));
const base = parse(english);
let words = base, french = true, code = 'en-US';
export async function loadLang(id: string): Promise<string> {
  if (!LANGS.some(l => l[0] === id)) id = 'en-US';
  try { words = id === 'en-US' ? base : { ...base, ...parse(await files[`./lang/${id}.txt`]!()) }; code = id; } catch { words = base; code = 'en-US'; }
  document.documentElement.lang = code; document.documentElement.dir = RTL.has(code) ? 'rtl' : 'ltr';
  return code;
}
/** Which wording to use for the suits: diamonds and hearts, or coins and cups. */
export const setSuits = (isFrench: boolean) => { french = isFrench; };
/** Persian, Dari and Pashto write their own numerals. */
export const digits = (x: string | number) => (/^(fa|ps)/.test(code) ? String(x).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[+d]!) : String(x));
const fill = (s: string, v: Record<string, string | number>, fr = french) => {
  s = s.replace(/\[([^|\]]*)\|([^\]]*)\]/g, (_, a: string, b: string) => (fr ? a : b)).replace(/\{(\w+)\}/g, (m, k: string) => (k in v ? String(v[k]) : m));
  if (RTL.has(code)) return digits(s).replace(/([A-Za-z]!)/g, '$1\u200e'); // keeps "Bussa!" in one piece
  return code === 'fr' ? s.replace(/ ([:!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : s;
};
export const t = (key: string, v: Record<string, string | number> = {}): string => fill(words[key] ?? words[key.replace(/You$/, '')] ?? key, v);
export const list = (key: string, fr = french): string[] => (words[key] ?? '').split(' ; ').map(s => fill(s, {}, fr));
export const first = (s: string) => code === 'ka' ? s : s.charAt(0).toLocaleUpperCase(code) + s.slice(1);
/** Card values 1 to 10 as words; 2 to 7 stay numbers. */
export const rankName = (v: number, fr = french) => (v === 1 ? list('ranks', fr)[0]! : v > 7 ? list('ranks', fr)[v - 7]! : digits(v));
export function cardText(id: string, fr: boolean): string {
  const r = rankName(Number(id.slice(1)), fr), s = list('suits', fr)['dcsb'.indexOf(id[0]!) + (fr ? 0 : 4)]!;
  const num = /^[\d۰-۹]/.test(r); return fill((fr && id.endsWith('9') && words.cardQueen) || words.card!, { r, s }, fr).replace('{-}', num ? '-' : '').replace('{_}', num ? ' ' : ''); // Finnish ruutu-7 but ruutukuningas, Dutch harten 7 but hartenvrouw
}
