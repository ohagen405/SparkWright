// Angre i anlegget (del 2–8): alt i oppgaven unntatt fremgangen
// (fullført, antall forsøk, kjøpte forklaringer og veilederen).
import { state } from './state';
import { ST, save } from './lagring';
import { simLive } from './simulering';
import { rcache } from './tegning';
import { render, status } from './kobling';
import { drawSide } from './sidepanel';
import { registerBoard } from '../felles/angre';

const KEEP = new Set(['done', 'tries', 'attempts', 'hint', 'tut', 'fault', 'bought', 'funded', 'got', 'intro', 'seen']);

registerBoard(() => !!(window.ANL && window.ANL.isOpen()), {
  current: () => ST(),
  snap: (st) => Object.fromEntries(Object.entries(st).filter(([k]) => !KEEP.has(k))),
  restore: (st, s) => {
    for (const k of Object.keys(st)) if (!KEEP.has(k) && !(k in s)) delete st[k];
    Object.assign(st, s);
    state.selW = null; state.wiring = null; state.wdrag = null; state.mdrag = null; state.ldrag = null; state.lSel = null;
  },
  after: (text) => { save(); simLive(); rcache.key = ''; render(); drawSide(); status(text); },
});
