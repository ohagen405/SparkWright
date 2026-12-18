// @ts-nocheck
// Meny og animasjon
import './diplom'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from './state';
import { $, DEF } from './komponenter';
import { L, S, TDLY, freshLive, save } from './lagring';
import { simLive } from './simulering';
import { tut } from './intro';
import { render } from './tegning';
import { drawShop, price, status } from './butikk';
import { drawSteps, feedback, hintLabel, reduce } from './test';
import { drawLevels, showDiploma } from './diplom';
import { buildFault, drawFault, newFault } from './feilsoking';

// ---------- Meny ----------
const OPENER={shopBox:'openShop',lvBox:'openLv'};
export function openBox(id){setTimeout(tut);['shopBox','lvBox','devBox'].forEach(b=>b!==id&&closeBox(b));$(id).hidden=false;if(OPENER[id])$(OPENER[id]).setAttribute('aria-expanded','true');const c=$(id).querySelector('.close');if(c)c.focus()}
export function closeBox(id){if($(id).hidden)return;setTimeout(()=>render());$(id).hidden=true;if(OPENER[id]){$(OPENER[id]).setAttribute('aria-expanded','false');$(OPENER[id]).focus()}}
$('openShop').onclick=()=>$('shopBox').hidden?openBox('shopBox'):closeBox('shopBox');
$('openLv').onclick=()=>$('lvBox').hidden?openBox('lvBox'):closeBox('lvBox');
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>closeBox(b.dataset.close));
['shopBox','lvBox','devBox'].forEach(id=>$(id).addEventListener('click',e=>{if(e.target.id===id)closeBox(id)}));
$('levels').addEventListener('click',e=>{if(e.target.dataset.pt){closeBox('lvBox');const[a,b]=e.target.dataset.pt.split(':');window.ANL.go(+a,+b);return}if(e.target.dataset.dip){closeBox('lvBox');showDiploma(+e.target.dataset.dip);return}const i=e.target.dataset.lv;if(i===undefined||state.testing)return;if(window.ANL&&window.ANL.isOpen())window.ANL.close();state.G.cur=+i;save();closeBox('lvBox');applyLevel();status(L().sandbox?'Fritt verksted: alt er gratis, og det er ingen test.':L().fault?'Feilsøking: les hva kunden sier, og finn feilen.':(L().intro?'Introduksjon: følg veilederen til høyre.':`Du spiller nå nivå ${state.G.cur}: ${L().title}.`))});
export function applyLevel(){
  state.selW=state.selC=null;state.wiring=null;state.drag=null;state.live=freshLive();if(L().fault&&!S().fault)newFault(S());
  $('lvlName').textContent=((state.slots.find(x=>x.id===state.slotId)||{}).name?state.slots.find(x=>x.id===state.slotId).name+' · ':'')+L().head;document.title=L().sandbox?'Sparkwright – fritt verksted':L().fault?'Sparkwright – feilsøking':(L().intro?'Sparkwright – intro':'Sparkwright – nivå '+state.G.cur);$('hint').hidden=!!L().intro;$('testRow').hidden=!!L().sandbox;
  document.querySelectorAll('[data-mission]').forEach(el=>el.hidden=+el.dataset.mission!==state.G.cur);
  hintLabel();drawFault();drawSteps([]);feedback('','');drawLevels();simLive();drawShop();
  const add=fund();if(add){feedback('ok',`Verkstedet har gitt deg <b>${add} credits</b>, så du har nok til komponentene på dette nivået.`);render()}
}
// Sørger for at eleven alltid har råd til komponentene nivået krever, pluss litt til et hint.
function fund(){const lv=L(),st=S();if(!state.slotId||!lv.need||lv.sandbox||lv.fault)return 0;
  if(st.funded||st.got!==undefined)return 0;st.funded=1;save();
  const cost=lv.need.reduce((a,t)=>a+DEF[t].price,0)+15,have=state.G.credits+st.comps.reduce((a,c)=>a+price(c.type),0),add=Math.max(0,cost-have);
  if(add){state.G.credits+=add;st.got=(st.got||0)+add;save()}return add}
$('reset').onclick=()=>{const rb=$('reset');if(!state.testing&&!rb.dataset.armed){rb.dataset.armed=1;rb.textContent='Trykk igjen for å starte på nytt';rb.classList.add('main');setTimeout(()=>{delete rb.dataset.armed;rb.textContent='Start nivået på nytt';rb.classList.remove('main')},4000);return}delete rb.dataset.armed;rb.textContent='Start nivået på nytt';rb.classList.remove('main');if(L().fault){if(state.testing)return;const st=S(),sv=st.fault.solved;buildFault(st);st.fault.solved=sv;state.selW=state.selC=null;state.wiring=null;state.live=freshLive();save();simLive();drawSteps([]);feedback('','');drawFault();status('Anlegget er satt tilbake slik kunden hadde det, med feilen.');render();return}
  setTimeout(drawShop);const st=S(),refund=st.comps.reduce((a,c)=>a+price(c.type),0);state.G.credits+=refund;st.comps=[];st.wires=[];st.n={};st.attempts=0;state.selW=state.selC=null;state.wiring=null;state.live=freshLive();save();simLive();drawSteps([]);feedback('','');status(`Nivået er nullstilt. Du fikk ${refund} credits tilbake for komponentene.`);render()};

// ---------- Animasjon ----------
let ang=0,last=performance.now();
export function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;
  if(!state.testing)for(const u in state.live.T){const p=Math.min(1,(now-state.live.T[u])/TDLY),b=document.getElementById('tp-'+u);if(b)b.setAttribute('width',Math.round(116*p));if(p>=1&&!state.live.TD.has(u)){state.live.TD.add(u);simLive();render()}}
  if(state.live.r&&state.live.r.run&&!reduce){ang+=dt*540*state.live.r.dir;const f=document.getElementById('fan');if(f)f.setAttribute('transform',`translate(${f.dataset.cx} 112) rotate(${ang})`)}
  requestAnimationFrame(loop)}
