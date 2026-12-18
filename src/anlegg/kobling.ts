// @ts-nocheck
// Visning og kobling
import './skap'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from './state';
import { $, COLORS, HOST, dOf, esc, reduce, svg } from './basis';
import { XS, nf } from './oppgaver/del3-dimensjonering';
import { OVR } from './oppgaver/del8-pid';
import { BUY, P, ST, TK, audio, dimFaults, dimT, fault, save, vfdT, wx } from './lagring';
import { VF, cpClose, cpK, cpOpen, untag, vDist, vSync, vfdFaults, vfx } from './frekvensomformer';
import { M, MODS, comps, editable, short, simLive, tpos, wires } from './simulering';
import { hmiT } from './hmi';
import { DUCTSOF, RAILS, grabHandle, rcache } from './tegning';
import { ASHOP, DINT, applyMount, asmM, bb, buildBase, drawModule, drawOverview, hit2, isLoose, mm, onBench, placeLpop, railOf, rname, tour } from './skap';
import { closeModal, info } from './vinduer';
import { drawSide } from './sidepanel';
import { registerViewport } from '../felles/beroring';

// ---------- Visning ----------
export function render(){
  applyMount();vSync();if(state.view==='over'){drawOverview();placeLpop()}else drawModule();
  const r=state.live.r,al=$('alarm');
  if(r&&r.shorts.length){al.hidden=false;al.textContent=r.shorts.some(x=>x[0]==='PE')?'JORDFEIL – en ledning med spenning er koblet til jord':'KORTSLUTNING – sikringen har løst ut'}else if(state.live.alarm){al.hidden=false;al.textContent=state.live.alarm}else al.hidden=true;
  $('delWire').disabled=!state.selW;$('autoW').textContent=state.selW?'Autolegg ledningen':'Autolegg alle';$('credits').textContent=HOST.g().credits+' credits';
  drawSide();
}
export function setView(v){
  state.view=v;state.selW=state.hoverW=null;state.wiring=null;rcache.key='';
  const md=MODS()[v];state.vb={x:0,y:0,w:md?md.W:1650,h:md?md.H:1000};applyView();
  document.querySelectorAll('.awt').forEach(e=>e.hidden=v==='over'||!editable(v));document.querySelectorAll('#anl .zoom').forEach(e=>e.hidden=v==='over');document.querySelectorAll('.aot').forEach(e=>e.hidden=v!=='over');
  $('out').hidden=v==='over';$('xsWrap').hidden=v==='over'||!editable(v)||!(dimT()||state.PART>=4);
  $('crumbs').innerHTML=`<span>Del ${state.PART} · ${esc(TK().title)}</span>`+(v==='over'?' › <b>Oversikt</b>':` › <b>${md.name} ${md.loc}</b>`);
  svg.setAttribute('aria-label',v==='over'?'Hovedoversikt over anlegget':`${md.name} ${md.loc}`);
  if(md){P().seen[TK().id+v]=1;save();state.color=v==='A'||v==='M'?'bk':'db';drawSwatches()}
  $('shopBtn').hidden=!(BUY()||ASHOP());
  if(md&&asmM(v)&&TK().build&&!P().tour){P().tour=1;save();setTimeout(()=>tour(0),80)}
  status(v==='over'?'':asmM(v)?'Dra delene fra arbeidsbenken opp på montasjeplaten. Trykk «Vis monteringstegning» i sidepanelet.':!editable(v)?'Denne modulen er ferdig montert i denne oppgaven. Du kan se, men ikke endre.':v==='M'?'Koble lederne fra kabelen til klemmebrettet nedenfra, og legg broene mellom radene.':v==='A'?'Klikk på en klemme og så på en annen for å trekke en ledning. Utsiden av rekkeklemmene (nederst) er allerede koblet til kablene.':'Du ser panelet bakfra. Koble knappene og lampene til rekkeklemmene.');
  $('stage').classList.remove('afade');void $('stage').offsetWidth;$('stage').classList.add('afade');
  render();
}
export function enter(m){
  if(state.testing)return;const R=OVR[m];if(reduce){setView(m);return}
  const from={...state.vb},to={x:R.x-20,y:R.y-20,w:R.w+40,h:(R.w+40)*1000/1650},t0=performance.now();
  if(to.h<R.h+40){to.h=R.h+40;to.w=to.h*1650/1000;to.x=R.x+R.w/2-to.w/2}
  const step=now=>{const k=Math.min(1,(now-t0)/380),e=k*k*(3-2*k);
    svg.setAttribute('viewBox',['x','y','w','h'].map(p=>from[p]+(to[p]-from[p])*e).join(' '));
    if(k<1)requestAnimationFrame(step);else setView(m)};
  requestAnimationFrame(step);
}
function applyView(){
  const md=MODS()[state.view];
  if(md){const W=md.W,H=md.H;state.vb.w=Math.max(200,Math.min(W,state.vb.w));state.vb.h=state.vb.w*H/W;state.vb.x=Math.max(0,Math.min(W-state.vb.w,state.vb.x));state.vb.y=Math.max(0,Math.min(H-state.vb.h,state.vb.y));
    $('zPct').textContent=Math.round(W/state.vb.w*100)+' %';$('zOut').disabled=state.vb.w>=W;$('zIn').disabled=state.vb.w<=200}
  svg.setAttribute('viewBox',`${state.vb.x} ${state.vb.y} ${state.vb.w} ${state.vb.h}`);placeLpop();
}
function zoomAt(f,cx,cy){const k=Math.max(200,Math.min(M().W,state.vb.w*f))/state.vb.w;state.vb.x=cx-(cx-state.vb.x)*k;state.vb.y=cy-(cy-state.vb.y)*k;state.vb.w*=k;applyView()}
$('zIn').onclick=()=>zoomAt(1/1.25,state.vb.x+state.vb.w/2,state.vb.y+state.vb.h/2);
$('zOut').onclick=()=>zoomAt(1.25,state.vb.x+state.vb.w/2,state.vb.y+state.vb.h/2);
$('zFit').onclick=()=>{state.vb={x:0,y:0,w:M().W,h:M().H};applyView()};
svg.addEventListener('wheel',e=>{if(state.view==='over')return;e.preventDefault();const P=pt(e);zoomAt(Math.exp(e.deltaY*.0015),P.x,P.y)},{passive:false});
// Klyp og tofingerflytting (se felles/beroring.ts). Oversikten zoomes ikke.
registerViewport(svg,{
  zoomAt:(f,cx,cy)=>{if(state.view==='over')return;const P=pt({clientX:cx,clientY:cy});zoomAt(f,P.x,P.y)},
  panBy:(dx,dy)=>{if(state.view==='over')return;const k=state.vb.w/svg.clientWidth;state.vb.x-=dx*k;state.vb.y-=dy*k;applyView()}});
function pt(e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())}
export function status(t){$('status').textContent=t}
function drawSwatches(){$('swatches').innerHTML=Object.entries(COLORS).filter(([k])=>(k!=='cu'||state.view==='M')&&(k!=='eth'||hmiT())).map(([k,[n,c]])=>`<button class="sw" data-col="${k}" title="${n}" aria-label="${n}" aria-pressed="${k===state.color}" style="background:${c}${k==='gg'?';background-image:repeating-linear-gradient(45deg,#2e9e44 0 6px,#f2d21b 6px 12px)':''}${k==='cu'?';border-radius:6px':''}"></button>`).join('')}
$('xs').innerHTML=XS.map(x=>`<option value="${x}"${x===1.5?' selected':''}>${nf(x)} mm²</option>`).join('');
$('xs').onchange=()=>{const v=+$('xs').value;if(state.selW){const w=ST()[state.view].wires.find(w=>w.id===state.selW);if(w){w.x=v;save();status(`Ledningen er nå ${nf(v)} mm².`);render()}}};
$('swatches').onclick=e=>{const b=e.target.closest('[data-col]');if(!b)return;state.color=b.dataset.col;
  if(state.selW){const w=ST()[state.view].wires.find(w=>w.id===state.selW);if(w){w.c=state.color;save();status(`Ledningen er nå ${COLORS[state.color][0].toLowerCase()}.`)}}drawSwatches();render()};

// ---------- Kobling ----------
function addWire(a,b){
  if(a===b)return;
  const cnt=k=>wires().filter(w=>w.a===k||w.b===k).length;
  if(wires().some(w=>(w.a===a&&w.b===b)||(w.a===b&&w.b===a))){status('Den ledningen finnes allerede.');return}
  for(const k of[a,b])if(cnt(k)>=2){status(`Maks to ledere per klemmepunkt (${short(state.view,k)}). Koble videre fra en annen klemme som hører til samme punkt.`);return}
  const st=ST()[state.view],nw={id:'w'+(++st.seq),a,b,c:state.color};if(dimT()||state.PART>=4)nw.x=+$('xs').value;st.wires.push(nw);save();simLive();
  status(`Ledning trukket fra ${short(state.view,a)} til ${short(state.view,b)}.`);
}
svg.addEventListener('pointerdown',e=>{
  if(state.testing)return;
  if(e.button===2&&!(e.target.dataset&&e.target.dataset.w))return;
  const el=e.target;
  if(state.view==='over'){
    const esb=el.closest('[data-es]');if(esb){audio();state.live.es=!state.live.es;simLive();render();status(state.live.es?'Nødstoppen -S0 er trykket inn og låst. Trykk på den igjen for å vri den ut.':'Nødstoppen er vridd ut igjen. Pumpa skal ikke starte før noen trykker start.');return}
    const b=el.closest('[data-btn]');if(b){audio();const was=state.live.r&&state.live.r.run;state.live.press[b.dataset.btn]=true;svg.setPointerCapture(e.pointerId);simLive();render();
      if(dimT()&&!was&&state.live.r.run){const F=dimFaults().find(f=>f.where&&f.st==='start')||null;if(F){status(F.msg.replace(/<[^>]+>/g,''));fault(F)}
        else{const G2=dimFaults().find(f=>f.st==='run');if(G2){clearTimeout(fault.t);fault.t=setTimeout(()=>{if(state.live.r&&state.live.r.run){status(G2.msg);fault(G2)}},2200)}}}
      return}
    const sw=el.closest('[data-sw5]');if(sw){audio();state.live.sw=!state.live.sw;simLive();render();status(state.live.sw?'Driftsbryteren -S5 er slått på.':'Driftsbryteren -S5 er slått av.');return}
    const pk=el.closest('[data-pot]');if(pk){state.live.pot=((Math.round((state.live.pot??0.6)*5)+1)%6)/5;simLive();render();const vp=$('vpot');if(vp)vp.value=Math.round(state.live.pot*100);status(`Potmeteret -R1 står på ${Math.round(state.live.pot*100)} %.`);return}
    const cq=el.closest('[data-cp]');if(cq){audio();cpOpen(cq.dataset.cp);return}
    const mo=el.closest('[data-mot]');if(mo){if(mo.dataset.mot==='box'){cpClose();enter('M')}else cpOpen('M1');return}
    const m=el.closest('[data-amod]');if(m){enter(m.dataset.amod);return}
    const inf=el.closest('[data-info]');if(inf){info(inf.dataset.info);return}
    return}
  const P=pt(e);
  if(el.dataset.h&&state.selW){const w=ST()[state.view].wires.find(w=>w.id===state.selW);if(w){grabHandle(el.dataset.h,w);svg.setPointerCapture(e.pointerId);return}}
  if(el.closest&&el.closest('[data-base]')){audio();buildBase(state.view);return}
  {const li=el.closest&&el.closest('[data-li]');if(li&&TK().build&&TK().build[state.view]){const[k,i]=li.dataset.li.split(':'),L=ST()[state.view].lay,o=(k==='r'?L.rails:L.ducts)[+i];state.lSel={k,i:+i};state.ldrag={o,dx:P.x-o.x,dy:P.y-o.y};svg.setPointerCapture(e.pointerId);render();return}if(state.lSel&&TK().build&&TK().build[state.view]){state.lSel=null;render()}}
  {const mc=el.closest&&el.closest('[data-mc]');if(mc&&(!el.dataset.t||isLoose(state.view,mc.dataset.mc))){const c=comps().find(c=>c.uid===mc.dataset.mc);state.mdrag={c,dx:P.x-c.x,dy:P.y-c.y,x0:c.x,y0:c.y};svg.setPointerCapture(e.pointerId);return}}
  if(el.dataset.t&&isLoose(state.view,el.dataset.t.split(':')[0])){status('Monter komponenten på DIN-skinnen før du kobler den.');return}
  if(el.dataset.out){status('Utsiden av rekkeklemmen er allerede koblet til kabelen som går ut i anlegget. Du kobler på innsiden (øverst).');return}
  if(el.dataset.t){if(!editable(state.view)){status('Denne modulen er ferdig montert i denne oppgaven.');return}const k=el.dataset.t;
    if(state.wiring){if(state.wiring.from!==k)addWire(state.wiring.from,k);state.wiring=null;render();return}
    state.wiring={from:k,moved:false};state.selW=null;render();return}
  if(state.wiring){state.wiring=null;render();return}
  const sl=el.closest&&el.closest('[data-slot]');if(sl&&vfdT()){ST().slot=sl.dataset.slot;ST().A.wires.forEach(w=>{if(/^U1:/.test(w.a)||/^U1:/.test(w.b))delete w.r});save();rcache.key='';vSync();const dd=vDist();status(`Frekvensomformeren er flyttet. Avstand til ${dd.n}: ${dd.cm} cm${dd.cm<10?' – for nær!':'.'}`);render();return}
  const em=el.closest&&el.closest('[data-emc]');if(em&&vfdT()){ST().screw=ST().screw==='out'?'in':'out';if(ST().screw==='out'&&state.live.alarm&&/EMC/.test(state.live.alarm))state.live.alarm=null;save();status(ST().screw==='out'?'EMC-skruen er skrudd ut. Det innebygde EMC-filteret er koblet fra, slik det skal være på IT-nett.':'EMC-skruen er skrudd inn igjen. Filteret er koblet til jord.');render();return}
  if(el.dataset.w){const w=wires().find(w=>w.id===el.dataset.w);
    if(w.lock){state.selW=null;status(`Ferdig montert: ${short(state.view,w.a)} – ${short(state.view,w.b)}. Denne ledningen kan ikke endres i denne oppgaven.`)}
    else{state.selW=w.id;if(dimT()||state.PART>=4)$('xs').value=wx(w);status(`Valgt ledning: ${short(state.view,w.a)} – ${short(state.view,w.b)}. Dra i de hvite håndtakene for å flytte den, velg en farge for å endre den, eller slett den.`)}
    render();return}
  const cpe=el.closest&&el.closest('[data-cp]');state.selW=null;render();
  state.pan={sx:e.clientX,sy:e.clientY,vx:state.vb.x,vy:state.vb.y,cp:cpe?cpe.dataset.cp:null};svg.setPointerCapture(e.pointerId);svg.style.cursor='grabbing';
});
svg.addEventListener('pointermove',e=>{
  if(state.view==='over')return;
  if(state.pan){const k=state.vb.w/svg.clientWidth;state.vb.x=state.pan.vx-(e.clientX-state.pan.sx)*k;state.vb.y=state.pan.vy-(e.clientY-state.pan.sy)*k;applyView();return}
  const P=pt(e);
  if(state.wdrag){state.wdrag.w.r[state.wdrag.k]=Math.round((state.wdrag.k==='xc'?P.x:P.y)/5)*5;render();return}
  if(state.ldrag){const md=M(),o=state.ldrag.o,h=o.h||44,w=o.w;o.x=Math.round(Math.max(0,Math.min(md.W-w,P.x-state.ldrag.dx))/10)*10;o.y=Math.round(Math.max(0,Math.min(md.H-h,P.y-state.ldrag.dy))/10)*10;rcache.key='';render();
    const hz=!o.h||o.w>o.h;status(`${o.h?'Kabelkanal':'DIN-skinne'}: ${o.h&&!hz?`midten ${mm(o.x+o.w/2)} mm`:`${mm(o.x)} mm`} fra venstre, ${o.h&&hz?`midten ${mm(o.y+o.h/2)} mm`:`${mm(o.y)} mm`} fra toppen.`);return}
  if(state.mdrag){const md=M(),c=state.mdrag.c,d=dOf(c);let x=Math.round(Math.max(0,Math.min(md.W-d.w,P.x-state.mdrag.dx))/2)*2,y=Math.round(Math.max(0,Math.min(md.H-d.h,P.y-state.mdrag.dy))/5)*5;
    if(DINT.has(c.type)){const r=RAILS(state.view).find(r=>Math.abs(y+d.h/2-(r.y+22))<45&&x+d.w/2>r.x&&x+d.w/2<r.x+r.w);if(r)y=r.y+22-d.h/2;
      const nb=comps().filter(o=>o!==c&&DINT.has(o.type)&&Math.abs((o.y+dOf(o).h/2)-(y+d.h/2))<3);nb.forEach(o=>{const ox2=o.x+dOf(o).w;if(Math.abs(x-ox2)<14)x=ox2+2;if(Math.abs(x+d.w-o.x)<14)x=o.x-d.w-2})}
    c.x=x;c.y=y;rcache.key='';render();return}
  if(state.wiring){state.wiring.moved=true;const p=tpos(state.wiring.from),r=$('rubber');if(r)r.setAttribute('d',`M${p.x} ${p.y}L${P.x} ${P.y}`);return}
  const h=e.target.dataset&&e.target.dataset.w||null;
  if(h!==state.hoverW){state.hoverW=h;if(h&&!state.selW){const w=wires().find(w=>w.id===h);status(`Ledning: ${short(state.view,w.a)} – ${short(state.view,w.b)} (${COLORS[w.c][0].toLowerCase()}${BUY()?', '+nf(wx(w))+' mm²':''})${w.lock?', ferdig montert':''}`)}render()}
});
svg.addEventListener('pointerup',e=>{
  if(state.pan){if(state.pan.cp&&Math.hypot(e.clientX-state.pan.sx,e.clientY-state.pan.sy)<6)cpOpen(state.pan.cp);state.pan=null;svg.style.cursor=''}
  if(state.ldrag){state.ldrag=null;save();rcache.key='';render()}
  if(state.mdrag){const c=state.mdrag.c,md=M();let bad=null;if(!onBench(md,c)){const o=comps().find(o=>o!==c&&hit2(bb(c,3),bb(o,3)));if(o)bad=`${c.name} kan ikke stå oppå ${o.name==='PE-skinne'?'PE-skinnen':o.name}.`;else if(DUCTSOF(state.view).some(d=>hit2(bb(c,3),{x1:d.x,y1:d.y,x2:d.x+d.w,y2:d.y+d.h})))bad=`${c.name} kan ikke stå over kabelkanalen.`}
    if(bad){c.x=state.mdrag.x0;c.y=state.mdrag.y0;status(bad)}else{const st=ST()[state.view];(st.pos||(st.pos={}))[c.uid]={x:c.x,y:c.y};status(onBench(md,c)?`${c.name} ligger på arbeidsbenken.`:DINT.has(c.type)&&railOf(state.view,c)<0?`${c.name} er ikke på en DIN-skinne. Dra den inntil skinnen til den smekker på plass.`:`${c.name} er montert${DINT.has(c.type)?' på '+rname(state.view,railOf(state.view,c)):''}.`)}
    state.mdrag=null;save();rcache.key='';render()}
  if(state.wdrag){state.wdrag=null;save();status('Ledningen er flyttet. «Autolegg» legger den automatisk igjen.');render()}
  if(Object.keys(state.live.press).length){state.live.press={};simLive();render()}
  if(state.wiring&&state.wiring.moved){const el=document.elementFromPoint(e.clientX,e.clientY);if(el&&el.dataset&&el.dataset.t&&el.dataset.t!==state.wiring.from){addWire(state.wiring.from,el.dataset.t);state.wiring=null;render()}}
});
svg.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const cq=e.target.closest&&e.target.closest('[data-cp]');if(cq&&state.view==='over'){e.preventDefault();cpOpen(cq.dataset.cp);return}const mo=e.target.closest&&e.target.closest('[data-mot]');if(mo){e.preventDefault();if(mo.dataset.mot==='box')enter('M');else cpOpen('M1');return}const m=e.target.closest&&e.target.closest('[data-amod]');if(m){e.preventDefault();enter(m.dataset.amod)}const i=e.target.closest&&e.target.closest('[data-info]');if(i){e.preventDefault();info(i.dataset.info)}});
function delWire(){const st=ST()[state.view];st.wires=st.wires.filter(w=>w.id!==state.selW);state.selW=null;save();simLive();status('Ledningen er slettet.');render()}
$('delWire').onclick=delWire;
$('wideBtn').onclick=()=>{const on=!document.documentElement.classList.contains('wide');document.documentElement.classList.toggle('wide',on);try{localStorage.setItem('sparkwright-wide',on?'1':'0')}catch(e){}document.querySelectorAll('#wideBtn,#a-wideBtn').forEach(b=>b.setAttribute('aria-pressed',on));render()};
$('autoW').onclick=()=>{const ws=ST()[state.view].wires;if(state.selW){const w=ws.find(w=>w.id===state.selW);if(w)delete w.r;status('Ledningen er lagt automatisk igjen.')}else{ws.forEach(w=>delete w.r);status('Alle ledningene er lagt automatisk igjen.')}save();render()};
addEventListener('keydown',e=>{if(document.getElementById('anl').hidden)return;
  if(e.key==='Escape'){if(!$('modal').hidden){closeModal();return}if(cpK){cpClose();return}if(state.wiring){state.wiring=null;render();return}if(state.view!=='over'&&!state.testing)setView('over')}
  if((e.key==='Delete'||e.key==='Backspace')&&state.selW&&(e.target===document.body||e.target.closest('#anl'))&&!/INPUT|TEXTAREA/.test(e.target.tagName)){e.preventDefault();delWire()}});
$('resetMod').onclick=()=>{const b=$('resetMod');if(!b.dataset.armed){b.dataset.armed=1;b.textContent='Trykk igjen for å nullstille';b.classList.add('main');setTimeout(()=>{delete b.dataset.armed;b.textContent='Nullstill modulen';b.classList.remove('main')},4000);return}
  delete b.dataset.armed;b.textContent='Nullstill modulen';b.classList.remove('main');ST()[state.view]={wires:[],seq:0};save();simLive();status('Modulen er nullstilt.');render()};
$('out').onclick=()=>setView('over');
$('trip').onclick=()=>{if(state.testing)return;audio();
  if(vfdT()){const v=VF();if(!v.out){status('Start motoren først, så kan du prøve overlast.');return}const F=vfdFaults().find(f=>f.st==='over');if(F){status(untag(F.msg));vfx(F);return}
    v.trip='I.t-trP';v.cmd=false;v.hz=0;v.out=false;simLive();render();status('Omformeren løste ut med I.t-trP (overlast). Med frekvensomformer er det omformeren som er motorvernet, og P-08 er grensen. Trykk Stopp/Reset på tastaturet.');return}if(dimT()&&!state.live.trip&&state.live.r&&state.live.r.run){const F=dimFaults().find(f=>f.st==='over');if(F){status(F.msg);fault(F);return}}state.live.trip=!state.live.trip;simLive();status(state.live.trip?'Motorvernbryteren har løst ut (simulert overlast). Trykk igjen for å slå den inn.':'Motorvernbryteren er slått inn igjen.');render()};
