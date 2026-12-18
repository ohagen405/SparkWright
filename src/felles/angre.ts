// Angre: går tilbake til forrige tilstand på platen (Ctrl+Z, knappen «Angre» og hurtigmenyen).
//
// Hver gang spillet lagrer, tar vi et øyeblikksbilde av platen hvis den er endret.
// Del 1 og anlegget melder hver sin plate inn med registerBoard. Bildene ligger
// bare i minnet, så historikken starter på nytt når siden lastes.
//
// Credits: Bare kjøp og salg på platen blir angret. Kjøp en komponent og angre,
// så får du pengene tilbake. Det en test koster eller gir, blir stående, fordi
// det kommer med i grunnlaget for forrige bilde og aldri blir angret.

export interface Board {
  /** Objektet som holder platen nå, eller null hvis platen ikke er i bruk. */
  current(): object | null;
  /** Delene av objektet som skal kunne angres. */
  snap(o: any): any;
  /** Sett delene tilbake. */
  restore(o: any, snap: any): void;
  /** Tegn på nytt, lagre og si fra. */
  after(text: string): void;
}

/** credits: credits etter siste lagring med denne platen. delta: det handlingen kostet eller ga. */
interface Entry { snap: any; fp: string; credits: number; delta: number }

const boards: { active: () => boolean; board: Board }[] = [];
const history = new WeakMap<object, Entry[]>();
const MAX = 60;
let credits = { get: () => 0, set: (_: number) => {} };

export function registerBoard(active: () => boolean, board: Board) { boards.push({ active, board }); }
export function registerCredits(get: () => number, set: (v: number) => void) { credits = { get, set }; }

function active(): { board: Board; o: object } | null {
  for (const b of boards) {
    if (!b.active()) continue;
    const o = b.board.current();
    if (o) return { board: b.board, o };
  }
  return null;
}

function take(board: Board, o: object): Entry {
  const snap = JSON.parse(JSON.stringify(board.snap(o)));
  return { snap, fp: JSON.stringify(snap), credits: credits.get(), delta: 0 };
}

/** Sørg for at platen har et første bilde, før noe blir endret. */
function baseline() {
  const a = active();
  if (!a) return;
  if (!history.has(a.o)) history.set(a.o, [take(a.board, a.o)]);
  update();
}

/** Kalles hver gang spillet lagrer. */
export function noteSave() {
  const a = active();
  if (!a) return;
  const h = history.get(a.o);
  const e = take(a.board, a.o);
  if (!h) { history.set(a.o, [e]); update(); return; }
  const top = h[h.length - 1];
  if (top.fp === e.fp) top.credits = e.credits; // samme plate: bare nytt grunnlag for credits
  else { e.delta = e.credits - top.credits; h.push(e); if (h.length > MAX) h.splice(0, h.length - MAX); }
  update();
}

export function canUndo(): boolean {
  const a = active();
  const h = a && history.get(a.o);
  return !!h && h.length > 1;
}

export function undo() {
  const a = active();
  const h = a && history.get(a.o);
  if (!a || !h || h.length < 2) return;
  const top = h.pop()!;
  const prev = h[h.length - 1];
  a.board.restore(a.o, JSON.parse(JSON.stringify(prev.snap)));
  const diff = -top.delta;
  credits.set(credits.get() + diff);
  prev.credits = credits.get();
  a.board.after(diff > 0 ? `Angret. Du fikk ${diff} credits tilbake.` : diff < 0 ? `Angret. Det kostet ${-diff} credits.` : 'Angret.');
  update();
}

function update() {
  const on = canUndo();
  for (const id of ['undo', 'a-undo']) {
    const b = document.getElementById(id) as HTMLButtonElement | null;
    if (b) b.disabled = !on;
  }
}

// Ta grunnbildet før en handling kan endre platen.
for (const t of ['pointerdown', 'keydown', 'click'] as const) addEventListener(t, baseline, true);
setInterval(update, 700);

for (const id of ['undo', 'a-undo']) document.getElementById(id)?.addEventListener('click', undo);
addEventListener('keydown', (e) => {
  if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.key.toLowerCase() !== 'z') return;
  const t = e.target as HTMLElement;
  if (t && t.closest && t.closest('input,textarea,select,[contenteditable]')) return;
  if ([...document.querySelectorAll('.overlay')].some((o) => !(o as HTMLElement).hidden && o.id !== 'anl')) return;
  e.preventDefault();
  undo();
});
