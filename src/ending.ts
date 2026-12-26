// The end of a whole game, on Genoa's lighthouse: it lights up with fireworks when you win, and goes out in the rain when you lose.
// Nothing can be tapped until it has played, so a quick tap meant for a card can't skip past it.
export const ENDING_MS = 2900;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function move(e: Element, frames: Keyframe[], delay: number, duration: number, easing = 'ease-out', more: KeyframeAnimationOptions = {}) {
  const still = calm(); if (still && more.iterations) return;
  e.animate(frames, { delay: still ? 0 : delay, duration: still ? 1 : duration, easing, fill: 'both', ...more });
}
/** Draws every frame for as long as the picture is on screen. The drawing is 390 wide. */
function paint(box: HTMLElement, draw: (g: CanvasRenderingContext2D, t: number, dt: number, h: number) => void) {
  if (calm()) return;
  const c = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1), g = c.getContext('2d'); if (!g) return;
  c.className = 'fill'; box.append(c); c.width = box.clientWidth * d; c.height = box.clientHeight * d; const k = c.width / 390, h = c.height / k; g.scale(k, k);
  const t0 = performance.now(); let last = t0;
  const next = (n: number) => { if (!c.isConnected) return; g.clearRect(0, 0, 390, h); draw(g, (n - t0) / 1000, Math.min(0.05, Math.max(0, (n - last) / 1000)), h); last = n; requestAnimationFrame(next); };
  requestAnimationFrame(next);
}
function fireworks(box: HTMLElement) {
  const colours = ['#ffd86b', '#ff6b57', '#fff2cf', '#7fd0ff', '#ffb03a'], every = 5.4;
  const shots = [[0.9, 95, 190], [1.35, 300, 150], [1.9, 195, 110], [2.6, 70, 130], [3, 320, 215], [3.7, 220, 170], [4.4, 110, 120], [5, 290, 140]] as const;
  const sparks: { x: number; y: number; vx: number; vy: number; life: number; c: string }[] = []; let i = 0;
  paint(box, (g, t, dt) => {
    for (; t > shots[i % shots.length]![0] + every * Math.floor(i / shots.length); i++) {
      const [, x, y] = shots[i % shots.length]!, c = colours[i % colours.length]!;
      for (let k = 0; k < 110; k++) { const a = k / 110 * 2 * Math.PI + Math.random() * 0.1, v = (k % 3 ? 185 : 105) + Math.random() * 25; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c }); }
    }
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (let k = sparks.length; k--;) {
      const s = sparks[k]!, drag = 1 - 1.5 * dt; s.vx *= drag; s.vy = s.vy * drag + 55 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt * 0.55;
      if (s.life <= 0) { sparks.splice(k, 1); continue; }
      g.globalAlpha = Math.min(1, s.life * 1.6); g.strokeStyle = s.c; g.lineWidth = 3.4 * s.life + 0.6; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx * 0.13, s.y - s.vy * 0.13); g.stroke();
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  });
}
function rain(box: HTMLElement) {
  const drops = Array.from({ length: 130 }, () => ({ x: Math.random() * 460, y: Math.random() * 850, v: 520 + Math.random() * 260, l: 10 + Math.random() * 12 }));
  paint(box, (g, t, dt, h) => {
    g.strokeStyle = `rgba(190,215,235,${0.34 * Math.max(0, Math.min(1, (t - 1.4) / 1.2))})`; g.lineWidth = 1.2; g.beginPath();
    for (const d of drops) { d.y += d.v * dt; d.x -= d.v * dt * 0.18; if (d.y > h) { d.y = -20; d.x = Math.random() * 460; } g.moveTo(d.x, d.y); g.lineTo(d.x + d.l * 0.18, d.y - d.l); }
    g.stroke();
  });
}
function harbour(win: boolean) {
  const stars=Array.from({length:60},(_,i)=>`<circle cx="${(i*137.5)%390}" cy="${(i*71.3)%430}" r="${.6+(i%4)*.35}" fill="#fff" opacity="${.35+(i%5)*.12}"/>`).join('');
  const win4 = (x: number, y: number) =>`<rect x="${x}" y="${y}" width="5" height="11" rx="2.5" fill="#3a2a1c"/>`;
  const houses=([[0,24,46],[24,20,62],[44,26,40],[70,18,54],[300,22,50],[322,26,66],[348,20,44],[368,24,58]] as [number, number, number][]).map(([x,w,h],i)=>`<rect x="${x}" y="${640-h}" width="${w}" height="${h}" fill="${['#7d3f35','#8f6a3c','#6d3a41','#8a5a34'][i%4]}"/>`+[0,1].map(a=>[0,1,2].map(b=>`<rect x="${x+4+a*(w/2-1)}" y="${640-h+8+b*14}" width="4" height="6" fill="${(i+a+b)%3?'#ffd98a':'#2a1b18'}"/>`).join('')).join('')).join('');
  return `<svg class="fill" aria-hidden="true" viewBox="0 0 390 760" preserveAspectRatio="xMidYMid slice"><defs>
  <linearGradient id="end-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${win?'#0d1440':'#0c1119'}"/><stop offset=".6" stop-color="${win?'#3a2a66':'#1f2a35'}"/><stop offset=".84" stop-color="${win?'#d9735a':'#3a4650'}"/></linearGradient>
  <linearGradient id="end-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${win?'#6a3f66':'#26343d'}"/><stop offset="1" stop-color="${win?'#101c4a':'#0b131a'}"/></linearGradient>
  <linearGradient id="end-st" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f0dfbd"/><stop offset=".55" stop-color="#d9be90"/><stop offset="1" stop-color="#9c7d55"/></linearGradient>
  <linearGradient id="end-bm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff3b8" stop-opacity=".95"/><stop offset="1" stop-color="#fff3b8" stop-opacity="0"/></linearGradient>
  <radialGradient id="end-gl"><stop offset="0" stop-color="#fff8d0"/><stop offset=".3" stop-color="#ffe07a" stop-opacity=".75"/><stop offset="1" stop-color="#ffcf55" stop-opacity="0"/></radialGradient></defs>
  <rect width="390" height="760" fill="url(#end-sky)"/>${stars}
  ${win?'':'<g class="cloud" fill="#2b3640"><ellipse cx="70" cy="70" rx="130" ry="46"/><ellipse cx="210" cy="50" rx="150" ry="56"/><ellipse cx="350" cy="80" rx="120" ry="46"/><ellipse cx="150" cy="104" rx="110" ry="30" fill="#36434e"/><ellipse cx="300" cy="120" rx="100" ry="26" fill="#36434e"/></g>'}
  <g class="beams"><path d="M195 352L640 292V412z" fill="url(#end-bm)" class="b1"/><path d="M195 352L640 292V412z" fill="url(#end-bm)" class="b2"/></g>
  ${houses}
  <path d="M96 660Q120 618 160 612H232Q276 618 300 660z" fill="#4a3b36"/><path d="M110 660q26-30 56-34l-12 34zM240 626q30 6 46 34h-40z" fill="#5f4d45"/>
  <rect x="164" y="500" width="62" height="116" fill="url(#end-st)"/><rect x="158" y="492" width="74" height="10" fill="#e7d2a8"/><path d="M160 492v-7M170 492v-7M180 492v-7M190 492v-7M200 492v-7M210 492v-7M220 492v-7M230 492v-7M159 485h72" stroke="#6e5638" stroke-width="1.6"/>
  <g transform="translate(183 540)"><path d="M0 0h24v18q0 12-12 17q-12-5-12-17z" fill="#fff"/><path d="M9.500 0h5v34h-5zM0 10h24v5H0z" fill="#c4312b"/></g>${win4(174,512)}${win4(211,512)}
  <rect x="173" y="398" width="44" height="88" fill="url(#end-st)"/><rect x="167" y="390" width="56" height="9" fill="#e7d2a8"/><path d="M169 390v-7M178 390v-7M187 390v-7M196 390v-7M205 390v-7M214 390v-7M221 390v-7M168 383h54" stroke="#6e5638" stroke-width="1.6"/>${win4(192.500,412)}${win4(192.500,446)}
  <rect x="183" y="336" width="24" height="54" fill="#27303a"/><rect class="lamp" x="185.500" y="339" width="19" height="34" fill="#fff0a8"/><path d="M191 339v34M199 339v34M183 356h24" stroke="#27303a" stroke-width="1.5"/><path d="M180 337q15-24 30 0z" fill="#2f3b46"/><path d="M195 324v-12" stroke="#2f3b46" stroke-width="2.500"/>
  <circle class="glow" cx="195" cy="356" r="80" fill="url(#end-gl)"/>
  <rect y="640" width="390" height="120" fill="url(#end-sea)"/><g stroke="${win?'#ffc98a':'#6d8391'}" stroke-width="2" stroke-linecap="round" opacity=".6" class="wv"><path d="M20 668h60M120 660h40M230 666h70M330 660h44M60 690h50M160 684h80M290 692h60M10 716h70M130 712h50M220 720h90M40 740h60M180 744h70M310 738h60"/></g></svg>`;
}
/** Sets the scene going in an empty box that is already on the page. The ribbon, score and button go in afterwards. */
export function lanterna(box: HTMLElement, win: boolean) {
  box.insertAdjacentHTML('beforeend', harbour(win)); const q = (s: string) => box.querySelector<SVGElement>(s)!, [b1, b2] = [q('.b1'), q('.b2')];
  b1.style.transformOrigin = b2.style.transformOrigin = '195px 352px'; b2.style.transform = 'scaleX(-1)';
  if (win) {
    move(q('.lamp'), [{ fill: '#59564a' }, { fill: '#59564a', offset: 0.7 }, { fill: '#fff6c4' }], 150, 350, 'linear'); move(q('.glow'), [{ opacity: 0 }, { opacity: 1 }], 400, 350); move(q('.beams'), [{ opacity: 0 }, { opacity: 1 }], 450, 400);
    for (const [b, delay] of [[b1, 0], [b2, -2600]] as const) move(b, [{ transform: 'scaleX(1)', opacity: 0.75 }, { transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(-1)', opacity: 0.75 }, { transform: 'scaleX(0)', opacity: 0.1 }, { transform: 'scaleX(1)', opacity: 0.75 }], delay, 5200, 'linear', { iterations: Infinity });
    fireworks(box);
  } else {
    const flicker = [1, 1, 0.2, 0.9, 0.15, 0.7, 0.1, 0.45, 0, 0];
    for (const s of ['.beams', '.glow']) move(q(s), flicker.map(opacity => ({ opacity })), 300, 1500, 'linear');
    move(q('.lamp'), flicker.map(o => ({ fill: o > 0.5 ? '#fff0a8' : '#4c4b43' })), 300, 1500, 'linear'); move(q('.cloud'), [{ transform: 'translateY(-190px)' }, { transform: 'none' }], 200, 2000);
    rain(box);
  }
  move(q('.wv'), [{ transform: `translateX(${win ? -8 : -14}px)` }, { transform: `translateX(${win ? 8 : 14}px)` }], 0, win ? 2200 : 1500, 'ease-in-out', { iterations: Infinity, direction: 'alternate' });
}
export function drop(ribbon: Element, score: Element, win: boolean) {
  if (win) move(ribbon, [{ transform: 'scale(.1) rotate(-8deg)', opacity: 0 }, { transform: 'scale(1.12) rotate(1deg)', opacity: 1, offset: 0.6 }, { transform: 'none', opacity: 1 }], 900, 620);
  else move(ribbon, [{ transform: 'translateY(-60px) rotate(-3deg)', opacity: 0 }, { transform: 'translateY(6px) rotate(1deg)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], 1700, 900, 'ease-in-out');
  move(score, [{ opacity: 0 }, { opacity: 1 }], win ? 1350 : 2150, 400);
}
