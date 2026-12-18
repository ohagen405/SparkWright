// @ts-nocheck
// Hjelp for komponenter: høyreklikk på en komponent og velg «Hjelp», eller hold musa over den og trykk F1.
// Gir window.SWHELP til resten av spillet.
// ---------- Hjelp for komponenter: høyreklikk på en komponent og velg «Hjelp», eller hold musa over den og trykk F1 ----------
(()=>{const $=id=>document.getElementById(id);
const H={
 net:{t:'Innmating 3 × 230 V IT',s:'Strømmen inn til anlegget',k:[['L1, L2, L3','Tre faser. Mellom to faser er det 230 V.'],['PE','Beskyttelsesleder (jord), gul/grønn.']],
  i:['IT-nettet har ingen nøytralleder (N). Utstyr på 230 V kobles mellom to faser.','Første jordfeil gir ikke utkobling, men må finnes og rettes. Kommer det en jordfeil på en annen fase også, blir det kortslutning.','Fargekode på skolen: L1 sort, L2 brun, L3 grå (eller hvit), PE gul/grønn.']},
 fuse3:{t:'Automatsikring 3-polet',s:'-F1 · kursvern for hovedstrømmen',k:[['1, 3, 5','Inn fra nettet (øverst).'],['2, 4, 6','Ut til motorvernet eller frekvensomformeren (nederst).']],
  i:['Beskytter kabelen mot overlast og kortslutning.','Velg slik at Ib ≤ In ≤ Iz: belastningsstrømmen ≤ sikringens merkestrøm ≤ kabelens strømføringsevne.','Karakteristikken sier når sikringen løser ut momentant: B ved 3–5 × In, C ved 5–10 × In, D ved 10–20 × In. Motorer med stor startstrøm trenger ofte C eller D.']},
 fuse:{t:'Automatsikring 2-polet',s:'-F3 · kursvern for styrestrømmen',k:[['1, 3','Inn fra to faser.'],['2, 4','Ut til L og N på strømforsyningen.']],
  i:['Sikrer strømforsyningen og styrekretsen, adskilt fra hovedstrømmen.','I IT-nett brytes begge fasene, derfor 2-polet.']},
 psu:{t:'Strømforsyning 24 V DC',s:'-T1 · lager styrespenningen',k:[['L, N','230 V inn. I IT-nett kobles L og N til to faser gjennom -F3.'],['+24','Pluss ut. Herfra går styrestrømmen, først til nødstoppen.'],['0V','Minus ut. Felles retur for spoler og lamper (A2, X2).']],
  i:['24 V DC er ufarlig å berøre og er vanlig styrespenning i automasjon.','Hold styrestrømmen (24 V) og hovedstrømmen (230 V) helt adskilt.']},
 q1x:{t:'Motorvernbryter',s:'-F2 · beskytter motoren',k:[['1, 3, 5','Inn fra -F1.'],['2, 4, 6','Ut til kontaktoren.'],['95–96','Brytekontakt (NC). Åpner når vernet løser ut. Kobles i serie i styrestrømmen.'],['97–98','Sluttekontakt (NO). Lukker når vernet løser ut. Brukes til gul feillampe.']],
  i:['Har termisk utløser for overlast og magnetisk utløser for kortslutning.','Still inn på motorens merkestrøm fra merkeskiltet (riktig koblingsart: Δ eller Y).','Etter utløsning må den slås inn igjen for hånd. Pumpa skal ikke starte av seg selv.']},
 k1:{t:'Kontaktor',s:'-Q · fjernstyrt bryter for motoren',k:[['A1–A2','Spole 24 V DC. Når den får spenning, trekker kontaktoren.'],['1–2, 3–4, 5–6','Hovedkontakter for de tre fasene til motoren.'],['13–14','Sluttekontakt (NO). Lukker når kontaktoren trekker. Brukes til selvhold og driftslampe.'],['21–22','Brytekontakt (NC). Åpner når kontaktoren trekker. Brukes til forrigling og rød stopplampe.']],
  i:['Selvhold: 13–14 parallelt med startknappen, så kontaktoren holder seg inne når du slipper start.','Forrigling: 21–22 på den ene kontaktoren i serie med spolen på den andre, så begge aldri trekker samtidig.']},
 timer:{t:'Tidsrelé',s:'-K1 · forsinket tiltrekk',k:[['A1–A2','Spole 24 V DC. Tiden begynner å telle når spolen får spenning.'],['15–16','Brytekontakt (NC). Åpner når tiden er ute.'],['15–18','Sluttekontakt (NO). Lukker når tiden er ute.']],
  i:['Slipper med en gang spolen mister spenning.','Brukes i stjerne/trekant-start: 15–16 styrer stjernekontaktoren og 15–18 trekantkontaktoren.']},
 start:{t:'Startknapp',s:'-S · grønn trykknapp',k:[['13–14','Sluttekontakt (NO). Lukker bare mens du holder knappen inne.']],
  i:['Kobles parallelt med selvholdet (13–14 på kontaktoren).']},
 stop:{t:'Stoppknapp',s:'-S · rød trykknapp',k:[['11–12','Brytekontakt (NC). Åpner mens du holder knappen inne.']],
  i:['Kobles i serie, før startknappen og selvholdet.','Brytekontakt gjør at et ledningsbrudd også stopper anlegget. Det er sikrere enn en sluttekontakt.','Flere stoppknapper kobles i serie, flere startknapper i parallell.']},
 estop:{t:'Nødstopp',s:'-S0 · rød soppknapp på gul bunn',k:[['11–12','Brytekontakt (NC). Åpner når knappen trykkes inn.']],
  i:['Kobles først i serie, rett etter +24 V, før motorvernet og stoppknappen. Da bryter den all styrestrøm uansett hva som er feil lenger ned.','Låser seg når den trykkes inn og må vris ut igjen.','Når den vris ut, skal ingenting starte av seg selv. Noen må trykke start.']},
 sw:{t:'Vender (driftsbryter)',s:'-S · blir stående der du setter den',k:[['13–14','Sluttekontakt (NO). Lukket i stilling på.']],
  i:['Brukes der et signal skal stå på over tid, for eksempel start/frigivelse til en frekvensomformer.']},
 lampg:{t:'Grønn signallampe',s:'-H1 · drift',k:[['X1','+24 V inn, ofte via 13–14 på kontaktoren.'],['X2','Til 0 V.']],i:['Grønn betyr normal drift (NEK EN 60204-1).']},
 lamp:{t:'Gul signallampe',s:'-H2 · feil',k:[['X1','+24 V inn via 97–98 på motorvernet.'],['X2','Til 0 V.']],i:['Gul betyr unormal tilstand som må sjekkes (NEK EN 60204-1). Her: motorvernet har løst ut.']},
 lampr:{t:'Rød signallampe',s:'-H3 · stopp',k:[['X1','+24 V inn via 21–22 på kontaktoren.'],['X2','Til 0 V.']],i:['I dette spillet viser den røde lampen at pumpa står. Den slukker når kontaktoren trekker, fordi 21–22 åpner.']},
 motor:{t:'Asynkronmotor',s:'-M1 · trykk på motoren for merkeskiltet, og på koblingsboksen for klembrettet',k:[['U1, V1, W1','Starten på de tre viklingene. Fasene kobles hit.'],['W2, U2, V2','Slutten på viklingene. Brukes til trekant- eller stjernekobling.'],['PE','Jordklemme. Gul/grønn leder skal alltid kobles.']],
  i:['Merkeskiltet Δ 230 V / Y 400 V betyr: trekant på 230 V-nett, stjerne på 400 V-nett.','Bytt om to faser for å snu dreieretningen.']},
 tb:{t:'Klembrett i motoren',s:'Koblingsboksen',k:[['U1–U2, V1–V2, W1–W2','De tre viklingene.']],
  i:['Trekant (Δ): tre loddrette broer, U1–W2, V1–U2 og W1–V2.','Stjerne (Y): én vannrett bro over W2, U2 og V2.','På skolens 230 V IT-nett skal en Δ 230 / Y 400 V-motor kobles i trekant.']},
 strip:{t:'Rekkeklemmer',s:'-X · koblingspunkt mellom skap og kabel',k:[['Øverst','Ledningene inne i skapet eller panelet.'],['Nederst','Lederne i kabelen ut.']],
  i:['Hver klemme har et nummer. Klemmeplanen viser hva som skal kobles på hvert nummer.','Lederne i en styrekabel er nummerert. Leder 1 går fra klemme 1 i den ene enden til klemme 1 i den andre.']},
 pebar:{t:'PE-skinne',s:'Samlepunkt for jord i skapet',k:[['1–5','Plasser for gul/grønne ledere.']],i:['All PE fra innmatingen og ut til motoren går via PE-skinnen.']},
 pes:{t:'Jordklemme i motoren',s:'PE',k:[['PE','Gul/grønn leder fra kabelen.']],i:['Motoren må være jordet, ellers kan kapslingen bli spenningsførende ved feil.']},
 cend:{t:'Kabelende',s:'Lederne i motorkabelen',k:[['BK, BN, GY','Sort, brun og grå leder: L1, L2 og L3.'],['GNYE','Gul/grønn: PE.']],i:['Følg fargekoden, så er det lett å feilsøke senere.']},
 vfd:{t:'Frekvensomformer Beijer BFI-E3',s:'-U1 · trykk på den for tastatur og parametere',k:[['L1, L2, L3','Nett inn. Aldri bytt med motorutgangen, da blir omformeren ødelagt.'],['U, V, W','Motor ut, med skjermet kabel.'],['1','+24 V ut til styresignaler.'],['2','DI1: start/frigivelse.'],['5','+10 V til potmeteret.'],['6','AI1: fartsreferanse fra potmeteret.'],['7','0 V.'],['10–11','Relé, for eksempel til en klarlampe.']],
  i:['I IT-nett skal EMC-filteret kobles ut.','Skjermet motorkabel, skjermen jordet i begge ender, og minst 10 cm avstand til signalkabler.','P-01 maks Hz, P-02 min Hz, P-03/P-04 rampe opp og ned, P-07 motorspenning, P-08 motorstrøm, P-09 frekvens, P-10 = 0 (vi programmerer i Hz), P-12 styring fra tastatur eller klemmer.']},
 nxpf:{t:'I/O-forsyningsenhet Omron NX-PF0630',s:'-K1.1 · gir I/O-spenning til NX-enhetene til høyre',k:[['IOV','+24 V inn (begge IOV er koblet sammen).'],['IOG','0 V inn (begge IOG er koblet sammen).']],i:['NX1P2 gir ikke I/O-spenning til NX-enhetene. Derfor trengs en egen forsyningsenhet først i rekken.','Spenningen går videre i NX-bussen til enhetene til høyre, for eksempel DA2203.','Høyst 4 A I/O-strøm.']},
 nxad:{t:'Analog inngangsenhet Omron NX-AD2204',s:'-K1.2 · 2 innganger 4–20 mA, differensiell',k:[['In1+ / In1−','Inngang 1: strømmen går inn på + og ut på −.'],['In2+ / In2−','Inngang 2.']],i:['Gjør 4–20 mA om til tallet 0–8000 (oppløsning 1/8000). 4 mA = 0 og 20 mA = 8000.','Inngangsmotstand 250 Ω. Enheten gir ikke selv spenning til sløyfen: en totråds transmitter får +24 V fra skapet.','Under 4 mA melder enheten brudd (ledningsbrudd).']},
 hmi:{t:'Operatørpanel (HMI) Omron NA5-7W001',s:'-A3 · 7" berøringsskjerm · programmeres i Sysmac Studio',k:[['+24','24 V DC forsyning fra -T1.'],['0V','0 V fra -T1.'],['ETH','Ethernet til PLS-en (-K1). HMI-en leser og skriver globale variabler i PLS-en.']],i:['HMI betyr Human Machine Interface: skjermen operatøren bruker for å styre og overvåke anlegget.','HMI-en og PLS-en må ha IP-adresser i samme nett. Med nettmaske 255.255.255.0 må de tre første tallene være like, og det siste må være forskjellig.','Knapper på HMI-en skriver 1 til en tag mens de holdes inne. De er ikke brytekontakter, så en stoppknapp på HMI-en må brukes som ┤/├ i programmet.','Tall som skrives inn på HMI-en havner i en heltallsvariabel i PLS-en.','NA5 og NX1P2 programmeres i samme Sysmac Studio-prosjekt, så HMI-en kan bruke PLS-variablene direkte.']},
 nxda:{t:'Analog utgangsenhet Omron NX-DA2203',s:'-K1.3 · 2 utganger 4–20 mA',k:[['I1+','Utgang 1: strømmen går ut her.'],['IOG','Returen kommer tilbake til 0 V (IOG).'],['IOV','+24 V fra NX-bussen (brukes ikke her).']],i:['Gjør tallet 0–8000 om til 4–20 mA. 0 = 4 mA og 8000 = 20 mA.','Lasten (for eksempel AI1 på en frekvensomformer) kan være høyst 600 Ω.','Trenger I/O-spenning fra NX-PF0630.','Strøm (4–20 mA) tåler lange kabler og støy bedre enn 0–10 V, og et brudd kan oppdages.']},
 plc:{t:'PLS Omron NX1P2-9B24DT1',s:'-K1 · programmerbar styring, ladder i Sysmac Studio',k:[['+ / −','24 V DC til PLS-en. Det er to av hver, koblet sammen inni, så du kan koble videre.'],['COM','Felles for inngangene. Knappene gir +24 V inn (PNP), så COM kobles til 0 V.'],['I00–I13','14 innganger. LED-en lyser når inngangen får +24 V, og variabelen blir 1.'],['C0 (+V)','+24 V inn til alle utgangene. Nødstopp og motorvernets 95–96 ligger i serie før C0.'],['0V0','0 V til utgangskretsen.'],['Q00–Q09','10 PNP-utganger, 0,3 A hver og kortslutningsbeskyttet. Gir +24 V ut til spoler og lamper.']],
  i:['Programmeres i Sysmac Studio med ladder (LD) eller strukturert tekst (ST).','Nødstopp og motorvern skal bryte spolestrømmen i maskinvaren. PLS-en leser dem i tillegg på innganger, så programmet vet hva som skjedde.','En stoppknapp er en brytekontakt (NC): inngangen er 1 når knappen ikke er trykket. I programmet bruker du da en sluttekontakt ┤ ├.','┤ ├ leder når variabelen er 1. ┤/├ leder når variabelen er 0. Serie betyr OG, parallell betyr ELLER.']},
 pot:{t:'Potmeter',s:'-R1 · fartsinnstilling',k:[['1 og 3','Endene: +10 V og 0 V fra omformeren.'],['2','Midtuttaket (glideren) til AI1.']],i:['Spenningen på midtuttaket går fra 0 til 10 V når du vrir, og omformeren gjør det om til fart mellom P-02 og P-01.']}
};
const MAP={q1:'k1',motor6:'motor',feed:'net',netm:'net',pbStop:'stop',pbStart:'start',pbGreen:'lampg',pbYellow:'lamp',pbEstop:'estop',pbEstop2:'estop',pbRed:'lampr',swm:'sw',tbl:'tb',tbu:'tb',U1:'vfd',F2:'q1x',M1:'motor',plate:'motor',box:'tb'};
const key=el=>{if(!el||!el.closest)return null;const g=el.closest('[data-hk],[data-cp],[data-mot]');if(!g)return null;const k=g.dataset.hk||g.dataset.cp||g.dataset.mot;return H[MAP[k]||k]?MAP[k]||k:null};
function show(k){const h=H[k],b=$('helpB');if(!h){index();return}
  $('helpT').textContent=h.t;$('helpS').textContent=h.s||'';
  b.innerHTML=`<h3>Klemmer</h3><table>${h.k.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table><h3>Godt å vite</h3><ul>${h.i.map(x=>`<li>${x}</li>`).join('')}</ul><h3>Andre komponenter</h3>`+list(k);open()}
function list(cur){return `<div class="hlist">${Object.entries(H).filter(([k])=>k!==cur).map(([k,h])=>`<button data-help="${k}">${h.t}</button>`).join('')}</div>`}
function index(){$('helpT').textContent='Hjelp for komponenter';$('helpS').textContent='Høyreklikk på en komponent og velg «Hjelp», eller hold musa over den og trykk F1.';$('helpB').innerHTML=list();open()}
let back=null;
function open(){if($('helpBox').hidden)back=document.activeElement;$('helpBox').hidden=false;$('helpX').focus()}
function close(){$('helpBox').hidden=true;if(back&&back.focus)back.focus({preventScroll:true})}
$('helpX').onclick=close;$('helpBox').addEventListener('click',e=>{if(e.target.id==='helpBox'){close();return}const b=e.target.closest('[data-help]');if(b)show(b.dataset.help)});
let mx=-1,my=-1;addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY},{passive:true});
addEventListener('keydown',e=>{if(!$('helpBox').hidden&&e.key==='Escape'){close();e.stopPropagation();e.preventDefault();return}
  if(e.key!=='F1')return;e.preventDefault();e.stopPropagation();if(!$('helpBox').hidden){close();return}
  const el=mx>=0?document.elementFromPoint(mx,my):null;const k=key(el)||key(document.activeElement);k?show(k):index()},true);
addEventListener('help',e=>e.preventDefault());
window.SWHELP={key,show,index,name:k=>H[k]&&H[k].t,get:k=>H[k]};
})();
