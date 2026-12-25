import { expect, test, type Page } from '@playwright/test';
const shot = (p: Page, n: string) => p.screenshot({ path: `test-results/${n}.png` });
/** Plays whole hands by tapping, the way a person would, until the score sheet appears. */
async function playHand(p: Page, on?: (step: number) => Promise<void>) {
  for (let i = 0; i < 3000; i++) {
    if (await p.locator('.sheet').count()) return;
    if (await p.locator('[data-matta]').count()) { await p.locator('[data-matta]').first().click(); await p.waitForTimeout(300); continue; } // the choice opens over the knock button, so it comes first
    const knock = p.locator('.knock');
    if (await knock.count()) { await on?.(-1); await knock.click({ force: true, timeout: 2000 }).catch(() => {}); await p.waitForTimeout(300); continue; }
    if (await p.locator('.opts button').count()) { await on?.(-2); await p.locator('.opts button').first().click(); continue; }
    const c = p.locator('.card.mine:not(.wait)');
    if (await c.count()) { await on?.(i); await c.first().click({ timeout: 2000 }).catch(() => {}); }
    await p.waitForTimeout(80);
  }
  throw new Error('hand never ended');
}
for (const n of [2, 4]) test(`play a hand, ${n} players`, async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(String(e)));
  await page.goto('/'); await expect(page.getByRole('heading', { name: 'Cirulla' })).toBeVisible(); await page.waitForTimeout(500); await shot(page, `home${n}`);
  if (n === 4) await page.getByRole('button', { name: '2 against 2' }).click();
  await page.getByRole('button', { name: 'New game' }).click();
  let first = true, tray = true, kn = true;
  await playHand(page, async i => { if (first && i >= 0) { first = false; await shot(page, `table${n}`); } if (tray && i === -2) { tray = false; await page.waitForTimeout(450); await shot(page, `tray${n}`); } if (kn && i === -1) { kn = false; await shot(page, `knock${n}`); } if (i > 260 && i < 300) await shot(page, `mid${n}`); });
  await page.waitForTimeout(300); await shot(page, `score${n}`);
  for (const name of ['Scope', 'Bussate', 'Carte', 'Denari', 'Settebello', 'Primiera', 'Piccola', 'Grande']) {
    await page.locator('.ex', { hasText: name }).click(); await expect(page.locator('.excard h2')).toHaveText(name); await page.waitForTimeout(250); await shot(page, `ex-${name.normalize('NFD').replace(/[^a-z]/gi, '')}${n}`);
    await page.getByRole('button', { name: 'Got it' }).click(); await expect(page.locator('.excard')).toHaveCount(0);
  }
  await page.locator('[data-next]').click(); await expect(page.locator('.sheet')).toHaveCount(0);
  expect(errors).toEqual([]);
  await page.reload(); await page.getByRole('button', { name: /Continue|New game/ }).first().click();
});
test('sheets, decks and offline', async ({ page, context }) => {
  await page.goto('/'); await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.getByRole('button', { name: 'Decks' }).click(); await page.waitForTimeout(700); await shot(page, 'decks');
  await page.locator('[data-deck=trevisane]').click(); await page.waitForTimeout(400); await shot(page, 'home-trevisane');
  for (const s of ['How to play', 'Options', 'Credits']) { await page.getByRole('button', { name: s }).click(); await shot(page, s.replace(/ /g, '')); await page.getByRole('button', { name: 'Done' }).click(); }
  await page.getByRole('button', { name: 'Options' }).click(); await page.locator('[data-back=gondola]').click(); await expect(page.locator('[data-back=gondola]')).toHaveAttribute('aria-pressed', 'true');
  await shot(page, 'options-backs'); await page.getByRole('button', { name: /Backs for every deck/ }).click(); await expect(page.locator('.sheet').last().locator('[data-back]')).toHaveCount(84); await page.waitForTimeout(800); await shot(page, 'all-backs'); await page.getByRole('button', { name: 'Done' }).last().click(); if (await page.getByRole('button', { name: 'Done' }).count()) await page.getByRole('button', { name: 'Done' }).click();
  await context.setOffline(true); await page.reload();
  await page.getByRole('button', { name: 'New game' }).click(); await page.waitForSelector('.card.mine:not(.wait)', { timeout: 30_000 }); await page.waitForTimeout(600); await shot(page, 'table-trevisane');
  expect(await page.evaluate(() => [...document.querySelectorAll<HTMLImageElement>('.card img')].every(i => i.naturalWidth > 0))).toBe(true);
  expect(await page.evaluate(async () => { const u = getComputedStyle(document.querySelector('.card .bk')!).backgroundImage.slice(5, -2); const i = new Image(); i.src = u; await i.decode(); return u.includes('gondola') && i.naturalWidth > 0; })).toBe(true);
});
test('every table can be picked and is kept', async ({ page, context }) => {
  await page.goto('/'); await page.evaluate(async () => { await navigator.serviceWorker.ready; }); await context.setOffline(true);
  const ids = ['verde', 'ardesia', 'vino', 'osteria', 'marmo', 'mare', 'cotto', 'quadretti'];
  for (const id of ids) {
    await page.getByRole('button', { name: 'Options' }).click(); await expect(page.locator('[data-cloth]')).toHaveCount(ids.length);
    if (id === 'verde') { await page.waitForTimeout(500); await shot(page, 'options-tables'); }
    await page.locator(`[data-cloth=${id}]`).click(); await expect(page.locator(`[data-cloth=${id}]`)).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'Done' }).click(); await page.reload();
    expect(await page.evaluate(async () => { const u = getComputedStyle(document.querySelector('#app')!).backgroundImage.match(/url\("(.*?)"\)/)![1]!; const i = new Image(); i.src = u; await i.decode(); return u; })).toContain(`/tables/${id}.webp`);
    await page.waitForTimeout(300); await shot(page, `cloth-home-${id}`);
    await page.getByRole('button', { name: 'New game' }).click(); if (await page.locator('.sheet').count()) await page.locator('.sheet .big').first().click();
    await page.waitForSelector('.card.mine:not(.wait)', { timeout: 30_000 }); await page.waitForTimeout(500); await shot(page, `cloth-play-${id}`);
    await page.getByRole('button', { name: 'Back to menu' }).click();
  }
});
test('a misdeal is shown, then dealt again', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 }); await page.goto('/#test'); await page.waitForSelector('body[data-ready]'); await page.getByRole('button', { name: 'New game' }).click(); await page.waitForTimeout(3000);
  const real = await page.evaluate(() => { const c = (window as any).cirulla, g = c.game, s = g.s; c.home(); const used = [0, 20, 14, 35], rest = [...Array(40).keys()].filter(x => !used.includes(x));
    const fresh = [...Array(40).keys()].filter(x => ![3, 12, 24, 38].includes(x)); s.dealer = 1; s.turn = 0; s.table = [3, 12, 24, 38]; s.hands = [fresh.splice(0, 3), fresh.splice(5, 3)]; s.stock = fresh; s.piles = [[], []]; s.scope = [0, 0]; s.matta = 0; s.phase = 'play'; s.canKnock = [true, true]; s.shown = [false, false];
    s.misdeals = [{ table: used, hands: [rest.splice(4, 3), rest.splice(9, 3)], stock: rest }]; g.opening = true; c.table(true); return s.table.slice(); });
  await expect(page.locator('.say')).toContainText('Smazzata a monte!'); await expect(page.locator('.say span')).toHaveText('2 aces on the table: Baciccia deals again'); await page.waitForTimeout(500); await shot(page, 'misdeal');
  expect(await page.evaluate(() => (window as any).cirulla.game.s.table)).toEqual(real); // the real deal is never overwritten
  await expect(page.locator('.say')).toHaveCount(0, { timeout: 5000 }); await page.waitForTimeout(2600); await shot(page, 'misdeal-after');
  expect(await page.evaluate(() => { const g = (window as any).cirulla.game; return [g.opening, g.s.misdeals.length, new Set([...g.s.table, ...g.s.stock, ...g.s.hands.flat(), ...g.s.piles.flat()]).size]; })).toEqual([false, 0, 40]);
});
