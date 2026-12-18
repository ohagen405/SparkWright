// Spilltilstand som flere moduler både leser og endrer.
// Variablene lå tidligere som `let` i én stor fil. I ES-moduler kan en importert
// variabel ikke tilordnes på nytt, så de bor her og brukes som state.navn.
// Startverdiene settes i modulen som eier dem (se kommentaren bak hver).
export const state: Record<string, any> = {
  G: undefined, // del1/lagring.ts
  slots: undefined, // del1/lagring.ts
  slotId: undefined, // del1/lagring.ts
  color: undefined, // del1/lagring.ts
  hoverW: undefined, // del1/lagring.ts
  selW: undefined, // del1/lagring.ts
  selC: undefined, // del1/lagring.ts
  wiring: undefined, // del1/lagring.ts
  drag: undefined, // del1/lagring.ts
  testing: undefined, // del1/lagring.ts
  live: undefined, // del1/lagring.ts
  wdrag: undefined, // del1/tegning.ts
  view: undefined, // del1/zoom.ts
};
