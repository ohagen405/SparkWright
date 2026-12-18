// Angre i del 1: komponentene, ledningene og plasseringen på montasjeplaten.
import { state } from './state';
import { S, save } from './lagring';
import { simLive } from './simulering';
import { render } from './tegning';
import { drawShop, status } from './butikk';
import { registerBoard, registerCredits } from '../felles/angre';

registerCredits(() => state.G.credits, (v) => { state.G.credits = v; });
registerBoard(() => !(window.ANL && window.ANL.isOpen()), {
  current: () => (state.slotId ? S() : null),
  snap: (st) => ({ comps: st.comps, wires: st.wires, pos: st.pos ?? null, seq: st.seq }),
  restore: (st, s) => {
    st.comps = s.comps; st.wires = s.wires; st.seq = s.seq;
    if (s.pos) st.pos = s.pos; else delete st.pos;
    state.selW = state.selC = state.wiring = state.drag = state.wdrag = null;
  },
  after: (text) => { save(); simLive(); render(); drawShop(); status(text); },
});
