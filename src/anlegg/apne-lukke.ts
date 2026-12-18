// @ts-nocheck
// Utviklermodus, og å åpne og lukke anlegget (window.ANL)
import './test'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from './state';
import { $, HOST, esc } from './basis';
import { TL } from './oppgaver/del8-pid';
import { P, ST, TK, save } from './lagring';
import { KP, done, openT } from './frekvensomformer';
import { editable, simLive } from './simulering';
import { cloneP } from './pls/kjoring';
import { rcache } from './tegning';
import { fasLay } from './skap';
import { render, setView, status } from './kobling';
import { EMCI, goTask, modal } from './vinduer';
import { drawSteps, feedback } from './test';

// ---------- Utviklermodus ----------
$('fasit').onclick=()=>{const t=TK(),st=ST();Object.keys(t.build||{}).forEach(m=>{st[m].lay=fasLay(m)});Object.entries(t.mount||{}).forEach(([m,us])=>{const md=t.mods[m];st[m].pos={};st[m].base=1;st[m].buy={};us.forEach(u=>st[m].buy[u]=1);us.forEach(u=>{const c=md.comps.find(c=>c.uid===u);if(c)st[m].pos[u]={x:c.fx??c.x,y:c.fy??c.y}})});Object.keys(t.fasit||{}).forEach(m=>{if(!editable(m))return;const keep={pos:st[m].pos,lay:st[m].lay,base:st[m].base,buy:st[m].buy};st[m]={...keep,wires:t.fasit[m].map(([a,b,c,x],i)=>({id:'w'+(i+1),a,b,c,x})),seq:t.fasit[m].length}});if(t.vfd){const f=t.vfd.fas;st.F1={a:f.a,ch:f.ch};st.W1=f.w1;st.W1t='skj';st.emc=true;st.slot='b';st.screw='out';st.par=Object.assign({},st.par,f.par);state.live.blown=state.live.burnt=state.live.mburnt=state.live.vdead=false;state.live.alarm=null;KP.mode='run'}
  if(t.fas){st.F1={a:t.fas.a,ch:t.fas.ch};st.W1=t.fas.w1;st.F2=t.fas.f2;state.live.blown=state.live.burnt=state.live.mburnt=false}if(t.emcN){st.E={};t.emcN.forEach(k=>{if(k==='w1'){st.W1=1.5;st.W1t='skj';st.emc=true}else st.E[k]=EMCI[k].ok})}if(t.plc&&!t.plc.lock&&t.plc.fprog){st.prog=cloneP(t.plc.fprog);state.live.plc=null;state.plSel=null}if(t.hmi){st.ip={ip:'192.168.250.10',mask:'255.255.255.0',plc:'192.168.250.1'};if(t.hscr)st.hscr=cloneP(t.hscr)}save();rcache.key='';simLive();status('Fasit er lastet.');render()};

// ---------- Åpne og lukke del 2 ----------
export const root=document.getElementById('anl');
const WELCOME={2:['Velkommen til del 2: Anlegg','<p>I del 1 bygde du styringer på én montasjeplate. Et ekte anlegg er delt i <b>moduler</b>: et styreskap, betjeningspaneler ute i anlegget og en motor, med kabler mellom.</p><p>Her går du inn i én modul om gangen og kobler den. Rekkeklemmer og nummererte ledere binder modulene sammen.</p>'],
  3:['Velkommen til del 3: Dimensjonering','<p>Nå handler det om <b>sikringsstørrelse, karakteristikk og kabeltverrsnitt</b>. Du kjøper sikring og motorkabel i butikken, velger tverrsnitt når du trekker hovedstrømmen, og stiller inn motorvernet.</p><p>Regelen er <b>Ib ≤ In ≤ Iz</b>. Velger du feil, ryker sikringen, kabelen eller motoren – med et smell.</p>'],
  5:['Velkommen til del 5: PLS','<p>Nå får anlegget en <b>PLS</b>: Omron NX1P2-9B24DT1. Knappene går inn på innganger, og kontaktoren og lampene styres fra utganger. Det er <b>programmet</b> som bestemmer hva som skjer.</p><ul><li>Koble spenning, COM, innganger og utganger</li><li>Nødstopp og motorvern bryter spolestrømmen i maskinvaren, og PLS-en leser dem på innganger</li><li>Skriv ladder: kontakter ┤ ├ og ┤/├, spoler, SET/RESET og TON-timer</li><li>Se programmet jobbe online mens du trykker på knappene</li></ul>'],
  8:['Velkommen til del 8: PID-regulering','<p>Nå skal pumpa holde <b>nivået i en tank</b> på et settpunkt. PLS-en får en <b>PID-regulator</b> som regner ut farten, og operatøren styrer og følger med fra HMI-en.</p><ul><li>Koble nivåtransmitteren (4–20 mA) og prøv manuell drift og auto fra HMI-en</li><li>Lag HMI-bildet med settpunkt, auto/manuell og trend</li><li>Programmer en P-regulator og se det varige avviket</li><li>Slå på I-leddet og still inn Kp og Ti</li></ul>'],
  7:['Velkommen til del 7: HMI','<p>Nå får anlegget et <b>HMI-panel</b> (-A3, Omron NA5): en berøringsskjerm der operatøren styrer pumpa og ser hva som skjer.</p><ul><li>Koble HMI-en med 24 V og Ethernet, og sett IP-adressene i samme nett</li><li>Lag skjermbildet: knapper, lamper, alarm og tallinntasting koblet til tags i PLS-en</li><li>Skriv PLS-programmet som tar imot kommandoene fra HMI-en</li></ul>'],
  6:['Velkommen til del 6: PLS og frekvensomformer','<p>Nå kobler vi del 4 og del 5 sammen: <b>PLS-en styrer frekvensomformeren</b>. Startsignalet går på en digital utgang, og farten sendes som et <b>analogt signal</b> på 4–20 mA.</p><ul><li>NX-PF0630 gir I/O-spenning til NX-enhetene</li><li>NX-DA2203 sender 4–20 mA til AI1, og P-16 settes til t 4-20</li><li>En trykktransmitter sender 4–20 mA til NX-AD2204, som gjør det om til 0–8000</li><li>I ladder bruker du sammenligning og MOVE for å holde trykket</li></ul>'],
  4:['Velkommen til del 4: Frekvensomformer','<p>Nå får motoren en <b>frekvensomformer</b>: Beijer BFI-E3, slik dere bruker på skolen. Du lærer å</p><ul><li>koble nett inn og motor ut riktig</li><li>tenke <b>EMC</b>: skjermet motorkabel, jordet skjerm og avstand til signalutstyr</li><li>stille grunnparameterne <b>P-01 til P-14</b> med tastaturet</li></ul><p>Gjør du feil, slår det gnister, motoren går rart, eller det smeller.</p>']};
window.ANL={open(part=2){state.PART=part;root.hidden=false;document.body.style.overflow='hidden';state.live={press:{},E:new Set(),trip:false,r:null};feedback('','');drawSteps([]);simLive();setView('over');
    if(!P().intro){P().intro=1;save();modal(WELCOME[state.PART][0],WELCOME[state.PART][1]+`<ul>${TL().map((t,i)=>`<li><b>${t.sandbox?'':i+1+'. '}${esc(t.title)}</b>: ${esc(t.sub)}</li>`).join('')}</ul>`)}},
  close(){root.hidden=true;document.body.style.overflow='';$('fx').innerHTML='';HOST.closed()},
  isOpen:()=>root.hidden?0:state.PART,
  tasks(part=2){const o=state.PART;state.PART=part;const r=TL().map((t,i)=>({title:t.title,sandbox:!!t.sandbox,done:done(i),open:openT(i),cur:P().cur===i}));state.PART=o;return r},
  go(part,i){if(root.hidden||state.PART!==part)window.ANL.open(part);goTask(i)}};
