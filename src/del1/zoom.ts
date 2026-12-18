// @ts-nocheck
// Mus, berøring, zoom og panorering
import './butikk'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from './state';
import { $, COLORS, DEF, H, W, svg } from './komponenter';
import { L, S, comps, isFixed, save, wires } from './lagring';
import { simLive } from './simulering';
import { tf } from './intro';
import { grabHandle, render, tpos } from './tegning';
import { drawShop, price, status } from './butikk';
import { closeBox } from './meny';
import { registerViewport } from '../felles/beroring';

// ---------- Mus og berøring ----------
// ---------- Zoom og panorering ----------
state.view={x:0,y:0,w:W,h:H};let pan=null;
export function applyView(){state.view.w=Math.max(200,Math.min(W,state.view.w));state.view.h=state.view.w*H/W;state.view.x=Math.max(0,Math.min(W-state.view.w,state.view.x));state.view.y=Math.max(0,Math.min(H-state.view.h,state.view.y));
  svg.setAttribute('viewBox',`${state.view.x} ${state.view.y} ${state.view.w} ${state.view.h}`);$('zPct').textContent=Math.round(W/state.view.w*100)+' %';$('zOut').disabled=state.view.w>=W;$('zIn').disabled=state.view.w<=200}
function zoomAt(f,cx,cy){const nw=Math.max(200,Math.min(W,state.view.w*f)),k=nw/state.view.w;state.view.x=cx-(cx-state.view.x)*k;state.view.y=cy-(cy-state.view.y)*k;state.view.w=nw;applyView()}
$('zIn').onclick=()=>zoomAt(1/1.25,state.view.x+state.view.w/2,state.view.y+state.view.h/2);
$('zOut').onclick=()=>zoomAt(1.25,state.view.x+state.view.w/2,state.view.y+state.view.h/2);
$('zFit').onclick=()=>{state.view={x:0,y:0,w:W,h:H};applyView()};
svg.addEventListener('wheel',e=>{e.preventDefault();const P=pt(e);zoomAt(Math.exp(e.deltaY*.0015),P.x,P.y)},{passive:false});
// Klyp og tofingerflytting (se felles/beroring.ts)
registerViewport(svg,{
  zoomAt:(f,cx,cy)=>{const P=pt({clientX:cx,clientY:cy});zoomAt(f,P.x,P.y)},
  panBy:(dx,dy)=>{const k=state.view.w/svg.clientWidth;state.view.x-=dx*k;state.view.y-=dy*k;applyView()}});
function pt(e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())}
function addWire(a,b){
  if(a===b)return;
  const cnt=k=>wires().filter(w=>w.a===k||w.b===k).length;
  if(wires().some(w=>(w.a===a&&w.b===b)||(w.a===b&&w.b===a))){status('Den ledningen finnes allerede.');return}
  if(cnt(a)>=2||cnt(b)>=2){status('Maks to ledninger per klemme.');return}
  const st=S();st.wires.push({id:'w'+(++st.seq),a,b,c:state.color});save();simLive();
  status(`Ledning trukket fra ${label(a)} til ${label(b)}.`);
}
export const label=k=>{const[u,t]=k.split(':');const c=comps().find(c=>c.uid===u);return `${c.name} ${t}`};
svg.addEventListener('pointerdown',e=>{
  if(state.testing)return;
  if(e.button===2&&!(e.target.dataset&&e.target.dataset.w))return;
  const el=e.target,P=pt(e);
  if(el.dataset.h&&state.selW){const w=S().wires.find(w=>w.id===state.selW);if(w){grabHandle(el.dataset.h,w);svg.setPointerCapture(e.pointerId);return}}
  if(el.dataset.t){const k=el.dataset.t;
    if(state.wiring){if(state.wiring.from!==k)addWire(state.wiring.from,k);state.wiring=null;render();return}
    state.wiring={from:k,moved:false};state.selW=null;state.selC=null;render();return}
  if(state.wiring){state.wiring=null;render();return}
  if(el.dataset.press&&(S().comps.find(c=>c.uid===el.dataset.press)||{}).type==='q1x'){state.live.trip=!state.live.trip;simLive();
    status(state.live.trip?'Motorvernbryteren har løst ut (simulert overlast). Klikk «Slå inn» for å tilbakestille.':'Motorvernbryteren er slått inn igjen.');render();return}
  if(el.dataset.press){const c=S().comps.find(c=>c.uid===el.dataset.press);
    if(c.type==='sw'){c.on=!c.on;save()}else if(c.type==='estop'){c.on=!c.on;save();status(c.on?`Nødstoppen ${c.name} er trykket inn og låst. Trykk på den igjen for å vri den ut (tilbakestille).`:`Nødstoppen ${c.name} er vridd ut igjen. Pumpen skal ikke starte før noen trykker start.`)}else{state.live.press[c.uid]=true;svg.setPointerCapture(e.pointerId)}
    simLive();render();return}
  if(el.dataset.w){state.selW=el.dataset.w;state.selC=null;const w=wires().find(w=>w.id===state.selW);
    status(w.lock?'Denne ledningen er ferdig montert og kan ikke slettes.':`Valgt ledning: ${label(w.a)} – ${label(w.b)}. Dra i de hvite håndtakene for å flytte den, velg en farge for å endre den, eller slett den.`);
    if(w.lock)state.selW=null;else if(L().intro)tf().sel=1;render();return}
  const g=el.closest('[data-c]');
  if(g){const c=comps().find(c=>c.uid===g.dataset.c);state.selC=c.uid;state.selW=null;state.drag={c,dx:P.x-c.x,dy:P.y-c.y};svg.setPointerCapture(e.pointerId);render();return}
  state.selW=null;state.selC=null;render();
  pan={sx:e.clientX,sy:e.clientY,vx:state.view.x,vy:state.view.y};svg.setPointerCapture(e.pointerId);svg.style.cursor='grabbing';
});
svg.addEventListener('pointermove',e=>{
  if(pan){const k=state.view.w/svg.clientWidth;state.view.x=pan.vx-(e.clientX-pan.sx)*k;state.view.y=pan.vy-(e.clientY-pan.sy)*k;applyView();return}
  const P=pt(e);
  if(state.wdrag){state.wdrag.w.r[state.wdrag.k]=Math.round((state.wdrag.k==='xc'?P.x:P.y)/5)*5;render();return}
  if(state.drag){const d=DEF[state.drag.c.type];state.drag.c.x=Math.round(Math.max(0,Math.min(W-d.w,P.x-state.drag.dx))/5)*5;state.drag.c.y=Math.round(Math.max(d.mot?20:0,Math.min(H-d.h,P.y-state.drag.dy))/5)*5;if(isFixed(state.drag.c.uid))(S().pos=S().pos||{})[state.drag.c.uid]={x:state.drag.c.x,y:state.drag.c.y};render();return}
  if(state.wiring){state.wiring.moved=true;const p=tpos(state.wiring.from);const r=$('rubber');if(r)r.setAttribute('d',`M${p.x} ${p.y}L${P.x} ${P.y}`);return}
  const h=e.target.dataset&&e.target.dataset.w||null;
  if(h!==state.hoverW){state.hoverW=h;if(h&&!state.selW){const w=wires().find(w=>w.id===h);status(`Ledning: ${label(w.a)} – ${label(w.b)} (${COLORS[w.c][0].toLowerCase()})`)}render()}
});
svg.addEventListener('pointerleave',()=>{if(state.hoverW){state.hoverW=null;render()}});
svg.addEventListener('pointerup',e=>{
  if(pan){pan=null;svg.style.cursor=''}
  if(state.drag){state.drag=null;save();render()}
  if(state.wdrag){state.wdrag=null;save();status('Ledningen er flyttet. «Autolegg» legger den automatisk igjen.');render()}
  if(Object.keys(state.live.press).length){state.live.press={};simLive();render()}
  if(state.wiring&&state.wiring.moved){const el=document.elementFromPoint(e.clientX,e.clientY);if(el&&el.dataset&&el.dataset.t&&el.dataset.t!==state.wiring.from){addWire(state.wiring.from,el.dataset.t);state.wiring=null;render()}}
});
addEventListener('keydown',e=>{if(e.key==='Escape'){if(state.wiring){state.wiring=null;render()}['hintBox','shopBox','lvBox','devBox'].forEach(closeBox)}if((e.key==='Delete'||e.key==='Backspace')&&state.selW&&e.target===document.body){e.preventDefault();delWire()}});
function delWire(){const st=S();st.wires=st.wires.filter(w=>w.id!==state.selW);state.selW=null;save();simLive();status('Ledningen er slettet.');render()}
$('delWire').onclick=delWire;
const wideSet=on=>{document.documentElement.classList.toggle('wide',on);try{localStorage.setItem('sparkwright-wide',on?'1':'0')}catch(e){}document.querySelectorAll('#wideBtn,#a-wideBtn').forEach(b=>b.setAttribute('aria-pressed',on))};
try{wideSet(localStorage.getItem('sparkwright-wide')==='1')}catch(e){}
$('wideBtn').onclick=()=>{wideSet(!document.documentElement.classList.contains('wide'));render()};
$('autoW').onclick=()=>{const ws=S().wires;if(state.selW){const w=ws.find(w=>w.id===state.selW);if(w)delete w.r;status('Ledningen er lagt automatisk igjen.')}else{ws.forEach(w=>delete w.r);status('Alle ledningene er lagt automatisk igjen.')}save();render()};
$('sell').onclick=()=>{const st=S(),c=st.comps.find(c=>c.uid===state.selC);if(!c)return;setTimeout(drawShop);const pr=price(c.type);state.G.credits+=pr;st.comps=st.comps.filter(x=>x!==c);st.wires=st.wires.filter(w=>!w.a.startsWith(c.uid+':')&&!w.b.startsWith(c.uid+':'));state.selC=null;save();simLive();status(pr?`${c.name} er solgt tilbake. Du fikk ${pr} credits.`:`${c.name} er fjernet.`);render()};
