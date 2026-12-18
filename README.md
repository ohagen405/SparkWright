# Sparkwright

Et koblingsspill for elektro- og automasjonsfag. Eleven kjøper komponenter, monterer dem og trekker ledninger, og spillet tester koblingen og forklarer feil faglig. Del 1 er én montasjeplate. Del 2–8 er et anlegg med styreskap, betjeningspaneler, motor, frekvensomformer, PLS, HMI og PID-regulering.

**Spill på nett:** https://ohagen405.github.io/SparkWright/

## Kjøre lokalt

Du trenger [Node.js](https://nodejs.org) 20 eller nyere.

```sh
npm install
npm run dev      # starter spillet på http://localhost:5173 og laster på nytt når du lagrer
npm run build    # sjekker TypeScript og bygger en ferdig versjon i dist/
npm run preview  # viser den ferdige versjonen
```

Hver gang `main` oppdateres på GitHub, bygges spillet og legges ut på lenken over (se `.github/workflows/deploy.yml`).

## Hvor ligger hva

```
index.html                  HTML-en for alle skjermbildene
src/main.ts                 inngangen: laster stiler og delene i riktig rekkefølge
src/styles/                 CSS for del 1 og for anlegget
src/del1/                   del 1, montasjeplaten
  komponenter.ts            komponentene: mål, klemmer og interne forbindelser
  nivaer.ts                 nivåene og oppdragene
  butikk.ts                 butikken
  simulering.ts             strømmen gjennom koblingen
  test.ts                   testmotoren, credits og hint
  tegning.ts, zoom.ts       tegning av platen, mus og zoom
  skjema.ts                 strømveiskjema
  lagring.ts                lagring i nettleseren
  ...
src/anlegg/                 del 2–8, anlegget
  basis.ts, moduler.ts      komponenter og moduler
  oppgaver/                 oppgavene, én fil per del
  skap.ts                   montasje i skapet: DIN-skinner, kanaler, komponenter
  frekvensomformer.ts       frekvensomformeren
  pls/                      PLS: kjøring og ladder-editor
  hmi.ts                    HMI-panelet
  simulering.ts, test.ts    simulering og testmotor
  ...
src/felles/                 hjelp (F1), hurtigmenyen (høyreklikk) og berøring
  angre.ts                  angre (knappen, Ctrl+Z og hurtigmenyen), brukt av del1/angre.ts og anlegg/angre.ts
  plateverktoy.ts           knappene som flyter over platen og verktøylinjen ved valgt ledning/komponent
  beroring.ts               større trefflate på klemmene, klyp-zoom, tofingerflytting og langt trykk
```

### Om koden

Koden ble flyttet ut fra én stor HTML-fil uten å endre hvordan spillet virker. Derfor:

- Hver modul importerer modulen foran seg først (`import './forrige'`). Det sørger for at koden kjører i samme rekkefølge som før. Listen står i `src/del1/index.ts` og `src/anlegg/index.ts`.
- Variabler som flere moduler endrer, ligger i `state.ts` og brukes som `state.navn`.
- Del 1 og anlegget snakker sammen gjennom `window.SWH`, `window.ANL` og noen få andre (se `src/globals.d.ts`).
- Filene starter med `// @ts-nocheck`. TypeScript er satt opp med streng sjekk, så når du rydder i en fil kan du fjerne den linjen og legge til typer der, én fil om gangen.
