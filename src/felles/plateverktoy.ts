// Verktøyene som flyter over platene i del 1 og i anlegget:
// - fargeprikken øverst til venstre åpner fargevalget (og tverrsnitt i anlegget)
// - en liten verktøylinje dukker opp ved det du har valgt: farge, autolegg og
//   slett for en ledning, og selg for en komponent
// - ⋯ åpner hurtigmenyen, slik som høyreklikk eller langt trykk
// Knappene er de samme som spillet alltid har brukt (samme id), de er bare flyttet.

interface Cfg { stage: string; svg: string; p: string; sell?: string }
const CFGS: Cfg[] = [
  { stage: '.board', svg: 'svg', p: '', sell: 'sell' },
  { stage: '#a-stage', svg: 'a-svg', p: 'a-' },
];
const $ = (id: string) => document.getElementById(id);

for (const c of CFGS) {
  const svg = $(c.svg);
  const stage = svg?.closest(c.stage) as HTMLElement | null;
  const chip = $(c.p + 'colorChip'), pop = $(c.p + 'colorPop'), sw = $(c.p + 'swatches');
  const ctx = $(c.p + 'ctxBar'), del = $(c.p + 'delWire') as HTMLButtonElement | null;
  const sell = c.sell ? ($(c.sell) as HTMLButtonElement | null) : null;
  const autoW = $(c.p + 'autoW');
  if (!svg || !stage || !chip || !pop || !sw || !ctx || !del) continue;
  const ctxSw = ctx.querySelector('.ctxsw') as HTMLElement;
  const ctxAuto = ctx.querySelector('.ctxAuto') as HTMLButtonElement;

  // ---------- Fargeprikken ----------
  const setPop = (open: boolean) => { pop.hidden = !open; chip.setAttribute('aria-expanded', String(open)); };
  chip.addEventListener("click", () => setPop(!!pop.hidden));
  sw.addEventListener('click', (e) => { if ((e.target as Element).closest('[data-col]')) setTimeout(() => setPop(false), 120); });
  addEventListener('pointerdown', (e) => { if (!pop.hidden && !(e.target as Element).closest?.(`#${chip.id},#${pop.id}`)) setPop(false); }, true);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !pop.hidden) { setPop(false); chip.focus(); } });

  const paintChip = () => {
    const on = sw.querySelector('[data-col][aria-pressed="true"]') as HTMLElement | null;
    const dot = chip.querySelector('.dot') as HTMLElement, lbl = chip.querySelector('.lbl') as HTMLElement;
    if (on) { dot.style.background = on.style.background; dot.style.backgroundImage = on.style.backgroundImage; }
    const name = on?.getAttribute('title') || 'Farge';
    lbl.textContent = name.replace(/\s*\(.*\)$/, '');
    chip.title = `Ledningsfarge: ${name}. Trykk for å velge en annen.`;
  };
  new MutationObserver(paintChip).observe(sw, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
  paintChip();

  // ---------- Verktøylinjen ved det som er valgt ----------
  let at = { x: 0, y: 0 };
  stage.addEventListener('pointerdown', (e) => {
    if (!(e.target as Element).closest?.('#' + svg.id)) return;
    const r = stage.getBoundingClientRect();
    at = { x: e.clientX - r.left, y: e.clientY - r.top };
  }, true);

  const place = () => {
    const wire = !del.disabled, comp = !!sell && !sell.disabled;
    ctx.hidden = !(wire || comp);
    if (ctx.hidden) return;
    ctxAuto.hidden = !wire;
    ctxSw.hidden = !wire;
    if (wire) {
      ctxSw.innerHTML = '';
      for (const b of sw.querySelectorAll<HTMLElement>('[data-col]')) {
        const k = b.dataset.col!;
        const x = document.createElement('button');
        x.type = 'button'; x.className = 'sw'; x.title = b.title; x.setAttribute('aria-label', 'Farge: ' + b.title);
        x.style.background = b.style.background; x.style.backgroundImage = b.style.backgroundImage;
        x.addEventListener('click', () => (sw.querySelector(`[data-col="${k}"]`) as HTMLElement | null)?.click());
        ctxSw.append(x);
      }
    }
    const W = stage.clientWidth, w = ctx.offsetWidth, h = ctx.offsetHeight;
    let top = at.y - h - 22;
    if (top < 58) top = at.y + 26;
    ctx.style.left = Math.max(8, Math.min(W - w - 8, at.x - w / 2)) + 'px';
    ctx.style.top = Math.max(8, top) + 'px';
  };
  const watch = new MutationObserver(() => requestAnimationFrame(place));
  for (const b of [del, sell]) if (b) watch.observe(b, { attributes: true, attributeFilter: ['disabled'] });
  ctxAuto.addEventListener('click', () => autoW?.click());

  // ---------- ⋯ åpner hurtigmenyen ----------
  stage.querySelector('.qmBtn')?.addEventListener('click', (e) => {
    const b = e.currentTarget as HTMLElement, r = b.getBoundingClientRect();
    b.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.right - 250, clientY: r.bottom + 6, button: 2 }));
  });
}
