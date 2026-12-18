// @ts-nocheck
// Faglige tilbakemeldinger når en test feiler
import './komponenter'; // kjøres etter denne, som i den gamle enkeltfilen

// ---------- Faglige tilbakemeldinger ----------
export function diag1(i,r){
  if(i===0)return r.E.size?'Spolen på kontaktoren får spenning før start er trykket. Sjekk at startknappen er koblet med sluttekontakten 13–14, og at ingen ledning går forbi den.':'Pumpen går uten at kontaktoren har trukket. Hovedstrømmen fra motorvernbryteren (2, 4, 6) må gå gjennom kontaktoren (1–2, 3–4, 5–6) før den går til motoren.';
  if(i===1)return r.E.size?mainDiag(r):'Spolen på kontaktoren får ikke spenning når du trykker start. Følg strømveien: +24 V → nødstoppen 11–12 → 95–96 på motorvernbryteren → stopp 11–12 → start 13–14 → A1 på kontaktoren. Og fra A2 på kontaktoren tilbake til 0 V.';
  if(i===2)return 'Pumpen stopper når du slipper start. Selvholdet mangler: koble hjelpekontakten 13–14 på kontaktoren parallelt med startknappen.';
  if(i===3)return 'Stoppknappen virker ikke. Stoppknappen (11–12) må ligge i serie før både startknappen og selvholdet, så den bryter hele spolekretsen.';
  return 'Pumpen starter av seg selv når du slipper stopp. Sjekk at selvholdet går via stoppknappen og ikke rett fra +24 V.';
}
export function mainDiag(r){
  if(r.phases===0)return 'Kontaktoren trekker, men motoren får ingen faser. Koble 2, 4, 6 på motorvernbryteren til 1, 3, 5 på kontaktoren, og 2, 4, 6 på kontaktoren til motoren U1, V1 og W1.';
  if(r.phases<3)return `Kontaktoren trekker, men motoren får bare ${r.phases} fase${r.phases>1?'r':''}. Den vil brumme uten å starte. Sjekk at alle tre fasene går gjennom kontaktoren til U1, V1 og W1.`;
  return 'Kontaktoren trekker, men motoren får ikke én fase på hver av U1, V1 og W1. Sjekk hovedstrømmen fra kontaktoren til motoren.';
}
export const M2={
  path:'Spolen på kontaktoren får ikke spenning når du trykker start. Følg strømveien: +24 V → nødstoppen 11–12 → 95–96 på motorvernbryteren → stopp 11–12 → start 13–14 → A1 på kontaktoren, og fra A2 på kontaktoren tilbake til 0 V.',
  gEarly:'Den grønne driftslampen lyser før pumpen er startet. Den skal få spenning først når kontaktoren trekker: koble den parallelt med spolen A1–A2 på kontaktoren.',
  yEarly:'Den gule feillampen lyser selv om motorvernbryteren ikke har løst ut. Den skal få spenning gjennom feilkontakten 97–98 på motorvernbryteren, som bare lukker når motorvernbryteren har løst ut.',
  gMissing:'Pumpen går, men den grønne driftslampen lyser ikke. Koble lampen parallelt med spolen A1–A2 på kontaktoren, så får den 24 V når kontaktoren trekker.',
  swap:'Lampene er byttet om. Grønn betyr normal drift, og gul betyr unormal tilstand (NEK EN 60204-1). Den grønne skal lyse når pumpen går, og den gule når motorvernbryteren har løst ut.',
  q1series:'Motorvernbryteren har løst ut, men kontaktoren holder seg fortsatt inne. Hvis ingen merker det, starter pumpen av seg selv når motorvernbryteren slås inn igjen, og det er farlig for den som har rettet feilen. Koble feilkontakten 95–96 (NC) på motorvernbryteren i serie i styrestrømmen, rett etter nødstoppen og før stoppknappen.',
  yMissing:'Motorvernbryteren har løst ut, men den gule feillampen lyser ikke. Koble +24 V gjennom 97–98 på motorvernbryteren til lampens X1, og X2 til 0 V.',
  gAfter:'Den grønne lampen lyser fortsatt etter at motorvernbryteren har løst ut. Driftslampen skal bare lyse når kontaktoren har trukket.',
  restart:'Pumpen starter av seg selv når motorvernbryteren slås inn igjen. Det er farlig for den som har rettet feilen. Kontaktoren må falle ut når motorvernbryteren løser ut: koble 95–96 (NC) på motorvernbryteren i serie i styrestrømmen.',
  yStays:'Den gule lampen lyser fortsatt etter at motorvernbryteren er slått inn igjen. Den skal bare få spenning gjennom 97–98 på motorvernbryteren.',
  gStays:'Pumpen stopper, men den grønne lampen lyser fortsatt. Driftslampen skal henge sammen med kontaktoren, ikke ligge direkte på +24 V.'
};
export const MS={
  estop:'Pumpen stopper ikke når du trykker nødstopp. Nødstoppen (NC 11–12) skal ligge først i serie i styrestrømmen, før stoppknappen og startknappen, slik at den bryter spenningen til alle spolene uansett hva som skjer ellers.',
  restart:'Pumpen starter av seg selv når nødstoppen vris ut igjen. Det er ikke lov: etter en nødstopp skal maskinen bare starte når noen trykker start på nytt. Selvholdet må gå via nødstoppen, så det faller ut når nødstoppen trykkes.',
  rMissing:'Pumpen står, men den røde lampen lyser ikke. Koble +24 V gjennom brytekontakten 21–22 (NC) på kontaktoren til X1 på den røde lampen, og X2 til 0 V.',
  rRun:'Den røde lampen lyser selv om pumpen går. Den skal få spenning gjennom 21–22 (NC) på kontaktoren, som åpner når kontaktoren trekker.',
  rAfter:'Pumpen er stoppet, men den røde lampen lyser ikke. Den skal lyse hver gang kontaktoren er ute: koble den gjennom 21–22 på kontaktoren.'
};
export const M3={
  start:n=>`Pumpen starter ikke når du trykker ${n}. Startknappene skal stå i parallell med hverandre og med selvholdet 13–14 på kontaktoren, slik at hver av dem kan starte pumpen alene. Følg strømveien: +24 V → nødstoppen 11–12 → 95–96 på motorvernbryteren → stoppknappene 11–12 i serie → startknappene 13–14 i parallell → A1 på kontaktoren, og fra A2 tilbake til 0 V.`,
  stop:n=>`Pumpen stopper ikke når du trykker ${n}. Stoppknappene skal stå i serie, slik at hver av dem bryter hele spolekretsen. Står de i parallell, må begge trykkes for å stoppe. Selvholdet må også gå via begge stoppknappene.`
};
export const M4={
  path:n=>`Pumpen starter ikke når du trykker ${n}. Følg strømveien: +24 V → nødstoppen 11–12 → 95–96 på motorvernbryteren → stoppknappen 11–12 → ${n} 13–14 → 21–22 på den andre kontaktoren → A1 på kontaktoren, og fra A2 tilbake til 0 V.`,
  hold:'Pumpen stopper når du slipper startknappen. Hver kontaktor trenger sitt eget selvhold: koble 13–14 på kontaktoren parallelt med sin egen startknapp.',
  both:'Begge kontaktorene trekker samtidig. Da kobles L1 og L3 sammen gjennom kontaktorene, og det blir kortslutning. Lag forrigling: koble brytekontakten 21–22 på den ene kontaktoren i serie med spolen på den andre, og omvendt.',
  lost:n=>`Pumpen stoppet da du trykket ${n}. Startknappen for motsatt vei skal ikke påvirke kontaktoren som er inne. Sjekk at hver startknapp bare går til sin egen kontaktor.`,
  same:'Pumpen går samme vei med begge startknappene. Den andre kontaktoren skal bytte om to faser: koble L3 inn på 1 og L1 inn på 5 på den andre kontaktoren, så går motoren motsatt vei.',
  stop:'Pumpen stopper ikke når du trykker stopp. Stoppknappen må ligge i serie før begge startkretsene og begge selvholdene.'
};
export const M5={
  rest:'En kontaktor eller tidsreléet får spenning før start er trykket. Alt i styrestrømmen skal gå via stoppknappen og startknappen eller selvholdet.',
  path:'Ingen kontaktor trekker når du trykker start. Følg strømveien: +24 V → nødstoppen 11–12 → 95–96 på motorvernbryteren → stoppknappen 11–12 → startknappen 13–14 → A1 på nettkontaktoren, og fra A2 tilbake til 0 V.',
  noY:'Kontaktorer trekker, men motoren går ikke. I stjerne skal nettkontaktoren mate U1, V1 og W1, og stjernekontaktoren skal koble U2, V2 og W2 sammen. Stjernekontaktoren får spenning via 15–16 på tidsreléet, og 21–22 på trekantkontaktoren.',
  directD:'Pumpen starter rett i trekant. Den skal starte i stjerne for å holde startstrømmen nede. Stjernekontaktoren styres av 15–16 på tidsreléet, og trekantkontaktoren av 15–18, som først lukker etter 3 sekunder.',
  hold:'Pumpen stopper når du slipper start. Koble 13–14 på nettkontaktoren parallelt med startknappen som selvhold, og la tidsreléet og stjernekontaktoren få spenning etter selvholdet.',
  early:'Pumpen gikk over til trekant før tiden var ute. Trekantkontaktoren skal styres av 15–18 på tidsreléet, som først lukker etter 3 sekunder.',
  noD:'Etter 3 sekunder skal pumpen gå i trekant, men den stoppet. Stjernekontaktoren skal slippe og trekantkontaktoren trekke via 15–18 på tidsreléet. Trekantkontaktoren kobler L1 til W2, L2 til U2 og L3 til V2.',
  stayY:'Pumpen går fortsatt i stjerne etter 3 sekunder. Spolen på tidsreléet (A1–A2) skal få spenning sammen med nettkontaktoren. 15–16 (åpner etter tiden) skal styre stjernekontaktoren, og 15–18 (lukker etter tiden) skal styre trekantkontaktoren.',
  both:'Stjernekontaktoren og trekantkontaktoren er inne samtidig. Da kobler trekantkontaktoren fasene sammen i stjernepunktet, og det blir kortslutning. Lag forrigling: 21–22 på trekantkontaktoren i serie med spolen på stjernekontaktoren, og 21–22 på stjernekontaktoren i serie med spolen på trekantkontaktoren.',
  stop:'Pumpen eller en kontaktor er fortsatt inne når du trykker stopp. Stoppknappen må ligge i serie før alle spolene, også tidsreléet.',
  lock:'Stjerne/trekant-omkoblingen virker, men forriglingen mangler. Hvis stjernekontaktoren henger igjen et øyeblikk, trekker trekantkontaktoren likevel, og da blir det kortslutning i stjernepunktet. Koble 21–22 på stjernekontaktoren i serie med spolen på trekantkontaktoren, og 21–22 på trekantkontaktoren i serie med spolen på stjernekontaktoren.',
  reset:'Pumpen starter rett i trekant ved ny start. Tidsreléet må slippe når pumpen stoppes, så det teller på nytt. Koble spolen på tidsreléet etter selvholdet, parallelt med spolen på nettkontaktoren.'
};
