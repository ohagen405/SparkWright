// @ts-nocheck
// Introduksjon og veileder
import './simulering'; // kjøres etter denne, som i den gamle enkeltfilen
import { $, DEF, STORE } from './komponenter';
import { L, S, comps, save, wires } from './lagring';
import { esc, render } from './tegning';
import { status } from './butikk';
import { drawLevels } from './diplom';

// ---------- Introduksjon ----------
export const tf=()=>S().tf||(S().tf={});
const U=t=>(comps().find(c=>c.type===t)||{}).uid;
const linked=(a,b)=>{const[ta,xa]=a.split(':'),[tb,xb]=b.split(':'),A=U(ta)+':'+xa,B=U(tb)+':'+xb;return wires().some(w=>(w.a===A&&w.b===B)||(w.a===B&&w.b===A))};
const has=t=>S().comps.some(c=>c.type===t);
const TUT=[
 {t:'Velkommen til Sparkwright',x:'Her bygger du styringer på en montasjeplate, slik du gjør i verkstedet. Platen i midten er arbeidsplassen din. Innmatingen og strømforsyningen (-T1) er ferdig koblet av læreren. Trykk «Neste» for å begynne.'},
 {t:'Credits og oppdrag',x:'Øverst til høyre ser du hvor mange credits du har. Du bruker dem i butikken og får flere når du klarer et oppdrag. I vanlige nivåer står oppdraget her, der denne veilederen står nå.',el:'credits'},
 {t:'Åpne butikken',x:'Trykk på «Butikk» øverst. Der kjøper du komponentene du trenger.',el:'openShop',ok:()=>!$('shopBox').hidden||has('start')},
 {t:'Kjøp en startknapp',x:'Finn «Startknapp» under Betjening og trykk på kjøpsknappen. Bildet viser hvordan den ser ut, og merkelappene viser klemmene: 13 og 14.',ok:()=>has('start')},
 {t:'Kjøp en grønn lampe',x:'Kjøp også en «Grønn signallampe» under Signal. Den har klemmene X1 og X2.',ok:()=>has('lampg')},
 {t:'Lukk butikken',x:'Trykk «Lukk» øverst i butikken, trykk Esc eller klikk på platen.',ok:()=>$('shopBox').hidden},
 {t:'Dra komponentene opp',x:'Det du kjøper, havner i lageret nederst på platen. Ta tak i startknappen og lampen med musa eller fingeren, og dra dem opp på platen.',ok:()=>['start','lampg'].every(t=>S().comps.some(c=>c.type===t&&c.y+DEF[t].h<=STORE-4))},
 {t:'Zoom og flytt platen',x:'Platen er stor. Bruk + og − øverst til høyre på platen, hjulet på musa eller to fingre (klyp) for å zoome inn og ut. Dra i en tom del av platen for å flytte deg rundt. ⤢ viser hele platen igjen. Trykk «Neste» når du har prøvd.',el:'zIn'},
 {t:'Velg ledningsfarge',x:'Styrestrøm på 24 V kobles med mørkeblå ledning. Trykk på fargeprikken øverst til høyre på platen og velg mørkeblå. Fargen gjelder for de neste ledningene du trekker.',el:'colorChip',ok:()=>tf().swatch},
 {t:'Trekk din første ledning',x:'Klikk på klemmen +24 på strømforsyningen og så på klemme 13 på startknappen. Du kan også dra fra den ene klemmen til den andre. Klemmene du skal bruke, blinker.',ring:()=>['psu:+24','start:13'],ok:()=>linked('psu:+24','start:13')},
 {t:'Koble startknappen til lampen',x:'Trekk en ledning fra klemme 14 på startknappen til X1 på lampen.',ring:()=>['start:14','lampg:X1'],ok:()=>linked('start:14','lampg:X1')},
 {t:'Lukk kretsen',x:'Trekk en ledning fra X2 på lampen tilbake til 0V på strømforsyningen. Strømmen må alltid ha en vei tilbake til kilden.',ring:()=>['lampg:X2','psu:0V'],ok:()=>linked('lampg:X2','psu:0V')},
 {t:'Prøv kretsen selv',x:'Hold inne den grønne knappen på platen. Lampen skal lyse så lenge du holder knappen inne.',ring:()=>[],ok:()=>tf().lit},
 {t:'Følg og endre en ledning',x:'Pek på en ledning, så blir hele ledningen oransje. Klikk på den for å velge den. Da dukker det opp knapper ved ledningen: velg en annen farge eller trykk «Slett ledning». Komponenter velger du på samme måte, og «Selg komponent» gir deg pengene tilbake. Har du gjort noe feil, trykker du ↶ (angre) øverst til høyre på platen eller Ctrl+Z.',ok:()=>tf().sel},
 {t:'Kjør testen',x:'Trykk «Kjør test». Spillet prøver kretsen steg for steg. Hvis noe er feil, forklarer det hva og hvorfor.',el:'test',ok:()=>S().done},
 {t:'Ferdig!',x:'Bra jobbet! Du har fått credits og låst opp nivå 1. I nivåene kan du trykke «Vis skjema» hvis du står fast. Det koster 10 credits. Åpne «Nivåer» øverst for å starte nivå 1.',el:'openLv'}
];
let lastPulse=null;
export function tut(){
  if(!L().intro){$('shopCoach').hidden=true;if(lastPulse){lastPulse.classList.remove('pulse');lastPulse=null}return}
  const st=S();if(st.tut===undefined)st.tut=0;
  while(st.tut<TUT.length-1&&TUT[st.tut].ok&&TUT[st.tut].ok()){st.tut++;save()}
  if(st.done&&st.tut<TUT.length-1){st.tut=TUT.length-1;save()}
  const k=TUT[Math.min(st.tut,TUT.length-1)],last=st.tut>=TUT.length-1;
  $('cStep').textContent=`Steg ${Math.min(st.tut,TUT.length-1)+1} av ${TUT.length}`;$('cTitle').textContent=k.t;$('cText').textContent=k.x;
  $('cNext').hidden=!!k.ok||last;$('cSkip').hidden=last;
  $('shopCoach').hidden=false;$('shopCoach').innerHTML=`<b>${esc(k.t)}</b><br>${esc(k.x)}`;
  const el=k.el?$(k.el):null;if(lastPulse!==el){if(lastPulse)lastPulse.classList.remove('pulse');if(el)el.classList.add('pulse');lastPulse=el}
}
export const tutRings=()=>{if(!L().intro)return[];const k=TUT[S().tut||0];return k&&k.ring?k.ring().map(x=>{const[t,n]=x.split(':');return U(t)?U(t)+':'+n:null}).filter(Boolean):[]};
$('cNext').onclick=()=>{const st=S();st.tut=(st.tut||0)+1;save();render()};
$('cSkip').onclick=()=>{const st=S();st.tut=TUT.length-1;if(!st.done){st.done=true}save();drawLevels();render();status('Introen er hoppet over. Nivå 1 er låst opp under «Nivåer».')};
