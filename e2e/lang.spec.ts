import { expect, test } from '@playwright/test';
import { LANGS } from './langs';
/** Text cut off, spilling out of its button, or wider than the screen. */
const spills = () => {
  const out: string[] = [];
  const seen = (e: Element) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  for (const e of document.querySelectorAll('.tiles button, .seg button, .plaque, .sheet > header, .row, .bar, .score, .tray, .say span, .knock, .deck, .backs button, .excard, .points td, .tag, .big')) {
    if (!seen(e)) continue;
    if (e.scrollWidth > e.clientWidth + 1) out.push(`${e.className || e.parentElement!.className}: "${e.textContent!.slice(0, 40)}" ${e.scrollWidth} > ${e.clientWidth}`);
    const r = e.getBoundingClientRect(); if (!e.closest('.backs, .opts') && (r.left < -1 || r.right > innerWidth + 1)) out.push(`off screen: "${e.textContent!.slice(0, 40)}"`);
  }
  if (document.body.innerText.match(/\{\w+\}|\[[^\]]*\|/)) out.push('unfilled text');
  return out;
};
for (const [id, name] of LANGS) test(`${id} fits the screen`, async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 }); const errors: string[] = [], bad: string[] = []; page.on('pageerror', e => errors.push(String(e)));
  const check = async (where: string) => { bad.push(...(await page.evaluate(spills)).map(x => `${where} · ${x}`)); };
  const shot = async (n: string) => { await page.waitForTimeout(250); await page.screenshot({ path: `test-results/lang-${id}-${n}.png` }); };
  await page.goto('/#test'); await page.waitForSelector('body[data-ready]');
  await page.locator('.tiles button').nth(1).click(); await page.locator('[data-languages]').click(); await page.locator(`[data-lang="${id}"]`).click();
  await expect(page.locator('[data-languages]')).toContainText(name); await expect(page.locator('html')).toHaveAttribute('lang', id); await expect(page.locator('.sheet')).toHaveCount(1);
  await check('options'); await shot('options'); await page.locator('.done').click(); await page.reload(); await page.waitForSelector('body[data-ready]');
  await expect(page.locator('html')).toHaveAttribute('lang', id); await check('home'); await shot('home');
  for (const [i, n] of [[0, 'decks'], [2, 'rules'], [3, 'credits']] as const) { await page.locator('.tiles button').nth(i).click(); await check(n); if (n !== 'credits') await shot(n); if (n === 'decks' ) { await page.locator('[data-deck=trevisane]').click(); } else await page.locator('.done').click(); }
  // a 4-player table with a wild card to value, then a choice of captures, then the score card
  await page.locator('.home .seg button').nth(1).click(); await page.locator('.plaque').last().click(); await page.waitForTimeout(3200);
  await page.evaluate(() => { const c = (window as any).cirulla; c.home(); const g = c.game, s = g.s, used = [16, 0, 1, 4, 9, 22, 38], rest = [...Array(40).keys()].filter(x => !used.includes(x)); // matta, ace and 2 of coins
    g.opening = false; s.table = [4, 9, 22, 38]; s.hands = [[16, 0, 1], rest.splice(0, 3), rest.splice(0, 3), rest.splice(0, 3)]; s.stock = rest; s.piles = [[], []]; s.turn = 0; s.dealer = 0; s.matta = 0; s.phase = 'play'; s.canKnock = [true, false, false, false]; s.shown = [false, false, false, false]; c.table(false); });
  await page.waitForTimeout(700); await check('table'); await page.locator('.knock').click({ force: true }); await page.waitForTimeout(250); await check('matta'); await shot('matta');
  await page.locator('[data-matta]').last().click(); await page.waitForTimeout(900); await check('knock'); await shot('knock'); await page.waitForTimeout(2300);
  await page.evaluate(() => { const c = (window as any).cirulla, s = c.game.s; c.home(); s.hands[0] = [8, 0, 1]; s.table = [28, 4, 0 + 23, 1 + 30, 2 + 10]; s.dealer = 1; c.table(false); });
  await page.waitForTimeout(600); await check('table2'); await page.locator('[data-card=d9]').click(); await page.waitForTimeout(300); await check('take'); await shot('take');
  await page.evaluate(() => { const c = (window as any).cirulla, g = c.game, s = g.s; c.home(); s.piles = [[0, 1, 2, 3, 6, 7, 10, 16, 20, 26, 30, 36], [8, 9, 11, 12, 13, 21, 22, 31, 32]]; s.table = []; s.hands = [[], [], [], []]; s.stock = []; s.totals = [21, 9]; s.phase = 'handOver';
    const side = (o: object) => ({ cards: 12, cardsPt: 0, diamonds: 6, diamondsPt: 1, settebello: 1, primiera: 84, primieraPt: 1, piccola: 4, grande: 0, scope: 2, knocks: 3, total: 12, cappotto: false, ...o });
    g.result = { sc: [side({}), side({ settebello: 0, piccola: 0, primiera: null, primieraPt: 0, cardsPt: 1 })], winner: -1 }; c.table(false); });
  await page.waitForTimeout(400); await check('score');
  const rows = page.locator('.ex'); for (let i = 0; i < await rows.count(); i++) { await rows.nth(i).click(); await check(`row ${i}`); if (i === 5) await shot('primiera'); await page.locator('.excard .big').click(); }
  expect(errors).toEqual([]); expect([...new Set(bad)]).toEqual([]);
});
