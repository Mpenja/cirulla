// Keeps an installed copy up to date. A phone can keep the app asleep for days without ever starting it afresh, so this looks for a
// new version on every return to it, not just at the start. The new version is saved whole, then takes over when nothing is interrupted.
declare const __BUILT__: string;
export const BUILT = new Date(__BUILT__);
export type Check = 'latest' | 'updating' | 'offline';
const sw = import.meta.env.PROD && 'serviceWorker' in navigator ? navigator.serviceWorker : null;
/** `first`: the very first visit, straight from the site, so nothing can be out of date. `starting`: settles once the app can look for updates. */
let first = false, starting: Promise<unknown> = Promise.resolve();
let reg: ServiceWorkerRegistration | null = null, ready = false, going = false, last = 0, safe: () => boolean = () => false;

/** Moves to the new version, if one is waiting. The game in progress is always saved, and `cirulla:back` opens it again. */
export function renew(atTable = false) {
  if (!ready || going) return false;
  going = true; if (atTable) try { sessionStorage.setItem('cirulla:back', '1'); } catch { /* it opens on the title instead */ }
  location.reload(); return true;
}
export function wasAtTable() { try { const b = sessionStorage.getItem('cirulla:back'); sessionStorage.removeItem('cirulla:back'); return !!b; } catch { return false; } }
async function look() { if (!reg || Date.now() - last < 15_000) return; last = Date.now(); try { await reg.update(); } catch { last = 0; /* no connection: next time */ } }
export async function check(): Promise<Check> {
  if (!sw) return 'latest'; if (!navigator.onLine) return 'offline';
  await Promise.race([starting, new Promise(r => setTimeout(r, 8000))]); // asked before the app has finished starting: wait for it
  if (first) return 'latest'; if (!reg) return 'offline';
  try { await reg.update(); } catch { return 'offline'; }
  return ready || reg.installing || reg.waiting ? 'updating' : 'latest';
}
/** `isSafe` says whether the app may start over at once, `atTable` whether a game is on screen. */
export function keepFresh(isSafe: () => boolean, atTable: () => boolean) {
  if (!sw) return; safe = isSafe;
  first = !sw.controller;
  sw.addEventListener('controllerchange', () => { if (first) { first = false; return; } ready = true; if (safe()) renew(); });
  starting = sw.register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL, updateViaCache: 'none' }).then(r => { reg = r; last = Date.now(); }).catch(() => {});
  const back = () => { if (document.visibilityState !== 'visible') return; if (!renew(atTable())) void look(); };
  document.addEventListener('visibilitychange', back); addEventListener('pageshow', back); addEventListener('online', back); setInterval(back, 30 * 60_000);
}
