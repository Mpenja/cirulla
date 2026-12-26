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
test('taking the settebello gets its own ribbon, however it is won', async ({ page }) => {
  test.setTimeout(120_000); await page.setViewportSize({ width: 390, height: 780 }); await page.goto('/#test'); await page.waitForSelector('body[data-ready]'); await page.getByRole('button', { name: 'New game' }).click(); await page.waitForTimeout(3000);
  // suits: coins 0-9, cups 10-19, swords 20-29, clubs 30-39; the settebello is card 6
  const set = (o: { table: number[]; me: number[]; him: number[]; stock?: number[]; turn?: number; last?: number; opening?: boolean }) => page.evaluate(o => {
    const c = (window as any).cirulla, g = c.game, s = g.s; c.home(); const used = [...o.table, ...o.me, ...o.him], rest = [...Array(40).keys()].filter(x => !used.includes(x));
    s.dealer = 1; s.turn = o.turn ?? 0; s.table = o.table; s.hands = [o.me, o.him]; s.stock = o.stock ?? rest.splice(0, 12); s.piles = [rest.filter(x => !s.stock.includes(x)), []]; s.scope = [0, 0]; s.matta = 0; s.phase = 'play'; s.canKnock = [false, false]; s.shown = [false, false]; s.lastTaker = o.last ?? 0; s.misdeals = [];
    g.opening = !!o.opening; c.table(!!o.opening); }, o);
  const big = page.locator('.say'), small = page.locator('.say span'), tap = (id: string) => page.locator(`.card[data-card=${id}]`).click();
  const sees = async (caption: string) => { await expect(big).toContainText('Settebello!', { timeout: 9000 }); await expect(small).toHaveText(caption); };
  await set({ table: [6, 8], me: [26, 12, 33], him: [29, 38, 14] }); await page.waitForTimeout(900); await tap('s7'); await sees('You take the 7 of diamonds: 1 point'); await page.waitForTimeout(400); await shot(page, 'settebello'); // from the table
  await set({ table: [16, 8], me: [6, 12, 33], him: [29, 38, 14] }); await page.waitForTimeout(900); await tap('d7'); await sees('You take the 7 of diamonds: 1 point'); // played from the hand
  await set({ table: [6], me: [26, 12, 33], him: [29, 38, 14] }); await page.waitForTimeout(900); await tap('s7'); await expect(big).toContainText('Scopa!'); await sees('You take the 7 of diamonds: 1 point'); // after a scopa
  await set({ table: [6, 28], me: [19, 12, 33], him: [26], turn: 1 }); await sees('Baciccia takes the 7 of diamonds: 1 point');
  await set({ table: [6, 28], me: [22], him: [], stock: [], last: 1 }); await page.waitForTimeout(900); await tap('s3'); await sees('Baciccia takes the 7 of diamonds: 1 point'); // swept up at the end
  await set({ table: [6, 10, 22, 33], me: [19, 12, 37], him: [29, 38, 14], opening: true }); await expect(big).toContainText('Quindici!', { timeout: 9000 }); await sees('Baciccia takes the 7 of diamonds: 1 point');
  await set({ table: [6, 8], me: [23, 12, 33], him: [29, 38, 14] }); await page.waitForTimeout(900); await tap('s4'); await page.waitForTimeout(900); await expect(big).toHaveCount(0); // left on the table: nothing
});
for (const [who, n, win] of [['you win', 2, true], ['you lose', 2, false], ['your side wins', 4, true]] as const) test(`the end of a game can't be missed: ${who}`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/#test'); await page.waitForSelector('body[data-ready]');
  if (n === 4) await page.getByRole('button', { name: '2 against 2' }).click();
  await page.getByRole('button', { name: 'New game' }).click(); await page.waitForTimeout(6500);
  // one card left to play, with a score that ends the game
  await page.evaluate(([n, win]) => {
    const c = (window as any).cirulla, g = c.game, s = g.s, hands = n === 2 ? [[33], []] : [[33], [], [], []], used = [33, 28], rest = [...Array(40).keys()].filter(x => !used.includes(x)); c.home();
    g.opening = false; s.misdeals = []; s.dealer = n - 1; s.turn = 0; s.table = [28]; s.hands = hands; s.stock = []; s.piles = win ? [rest, []] : [[], rest]; s.scope = [0, 0]; s.totals = win ? [48, 30] : [30, 48]; s.lastTaker = win ? 0 : 1; s.matta = 0; s.phase = 'play'; s.canKnock = Array(n).fill(false); s.shown = Array(n).fill(false); c.table(false);
  }, [n, win] as const);
  await page.waitForTimeout(700); await page.locator('.card.mine').first().click();
  const end = page.locator('.ending'); await expect(end).toBeVisible({ timeout: 12_000 });
  for (let i = 0; i < 8; i++) { await page.mouse.click(195, 60 + i * 100); await page.waitForTimeout(90); } // hasty taps
  await expect(end).toBeVisible(); await expect(page.locator('.points')).toHaveCount(0);
  await expect(end).toHaveAttribute('aria-label', new RegExp(`^${n === 2 ? 'Hai' : 'Avete'} ${win ? 'vinto' : 'perso'}!`)); await page.waitForTimeout(1700); await shot(page, `ending-${n}-${win}`);
  await page.getByRole('button', { name: 'Vedi i punti' }).click(); await expect(end).toHaveCount(0); await page.waitForTimeout(300); await shot(page, `ending-card-${n}-${win}`);
  const again = page.getByRole('button', { name: 'Rivincita' }); await expect(again).toHaveCSS('background-color', 'rgb(31, 122, 74)'); await again.click(); await expect(page.locator('.points')).toHaveCount(0);
});
test.describe('on a touch screen', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  test('two quick taps never zoom, and two fingers still do', async ({ page }) => {
    await page.goto('/#test'); await page.waitForSelector('body[data-ready]'); await page.getByRole('button', { name: 'New game' }).tap(); await page.waitForTimeout(6500);
    const scale = () => page.evaluate(() => visualViewport!.scale), first = await scale();
    expect(await page.evaluate(() => [...document.querySelectorAll('body, body *')].filter(e => getComputedStyle(e).touchAction !== 'manipulation').length)).toBe(0);
    // Chrome never zooms on a double tap on a page like this, so the check above is the one that counts for Safari
    for (const [x, y] of [[195, 400], [60, 560], [195, 760]] as const) { await page.touchscreen.tap(x, y); await page.waitForTimeout(60); await page.touchscreen.tap(x, y); await page.waitForTimeout(500); }
    expect(await scale()).toBe(first);
    const cdp = await page.context().newCDPSession(page), at = (d: number) => [{ x: 195, y: 400 - d, id: 0 }, { x: 195, y: 400 + d, id: 1 }];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(40) });
    for (let d = 50; d <= 160; d += 10) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(d) }); await page.waitForTimeout(16); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(400);
    expect(await scale()).toBeGreaterThan(first * 1.3);
  });
});
test('sound comes back after leaving the app', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as any, R = window.AudioContext; w.made = []; w.AudioContext = class extends R { played = 0; constructor() { super(); w.made.push(this); } createBufferSource() { this.played++; return super.createBufferSource(); } };
    let v = 'visible'; Object.defineProperty(document, 'visibilityState', { get: () => v }); w.vis = (x: string) => { v = x; document.dispatchEvent(new Event('visibilitychange')); };
  });
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/#test'); await page.waitForSelector('body[data-ready]'); await page.getByRole('button', { name: 'New game' }).click(); await page.waitForTimeout(6500);
  await page.evaluate(() => { const c = (window as any).cirulla, g = c.game, s = g.s, t = [8, 28], me = [23, 12, 33], him = [29, 38, 14], used = [...t, ...me, ...him], rest = [...Array(40).keys()].filter(x => !used.includes(x)); c.home(); g.opening = false; s.misdeals = []; s.dealer = 1; s.turn = 0; s.table = t; s.hands = [me, him]; s.stock = rest.splice(0, 12); s.piles = [rest, []]; s.matta = 0; s.phase = 'play'; s.canKnock = [false, false]; s.shown = [false, false]; c.table(false); });
  await page.waitForTimeout(700); await page.evaluate(() => { (window as any).vis('hidden'); (window as any).vis('visible'); });
  await page.locator('.card[data-card=s4]').click(); await page.waitForTimeout(900);
  const [old, now] = await page.evaluate(() => (window as any).made.map((c: any) => [c.state, c.played])); expect(old[0]).toBe('closed'); expect(now[0]).toBe('running'); expect(now[1]).toBeGreaterThan(0);
});
test('Options says which version this is and looks for a newer one', async ({ page }) => {
  await page.goto('/'); await page.waitForSelector('body[data-ready]'); await page.evaluate(async () => { await navigator.serviceWorker.ready; }); await page.waitForTimeout(1500);
  await page.getByRole('button', { name: 'Options' }).click(); const b = page.locator('[data-update]'); await expect(b).toContainText('This version: '); await b.click(); await expect(b).toContainText('You have the newest version.', { timeout: 10_000 });
});
test('asking for updates straight after the very first start gives the right answer', async ({ page }) => {
  await page.goto('/'); await page.getByRole('button', { name: 'Options' }).click(); const b = page.locator('.row', { hasText: 'Check for updates' }); await b.click(); await expect(b).not.toContainText(/This version|Looking/, { timeout: 10_000 }); await expect(b).toContainText('You have the newest version.');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; }); await page.waitForTimeout(800);
  await page.route('**/sw.js', r => new Promise(f => setTimeout(() => f(r.continue()), 700))); await page.reload(); await page.getByRole('button', { name: 'Options' }).click(); await b.click(); await expect(b).toContainText('You have the newest version.', { timeout: 10_000 });
});
