// @ts-nocheck
// Nivåoversikt, diplomer og vinduet når et nivå er fullført
import './skjema'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from './state';
import { $ } from './komponenter';
import { LV } from './nivaer';
import { L, S, dev, freshL, open, save } from './lagring';
import { esc, render } from './tegning';
import { failGate } from './test';
import { applyLevel, openBox } from './meny';
import { placeFasit } from './utvikler';
import { buildFault, faultPool, newFault } from './feilsoking';
import { showMenu } from './hovedmeny';

$('hintClose').onclick=()=>{$('hintBox').hidden=true};
$('hintBox').addEventListener('click',e=>{if(e.target.id==='hintBox')$('hintBox').hidden=true});
const SECN={8:['Del 8: PID-regulering','nivå i tank med PID, HMI, PLS og frekvensomformer'],7:['Del 7: HMI','betjening med HMI, PLS og frekvensomformer'],6:['Del 6: PLS og frekvensomformer','analoge signaler 4–20 mA'],5:['Del 5: PLS','Omron NX1P2, I/O og ladder'],2:['Del 2: Anlegg','moduler, rekkeklemmer og koblingsboks'],3:['Del 3: Dimensjonering','sikringer og kabeltverrsnitt'],4:['Del 4: Frekvensomformer','parametere, EMC og skjermet kabel']};
export function drawLevels(){const inP=window.ANL?window.ANL.isOpen():0,p2=p2open(),p3=p3open(),p4=p4open(),p5=p5open(),p6=p6open(),p7=p7open(),p8=p8open();
  const sec=(part,T,op)=>{const nd=T.filter(t=>!t.sandbox&&t.done).length,n=T.filter(t=>!t.sandbox).length,P=state.G['P'+part];
    return `<li class="lvhead"><span><b>${SECN[part][0]}</b> <small>· ${SECN[part][1]}</small></span><span class="lock">${op?`${nd} av ${n} fullført`:`låses opp når del ${part-1} er ferdig`}</span></li>`+
    T.map((t,i)=>{const right=t.cur&&inP===part?'<span class="lock now">spilles nå</span>':op&&t.open?`<button data-pt="${part}:${i}">${t.done?'✓ Spill igjen':'Spill'}</button>`:'<span class="lock">låst</span>';
      return `<li class="sub"><span>${t.sandbox?'':i+1+'. '}${esc(t.title)}</span>${right}</li>`}).join('')+
    (P&&P.dip?`<li class="sub"><span>Diplom for del ${part}</span><button data-dip="${part}">Vis diplom</button></li>`:'')};
  const d1=[1,2,3,4,5].filter(i=>state.G.L[i]&&state.G.L[i].done).length;
  $('levels').innerHTML=`<li class="lvhead"><span><b>Del 1: Styringer</b> <small>· én montasjeplate</small></span><span class="lock">${d1} av 5 fullført</span></li>`+
  LV.map((l,i)=>{if(!l.steps&&!l.sandbox)return '';const s=state.G.L[i],ready=!!l.steps,op=open(i);
  const tag=l.fault&&!op?'etter nivå 1':l.sandbox?'åpen':!ready?'kommer':!op?'låst':s&&s.done?'✓ fullført':'åpen';
  const right=i===state.G.cur&&!inP?`<span class="lock now">spilles nå${s&&s.done?' · ✓':''}</span>`:op?`<button data-lv="${i}">${s&&s.done?'✓ Spill igjen':'Spill'}</button>`:`<span class="lock">${tag}</span>`;
  return `<li class="sub"><span>${l.fault?'Feilsøking <small>· sideoppdrag for ekstra credits</small>':(l.sandbox||l.intro?'':i+'. ')+l.title}</span>${right}</li>`}).join('')+
  (p1done()?'<li class="sub"><span>Diplom for del 1</span><button data-dip="1">Vis diplom</button></li>':'')+
  (window.ANL?sec(2,window.ANL.tasks(2),p2)+sec(3,window.ANL.tasks(3),p3)+sec(4,window.ANL.tasks(4),p4)+sec(5,window.ANL.tasks(5),p5)+sec(6,window.ANL.tasks(6),p6)+sec(7,window.ANL.tasks(7),p7)+sec(8,window.ANL.tasks(8),p8):'')}
export const p1done=()=>[1,2,3,4,5].every(i=>state.G.L[i]&&state.G.L[i].done);
const p3open=()=>!!state.slotId&&(dev()||!!(window.ANL&&window.ANL.tasks(2).filter(t=>!t.sandbox).every(t=>t.done)));
const p8open=()=>!!state.slotId&&(dev()||!!(window.ANL&&window.ANL.tasks(7).filter(t=>!t.sandbox).every(t=>t.done)));
const p7open=()=>!!state.slotId&&(dev()||!!(window.ANL&&window.ANL.tasks(6).filter(t=>!t.sandbox).every(t=>t.done)));
const p6open=()=>!!state.slotId&&(dev()||!!(window.ANL&&window.ANL.tasks(5).filter(t=>!t.sandbox).every(t=>t.done)));
const p5open=()=>!!state.slotId&&(dev()||!!(window.ANL&&window.ANL.tasks(4).filter(t=>!t.sandbox).every(t=>t.done)));
const p4open=()=>!!state.slotId&&(dev()||!!(window.ANL&&window.ANL.tasks(3).filter(t=>!t.sandbox).every(t=>t.done)));
const p2open=()=>!!state.slotId&&(dev()||p1done());
export function p2btn(){}
const DIP={1:{part:'Del 1: Styringer',items:()=>[1,2,3,4,5].map(i=>LV[i].title),txt:'har koblet og testet styringer fra direktestart til stjerne/trekant-start:'},
  3:{part:'Del 3: Dimensjonering',items:()=>['Sikring og tverrsnitt for 1,5 kW pumpe','Karakteristikk og startstrøm for 4 kW pumpe','C eller D for 7,5 kW kompressor','Motorvern innstilt etter merkeskiltet'],txt:'har valgt sikringsstørrelse, karakteristikk og kabeltverrsnitt etter Ib ≤ In ≤ Iz, og testet det i anlegget:'},
  4:{part:'Del 4: Frekvensomformer',items:()=>['Nett inn og motor ut på frekvensomformeren','EMC: skjermet motorkabel, jordet skjerm og avstand til signalutstyr','Parameterne P-01 til P-14 etter merkeskilt og kundens ønsker','Overlastvern i omformeren (P-08)'],txt:'har koblet og parametrert en frekvensomformer (Beijer BFI-E3) med riktig EMC-montasje:'},
  8:{part:'Del 8: PID-regulering',items:()=>['Nivåtransmitter 4–20 mA og skalering 0–8000','HMI-bilde med settpunkt, auto/manuell, nivå i prosent og trend','P-regulator og varig avvik','PI-regulator innstilt for raskt og stabilt nivå, også ved forstyrrelser'],txt:'har koblet, programmert og innstilt en PID-regulering av nivået i en tank, styrt og overvåket fra HMI:'},
  7:{part:'Del 7: HMI',items:()=>['HMI koblet med 24 V og Ethernet, IP-adresser i samme nett','HMI-bilde med knapper, lamper, alarm og tallinntasting koblet til tags','PLS-program for start, stopp og fart fra HMI-en','MUL for å regne prosent om til analog verdi'],txt:'har koblet og programmert et HMI-panel som styrer en pumpe gjennom PLS og frekvensomformer:'},
  6:{part:'Del 6: PLS og frekvensomformer',items:()=>['Analog utgang 4–20 mA (NX-DA2203) til AI1 på frekvensomformeren','Trykktransmitter i 4–20 mA-sløyfe på analog inngang (NX-AD2204)','Parameterne P-12 og P-16 for start på DI1 og fart på AI1','Trykkstyring i ladder med sammenligning, MOVE og hysterese'],txt:'har koblet og programmert en PLS som styrer en frekvensomformer med analoge signaler:'},
  5:{part:'Del 5: PLS',items:()=>['PLS-en koblet: spenning, COM, innganger og utganger','Nødstopp og motorvern hardkoblet og lest på innganger','Ladder med selvhold, SET/RESET og TON-timer','Dreieretningsvender med forrigling i program og maskinvare'],txt:'har koblet og programmert en PLS (Omron NX1P2-9B24DT1) i ladder, med hardkoblet nødstopp og motorvern:'},
  2:{part:'Del 2: Anlegg',items:()=>['DIN-skinner, kabelkanaler og montering etter tegning','Rekkeklemmer, klemmeplan og bryterpanel','Motorvern med feillampe','Start og stopp fra to steder','Motorens koblingsboks (trekant/stjerne)'],txt:'har koblet og testet et modulbasert anlegg med styreskap, betjeningspaneler og motor:'}};
let dipPart=1;
function drawDip(){const d=DIP[dipPart],m=state.slots.find(x=>x.id===state.slotId)||{},nm=state.G.dipName||m.name||'',t=(dipPart===1?state.G.dip1:state.G['P'+dipPart]&&state.G['P'+dipPart].dip)||Date.now(),dt=new Date(t);
  $('dip').innerHTML=`<svg class="logo" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2 L29 19 L46 24 L29 29 L24 46 L19 29 L2 24 L19 19 Z" fill="#f6b600"/><path d="M26 11 L18 26 H24 L21 37 L30 21 H24 Z" fill="#1d2126"/></svg>`+
    `<h2>Diplom</h2><p class="part">Sparkwright · ${d.part}</p><p style="margin:0">Dette bekrefter at</p><div class="who">${esc(nm)||'&nbsp;'}</div><p style="margin:0">${d.txt}</p>`+
    `<ul>${d.items().map(x=>`<li>${esc(x)}</li>`).join('')}</ul><div class="meta"><span>Fullført ${dt.getDate()}.${dt.getMonth()+1}.${dt.getFullYear()}<br>${state.G.credits} credits</span><span class="sign">Signatur lærer</span></div>`}
export function showDiploma(part){dipPart=part;const m=state.slots.find(x=>x.id===state.slotId)||{};$('dipName').value=state.G.dipName||m.name||'';drawDip();$('dipP2').hidden=part>7||!window.ANL;$('dipP2').textContent=`Gå videre til del ${part+1}`;$('dipBox').hidden=false;$('dipClose').focus()}
$('dipName').addEventListener('input',()=>{state.G.dipName=$('dipName').value.trim();save();drawDip()});
$('dipClose').onclick=()=>{$('dipBox').hidden=true};
$('dipP2').onclick=()=>{$('dipBox').hidden=true;window.ANL.open(dipPart+1)};
$('dipBox').addEventListener('click',e=>{if(e.target.id==='dipBox')$('dipBox').hidden=true});
window.SWT=()=>({G:state.G,S,L,applyLevel,buildFault,newFault,faultPool,placeFasit,render,open,freshL});
const WINT=['Kjempebra jobba!','Strålende arbeid!','Godt jobba, elektriker!','Sånn skal det gjøres!','Supert!'];let winGo=null;
export function showWin(o){$('winT').textContent=o.title||WINT[Math.floor(Math.random()*WINT.length)];$('winSub').textContent=o.sub||'';
  const st=(o.steps||[]).filter(Boolean);
  $('winBody').innerHTML=(o.gain?`<div class="wingain">+${o.gain} credits</div>`:'')+(o.ref?`<div class="winref">${o.ref}</div>`:'')+
    (st.length?`<p style="margin:10px 0 0;font-weight:700;text-align:left">Dette fikk du til:</p><ul>${st.slice(0,8).map(x=>`<li>${esc(x)}</li>`).join('')}${st.length>8?`<li>… og ${st.length-8} kontroller til</li>`:''}</ul>`:'');
  winGo=o.go||null;$('winNext').textContent=o.next||'Velg nivå';$('winBox').hidden=false;setTimeout(()=>$('winNext').focus(),30)}
const winClose=()=>{$('winBox').hidden=true};
$('winStay').onclick=winClose;$('winBox').addEventListener('click',e=>{if(e.target.id==='winBox')winClose()});
$('winNext').onclick=()=>{winClose();const g=winGo;winGo=null;if(g)g();else{drawLevels();openBox('lvBox')}};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('winBox').hidden)winClose()});
window.SWWIN=showWin;
window.SWH={menu:()=>showMenu(),g:()=>state.G,save:()=>save(),dev,gate:failGate,levels:()=>{drawLevels();openBox('lvBox')},diploma:part=>showDiploma(part),closed:()=>{render();drawLevels()}};
