// @ts-nocheck
// Feilsøking: én feil i en fasit fra et nivå eleven har fullført
import './utvikler'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from './state';
import { $ } from './komponenter';
import { LV } from './nivaer';
import { L, S, dev, open, save } from './lagring';
import { esc, render } from './tegning';
import { status } from './butikk';
import { drawLevels } from './diplom';
import { applyLevel, closeBox, openBox } from './meny';
import { FASIT, loadFasit, placeFasit } from './utvikler';

// ---------- Feilsøking: én feil i en fasit fra et nivå eleven har fullført ----------
const wIx=(W,a,b)=>W.findIndex(w=>(w[0]===a&&w[1]===b)||(w[0]===b&&w[1]===a));
const fRm=(a,b)=>({ok:W=>wIx(W,a,b)>=0,fn:W=>W.splice(wIx(W,a,b),1)});
const fMv=(a,b,a2,b2)=>({ok:W=>wIx(W,a,b)>=0,fn:W=>{const i=wIx(W,a,b);W[i]=[a2,b2,W[i][2]]}});
const fSw=(a,b,c,d)=>({ok:W=>wIx(W,a,b)>=0&&wIx(W,c,d)>=0,fn:W=>{const i=wIx(W,a,b),j=wIx(W,c,d);W[i]=[a,d,W[i][2]];W[j]=[c,b,W[j][2]]}});
export const FAULTS={
 hold:{...fRm('q1:14','q1:A1'),sym:'Pumpa starter når vi trykker start, men den stopper med en gang vi slipper knappen.'},
 hold4:{...fRm('q1:14','s2:14'),sym:'Pumpa starter når vi trykker start for den ene retningen, men stopper med en gang vi slipper knappen. Den andre retningen virker.'},
 stop:{...fMv('s1:12','q1:13','s1:11','q1:13'),sym:'Pumpa vil ikke stoppe når vi trykker på stoppknappen. Vi må slå av sikringen for å få den til å stå.'},
 stop2:{...fMv('s2:12','q1:13','s2:11','q1:13'),sym:'Den ene stoppknappen virker ikke. Pumpa stopper bare fra den andre.'},
 estop:{...fMv('s0:12','c6:95','s0:11','c6:95'),sym:'Ved en sikkerhetsøvelse trykket vi inn nødstoppen, men pumpa gikk videre!'},
 a2:{...fRm('q1:A2','c8:0V'),sym:'Ingenting skjer når vi trykker start. Det klikker ikke engang i kontaktoren.'},
 psu:{...fRm('c7:2','c8:L'),sym:'Hele styringen er død. Ingen lamper lyser, og pumpa starter ikke.'},
 pe:{...fRm('net:PE','motor:PE'),sym:'Elkontrolløren har skrevet avvik på motoren. Pumpa går fint, men noe mangler.'},
 phase:{src:[1,2,3],...fSw('q1:2','motor:U1','q1:6','motor:W1'),sym:'Pumpa går, men den gir nesten ikke trykk. Det kom en ny motor i går.'},
 red:{...fMv('q1:22','h3:X1','q1:21','h3:X1'),sym:'Den røde lampen lyser hele tiden, også når pumpa går.'},
 yel:{...fRm('c6:98','h2:X1'),sym:'Motorvernet løste ut i natt, men den gule feillampen lyste ikke, så ingen så at pumpa sto.'},
 grn:{...fMv('h1:X1','q1:14','h1:X1','q1:13'),sym:'Den grønne driftslampen lyser selv om pumpa står.'},
 lock:{src:[4],ok:W=>wIx(W,'s2:14','q2:21')>=0,fn:W=>{W.splice(wIx(W,'q2:22','q1:A1'),1);const i=wIx(W,'s2:14','q2:21');W[i]=['s2:14','q1:A1',W[i][2]]},sym:'Det smalt i skapet og sikringen gikk da noen trykket startknappen for den andre retningen mens pumpa gikk.'},
 ph1:{src:[1,2,3],...fRm('q1:4','motor:V1'),sym:'Motoren brummer, men går ikke rundt. Etter en stund løser motorvernet ut.'},
 f1ph:{...fRm('c9:6','c6:5'),sym:'Pumpa brummer og går tregt. Elektrikeren tror det mangler en fase inn til motorvernet.'},
 neu:{...fRm('c7:4','c8:N'),sym:'Etter at noen jobbet i skapet, er hele styringen død. Sikringene er inne.'},
 byp:{src:[2],...fMv('s0:12','c6:95','s0:12','c6:96'),sym:'Motorvernet løste ut i natt, men pumpa gikk videre til motoren ble svidd.'},
 lamp0:{src:[2],...fRm('h1:X2','q1:A2'),sym:'Ingen av lampene lyser lenger, men pumpa starter og stopper som den skal.'},
 start2:{src:[3],...fRm('s4:14','s3:14'),sym:'Den ene startknappen virker ikke. Pumpa starter bare fra den andre.'},
 rev:{src:[4],...fRm('q2:14','s3:14'),sym:'Pumpa går fram som den skal, men i revers stopper den med en gang vi slipper knappen.'},
 star:{src:[5],...fRm('q2:4','q2:6'),sym:'Den store pumpa står nesten stille de første sekundene etter start. Så rykker den i gang.'},
 tim:{src:[5],ok:W=>wIx(W,'q1:14','k:A1')>=0&&wIx(W,'k:A1','k:15')>=0,fn:W=>{const i=wIx(W,'q1:14','k:A1');W[i]=['q1:14','k:15',W[i][2]];W.splice(wIx(W,'k:A1','k:15'),1)},sym:'Den store pumpa starter, men kommer aldri opp i full fart.'},
 timer:{...fSw('k:16','q3:21','k:18','q2:21'),sym:'Den store pumpa starter med et kraftig rykk, og sikringene går av og til ved start.'}};
export function faultPool(){const src=[1,2,3,4,5].filter(j=>dev()||state.G.L[j]&&state.G.L[j].done),out=[];(src.length?src:[1]).forEach(i=>Object.entries(FAULTS).forEach(([k,f])=>{if((!f.src||f.src.includes(i))&&f.ok(FASIT[i].w.map(w=>w.slice())))out.push([i,k])}));return out}
export function buildFault(st){const f=st.fault;placeFasit(f.src,st,FAULTS[f.id].fn);st.tut=99;st.hint=true;f.solved=0;st.comps.forEach(c=>c.on=false)}
export function newFault(st){const old=st.fault,pool=faultPool(),pick=pool.filter(([i,k])=>!old||old.src!==i||old.id!==k),q=pick.length?pick:pool,[src,id]=q[Math.floor(Math.random()*q.length)];
  st.fault={src,id,solved:0};buildFault(st);save()}
export function drawFault(){if(!L().fault)return;const f=S().fault;$('faultSym').textContent='«'+FAULTS[f.id].sym+'»';
  $('faultInfo').innerHTML=`Anlegget er bygget som på nivå ${f.src}: ${esc(LV[f.src].title.toLowerCase())}. Belønning: 40 credits hvis første test går gjennom, 5 mindre for hver ekstra test, minst 20.${f.solved?' <b>Denne feilen er løst.</b>':''}`}
$('faultNew').onclick=()=>{if(state.testing)return;newFault(S());applyLevel();status('Nytt feilsøkingsoppdrag. Les hva kunden sier, og finn feilen.')};
function devMark(){$('credits').classList.toggle('dev',dev());$('credits').title=dev()?'Utviklermodus er på':''}
function drawDev(){const PN={2:'Anlegg',3:'Dimensjonering',4:'Frekvensomformer',5:'PLS',6:'PLS og frekvensomformer',7:'HMI',8:'PID-regulering'};
  $('devLv').innerHTML='<li><b>Del 1: Riggbyggeren</b></li>'+LV.map((l,i)=>!l.steps&&!l.sandbox?'':`<li><span>${l.sandbox||l.intro||l.fault?'':i+'. '}${l.title}${state.G.L[i]&&state.G.L[i].done?' ✓':''}</span><span class="row"><button data-dgo="${i}">Gå til</button>${FASIT[i]?`<button data-dfa="${i}">Last fasit</button>`:''}</span></li>`).join('')+
  (window.ANL?[2,3,4,5,6,7,8].map(pt=>`<li><b>Del ${pt}: ${PN[pt]}</b></li>`+window.ANL.tasks(pt).map((t,i)=>`<li><span>${t.sandbox?'':i+1+'. '}${esc(t.title)}${t.done?' ✓':''}</span><span class="row"><button data-ago="${pt}:${i}">Gå til</button>${t.sandbox?'':`<button data-afa="${pt}:${i}">Last fasit</button>`}</span></li>`).join('')).join(''):'')}
let taps=[];
document.addEventListener('click',e=>{const lg=e.target.closest&&e.target.closest('.brand .logo');if(!lg)return;const t=Date.now();taps=taps.filter(x=>t-x<2000).concat(t);if(taps.length<5)return;taps=[];
  if(!state.slotId){status('Start eller åpne et spill først.');return}
  if(!dev()){try{localStorage.setItem('sparkwright-dev','1')}catch(e){}status('Utviklermodus er slått på. Alle nivåer er åpne.')}
  devMark();drawLevels();drawDev();openBox('devBox')});
$('devLv').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||state.testing)return;
  if(b.dataset.ago!==undefined||b.dataset.afa!==undefined){const[pt,i]=(b.dataset.ago??b.dataset.afa).split(':').map(Number);closeBox('devBox');window.ANL.go(pt,i);if(b.dataset.afa!==undefined)setTimeout(()=>{const mc=document.getElementById('a-mClose');if(mc&&mc.offsetParent)mc.click();document.getElementById('a-fasit').click()},120);return}
  if(b.dataset.dgo!==undefined||b.dataset.dfa!==undefined){if(window.ANL&&window.ANL.isOpen())window.ANL.close()}
  if(b.dataset.dgo!==undefined){state.G.cur=+b.dataset.dgo;save();closeBox('devBox');applyLevel();status(`Du spiller nå ${L().sandbox||L().intro?L().title.toLowerCase():'nivå '+state.G.cur+': '+L().title}.`)}
  else if(b.dataset.dfa!==undefined){closeBox('devBox');loadFasit(+b.dataset.dfa)}});
$('devCred').onclick=()=>{state.G.credits+=500;save();render();drawDev()};
$('devOff').onclick=()=>{try{localStorage.removeItem('sparkwright-dev')}catch(e){}devMark();if(!open(state.G.cur)){state.G.cur=0;applyLevel()}drawLevels();closeBox('devBox');status('Utviklermodus er slått av.')};
devMark();
