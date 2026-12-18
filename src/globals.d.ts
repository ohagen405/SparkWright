// Funksjoner som delene av spillet deler med hverandre gjennom window.
// Del 1 og anlegget (del 2–8) snakker sammen bare gjennom disse.
export {};
declare global {
  interface Window {
    /** Del 1 sitt grensesnitt mot anlegget: meny, spilltilstand, lagring, nivåer, diplom. */
    SWH: any;
    /** Anlegget (del 2–8): open, close, isOpen, tasks, go. */
    ANL: any;
    /** Hjelp for komponenter (F1 og høyreklikk). */
    SWHELP: any;
    /** Tegnefunksjoner for strømveiskjema, delt fra del 1 til anlegget. */
    SWLAD: any;
    /** Testtilgang til del 1 sin tilstand (utviklermodus). */
    SWT: any;
    /** Vinduet som vises når et nivå er fullført. */
    SWWIN: any;
    webkitAudioContext: typeof AudioContext;
  }
}
