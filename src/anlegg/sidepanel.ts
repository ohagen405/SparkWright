// @ts-nocheck
// Sidepanel
import './vinduer'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from './state';
import { $, HOST } from './basis';
import { AMPS, IZ, XS, nf } from './oppgaver/del3-dimensjonering';
import { TL } from './oppgaver/del8-pid';
import { BUY, P, ST, TK, dimT, pvT, save, vfdT } from './lagring';
import { drawCP, drawVfd } from './frekvensomformer';
import { MODS, editable, simLive } from './simulering';
import { plcT, progErr } from './pls/kjoring';
import { drawPlc } from './pls/ladder-editor';
import { drawHmi } from './hmi';
import { check } from './klemmeplan';
import { asmM, asmPending, drawAsm } from './skap';
import { enter, render, setView, status } from './kobling';
import { EMCI, shop } from './vinduer';

// ---------- Sidepanel ----------
function drawKP(){
  const kp=TK().kp||{},show=(state.view==='over'?Object.keys(kp):[state.view]).filter(m=>kp[m]);
  $('kpBox').hidden=!show.length;
  $('kp').innerHTML=show.map(m=>`<table class="akp"><caption>${MODS()[m].name} ${MODS()[m].loc}</caption><thead><tr><th>Klemme</th><th>Funksjon</th><th>Kobles til</th></tr></thead><tbody>`+
    kp[m].map(r=>`<tr ${r[4].length?`data-hl="${r[4].join(',')}"`:''} class="${r[4].length&&state.hl.join()===r[4].join()?'on':''}"><td class="k">${r[0]} ${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')+`</tbody></table>`).join('')+
    (state.view==='over'&&!TK().sandbox?`<p style="font-size:14px;color:var(--mute);margin:8px 0 0">Styrekablene har nummererte ledere. Leder 1 i -W2 går fra -X2 1 i skapet til -X3 1 i bryterpanelet${MODS().C?', og leder 1 i -W3 fra -X4 1 til -X5 1 ved pumpa':''}.</p>`:'');
}
$('kp').onclick=e=>{const tr=e.target.closest('tr[data-hl]');if(!tr)return;const k=tr.dataset.hl.split(',');state.hl=state.hl.join()===k.join()?[]:k;render()};
function coach(){
  const t=TK(),c=t.coach||{},V=state.view,i=P().cur,mods=t.edit.map(m=>[m,check(m)]),all=mods.every(([,x])=>x.done),st=ST();
  let s=t.sandbox?'Fritt anlegg':`Oppgave ${i+1} av ${TL().length-1}`,ti,tx;
  if(V!=='over'){const md=MODS()[V],ck=check(V);ti=`${md.name} ${md.loc}`;
    tx=asmM(V)&&(!editable(V)||asmPending())?(c[V+'m']||c[V]||'<p>Monter etter monteringstegningen.</p>'):!editable(V)?'<p>Denne modulen er ferdig montert i denne oppgaven.</p>':t.sandbox?'<p>Alt i denne modulen er tomt. Koble fritt.</p>':ck.done?'<p>Modulen er ferdig koblet etter klemmeplanen. <b>Gå ut til oversikten</b>.</p>':(c[V]||'<p>Koble etter klemmeplanen.</p>')}
  else if(st.done){ti='Oppgaven er godkjent';tx=`<p>Prøv knappene på panelene. ${i<TL().length-2?'Neste oppgave er låst opp under «Nivåer».':`Alle oppgavene i del ${state.PART} er fullført.`}</p>`}
  else if(t.sandbox){ti=t.title;tx=c.over}
  else if((t.build||t.mount)&&asmPending()){ti=t.title;tx=(c.over0&&!P().seen[t.id+'A']?c.over0:c.over||'')}
  else if(all&&plcT()&&!t.plc.lock&&progErr()){ti=t.title;tx=(c.over||'')}
  else if(all&&!t.edit.length&&c.over){ti=t.title;tx=c.over+(plcT()&&!t.plc.lock?'<p><b>Neste:</b> endre programmet i PLS-editoren under anlegget. Prøv det med knappene, og trykk <b>Kjør test</b> i sidepanelet når du er ferdig.</p>':'<p><b>Neste:</b> gjør oppgaven over, prøv anlegget selv, og trykk <b>Kjør test</b> i sidepanelet når du er ferdig.</p>')}
  else if(all){ti='Kjør test';tx=plcT()?'<p>Alt er koblet, og programmet er komplett. Prøv START og STOPP selv og se programmet jobbe online under anlegget. Trykk så <b>Kjør test</b> i sidepanelet.</p>':vfdT()?`<p>Alle modulene er koblet. Trykk på -U1 for tastaturet, still parameterne, og prøv motoren med ${t.vfd.spec.p12===0?'driftsbryteren og potmeteret':'Start og Stopp på tastaturet'}. Trykk så <b>Kjør test</b> i sidepanelet.</p>`:'<p>Alle modulene er koblet. Prøv START og STOPP selv, og trykk så <b>Kjør test</b> i sidepanelet.</p>'}
  else{ti=t.title;const first=mods.find(([,x])=>!x.done);tx=(c.over0&&!P().seen[t.id+'A']?c.over0:c.over||'')+(c.over0&&!P().seen[t.id+'A']?'':`<p><b>Neste:</b> gå inn i ${MODS()[first[0]].name.toLowerCase()} ${MODS()[first[0]].loc}.</p>`)}
  if(V==='over'&&!st.done&&(t.emcN||[]).length&&!((t.build||t.mount)&&asmPending()))tx+=`<p><b>EMC:</b> ${t.emcN.map(k=>EMCI[k].hint).join(' ')}</p>`;
  $('cStep').textContent=s;$('cTitle').textContent=ti;$('cText').innerHTML=tx;
}
export function drawSide(){
  coach();drawKP();
  const t=TK(),D={A:pvT()?'PLS, analoge NX-enheter og frekvensomformer':vfdT()?'frekvensomformer, sikring og rekkeklemmer':plcT()?'PLS, kontaktor, vern og rekkeklemmer':'kontaktor, vern og rekkeklemmer',B:vfdT()&&!pvT()?'driftsbryter, potmeter og lampe':'start, stopp og lamper',C:'start og stopp ved pumpa',M:'klemmebrett og broer'};
  $('mods').innerHTML=Object.entries(MODS()).map(([m,md])=>{const ed=editable(m),c=ed&&!t.sandbox?check(m):null;
    const pl=t.sandbox?'<span class="apill">åpen</span>':!ed?'<span class="apill">ferdig montert</span>':`<span class="apill ${c.done?'ok':c.okN?'go':''}">${c.done?'Ferdig ✓':`${c.okN} av ${c.total}`}</span>`;
    return `<li><span class="nm"><b>${md.name} ${md.loc}</b><small>${D[m]}</small></span>${pl}${state.view===m?'':`<button data-go="${m}">${ed?'Gå inn':'Se'}</button>`}</li>`}).join('');
  $('tripRow').hidden=!t.trip;$('trip').textContent=state.live.trip?'Slå inn motorvernbryteren igjen':BUY()?'Overlast: motoren går tungt':'Overlast på motorvernbryteren';
  drawAsm();drawDim();drawVfd();drawCP();drawPlc();drawHmi();
  $('schRow').hidden=!!t.sandbox;$('sch').hidden=plcT();$('sch').textContent=ST().sch?'Vis skjema':'Vis skjema (10 credits)';
  $('testBtn').hidden=!!t.sandbox;
  $('devRow').hidden=!HOST.dev();
}
function drawDim(){const box=$('dimBox');box.hidden=!dimT();if(!dimT())return;const t=TK(),st=ST();
  box.innerHTML=`<p style="margin:0 0 8px;font-size:14px;color:var(--mute)">Trykk på <b>motoren</b> for merkeskiltet${t.dim==='free'?' og for å bytte motor':''}. Trykk på <b>motorvernet -F2</b> (i styreskapet eller på skapdøra) for å stille det inn.</p>
  <p style="margin:0 0 6px;font-size:14px">-F2: <b>${st.F2?nf(st.F2)+' A':'ikke innstilt'}</b> · -F1: <b>${st.F1?st.F1.ch+st.F1.a:'ikke kjøpt'}</b> · -W1: <b>${st.W1?'4G'+nf(st.W1):'ikke kjøpt'}</b></p>
  ${state.live.blown||state.live.trip?`<div class="row" style="margin:6px 0"><button id="a-reset" class="main">Rydd opp og slå inn vernet igjen</button></div>`:''}
  <details style="margin-top:6px"><summary style="font-size:16px">Tabell: hva kabelen tåler (Iz)</summary><table class="akp"><thead><tr><th>Tverrsnitt</th><th>Iz</th><th>Største sikring</th></tr></thead><tbody>${XS.slice(1).map(x=>`<tr><td>${nf(x)} mm²</td><td>${IZ[x]} A</td><td>${AMPS.filter(a=>a<=IZ[x]).pop()} A</td></tr>`).join('')}</tbody></table>
  <p style="font-size:13px;color:var(--mute);margin:6px 0 0">Forenklet: PVC-kabel i rør på vegg, tre belastede ledere, 30 °C. 0,75 mm² er bare for styrestrøm.</p></details>`}
$('dimBox').addEventListener('change',e=>{const st=ST();if(e.target.id==='a-f2'){const v=parseFloat(String(e.target.value).replace(',','.'));st.F2=isFinite(v)&&v>0?v:undefined;state.live.trip=false;save();render()}
  if(e.target.id==='a-mot'){st.mot=+e.target.value;state.live.blown=state.live.burnt=state.live.mburnt=false;state.live.trip=false;save();simLive();render()}});
$('dimBox').addEventListener('click',e=>{if(e.target.id==='a-shop2')shop();if(e.target.id==='a-reset'){state.live.blown=state.live.burnt=state.live.mburnt=false;state.live.trip=false;state.live.E=new Set();simLive();render();status('Vernet er slått inn igjen.')}});
$('mods').onclick=e=>{const b=e.target.closest('[data-go]');if(!b||state.testing)return;const g=b.dataset.go;if(state.view==='over')enter(g);else setView(g)};
