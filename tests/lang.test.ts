import { readFileSync, readdirSync } from 'node:fs';
import { expect, test } from 'vitest';
import { LANGS, parse } from '../src/i18n';
import { BACKS } from '../src/backs';
import { DECKS } from '../src/decks';
import { TABLES } from '../src/tables';
const read = (id: string) => parse(readFileSync(`src/lang/${id}.txt`, 'utf8'));
const en = read('en-US'), keys = Object.keys(en), items = (s: string) => s.split(' ; ');
// the only values a language may leave out: points that never change, or a verb it does not need
const mayOmit = (k: string) => /^(low9|three|dealer|card$)/.test(k);
const OPTIONAL = ['dealerYou', 'cardQueen'];
test('every language file is offered, and every offered language has a file', () => {
  expect(readdirSync('src/lang').map(f => f.replace('.txt', '')).sort()).toEqual(LANGS.map(l => l[0]).sort());
  for (const [id, name] of LANGS) expect(read(id).name).toBe(name);
});
test('English covers every deck, back and table', () => {
  expect(items(en.where!)).toHaveLength(DECKS.length); expect(items(en.tables!)).toHaveLength(TABLES.length);
  for (const d of DECKS) expect(items(en[`b.${d.id}`]!)).toHaveLength(BACKS[d.id]!.length);
});
for (const [id] of LANGS) test(`${id} is complete`, () => {
  const w = read(id);
  if (id !== 'en-GB') expect(Object.keys(w).filter(k => !OPTIONAL.includes(k)).sort()).toEqual([...keys].sort());
  for (const [k, v] of Object.entries(w)) {
    if (OPTIONAL.includes(k)) { expect(v).toContain(k === 'dealerYou' ? '{who}' : '{r}'); continue; }
    expect(en[k], k).toBeDefined(); expect(v.trim(), k).not.toBe('');
    expect(items(v).length, `${k}: list length`).toBe(items(en[k]!).length); for (const x of items(v)) expect(x.trim(), k).not.toBe('');
    const vars = (s: string) => [...new Set(s.match(/\{\w+\}/g) ?? [])].sort(); if (!mayOmit(k)) expect(vars(v), k).toEqual(vars(en[k]!));
    for (const x of vars(v)) if (k !== 'card') expect(vars(en[k]!), k).toContain(x);
    expect((v.match(/\[/g) ?? []).length, k).toBe((v.match(/\[[^|\]]*\|[^|\]]*\]/g) ?? []).length); // every choice has two sides
    if (/\[/.test(en[k]!) && !['ranks', 'short'].includes(k)) expect(v, `${k}: needs both suits`).toMatch(/\[/);
    for (const g of ['Bussa!', 'ciapachinze', 'sbiro.eu', 'CC BY-SA', 'Settebello', 'Cappotto']) if (en[k]!.includes(g)) expect(v, k).toContain(g);
  }
});
test('card names join up the way each language writes them', async () => {
  const { cardText, loadLang } = await import('../src/i18n'); (globalThis as any).document = { documentElement: {} };
  for (const [id, seven, king, sword] of [['en-US', '7 of diamonds', 'king of diamonds', 'knight of swords'], ['fi', 'ruutu-7', 'ruutukuningas', 'miekkaritari'], ['nl', 'ruiten 7', 'ruitenheer', 'zwaardenruiter'], ['de', 'Karo-7', 'Karo-König', 'Schwert-Reiter'], ['fr', '7 de carreau', 'roi de carreau', "cavalier d'épées"], ['ca', '7 de diamants', 'rei de diamants', "cavall d'espases"], ['ar', '7 الديناري', 'ملك الديناري', 'فارس السيوف'], ['hi', 'ईंट का 7', 'ईंट का बादशाह', 'तलवारों का घुड़सवार'], ['ur', 'اینٹ کا 7', 'اینٹ کا بادشاہ', 'تلواروں کا گھڑسوار'], ['fa', '۷ خشت', 'شاه خشت', 'سوار شمشیر'], ['fa-AF', '۷ خشت', 'پاچا خشت', 'سوار شمشیر'], ['ps', 'د خښتې ۷', 'د خښتې پاچا', 'د تورو سپور'], ['ga', '7 muileata', 'rí muileata', 'ridire na gclaíomh'], ['gd', '7 nan daoimean', 'rìgh nan daoimean', 'ridire nan claidheamh'], ['cy', '7 diemwntau', 'brenin diemwntau', 'marchog cleddyfau'], ['sco', '7 o diamonts', 'king o diamonts', 'knicht o swuirds'], ['ko', '다이아 7', '다이아 킹', '검 기사'], ['vi', '7 rô', 'già rô', 'kỵ sĩ kiếm'], ['th', '7 ข้าวหลามตัด', 'คิง ข้าวหลามตัด', 'อัศวิน ดาบ'], ['ka', 'აგურის 7', 'აგურის მეფე', 'ხმლის მხედარი'], ['ja', 'ダイヤの7', 'ダイヤのキング', '剣の騎士']] as const) {
    expect(await loadLang(id)).toBe(id); expect([cardText('d7', true), cardText('d10', true), cardText('s9', false)]).toEqual([seven, king, sword]);
    if (id === 'hi') expect(cardText('s9', true)).toBe('हुकुम की बेगम');
  }
});
