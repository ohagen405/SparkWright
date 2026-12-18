// Spilltilstand som flere moduler både leser og endrer.
// Variablene lå tidligere som `let` i én stor fil. I ES-moduler kan en importert
// variabel ikke tilordnes på nytt, så de bor her og brukes som state.navn.
// Startverdiene settes i modulen som eier dem (se kommentaren bak hver).
export const state: Record<string, any> = {
  PART: undefined, // anlegg/oppgaver/del8-pid.ts
  pvFlow: undefined, // anlegg/frekvensomformer.ts
  view: undefined, // anlegg/simulering.ts
  vb: undefined, // anlegg/simulering.ts
  color: undefined, // anlegg/simulering.ts
  selW: undefined, // anlegg/simulering.ts
  hoverW: undefined, // anlegg/simulering.ts
  wiring: undefined, // anlegg/simulering.ts
  pan: undefined, // anlegg/simulering.ts
  hl: undefined, // anlegg/simulering.ts
  testing: undefined, // anlegg/simulering.ts
  live: undefined, // anlegg/simulering.ts
  plSel: undefined, // anlegg/pls/ladder-editor.ts
  plClr: undefined, // anlegg/pls/ladder-editor.ts
  wdrag: undefined, // anlegg/tegning.ts
  lSel: undefined, // anlegg/tegning.ts
  mdrag: undefined, // anlegg/skap.ts
  ldrag: undefined, // anlegg/skap.ts
};
