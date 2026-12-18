// @ts-nocheck
// Testmotoren for anlegget
import './skjema'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from './state';
import { $, BONUS, HOST, esc, reduce } from './basis';
import { nf } from './oppgaver/del3-dimensjonering';
import { pvHz, pvParF } from './oppgaver/del6-pls-frekvensomformer';
import { TL } from './oppgaver/del8-pid';
import { MOT, P, ST, TK, audio, boom, dimFaults, fault, save } from './lagring';
import { KP, VF, dimGen, done, lvlStep, vStep, vUpd, vfdFaults, vfx } from './frekvensomformer';
import { MODS, sim, simLive, solve } from './simulering';
import { progErr } from './pls/kjoring';
import { drawPlc } from './pls/ladder-editor';
import { drawHmi, hScreenErr, hTr, hmiMsg, hmiR, hmiScr, hmiW } from './hmi';
import { check } from './klemmeplan';
import { DUCTSOF } from './tegning';
import { ductErr, layErr, mountErr } from './skap';
import { render, setView } from './kobling';
import { EMCI, emcErr, goTask } from './vinduer';

// ---------- Test ----------
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
export function drawSteps(list){$('steps').innerHTML=list.map(s=>`<li><span class="ic" style="color:${s.st==='ok'?'var(--ok)':s.st==='bad'?'var(--bad)':'var(--mute)'}">${s.st==='ok'?'✓':s.st==='bad'?'✗':'…'}</span><span>${s.t}</span></li>`).join('')}
export function feedback(kind,html){$('fb').innerHTML=html?`<div class="fb ${kind}">${html}</div>`:''}
async function tankRun(sec){const tr=[...new Set(hmiScr().filter(o=>o.t==='trend').flatMap(o=>o.tags||[]).filter(Boolean).concat(['AI_Nivaa','SP_Nivaa','AO_Fart']))],a=[],n=Math.round(sec*10);
  for(let k=0;k<n;k++){vStep(.1);lvlStep(.1);state.live.r=sim(state.live.press,state.live.E,state.live.trip,.1);state.live.E=state.live.r.E;a.push(state.live.lvm);
    if(k%5===4){const row={};tr.forEach(tg=>row[tg]=hmiR(tg));hTr.push(row);if(hTr.length>300)hTr.shift()}
    if(k%10===9){vUpd();drawHmi(1);drawPlc();await sleep(reduce?0:15)}}
  const last=a.slice(-200),mx=Math.max(...a),mn=Math.min(...a);return{end:a[a.length-1],max:mx,min:mn,rng:Math.max(...last)-Math.min(...last),avg:last.reduce((x,y)=>x+y,0)/last.length}}
$('testBtn').onclick=async()=>{
  const t=TK();if(state.testing||t.sandbox)return;state.testing=true;$('testBtn').disabled=true;feedback('','');state.hl=[];
  if(state.view!=='over')setView('over');
  const list=[],st=ST();const go=async(n,fn)=>{list.push({t:n,st:'run'});drawSteps(list);await sleep(reduce?50:420);const res=fn();list[list.length-1].st=res?'bad':'ok';drawSteps(list);return res};
  const fail=html=>{const last=list[list.length-1];feedback('bad',HOST.gate(last?last.t:'Test',html,st,{sch:1,after:()=>render()}));st.tries++;save()};
  try{
    for(const m of Object.keys(t.build||{})){const r=await go('DIN-skinner og kabelkanaler er montert etter tegningen',()=>layErr(m));if(r){fail(r+' Trykk «Vis monteringstegning».');return}}
    for(const m of Object.keys(t.mount||{})){const r=await go('Komponentene er montert etter tegningen',()=>mountErr(m));if(r){fail(r+' Trykk «Vis monteringstegning».');return}}
    for(const m of t.edit){if(!DUCTSOF(m).length)continue;const r=await go('Ledningene ligger i kabelkanalene',()=>ductErr(m));if(r){fail(r);return}}
    if((t.emcN||[]).length){const r=await go('EMC: '+t.emcN.map(k=>EMCI[k].step).join(', '),()=>emcErr());if(r){fail(r);return}}
    if(!t.asmOnly&&!t.dim&&state.PART>=4){const D=dimGen();const r=await go('Sikring og kabler er riktig dimensjonert (Ib ≤ In ≤ Iz)',()=>D.length?D[0].msg:null);if(r){if(D[0].where!=='F1')boom(D[0].where);fail(r);return}}
    if(t.asmOnly){}else if(t.pv){audio();state.live={press:{},E:new Set(),trip:false,r:null,bar:0};if(t.tank){state.live.lvl=state.live.lvm=40;state.pvFlow=0.5;hTr.length=0}const v=VF();v.trip=null;v.cmd=false;v.hz=0;v.out=false;v.was=false;KP.mode='run';state.live.plc=null;simLive();render();let rr;
      for(const m of t.edit){const c=check(m),md=MODS()[m];rr=await go(`${md.name} ${md.loc} er koblet etter klemmeplanen`,()=>c.errs[0]||c.colErr[0]||null);if(rr){fail(`${rr}<br>Gå inn i ${md.name.toLowerCase()} ${md.loc} og rett feilen.`);return}}
      if(!t.plc.lock){rr=await go('PLS-programmet er komplett',()=>progErr());if(rr){fail(rr);return}}
      rr=await go('Ingen kortslutning',()=>state.live.r.shorts.length?'Det er kortslutning i anlegget.':null);if(rr){fail(rr);return}
      rr=await go('Parametere: motordata, kundens ønsker, P-12 og P-16',()=>pvParF());if(rr){fail(rr);return}
      if(t.hmi){rr=await go('HMI-en har forbindelse med PLS-en',()=>hmiMsg(state.live.r));if(rr){fail(rr);return}
        if(t.hmi.need){rr=await go('HMI-bildet har det kunden ønsker',()=>hScreenErr());if(rr){fail(rr);return}}}
      for(const step of t.fn){if(step.lvl!==undefined){state.live.lvl=state.live.lvm=step.lvl;state.live.qbuf=null}if(step.flow!==undefined)state.pvFlow=step.flow;
        if(step.run){state.live.press=step.p||{};if(step.h){simLive();Object.entries(step.h).forEach(([k,x])=>hmiW(k,x))}simLive();render();list.push({t:step.n,st:'run'});drawSteps(list);
          const m=await tankRun(step.run);const res=state.live.r.shorts.length?'Kortslutning.':step.chk(state.live.r,m);list[list.length-1].st=res?'bad':'ok';if(!res&&step.say)list[list.length-1].t=step.say(m);drawSteps(list);render();if(res){fail(res);return}continue}
        state.live.press=step.p||{};if(step.bar!==undefined)state.live.bar=step.bar;if(step.h){simLive();Object.entries(step.h).forEach(([k,x])=>hmiW(k,x))}if(step.vtrip!==undefined)v.trip=step.vtrip?'I.t-trP':null;
        simLive();if(state.live.r.aiF&&state.live.r.di1&&!v.trip){v.trip=state.live.r.aiF;simLive()}v.hz=pvHz(state.live.r);v.out=v.hz>0;simLive();render();
        rr=await go(step.n,()=>state.live.r.shorts.length?'Kortslutning.':step.chk(state.live.r));await sleep(reduce?30:300);if(rr){fail(rr);return}}
    }else if(t.vfd){audio();const cf=t.vfd,sp=cf.spec,mo=cf.mot,term=sp.p12===0;state.live={press:{},E:new Set(),trip:false,r:null};KP.mode='run';simLive();render();
      const r0=state.live.r;
      let rr=await go('Nett inn på L1, L2, L3 og motor ut på U, V, W',()=>r0.mo?'PANG! Nettet er koblet til motorutgangen (U, V, W) på frekvensomformeren, og omformeren ble ødelagt. Nettet skal inn på L1, L2 og L3 øverst, og motoren ut på U, V og W nederst.':null);
      if(rr){if(st.F1){boom('U1');state.live.vdead=true}fail(rr);return}
      for(const m of t.edit){const c=check(m),md=MODS()[m];rr=await go(`${md.name} ${md.loc} er koblet etter klemmeplanen`,()=>c.errs[0]||c.colErr[0]||null);if(rr){fail(`${rr}<br>Gå inn i ${md.name.toLowerCase()} ${md.loc} og rett feilen.`);return}}
      const DF=vfdFaults(),v=VF();
      const stp=async(n,stage,act)=>{const F=DF.find(f=>f.st===stage);if(act)await act();await go(n,()=>F?F.msg:null);if(F){vfx(F);fail(F.msg);return true}return false};
      const anim=async to=>{const from=v.hz;for(let i=1;i<=8;i++){v.hz=from+(to-from)*i/8;vUpd();await sleep(reduce?5:70)}};
      if(await stp('Motorkabelen er på plass','buy'))return;
      if(await stp('IT-nett: EMC-filteret i omformeren er koblet ut','filter'))return;
      if(await stp('EMC: skjermet motorkabel, jordet skjerm og minst 10 cm avstand','emc'))return;
      if(await stp('Motordata fra merkeskiltet: P-07, P-09, P-10 og P-13','motor'))return;
      if(await stp(`Start fra ${term?'driftsbryteren -S5':'tastaturet'} med rampe ${nf(sp.p03)} s (P-12 og P-03)`,'start',async()=>{if(term){state.live.sw=true;state.live.pot=0}else v.cmd=true;v.out=true;simLive();render();await anim(sp.p02)}))return;
      if(!(state.live.r&&state.live.r.di1)){await go('DI1 har +24 V (start eller frigivelse)',()=>'DI1 (-U1 2) får ikke +24 V.');fail(term?'DI1 (-U1 2) får ikke +24 V når driftsbryteren er på. Følg veien fra -U1 1 til -X2 1, gjennom bryteren og tilbake på -X2 2 til -U1 2.':'DI1 (-U1 2) får ikke +24 V. Med tastaturstyring må DI1 likevel ha frigivelse: bro fra -U1 1 til -U1 2.');return}
      if(await stp(`Fart fra ${sp.p02} til ${sp.p01} Hz (P-02 og P-01)`,'speed',async()=>{if(term){state.live.pot=1;simLive()}else v.set=sp.p01;await anim(sp.p01);render()}))return;
      if(term&&!(state.live.r&&state.live.r.lamps.H1)){await go('Klarlampen lyser',()=>'x');fail('Klarlampen -H1 lyser ikke. Reléet 10–11 skal ha +24 V på 10 (bro fra -U1 1), og 11 går til -X2 6.');return}
      if(await stp(`Drift: motoren trekker ${nf(mo.In)} A, omformeren ${nf(cf.drv.Iin)} A fra nettet`,'run',async()=>{await sleep(reduce?50:600)}))return;
      if(await stp('Overlast: omformeren løser ut (I.t-trP) før motoren tar skade','over',async()=>{if(!DF.find(f=>f.st==='over')){v.trip='I.t-trP';v.out=false;v.hz=0;simLive();render();await sleep(reduce?50:900);v.trip=null;v.out=true;v.hz=sp.p01;simLive();render()}}))return;
      if(await stp(`Stopp med rampe ${nf(sp.p04)} s (P-04)`,'stop',async()=>{v.cmd=false;state.live.sw=false;await anim(0);v.out=false;simLive();render()}))return;
    }else if(t.dim){audio();
      for(const m of t.edit){const c=check(m),md=MODS()[m];const r=await go(`${md.name} ${md.loc} er koblet etter klemmeplanen`,()=>c.errs[0]||c.colErr[0]||null);if(r){fail(`${r}<br>Gå inn i ${md.name.toLowerCase()} ${md.loc} og rett feilen.`);return}}
      const DF=dimFaults(),mo=MOT();state.live={press:{},E:new Set(),trip:false,r:null};simLive();render();
      const stp=async(n,stage,act)=>{const F=DF.find(f=>f.st===stage);if(act)await act();const r=await go(n,()=>F?F.msg:null);if(F){fault(F);fail(F.msg);return true}return false};
      if(await stp('Sikring, motorkabel og motorvern er på plass','buy'))return;
      if(await stp('Riktig karakteristikk og jordleder','design'))return;
      if(await stp(`Start: startstrømmen ${nf(mo.In*mo.ia)} A skal ikke løse ut sikringen`,'start',async()=>{state.live.press={S2:1};simLive();render();await sleep(reduce?50:400);state.live.press={};simLive();render()}))return;
      if(await stp(`Drift: pumpa går med Ib = ${nf(mo.In)} A`,'run',async()=>{await sleep(reduce?50:700)}))return;
      if(await stp(`Overlast: pumpa går tungt (${nf(mo.In*1.3)} A), motorvernet skal løse ut`,'over',async()=>{state.live.trip=true;simLive();render();await sleep(reduce?50:500)}))return;
      if(await stp('Kursen er beskyttet: In ≤ Iz for alle ledere','cable'))return;
    }else{
    if(t.plc&&!t.plc.lock){const pe=await go('PLS-programmet er komplett',()=>progErr());if(pe){fail(pe);return}}
    for(const m of t.edit){const c=check(m),md=MODS()[m],y=m==='M'&&solve({},new Set(['Q1']),false).mode==='Y';
      const r=await go(`${md.name} ${md.loc} er koblet etter klemmeplanen`,()=>y?'Motoren er koblet i stjerne (Y). Merkeskiltet sier Δ 230 V / Y 400 V, og skolens nett er 230 V. I stjerne får hver vikling bare 230 V / √3 ≈ 133 V, og motoren blir svak. Koble den i trekant med tre loddrette broer: W2–U1, U2–V1 og V2–W1.':c.errs[0]||null);if(r){fail(`${r}<br>Gå inn i ${md.name.toLowerCase()} ${md.loc} og rett feilen.`);return}}
    const ce=t.edit.map(m=>check(m).colErr[0]).find(Boolean);
    let r=await go('Riktige ledningsfarger',()=>ce||null);if(r){fail(r);return}
    const s0=sim({},new Set(),false);
    r=await go('Ingen kortslutning, og motoren er jordet',()=>s0.shorts.length?'Det er kortslutning i anlegget.':!s0.pe?'Motoren er ikke jordet. PE fra innmatingen må gå via PE-skinnen, -X1 PE og kabelen til jordklemmen i motoren.':null);if(r){fail(r);return}
    state.live={press:{},E:new Set(),trip:false,r:null};
    for(const step of t.fn){
      state.live.press=step.p;if(step.trip!==undefined)state.live.trip=step.trip;simLive();
      if(step.wait)for(let k=0;k<Math.round(step.wait*10);k++){state.live.r=sim(state.live.press,state.live.E,state.live.trip,0.1);state.live.E=state.live.r.E}
      render();
      r=await go(step.n,()=>state.live.r.shorts.length?'Kortslutning: sikringen løser ut.':step.chk(state.live.r));
      await sleep(reduce?50:380);if(r){fail(r);return}}
    }
    state.live.press={};simLive();render();
    let msg=t.asmOnly?'<b>Godkjent!</b> Skapet er montert etter tegningen.':'<b>Godkjent!</b> Anlegget virker som det skal.';
    if(!st.done){const gain=t.reward+(st.tries?0:BONUS);HOST.g().credits+=gain;st.done=true;msg+=` Du tjente <b>${gain} credits</b>${st.tries?'':' (med bonus for godkjent på første forsøk)'}.`}
    else msg+=' Oppgaven var allerede fullført, så den gir ingen nye credits.';
    const nx=TL()[P().cur+1];if(nx&&!nx.sandbox)msg+=` Neste oppgave, «${nx.title}», er låst opp under «Nivåer».`;
    feedback('ok',msg);save();
    if(TL().filter(x=>!x.sandbox).every((x,i)=>done(i))&&!P().dip){P().dip=Date.now();save();setTimeout(()=>HOST.diploma(state.PART),600)}
    else if(window.SWWIN){const gn=+(msg.match(/tjente <b>(\d+)/)||[])[1]||0,ci=P().cur,ok=nx&&!nx.sandbox;
      window.SWWIN({sub:`Del ${state.PART} · ${t.title}`,gain:gn,ref:`<b>Det du har gjort:</b> ${esc(t.sub||t.title)}.`,steps:list.filter(x=>x.st==='ok').map(x=>x.t),next:ok?`Neste oppgave: ${nx.title}`:'Velg nivå',go:ok?()=>goTask(ci+1):null})}
  }finally{state.testing=false;$('testBtn').disabled=false;state.live.press={};if(!t.dim)state.live.trip=false;if(t.vfd){const v=VF();v.cmd=false;v.out=false;v.hz=0;state.live.sw=false;if(t.pv){v.trip=null;state.live.bar=0}}simLive();render()}
};
