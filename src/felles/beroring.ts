// Berøring og trefflate på montasjeplatene (#svg i del 1 og #a-svg i anlegget).
//
// - Klemmene får en større trefflate: trykker du litt ved siden av en klemme,
//   treffer du den nærmeste. Klemmen som vil bli truffet, får en oransje ring.
// - Spillet merker selv om det brukes med finger (klassen `touch` på <html>).
// - Med finger: klyp for å zoome, to fingre for å flytte platen, og langt trykk
//   åpner hurtigmenyen (med «Hjelp» for komponenten du holder på).
//
// Modulen legger seg foran spillets egne pekerhendelser. Den sender spillet
// vanlige pointer-hendelser, bare flyttet til klemmen eller utsatt til vi vet
// om fingeren skal trykke, dra, klype eller holde.

/** Zoom og flytting for én plate. Koordinatene er i skjermpunkter. */
export interface Viewport {
  zoomAt(factor: number, clientX: number, clientY: number): void;
  panBy(dx: number, dy: number): void;
}

const viewports = new Map<Element, Viewport>();

/** Kalles av del 1 og anlegget for å la klyping og tofingerflytting styre platen. */
export function registerViewport(board: Element, api: Viewport): void {
  viewports.set(board, api);
}

const BOARD = '#svg, #a-svg';
// Ting på platen som har sin egen betydning. Dem flytter vi ikke til en klemme.
const OWN = '[data-t],[data-press],[data-btn],[data-es],[data-sw5],[data-pot],[data-emc],[data-h],[data-cp],[data-mot],[data-amod],[data-info],[data-base],[data-slot],[data-li],[data-out]';
// Knapper som skal holdes inne (START, STOPP …). De får aldri langt trykk.
const HOLD = '[data-press],[data-btn],[data-es]';

const TAP_MOVE = 8; // så langt fingeren kan flytte seg før et trykk blir en draing
const LONG_PRESS_MS = 500;

const root = document.documentElement;
const setTouch = (on: boolean) => root.classList.toggle('touch', on);
setTouch(matchMedia('(pointer: coarse)').matches);

const boardOf = (t: EventTarget | null): SVGSVGElement | null =>
  t instanceof Element ? (t.closest(BOARD) as SVGSVGElement | null) : null;

// ---------- Større trefflate på klemmene ----------

function centre(el: Element) {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 };
}

/** Nærmeste klemme innenfor trefflaten, eller null. */
function nearestTerminal(board: Element, x: number, y: number, touch: boolean): Element | null {
  let best: Element | null = null;
  let bestD = Infinity;
  for (const el of board.querySelectorAll('[data-t]')) {
    const c = centre(el);
    if (!c.r) continue;
    // Trefflaten følger zoomen, men er aldri mindre enn min og aldri større enn max.
    const reach = touch ? Math.min(32, Math.max(14, c.r * 4)) : Math.min(18, Math.max(10, c.r * 3));
    const d = Math.hypot(c.x - x, c.y - y);
    if (d <= reach && d < bestD) { best = el; bestD = d; }
  }
  return best;
}

let ring: Element | null = null;
function showRing(el: Element | null) {
  if (ring === el) return;
  ring?.classList.remove('snap');
  ring = el;
  el?.classList.add('snap');
}

/** Hvor en hendelse skal treffe: på klemmen den er nær, ellers der den er. */
function aim(board: Element, target: Element, x: number, y: number, touch: boolean, onlyFree: boolean) {
  if (onlyFree && target.closest(OWN)) return { target, x, y };
  const hit = document.elementFromPoint(x, y);
  if (hit && hit.closest('[data-t]')) return { target, x, y };
  const t = nearestTerminal(board, x, y, touch);
  if (!t) return { target, x, y };
  const c = centre(t);
  return { target: onlyFree ? t : target, x: c.x, y: c.y };
}

function send(type: string, target: EventTarget, src: PointerEvent, x: number, y: number) {
  target.dispatchEvent(new PointerEvent(type, {
    bubbles: true, cancelable: true, composed: true,
    pointerId: src.pointerId, pointerType: src.pointerType, isPrimary: src.isPrimary,
    clientX: x, clientY: y, screenX: src.screenX, screenY: src.screenY,
    button: type === 'pointermove' ? -1 : src.button,
    buttons: type === 'pointerup' ? 0 : 1,
    shiftKey: src.shiftKey, ctrlKey: src.ctrlKey, altKey: src.altKey, metaKey: src.metaKey,
  }));
}

// ---------- Fingre ----------

interface Finger {
  id: number; board: SVGSVGElement; target: Element;
  sx: number; sy: number; x: number; y: number;
  down: PointerEvent; forwarded: boolean; done: boolean; timer: number;
}
const fingers = new Map<number, Finger>();
let pinch: { d: number; mx: number; my: number; board: SVGSVGElement } | null = null;
let swallowClickUntil = 0;

function forwardDown(f: Finger) {
  f.forwarded = true;
  clearTimeout(f.timer);
  const a = aim(f.board, f.target, f.sx, f.sy, true, true);
  send('pointerdown', a.target, f.down, a.x, a.y);
}

function stopFinger(f: Finger) {
  clearTimeout(f.timer);
  // Avslutt det fingeren holdt på med, langt utenfor platen, så ingen ledning blir trukket.
  if (f.forwarded && !f.done) send('pointerup', f.board, f.down, -99999, -99999);
  f.done = true;
}

function startPinch() {
  const [a, b] = [...fingers.values()];
  for (const f of [a, b]) stopFinger(f);
  pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, board: a.board };
  swallowClickUntil = Date.now() + 600;
}

function movePinch() {
  if (!pinch) return;
  const [a, b] = [...fingers.values()];
  if (!a || !b) return;
  const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  const vp = viewports.get(pinch.board);
  if (vp) {
    vp.panBy(mx - pinch.mx, my - pinch.my);
    if (d > 10 && pinch.d > 10) vp.zoomAt(pinch.d / d, mx, my);
  }
  pinch.d = d; pinch.mx = mx; pinch.my = my;
}

function longPress(f: Finger) {
  if (f.forwarded || f.done || pinch) return;
  f.done = true;
  swallowClickUntil = Date.now() + 800;
  navigator.vibrate?.(15);
  const el = document.elementFromPoint(f.x, f.y) || f.target;
  el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, composed: true, clientX: f.x, clientY: f.y, button: 2 }));
}

// ---------- Hendelsene ----------

const stop = (e: Event) => { e.stopImmediatePropagation(); };

addEventListener('pointerdown', (e) => {
  if (!e.isTrusted) return;
  const touch = e.pointerType === 'touch' || e.pointerType === 'pen';
  setTouch(touch);
  const board = boardOf(e.target);
  if (!board) return;
  const target = e.target as Element;

  if (!touch) {
    // Mus: flytt trykket til klemmen hvis det er nær en.
    const a = aim(board, target, e.clientX, e.clientY, false, true);
    if (a.target !== target) { stop(e); send('pointerdown', a.target, e, a.x, a.y); }
    return;
  }

  stop(e);
  e.preventDefault();
  const f: Finger = { id: e.pointerId, board, target, sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY, down: e, forwarded: false, done: false, timer: 0 };
  fingers.set(e.pointerId, f);
  if (fingers.size === 2) { startPinch(); return; }
  if (fingers.size > 2 || pinch) { f.done = true; return; }
  if (target.closest(HOLD)) { forwardDown(f); return; }
  f.timer = window.setTimeout(() => longPress(f), LONG_PRESS_MS);
}, true);

let raf = 0;
addEventListener('pointermove', (e) => {
  if (!e.isTrusted) return;
  const f = fingers.get(e.pointerId);
  if (!f) {
    if (e.pointerType === 'mouse') setTouch(false);
    // Vis hvilken klemme musa vil treffe.
    const board = boardOf(e.target) || (ring ? boardOf(ring) : null);
    const x = e.clientX, y = e.clientY;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => showRing(board ? nearestTerminal(board, x, y, false) : null));
    return;
  }
  stop(e);
  f.x = e.clientX; f.y = e.clientY;
  if (pinch) { movePinch(); return; }
  if (f.done) return;
  if (!f.forwarded) {
    if (Math.hypot(f.x - f.sx, f.y - f.sy) < TAP_MOVE) return;
    forwardDown(f);
  }
  send('pointermove', f.board, e, f.x, f.y);
  showRing(nearestTerminal(f.board, f.x, f.y, true));
}, true);

function up(e: PointerEvent) {
  if (!e.isTrusted) return;
  const f = fingers.get(e.pointerId);
  if (!f) {
    // Mus: slipp på klemmen hvis det er nær en (for å trekke ledning ved å dra).
    const board = boardOf(e.target) || boardOf(document.elementFromPoint(e.clientX, e.clientY));
    if (board && e.type === 'pointerup') {
      const a = aim(board, e.target as Element, e.clientX, e.clientY, false, false);
      if (a.x !== e.clientX || a.y !== e.clientY) { stop(e); send('pointerup', a.target, e, a.x, a.y); }
    }
    return;
  }
  stop(e);
  fingers.delete(e.pointerId);
  clearTimeout(f.timer);
  showRing(null);
  if (pinch) { if (!fingers.size) pinch = null; return; }
  if (f.done) return;
  if (e.type === 'pointercancel') { stopFinger(f); return; }
  if (!f.forwarded) forwardDown(f);
  const a = aim(f.board, f.board, e.clientX, e.clientY, true, false);
  send('pointerup', a.target, e, a.x, a.y);
}
addEventListener('pointerup', up, true);
addEventListener('pointercancel', up, true);

// Etter langt trykk eller klyping skal ikke nettleseren også «klikke».
addEventListener('click', (e) => { if (Date.now() < swallowClickUntil && boardOf(e.target)) { stop(e); e.preventDefault(); } }, true);
// Nettleserens egen meny ved langt trykk: vi lager vår egen.
addEventListener('contextmenu', (e) => { if (e.isTrusted && root.classList.contains('touch') && boardOf(e.target)) { stop(e); e.preventDefault(); } }, true);
