// @ts-nocheck
// Testmotoren: kjør test, credits-økonomi og hint
import './zoom'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from './state';
import { $, BONUS, NEED, PHC, PHN, PL } from './komponenter';
import { LV, fsrc } from './nivaer';
import { L, S, dev, freshLive, save, wires } from './lagring';
import { simLive, solve } from './simulering';
import { esc, render } from './tegning';
import { status } from './butikk';
import { label } from './zoom';
import { drawLevels, p1done, showDiploma, showWin } from './diplom';
import { applyLevel } from './meny';
import { FAULTS, newFault } from './feilsoking';

// ---------- Test ----------
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
export const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function shortMsg(s){const all=s.flat();
  if(all.some(x=>/^L/.test(x))&&all.some(x=>/24|0V/.test(x)))return 'Hovedstrøm og styrestrøm er koblet sammen! Det er livsfarlig i virkeligheten. Styrekretsen (24 V) og hovedkretsen (400 V) skal være helt adskilt.';
  if(all.includes('+24'))return 'Kortslutning mellom +24 V og 0 V! Et sted går +24 V rett til 0 V uten å gå gjennom en spole eller lampe. Sikringen har løst ut.';
  return `Kortslutning mellom ${[...new Set(all)].join(' og ')}! Sikringen har løst ut. Sjekk at fasene ikke er koblet sammen.`}
const psuMsg='Strømforsyningen får ikke 230 V. I IT-nettet finnes det ingen nøytralleder, så L og N på strømforsyningen kobles til to ulike faser, for eksempel L1 og L2, gjennom sikringen for styrestrømmen.';
function earthMsg(e){return `Jordfeil: ${e.join(' og ')} er koblet til jord (PE). I et IT-nett løser ikke vernet ut ved første jordfeil, så anlegget går videre, men feilen må finnes og rettes. Får en annen fase jordfeil, blir det kortslutning. Fjern ledningen mellom fasen og PE.`}
// Alle kombinasjoner av kontaktorer som tvinges inne (inntil 4 kontaktorer gir 16 kombinasjoner).
function forceSets(){const ks=S().comps.filter(c=>c.type==='k1').map(c=>c.uid).slice(0,4),out=[];
  for(let m=0;m<(1<<ks.length);m++)out.push(new Set(ks.filter((_,i)=>m>>i&1)));return out}
// ---------- Credits-økonomi: en feilet test koster 5 credits, og forklaringen av feilen kjøpes for 10 ----------
const FAILC=5,EXPC=10,EXP={};let expN=0;
export function failGate(step,msg,st,o){o=o||{};st.bought=st.bought||[];const key=String(msg).replace(/<[^>]+>/g,'').slice(0,200);let cost='';
  if(!o.freeTest&&!dev()){const c=Math.min(FAILC,state.G.credits);state.G.credits-=c;cost=c?` Den feilede testen kostet <b>${c} credits</b>.`:''}
  const head=`<b>Testen stoppet på «${esc(step)}».</b>`;
  if(o.free||dev()||st.bought.includes(key))return `${head}${cost}<br>${msg}`;
  const n=++expN;EXP[n]={head,msg,key,st,after:o.after};
  return `${head}${cost}<br>Finn feilen selv${o.sch?' (skjemaet hjelper)':''}, eller kjøp en forklaring av hva som er galt.${state.G.credits<EXPC?' Du har for lite credits til en forklaring nå. Tjen mer på et feilsøkingsoppdrag under «Nivåer».':''}<div class="row" style="margin:8px 0 0"><button data-exp="${n}">Kjøp forklaring (${EXPC} credits)</button></div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-exp]');if(!b)return;const x=EXP[b.dataset.exp];if(!x)return;
  if(state.G.credits<EXPC){b.disabled=true;b.textContent='Ikke nok credits';status('Du har ikke nok credits til en forklaring. Finn feilen selv, eller tjen credits på et feilsøkingsoppdrag under «Nivåer».');return}
  state.G.credits-=EXPC;if(!x.st.bought.includes(x.key))x.st.bought.push(x.key);if(x.st.bought.length>40)x.st.bought.shift();save();
  const fb=b.closest('.fb');if(fb)fb.innerHTML=`${x.head}<br>${x.msg}`;delete EXP[b.dataset.exp];(x.after||render)()});
function finalChk(r){
  const wTouch=k=>wires().filter(w=>w.a===k||w.b===k),FS=forceSets(),any=fn=>FS.some(fs=>fn(fs));
  if(any(fs=>solve({},new Set(),false,fs,['fuse','fuse3']).phases>0))return 'Hovedstrømmen er ikke sikret. Alle tre fasene fra innmatingen skal gå gjennom den 3-polede automatsikringen (1, 3, 5 inn og 2, 4, 6 ut) før motorvernbryteren.';
  if(any(fs=>solve({},new Set(),true,fs).phases>0))return 'Motoren er ikke beskyttet. Motoren får fortsatt fase når motorvernbryteren har løst ut, så minst én fase går forbi motorvernbryteren. Koble innmatingen til 1, 3, 5 på motorvernbryteren, og 2, 4, 6 videre til kontaktoren'+(FS.length>2?'e':'')+'.';
  if(Object.values(solve({},new Set(),false,false,['fuse']).psuOn).some(Boolean))return 'Strømforsyningen er ikke sikret. Mat strømforsyningen gjennom den 2-polede sikringen for styrestrømmen: fasene inn på 1 og 3 på sikringen, og fra 2 og 4 videre til L og N på strømforsyningen.';
  const seen={};FS.forEach(fs=>{const f=solve({},new Set(),false,fs);if(f.shorts.length)return;
    S().wires.forEach(w=>[...f.S(w.a)].filter(x=>/^L/.test(x)).forEach(p=>(seen[w.id]=seen[w.id]||new Set()).add(p)))});
  for(const w of S().wires){const ph=[...(seen[w.id]||[])];
    if(ph.length===1&&!PHC[ph[0]].includes(w.c))return `Ledningen mellom ${label(w.a)} og ${label(w.b)} fører ${ph[0]} og skal være ${PHN[ph[0]]}. Fargekoden på skolen er L1 sort, L2 brun og L3 grå eller hvit.`}
  const ps=S().comps.find(c=>c.type==='psu'),es=S().comps.filter(c=>c.type==='estop');
  const pr={};S().comps.forEach(c=>{if(c.type==='stop'||c.type==='estop')pr[c.uid]=1});const ro=ps&&es.length?solve(pr,new Set(),true,false,null,new Set()):null;
  if(ro&&!es.some(c=>[c.uid+':11',c.uid+':12'].some(k=>ro.node(k)===ro.node(ps.uid+':+24'))))return 'Nødstoppen er ikke koblet først i serie. Den skal sitte rett på +24 V fra strømforsyningen, før 95–96 på motorvernbryteren og stoppknappen, så den bryter all styrestrøm til spolene uansett hva som er feil lenger ned i kretsen.';
  if(!L().rev&&r.dir<0)return 'Pumpen går feil vei! Bytt om to av fasene mellom kontaktoren og motoren. En pumpe som går baklengs, pumper nesten ingenting.';
  if(!r.pe)return 'Motoren er ikke jordet. Koble PE fra nettet til PE på motoren.';
  if(wTouch('motor:PE').concat(wTouch('net:PE')).some(w=>w.c!=='gg'))return 'Jordledningen må være gul/grønn. Velg ledningen og bytt farge.';
  if(S().wires.some(w=>w.c==='gg'&&!r.S(w.a).has('PE')))return 'Gul/grønn ledning skal bare brukes til jord. Bytt farge på ledningen som ikke går til PE.';
  return null;
}
export function drawSteps(list){$('steps').innerHTML=list.map(s=>`<li><span class="ic" style="color:${s.st==='ok'?'var(--ok)':s.st==='bad'?'var(--bad)':'var(--mute)'}">${s.st==='ok'?'✓':s.st==='bad'?'✗':'…'}</span><span>${s.n}</span></li>`).join('')}
export function feedback(kind,html){$('fb').innerHTML=html?`<div class="fb ${kind}">${html}</div>`:''}
$('test').onclick=async()=>{
  if(state.testing||L().sandbox)return;state.wiring=null;state.selW=null;state.selC=null;
  const lv=L(),st=S(),id={all:{},nm:{}},cnt={};
  lv.need.forEach(t=>cnt[t]=(cnt[t]||0)+1);
  st.comps.forEach(c=>{id.nm[c.uid]=c.name;(id.all[c.type]=id.all[c.type]||[]).push(c.uid);if(!id[c.type])id[c.type]=c.uid});
  const miss=Object.entries(cnt).map(([t,n])=>{const h=(id.all[t]||[]).length,m=n-h;return m<=0?null:m===1?NEED[t]+(h?' til':''):`${m} ${PL[t]}${h?' til':''}`}).filter(Boolean);
  if(miss.length){feedback('bad',`Du mangler ${miss.join(', ')}. Kjøp det i butikken først.`);drawSteps([]);return}
  state.testing=true;st.attempts++;st.comps.forEach(c=>{if(c.type==='estop')c.on=false});save();$('test').disabled=true;feedback('','');
  const seq=lv.steps(id).concat(lv.noFinal?[]:[{n:lv.finalName,final:1}]);
  const list=seq.map(s=>({n:s.n,st:''}));drawSteps(list);
  let E=new Set(),TD=new Set(),fail=null,lastRun=null;const ctx={};
  for(let i=0;i<seq.length;i++){
    const s=seq[i];
    if(s.final){fail=finalChk(lastRun)}
    else{
      if(s.wait)TD=new Set([...E].filter(u=>(st.comps.find(c=>c.uid===u)||{}).type==='timer'));
      const r=solve(s.p,E,!!s.trip,false,null,TD);E=r.E;TD=new Set([...TD].filter(u=>E.has(u)));
      state.live.press=s.p;state.live.trip=!!s.trip;state.live.E=E;state.live.TD=TD;state.live.T={};state.live.r=r;render();
      await sleep(reduce?250:(s.wait?1600:1000));
      fail=r.shorts.length?((s.short&&s.short(r))||shortMsg(r.shorts)):r.earth.length?earthMsg(r.earth):!Object.values(r.psuOn).every(Boolean)?psuMsg:s.chk(r,ctx);
      if(s.keep)lastRun=r;
    }
    list[i].st=fail?'bad':'ok';drawSteps(list);if(fail)break;
  }
  state.live=freshLive();simLive();render();
  if(fail){const bad=list.find(x=>x.st==='bad');feedback('bad',failGate(bad?bad.n:'Test',fail,st,{free:!!lv.intro,freeTest:!!lv.fault,sch:!lv.intro}));save()}
  else if(lv.fault){const f=st.fault;let msg='<b>Feilen er rettet!</b> Anlegget virker igjen, og kunden er fornøyd.';
    if(!f.solved){const gain=Math.max(20,40-5*(st.attempts-1));state.G.credits+=gain;f.solved=1;msg+=` Du tjente <b>${gain} credits</b>${st.attempts===1?' (full pott for første test)':''}.`}
    else msg+=' Denne feilen var allerede løst, så den gir ingen nye credits.';
    feedback('ok',msg+' Trykk «Ny feilsøkingsoppgave» for et nytt oppdrag.');save();
    {const gn=+(msg.match(/tjente <b>(\d+)/)||[])[1]||0;showWin({title:'Feilen er funnet og rettet!',sub:'Kunden har fått anlegget sitt tilbake.',gain:gn,ref:`<b>Kunden sa:</b> «${esc(FAULTS[f.id].sym)}»<br>Du fant feilen i anlegget fra nivå ${f.src} og fikk det til å virke igjen.`,steps:list.map(x=>x.n),next:'Ny feilsøkingsoppgave',go:()=>{newFault(S());applyLevel();status('Nytt feilsøkingsoppdrag. Les hva kunden sier, og finn feilen.')}})}}
  else{
    let msg='<b>Godkjent!</b> Riggen virker som den skal.';
    if(!st.done){const gain=lv.reward+(st.attempts===1?BONUS:0);state.G.credits+=gain;st.done=true;msg+=` Du tjente <b>${gain} credits</b>${st.attempts===1?' (med bonus for godkjent på første forsøk)':''}.`}
    else msg+=' Nivået var allerede fullført, så det gir ingen nye credits.';
    const nx=LV[state.G.cur+1];
    msg+=nx&&nx.steps?` Nivå ${state.G.cur+1} er låst opp. Velg det under «Nivåer» øverst.`:' Neste nivå kommer snart.';
    const newly=p1done()&&!state.G.dip1;if(newly){state.G.dip1=Date.now();msg+=' <b>Du har fullført del 1!</b> Del 2: Anlegg er låst opp under «Nivåer».'}
    feedback('ok',msg);save();drawLevels();if(newly)setTimeout(()=>showDiploma(1),700);
    else{const gn=+(msg.match(/tjente <b>(\d+)/)||[])[1]||0,ci=state.G.cur;showWin({sub:lv.head||lv.title,gain:gn,ref:lv.intro?'Du har lært å kjøpe komponenter, dra dem opp på platen og trekke ledninger mellom klemmene.':`Du har bygget og koblet <b>${esc(lv.title.toLowerCase())}</b>, og testen viser at riggen virker som den skal.`,steps:list.map(x=>x.n),
      next:nx&&nx.steps?`Neste nivå: ${nx.title}`:'Velg nivå',go:nx&&nx.steps?()=>{state.G.cur=ci+1;save();applyLevel();status(`Du spiller nå nivå ${state.G.cur}: ${L().title}.`)}:null})}
  }
  state.testing=false;$('test').disabled=false;render();
};

// ---------- Hint, nivåer, nullstill ----------
export function hintLabel(){$('hint').textContent=S().hint||L().fault?'Vis skjema':'Vis skjema (10 credits)'}
$('hint').onclick=()=>{const st=S(),hi=L().fault?fsrc():state.G.cur;if(!st.hint&&!L().fault){if(state.G.credits<10){status('Du har ikke nok credits til hint.');return}state.G.credits-=10;st.hint=true;hintLabel();save();render()}
  document.querySelectorAll('[data-hint]').forEach(el=>el.hidden=+el.dataset.hint!==hi);$('hintBox').hidden=false;$('hintClose').focus()};
