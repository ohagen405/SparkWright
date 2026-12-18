// @ts-nocheck
// Frekvensomformer: tilstand, tastatur og feil
import './lagring'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from './state';
import { $, DEF, HOST, cap, dOf, esc } from './basis';
import { AMPS, IZ, MOTORS, WPRICE, XS, nf } from './oppgaver/del3-dimensjonering';
import { EMCPRICE, NPAR, PARS, PXL, SENS, SLOTS, WPRICE_S } from './oppgaver/del4-frekvensomformer';
import { aoV } from './oppgaver/del6-pls-frekvensomformer';
import { TL } from './oppgaver/del8-pid';
import { BUY, MOT, P, ST, TK, audio, dimT, fault, pvT, save, spark, vfdT, wx } from './lagring';
import { MODS, short, sim, simLive, wiresOf } from './simulering';
import { drawPlc } from './pls/ladder-editor';
import { drawHmi, hmiIP, hmiT } from './hmi';
import { T, rcache } from './tegning';
import { CABLE_PIC, EMC_PIC, LPRICE, PLH, asmDrawing, buildBase, esO, lampO, pill, thumbC, tour } from './skap';
import { render, status } from './kobling';
import { modal, shop } from './vinduer';
import { root } from './apne-lukke';

// ---------- Frekvensomformer: tilstand, tastatur og feil ----------
export const VF=()=>state.live.v||(state.live.v={cmd:false,hz:0,set:null,trip:null,weird:null,wAt:null,out:false,was:false});
export const KP={mode:'run',i:1,show:'H',val:null};
export const untag=s=>s.replace(/<[^>]+>/g,'');
const vPow=()=>!!(state.live.r&&state.live.r.vpow&&!state.live.blown);
const rpmM=()=>{const p=ST().par;return p[10]>0&&(i=>i<=2)};
const inRpm=i=>i<=2&&ST().par[10]>0;
const uOf=i=>inRpm(i)?'o/min':PARS[i-1].u;
const fmtP=(i,x)=>{const p=PARS[i-1];if(p.code)return p.code[x||0]||String(x);if(inRpm(i)){const q=ST().par;return String(Math.round(x*q[10]/q[9]))}return p.d?Number(x).toFixed(p.d):String(Math.round(x))};
function pLim(i){const pr=ST().par,d=TK().vfd.drv,p=PARS[i-1];let lo=p.min,hi=p.max;if(i===1)lo=pr[2];if(i===2)hi=pr[1];if(i===8){lo=Math.round(d.Id*2.5)/10;hi=d.Id}return[lo,hi]}
export function vSync(){if(!vfdT()||pvT())return;const u=TK().mods.A.comps.find(c=>c.uid==='U1'),s=SLOTS[ST().slot||'a'];u.x=s.x;u.y=s.y}
export function vDist(){if(pvT())return{cm:999,n:'signalutstyr',short:''};const A=TK().mods.A,s=SLOTS[ST().slot||'a'],du=DEF.vfd,ra={x1:s.x,y1:s.y,x2:s.x+du.w,y2:s.y+du.h};let best={cm:999,n:'signalutstyr',short:''};
  SENS.forEach(([id,n,sh])=>{const c=A.comps.find(c=>c.uid===id);if(!c)return;const d=dOf(c),rb={x1:c.x,y1:c.y,x2:c.x+d.w,y2:c.y+d.h};
    const dx=Math.max(0,rb.x1-ra.x2,ra.x1-rb.x2),dy=Math.max(0,rb.y1-ra.y2,ra.y1-rb.y2),cm=Math.round(Math.hypot(dx,dy)/PXL);if(cm<best.cm)best={cm,n,short:sh,uid:id,ra,rb}});return best}
export function vDisp(){const v=VF();if(!vPow())return '';if(KP.mode==='par')return 'P-'+String(KP.i).padStart(2,'0');if(KP.mode==='val')return fmtP(KP.i,KP.val);
  if(v.trip)return v.trip;if(!v.out)return 'SToP';const m=TK().vfd.mot,q=ST().par,k=Math.min(v.hz,50)/50;
  return KP.show==='A'?'A '+(m.In*(.35+.65*k)).toFixed(1):KP.show==='P'?'P '+(m.kw*k*.9).toFixed(2):KP.show==='R'?String(Math.round(v.hz*q[10]/q[9])):'H '+v.hz.toFixed(1)}
export const vDur=()=>(0.6*50/Math.max(VF().hz,2)).toFixed(2);
export function vMotTxt(r){const v=VF();return !r.run?'står':r.dir<0?'går FEIL VEI':v.weird==='svak'?'brummer og går svakt':v.weird?'rykker og hakker':`går ${nf(v.hz)} Hz`}
export function vfdFaults(){const st=ST(),cf=TK().vfd,m=cf.mot,d=cf.drv,sp=cf.spec,p=st.par,out=[],ws=st.A.wires,f=st.F1;
  const isIn=w=>(/^F1:[246]$/.test(w.a)&&/^U1:L/.test(w.b))||(/^F1:[246]$/.test(w.b)&&/^U1:L/.test(w.a));
  const isOut=w=>/^U1:[UVW]$/.test(w.a)||/^U1:[UVW]$/.test(w.b);
  const ins=ws.filter(isIn),outs=ws.filter(w=>isOut(w)&&w.c!=='gg'),pes=ws.filter(w=>w.c==='gg');
  if(!f)out.push({st:'buy',msg:'Du har ikke kjøpt sikring (-F1) til kursen. Åpne «Butikk».'});
  if(!st.W1)out.push({st:'buy',msg:'Motorkabelen -W1 mangler. Kjøp den i «Butikk».'});
  if(out.length)return out;
  if(st.screw!=='out')out.push({st:'filter',fx:'spark',where:'U1',alarm:1,msg:'Det slo en gnist i frekvensomformeren, og jordfeilvarsleren i fordelingen går. Skolen har <b>IT-nett</b>. BFI-E3 har et innebygd EMC-filter som kobler fasene til jord gjennom kondensatorer. På IT-nett skal filteret kobles ut: gå inn i styreskapet og <b>skru ut EMC-skruen</b> på omformeren.'});
  if(st.W1t!=='skj')out.push({st:'emc',fx:'spark',where:'A2',weird:'emc',msg:'Motoren rykker, og det slår gnister i nettverksmodulen. Frekvensomformeren lager raske spenningspulser i motorkabelen. En <b>uskjermet</b> kabel sender støyen ut som en antenne (EMI). Bruk <b>skjermet motorkabel</b> og jord skjermen i begge ender.'});
  else if(!st.emc)out.push({st:'emc',fx:'spark',where:'A2',weird:'emc',msg:'Motorkabelen er skjermet, men skjermen er ikke jordet. En skjerm som ikke er koblet til jord, skjermer ikke. Kjøp <b>EMC-forskruing og skjermklemme</b> i «Butikk», så skjermen klemmes 360° til jord i begge ender.'});
  const dd=vDist();if(dd.cm<10)out.push({st:'emc',fx:'spark',where:dd.uid,weird:'emc',msg:`Frekvensomformeren står bare ${dd.cm} cm fra ${dd.n}. Støyen fra omformeren forstyrrer ${dd.uid==='X2'?'styresignalene, og farten hopper':'nettverket, og signalene faller ut'}. Hold minst <b>10 cm</b> avstand til styre- og signalutstyr. Gå inn i styreskapet og flytt omformeren til en annen monteringsplass.`});
  if(Math.abs(p[7]-230)>5)out.push({st:'motor',weird:'svak',msg:`P-07 (motorens merkespenning) står på ${p[7]} V. Motoren er koblet i trekant for 230 V, så P-07 skal være 230. Med feil spenning får motoren feil magnetisering: den brummer og går svakt.`});
  if(Math.abs(p[9]-50)>0.5)out.push({st:'motor',weird:'svak',msg:`P-09 (merkefrekvens) står på ${p[9]} Hz, men merkeskiltet sier 50 Hz. Omformeren regner ut spenningen fra P-07 og P-09 (U/f-forholdet). Med feil verdi brummer motoren og går rart.`});
  if(p[10]!==0)out.push({st:'motor',msg:`P-10 (merketurtall) står på ${p[10]} o/min. Vi programmerer i Hz, så sett P-10 til 0. Da vises P-01, P-02 og displayet i Hz.`});
  if(p[13]!==sp.p13)out.push({st:'motor',msg:`P-13 (driftsmodus) står på ${p[13]}: ${PARS[12].opt[p[13]]}. Lasten er ${m.name.toLowerCase()}, så P-13 skal være ${sp.p13}: ${PARS[12].opt[sp.p13]}.`});
  if(p[12]!==sp.p12)out.push({st:'start',msg:cf.pv?`P-12 står på ${p[12]}. Sett P-12 = 0, så startsignalet kommer på DI1 og farten på AI1.`:sp.p12===0?`Båndet starter ikke med driftsbryteren. P-12 står på ${p[12]} (${PARS[11].opt[p[12]]}). Kunden vil starte med bryteren og styre farten med potmeteret, og da skal P-12 være 0.`:`Pumpa starter ikke fra tastaturet. P-12 står på ${p[12]} (${PARS[11].opt[p[12]]}). Kunden vil starte og stoppe på omformeren, og da skal P-12 være 1.`});
  if(sp.minRamp&&p[3]<sp.minRamp)out.push({st:'start',fx:'spark',where:'U1',code:'O-I',msg:`Omformeren løste ut med <b>O-I</b> (overstrøm) da viften startet. Viften er tung og har stor treghet. Med akselerasjonstid ${nf(p[3])} s trekker motoren mye mer strøm enn omformeren tåler. Kunden vil ha ${sp.p03} s.`});
  if(Math.abs(p[3]-sp.p03)>0.05)out.push({st:'start',msg:`P-03 (akselerasjonstid) står på ${nf(p[3])} s. Kunden vil ha ${nf(sp.p03)} s rampe opp.`});
  if(Math.abs(p[1]-sp.p01)>0.2)out.push({st:'speed',msg:`P-01 (maks frekvens) står på ${nf(p[1])} Hz${p[10]>0?` (${fmtP(1,p[1])} o/min)`:''}. Kunden vil ha maks ${sp.p01} Hz.${p[1]>sp.p01?' Over 50 Hz går motoren fortere enn den er laget for.':''}`});
  if(Math.abs(p[2]-sp.p02)>0.2)out.push({st:'speed',msg:`P-02 (min frekvens) står på ${nf(p[2])} Hz${p[10]>0?` (${fmtP(2,p[2])} o/min)`:''}. Kunden vil at motoren aldri skal gå under ${sp.p02} Hz.`});
  if(p[8]<m.In-0.05)out.push({st:'run',code:'I.t-trP',msg:`Omformeren løste ut med <b>I.t-trP</b> (overlast) i vanlig drift. P-08 står på ${nf(p[8])} A, men motoren trekker ${nf(m.In)} A. Sett P-08 til merkestrømmen fra merkeskiltet.`});
  if(p[8]>m.In*1.05)out.push({st:'over',fx:'boom',where:'M',msg:`Motoren brant! P-08 står på ${nf(p[8])} A, men motorens merkestrøm er ${nf(m.In)} A. Med frekvensomformer er det <b>omformeren som er motorvernet</b>: den løser ut når strømmen er over P-08 en stund. Sett P-08 lik merkestrømmen.`});
  if(Math.abs(p[4]-sp.p04)>0.05)out.push({st:'stop',msg:`P-04 (retardasjonstid) står på ${nf(p[4])} s. Kunden vil ha ${nf(sp.p04)} s rampe ned.`});
  return out}
export function dimGen(){const t=TK(),st=ST(),f=st.F1,out=[];if(!f||!st.W1)return out;
  const load=t.vfd?t.vfd.drv.Iin:null,mot=t.vfd?t.vfd.mot:null;
  if(load&&f.a<load)out.push({where:'F1',msg:`Sikringen -F1 løste ut i drift. Omformeren trekker ${nf(load)} A fra nettet, men sikringen er bare ${f.ch}${f.a}. Regelen er Ib ≤ In.`});
  const pw=wiresOf('A').filter(w=>w.c!=='db'&&w.c!=='gg'&&!/^W0:/.test(w.a)&&!/^W0:/.test(w.b)),thin=pw.map(w=>({x:wx(w),n:'ledningen '+short('A',w.a)+' – '+short('A',w.b),where:'A'})).concat([{x:st.W1,n:'motorkabelen -W1',where:'W1'}]).sort((a,b)=>IZ[a.x]-IZ[b.x])[0];
  if(mot&&IZ[st.W1]<mot.In)out.push({where:'W1',msg:`PANG! Motorkabelen -W1 brant i vanlig drift. 4G${nf(st.W1)} tåler Iz = ${IZ[st.W1]} A, men motoren trekker ${nf(mot.In)} A. Velg større tverrsnitt i «Butikk».`});
  if(thin&&IZ[thin.x]<f.a)out.push({where:thin.where,msg:`PANG! ${cap(thin.n)} brant. ${nf(thin.x)} mm² tåler Iz = ${IZ[thin.x]} A, men sikringen -F1 er ${f.ch}${f.a}. Ved overlast eller kortslutning løser ikke sikringen ut før kabelen blir for varm. Regelen er In ≤ Iz: velg mindre sikring eller større tverrsnitt.`});
  return out}
export function vfx(F){const v=VF();if(F.fx==='boom'){fault(F);v.out=false;v.hz=0;v.cmd=false}else if(F.fx==='spark')spark(F.where);
  if(F.weird){v.weird=F.weird;v.wAt=F.where||'U1';if(state.testing)setTimeout(()=>{if(vPow()){v.hz=30;v.out=true;simLive();render()}},80)}if(F.code){v.trip=F.code;v.cmd=false;v.hz=0;v.out=false}
  if(F.alarm)state.live.alarm='JORDFEILVARSEL – EMC-filteret i omformeren er koblet inn på IT-nett';simLive();render()}
function vStart(){const F=vfdFaults(),v=VF();v.weird=null;if(F.some(f=>f.st==='buy'))return;
  const a=F.find(f=>f.st==='filter'||f.st==='emc'||(f.st==='start'&&f.code))||F.find(f=>f.weird);
  if(a){status(untag(a.msg));vfx(a)}
  const g=F.find(f=>f.st==='run'&&(f.fx||f.code));clearTimeout(vStart.t);if(g)vStart.t=setTimeout(()=>{if(VF().out&&!state.testing){status(untag(g.msg));vfx(g)}},3000)}
export function vStep(dt){const v=VF(),p=ST().par,r=state.live.r||{};
  if(!vPow()){const ch=v.out||v.hz>0;v.out=false;v.hz=0;v.cmd=false;v.was=false;return ch}
  const term=p[12]===0,kpm=p[12]===1||p[12]===2;
  const cmd=!v.trip&&!!r.di1&&(term||kpm&&v.cmd);
  if(pvT()&&cmd&&r.aiF&&!v.trip){v.trip=r.aiF;v.was=false;v.hz=0;v.out=false;status('Omformeren løste ut med 4-20F: signalet på AI1 er under 3 mA. Sjekk den analoge utgangen og strømsløyfen, og trykk Stopp/Reset på -U1.');return true}
  if(cmd&&!v.was){v.was=true;vStart();if(v.trip)return true}
  if(!cmd)v.was=false;
  const lo=p[2],hi=Math.max(p[1],p[2]),tgt=cmd?Math.min(hi,Math.max(lo,term?lo+(hi-lo)*(r.ai||0):(v.set??lo))):0;
  let hz=v.hz;if(v.trip)hz=0;else if(hz<tgt)hz=Math.min(tgt,hz+50/Math.max(p[3],.1)*dt);else if(hz>tgt)hz=p[5]===1&&!cmd?0:Math.max(tgt,hz-50/Math.max(p[4],.1)*dt);
  const out=!v.trip&&(cmd||hz>0.01),ch=hz!==v.hz||out!==v.out;v.hz=hz;v.out=out;return ch}
state.pvFlow=0.5;
export const tankT=()=>!!(pvT()&&TK().tank);
export function lvlStep(dt){const r=state.live.r||{},v=VF();let L=state.live.lvl??40;if(state.live.lvm===undefined)state.live.lvm=L;
  const hz=r.run&&v.out?v.hz:0,q=hz>15?12*(hz-15)/35:0,b=state.live.qbuf||(state.live.qbuf=Array(20).fill(0));b.push(q);const qin=b.shift(),qout=12*state.pvFlow*Math.sqrt(Math.max(0,L)/100);
  L=Math.max(0,Math.min(100,L+(qin-qout)*dt));state.live.lvl=L;state.live.lvm+=(L-state.live.lvm)*Math.min(1,dt/1)}
export var uiDown=false,tkN=0;addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('#a-plcEd,#a-hmi'))uiDown=true},true);addEventListener('pointerup',()=>setTimeout(()=>{uiDown=false},0),true);addEventListener('pointercancel',()=>{uiDown=false},true);
function tankTick(){const v=VF(),sg=()=>JSON.stringify([v.out,v.trip,state.live.r&&state.live.r.lamps,state.live.r&&state.live.r.plc&&state.live.r.plc.out,state.live.r&&state.live.r.run,state.live.r&&state.live.r.di1]),b0=sg();
  vStep(.1);lvlStep(.1);state.live.r=sim(state.live.press,state.live.E,state.live.trip,.1);state.live.E=state.live.r.E;tkN++;if(sg()!==b0)render();else{vUpd();if(tkN%5===0)drawPlc();if(tkN%3===0)drawHmi()}}
function pvBar(){if(!pvT())return false;const r=state.live.r||{},v=VF(),b=state.live.bar||0,tg=Math.max(0,(r.run&&v.out?7*Math.pow(v.hz/50,2):0)-3*state.pvFlow),nb=b+(tg-b)*0.1/1.2;if(Math.abs(nb-b)<0.002)return false;state.live.bar=nb;return true}
setInterval(()=>{if(root.hidden||!vfdT()||state.testing)return;if(tankT()){tankTick();return}const v=VF(),before=[v.out,v.trip,v.weird].join(),sg=()=>JSON.stringify([v.out,v.trip,v.weird,state.live.r&&state.live.r.lamps,state.live.r&&state.live.r.plc&&state.live.r.plc.out,state.live.r&&state.live.r.run]),b0=sg();let ch=vStep(.1);
  if(pvBar()){const b2=JSON.stringify(state.live.plc&&state.live.plc.a);simLive();if(JSON.stringify(state.live.plc&&state.live.plc.a)!==b2||sg()!==b0)ch=true;else{vUpd();drawPlc();drawHmi();return}}
  if(ch&&pvT()){simLive();if(sg()!==b0)render();else{vUpd();drawPlc();drawHmi()}return}
  if(v.weird==='emc'&&v.out&&Date.now()-(v.lastSpark||0)>1700){v.lastSpark=Date.now();spark(v.wAt||'U1')}
  if(ch){simLive();if([v.out,v.trip,v.weird].join()!==before)render();else vUpd()}},100);
// Tastatur
let kpT=null,kpRep=null,kpN=0,kpK=null,kpB=null;
function kpDown(k,b){if(!vPow()){status('Omformeren er uten spenning. Koble nettet fra -F1 inn på L1, L2 og L3.');return}
  kpK=k;kpB=b;
  if(k==='nav'){b.classList.add('hold');kpT=setTimeout(()=>{kpT=null;b.classList.remove('hold');kpLong()},2000);return}
  if(k==='up'||k==='down'){kpN=0;kpStep(k);kpRep=setTimeout(function rep(){kpN++;kpStep(k);kpRep=setTimeout(rep,kpN>25?45:110)},450);return}
  const v=VF(),p=ST().par;
  if(k==='start'){if(KP.mode!=='run'){status('Gå ut av parametermenyen først: hold Nav i 2 sekunder.');return}
    if(v.trip){status('Omformeren har løst ut. Trykk Stopp/Reset først.');return}
    if(!(p[12]===1||p[12]===2)){status(`Start-tasten virker bare når P-12 er 1 eller 2 (tastaturstyring). Nå står P-12 på ${p[12]}.`);return}
    if(v.set==null)v.set=p[2];v.cmd=true;
    if(!(state.live.r&&state.live.r.di1)){status('Omformeren starter ikke. Også med tastaturstyring må DI1 (klemme 2) ha +24 V som frigivelse. Lag en bro fra klemme 1 til klemme 2.');return}
    status('Start: omformeren kjører opp med rampen i P-03. Bruk ▲ og ▼ for å endre farten.')}
  if(k==='stop'){if(v.trip){v.trip=null;v.weird=null;status('Feilen er tilbakestilt.');simLive();render();return}v.cmd=false;if(p[12]!==0)status('Stopp: omformeren kjører ned med rampen i P-04.')}
  vUpd()}
function kpUp(){if(kpK==='nav'&&kpT){clearTimeout(kpT);kpT=null;kpShort()}if(kpB)kpB.classList.remove('hold');clearTimeout(kpRep);kpRep=null;kpK=null;kpB=null}
function kpShort(){if(KP.mode==='run'){const seq=['H','A','P'].concat(ST().par[10]>0?['R']:[]);KP.show=seq[(seq.indexOf(KP.show)+1)%seq.length]||'H'}else if(KP.mode==='par'){KP.mode='val';KP.val=ST().par[KP.i]}else kpStore();vUpd()}
function kpStore(){const pr=ST().par,old=pr[KP.i];pr[KP.i]=KP.val;KP.mode='par';let x='';if(KP.i===9&&old!==KP.val&&pr[10]){pr[10]=0;x=' P-10 ble satt til 0, fordi P-09 ble endret. Slik gjør BFI-E3 det, så legg inn turtallet på nytt.'}
  if(KP.i===14&&KP.val===101)x=' Utvidet meny er åpen: nå finner du også P-15 og P-16.';if(KP.i===14&&KP.val!==101&&KP.i>14)KP.i=14;
  save();status(`P-${String(KP.i).padStart(2,'0')} er satt til ${fmtP(KP.i,KP.val)}${uOf(KP.i)?' '+uOf(KP.i):''}.${x}`);vUpd()}
function kpLong(){if(KP.mode==='run'){KP.mode='par';status('Parametermenyen: ▲ og ▼ velger parameter, kort trykk på Nav viser verdien.')}else{if(KP.mode==='val')kpStore();KP.mode='run';save();status('Tilbake til driftsvisning. Parameterne er lagret.')}render()}
function kpStep(k){const dir=k==='up'?1:-1,v=VF(),p=ST().par;
  if(KP.mode==='run'){if(v.out&&(p[12]===1||p[12]===2)){v.set=Math.max(p[2],Math.min(p[1],Math.round(((v.set??p[2])+dir*(kpN>10?1:0.5))*10)/10))}return}
  if(KP.mode==='par'){const n=NPAR();KP.i=(KP.i-1+dir+n)%n+1;vUpd();return}
  const pr=PARS[KP.i-1],mul=kpN>45?100:kpN>15?10:1,[lo,hi]=pLim(KP.i);
  if(inRpm(KP.i)){const q=ST().par,r=Math.round(KP.val*q[10]/q[9])+dir*mul;KP.val=Math.max(lo,Math.min(hi,Math.round(r*q[9]/q[10]*1000)/1000))}
  else{const f=Math.pow(10,pr.d);KP.val=Math.max(lo,Math.min(hi,Math.round((KP.val+dir*pr.st*mul)*f)/f))}vUpd()}
// Sidepanel
let vKey='';
export function drawVfd(){const box=$('vfdBox');box.hidden=!vfdT();if(!vfdT())return;const t=TK(),cf=t.vfd,m=cf.mot,d=cf.drv,ctl=cf.spec.p12===0&&!t.pv,key=state.PART+t.id;
  if(vKey!==key){vKey=key;KP.mode='run';KP.i=1;KP.show='H';
    box.innerHTML=`<div class="card" style="margin:0 0 10px"><h3 style="margin:0 0 6px">Kundens ønsker</h3><ul style="margin:0;padding-left:20px">${cf.wish.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
    <p style="margin:0 0 10px;font-size:14px;color:var(--mute)">Trykk på <b>-U1</b> i styreskapet for tastaturet, typeskiltet og parameterne. Trykk på <b>motoren</b> for merkeskiltet.</p>
    ${ctl?`<label style="display:block;margin:0 0 10px;font-weight:600">Potmeter -R1 (fart) <input id="a-vpot" type="range" min="0" max="100" value="${Math.round((state.live.pot??.6)*100)}" style="width:100%"></label>`:''}
    ${t.pv?`<label style="display:block;margin:0 0 10px;font-weight:600">${t.tank?'Uttak fra tanken (ventil -V1)':'Forbruk (vann som tappes fra røret)'} <input id="a-pvflow" type="range" min="0" max="100" value="${Math.round(state.pvFlow*100)}" style="width:100%"></label><p id="a-pvinfo" style="margin:0 0 8px;font-size:14px;line-height:1.5"></p>`:`<p id="a-vmont" style="margin:0 0 6px;font-size:14px;line-height:1.5"></p>`}
    <div class="row" style="margin:0 0 6px">${t.pv?'<button id="a-pvtrip" style="min-height:40px">Lag en feil på omformeren</button>':''}<button id="a-vreset" class="main" hidden>Rydd opp og tilbakestill</button></div>`}
  vUpd()}
function vPanel(){const d=TK().vfd.drv;
  return `<div class="card" style="margin:0 0 10px;background:light-dark(#eef3f8,#16202b)"><h3 style="margin:0 0 6px">Typeskilt -U1</h3>${d.model} · ${nf(d.kw)} kW · byggestørrelse ${d.fr}<br>Inn: 3 × 200–240 V, <b>${nf(d.Iin)} A</b> · Ut: <b>${nf(d.Id)} A</b> · innebygd EMC-filter</div>
    <div class="vkp" role="group" aria-label="Tastaturet på frekvensomformeren"><div class="vdisp" id="a-vdisp" aria-live="polite"></div>
     <div class="vkeys"><button data-k="nav" aria-label="Navigate">◆ Nav</button><button data-k="up" aria-label="Opp">▲</button><button data-k="down" aria-label="Ned">▼</button><button data-k="start" class="vstart">Start</button><button data-k="stop" class="vstop" style="grid-column:span 2">Stopp / Reset</button></div>
     <small><b>Hold Nav i 2 s</b> for parametermenyen (P-01). ▲ ▼ velger parameter. Kort trykk på Nav viser verdien, ▲ ▼ endrer den, og kort trykk lagrer. Hold Nav i 2 s for å gå tilbake. I drift viser displayet H (frekvens). Kort trykk på Nav bytter til A (strøm), P (kW) og o/min hvis P-10 er satt. Stopp/Reset tilbakestiller en feil.</small></div>
    <details><summary style="font-size:16px">Parameterliste P-01 til P-14</summary><table class="akp"><thead><tr><th>Par.</th><th>Navn</th><th>Nå</th></tr></thead><tbody id="a-vpar"></tbody></table><p style="font-size:13px;color:var(--mute);margin:6px 0 0">Som i brukerveiledningen for BFI-E3. Du endrer verdiene med tastaturet. Når P-10 er større enn 0, vises P-01 og P-02 i o/min. Endres P-09, settes P-10 til 0.</p></details>`}
// Merkeskilt på motoren
const MRPM={0.75:1400,1.5:1430,2.2:1440,4:1450,7.5:1455,11:1460},MCOS={0.75:.76,1.5:.81,2.2:.82,4:.83,7.5:.85,11:.86},MFR={0.75:'80M',1.5:'90L',2.2:'100L',4:'112M',7.5:'132M',11:'160M'};
function mData(){return(BUY()&&MOT())||{name:'Pumpemotor',kw:1.5,In:5.8,ia:7}}
function mPlate(){const m=mData(),rpm=m.rpm||MRPM[m.kw]||1440,iy=Math.round(m.In/Math.sqrt(3)*10)/10;
  return `<div class="mplate" aria-label="Merkeskilt"><div class="mph"><b>3~ Mot.</b><span>IEC ${MFR[m.kw]||'100L'} · IE3</span></div>
   <table><tr><td>V</td><td>Δ 230</td><td>Y 400</td></tr><tr><td>A</td><td>Δ ${nf(m.In)}</td><td>Y ${nf(iy)}</td></tr></table>
   <div class="g"><span>kW ${nf(m.kw)}</span><span>Hz 50</span><span>min⁻¹ ${rpm}</span><span>cos φ ${String(MCOS[m.kw]||.82).replace('.',',')}</span><span>I<small>A</small>/I<small>N</small> ${m.ia||7}</span><span>S1</span><span>IP55</span><span>Isol.kl. F</span><span>40 °C</span></div></div>`}
export let cpK=null,cpSig='';
export function cpOpen(k){if(state.testing)return;cpK=k;cpSig='';drawCP();const x=$('cpX');if(x)x.focus({preventScroll:true})}
export function cpClose(){cpK=null;cpSig='';const b=$('cp');if(b){b.hidden=true;$('cpB').innerHTML=''}}
export function drawCP(){const box=$('cp');if(!cpK){box.hidden=true;return}
  if((cpK==='U1'&&!vfdT())||(cpK==='F2'&&!dimT())||(cpK==='HMI'&&!hmiT())){cpClose();return}
  const lf=state.view==='over'||state.view==='M';box.style.left=lf?'10px':'auto';box.style.right=lf?'auto':'10px';
  const sig=cpK+state.PART+TK().id,ae=document.activeElement;
  if(sig===cpSig&&(cpK==='U1'||(ae&&box.contains(ae)&&/INPUT|SELECT/.test(ae.tagName)))){if(cpK==='U1')vUpd();return}
  cpSig=sig;box.hidden=false;const st=ST();let ti,h;
  if(cpK==='U1'){ti='Frekvensomformer -U1';h=vPanel()}
  else if(cpK==='HMI'){const c=st.ip||{},hm=(state.live.r&&state.live.r.hmi)||{};ti='HMI -A3 · systeminnstillinger';
    h=`<p style="margin:0 0 8px">HMI-en snakker med PLS-en over <b>Ethernet</b>. Begge må være i samme nett. PLS-en -K1 har IP-adressen <b>192.168.250.1</b> (port 1, fabrikkinnstilling).</p>`+
    [['a-hip','IP-adresse for HMI-en',c.ip],['a-hmask','Nettmaske',c.mask],['a-hplc','PLS-adresse (kontroller)',c.plc]].map(([id,l,v])=>`<label style="display:block;margin:0 0 8px;font-weight:600">${l}<br><input id="${id}" value="${esc(v||'')}" inputmode="decimal" autocomplete="off" style="font:16px ui-monospace,Menlo,monospace;min-height:44px;padding:0 8px;width:100%;max-width:260px"></label>`).join('')+
    `<p style="margin:0;font-size:14px">Status: <b style="color:${hm.ok?'var(--ok)':'var(--bad)'}">${hm.ok?'forbindelse med PLS-en':!hm.pow?'ingen spenning':!hm.link?'ingen Ethernet-kabel til PLS-en':hm.ip?'feil i IP-innstillingene':'PLS-en har ikke spenning'}</b></p>`}
  else if(cpK==='F2'){const m=MOT();ti='Motorvernbryter -F2';
    h=`<p style="margin:0 0 8px">Motorvernet løser ut når strømmen er for høy over tid. Still det på motorens <b>merkestrøm</b>. Den finner du på merkeskiltet på motoren.</p>
    <div class="row" style="margin:0 0 8px;align-items:center"><label for="a-f2" style="font-weight:600">Innstilt på</label><input id="a-f2" type="number" min="0.5" max="50" step="0.1" value="${st.F2??''}" placeholder="A" style="width:100px;font:16px Barlow,sans-serif;min-height:44px;padding:0 8px;border-radius:9px;border:1px solid var(--line);background:var(--bg);color:var(--ink)"> A</div>
    <p style="margin:0;font-size:14px">Nå: <b>${st.F2?nf(st.F2)+' A':'ikke innstilt'}</b> · ${state.live.trip?'<b style="color:var(--bad)">LØST UT</b>':'inne'}</p>`}
  else{const m=mData();ti=`Motor -M1 · ${esc(m.name)}`;
    h=(TK().dim==='free'?`<label style="display:block;margin:0 0 8px;font-weight:600">Bytt motor <select id="a-mot">${MOTORS.map((x,i)=>`<option value="${i}"${i===(st.mot??1)?' selected':''}>${esc(x.name)} ${nf(x.kw)} kW</option>`).join('')}</select></label>`:'')+
    `<p style="margin:0 0 8px">Merkeskiltet sitter på siden av motoren.</p>`+mPlate()+
    `<p style="margin:0 0 6px;font-size:14px">Skolens nett er 3 × 230 V. Sjekk hvilken kobling (Δ eller Y) som passer, og bruk strømmen for den koblingen.</p>${dimT()?`<p style="margin:0 0 6px;font-size:14px">I<small>A</small>/I<small>N</small> er startstrømmen ved direktestart, ganger merkestrømmen.</p>`:''}<p style="margin:0;font-size:14px;color:var(--mute)">Trykk på <b>koblingsboksen</b> oppå motoren for å se klembrettet.</p>`}
  $('cpT').textContent=ti;$('cpB').innerHTML=h;if(cpK==='U1')vUpd()}
$('cpX').onclick=cpClose;
$('cp').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-k]');if(!b)return;e.preventDefault();audio();kpDown(b.dataset.k,b)});
$('cp').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();cpClose();return}const b=e.target.closest('[data-k]');if(!b||(e.key!=='Enter'&&e.key!==' '))return;e.preventDefault();if(!e.repeat){audio();kpDown(b.dataset.k,b)}});
$('cp').addEventListener('keyup',e=>{if(e.key==='Enter'||e.key===' ')kpUp()});
$('cp').addEventListener('change',e=>{const st=ST();if(['a-hip','a-hmask','a-hplc'].includes(e.target.id)){st.ip=st.ip||{};st.ip[{['a-hip']:'ip',['a-hmask']:'mask',['a-hplc']:'plc'}[e.target.id]]=e.target.value.trim();save();cpSig='';simLive();render();status(hmiIP()||'IP-innstillingene er lagret.');return}if(e.target.id==='a-f2'){const v=parseFloat(String(e.target.value).replace(',','.'));st.F2=isFinite(v)&&v>0?v:undefined;state.live.trip=false;save();cpSig='';e.target.blur();render();status(st.F2?`Motorvernet -F2 er innstilt på ${nf(st.F2)} A.`:'Motorvernet er ikke innstilt.')}
  if(e.target.id==='a-mot'){st.mot=+e.target.value;state.live.blown=state.live.burnt=state.live.mburnt=false;state.live.trip=false;save();cpSig='';e.target.blur();simLive();render()}});
export function vUpd(){if(!vfdT())return;const dsp=vDisp(),e=$('vdisp');if(e){e.textContent=dsp||' ';e.classList.toggle('off',!dsp)}
  ['a-vsdisp','a-vodisp'].forEach(id=>{const x=document.getElementById(id);if(x)x.textContent=dsp});
  const st=ST(),dd=vDist(),mt=$('vmont');
  if(mt)mt.innerHTML=`-F1: <b>${st.F1?st.F1.ch+st.F1.a:'ikke kjøpt'}</b> · -W1: <b>${st.W1?(st.W1t==='skj'?'skjermet ':'PVC ')+'4G'+nf(st.W1):'ikke kjøpt'}</b> · EMC-klemme: <b>${st.emc?'montert':'nei'}</b><br>EMC-skrue: <b>${st.screw==='out'?'fjernet':'skrudd inn'}</b> · Avstand til ${dd.n}: <b style="color:${dd.cm<10?'var(--bad)':'var(--ok)'}">${dd.cm} cm</b>`;
  const rs=$('vreset');if(rs)rs.hidden=!(state.live.blown||state.live.burnt||state.live.mburnt||state.live.vdead||state.live.alarm||VF().trip);
  const pt=$('vpar');if(pt)pt.innerHTML=PARS.slice(0,NPAR()).map((p,i)=>{const x=st.par[i+1]??0;return `<tr><td>P-${String(i+1).padStart(2,'0')}</td><td>${p.name}${p.opt?`<br><small style="color:var(--mute)">${esc(p.opt[x]||'')}</small>`:''}</td><td><b>${fmtP(i+1,x)}</b>${uOf(i+1)?' '+uOf(i+1):''}</td></tr>`}).join('');
  if(tankT()){const L=Math.max(0,Math.min(100,state.live.lvm??state.live.lvl??40)),wy=384-264*L/100,w=document.getElementById('a-tkw');if(w){w.setAttribute('y',wy.toFixed(1));w.setAttribute('height',(384-wy+2).toFixed(1))}const lt=document.getElementById('a-tklv');if(lt)lt.textContent=nf(Math.round(L*10)/10)+' %';
    const spv=state.live.plc&&state.live.plc.a&&state.live.plc.a.SP_Nivaa,sl=document.getElementById('a-tksp');if(sl&&spv!=null){const y=384-264*Math.max(0,Math.min(8000,spv))/8000;sl.setAttribute('y1',y.toFixed(1));sl.setAttribute('y2',y.toFixed(1))}
    const to=document.getElementById('a-tkout');if(to)to.textContent=`uttak ${Math.round(state.pvFlow*100)} %`;
    const pi=$('pvinfo');if(pi){const an=(state.live.r&&state.live.r.an)||{};pi.innerHTML=`Nivå: <b>${nf(Math.round(L*10)/10)} %</b> · AI_Nivaa: <b>${an.adErr?an.adErr==='off'?'–':'brudd':an.ad}</b><br>AO_Fart: <b>${aoV()}</b> · omformeren: <b>${nf(Math.round(VF().hz*10)/10)} Hz</b>`}}
  else if(pvT()){const b=document.getElementById('a-pvbar');if(b)b.textContent=nf(Math.round((state.live.bar||0)*10)/10)+' bar';const ng=document.getElementById('a-pvndl');if(ng){const a=(-135+270*Math.min(10,state.live.bar||0)/10);ng.setAttribute('transform',`rotate(${a.toFixed(1)} 1590 330)`)}const pi=$('pvinfo');if(pi){const an=(state.live.r&&state.live.r.an)||{};pi.innerHTML=`Trykk: <b>${nf(Math.round((state.live.bar||0)*10)/10)} bar</b> · AI_Trykk: <b>${an.adErr?an.adErr==='off'?'–':'brudd':an.ad}</b><br>AO_Fart: <b>${aoV()}</b> · signal til AI1: <b>${nf(Math.round((an.daMA||0)*10)/10)} mA</b>`}}
  if(state.view==='over'&&state.live.r){const h=document.getElementById('a-vhz');if(h)h.textContent=vMotTxt(state.live.r);const fl=document.getElementById('a-vflow');if(fl)fl.style.animationDuration=vDur()+'s'}}
addEventListener('pointerup',kpUp);addEventListener('pointercancel',kpUp);
$('asmBox').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||state.testing)return;if(b.id==='a-asmDraw'){asmDrawing();return}
  const a=b.dataset.la;if(!a)return;if(a==='shop'){shop();return}if(a==='tour'){tour(0);return}if(a==='base'){buildBase(state.view);return}const m=state.view,md=MODS()[m],st=ST()[m],L=st.lay||(st.lay={rails:[],ducts:[]}),y0=PLH(md)+60;
  if(a==='r'){L.rails.push({x:80,y:y0,w:600});state.lSel={k:'r',i:L.rails.length-1}}
  if(a==='dh'){L.ducts.push({x:80,y:y0+90,w:800,h:50});state.lSel={k:'d',i:L.ducts.length-1}}
  if(a==='dv'){L.ducts.push({x:1000,y:y0,w:50,h:300});state.lSel={k:'d',i:L.ducts.length-1}}
  if(a==='del'&&state.lSel){(state.lSel.k==='r'?L.rails:L.ducts).splice(state.lSel.i,1);state.lSel=null}
  save();rcache.key='';render()});
$('lpop').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||state.testing)return;const a=b.dataset.lpx;if(a==='close'){state.lSel=null;render();return}
  if((a==='rot'||a==='fit')&&state.lSel){const md=MODS()[state.view],L=ST()[state.view].lay,o=(state.lSel.k==='r'?L.rails:L.ducts)[state.lSel.i];if(!o)return;
    if(a==='rot'){const cx=o.x+o.w/2,cy=o.y+o.h/2;[o.w,o.h]=[o.h,o.w];o.x=Math.round(Math.max(18,Math.min(md.W-18-o.w,cx-o.w/2)));o.y=Math.round(Math.max(18,cy-o.h/2));status(o.w>o.h?'Kabelkanalen ligger nå vannrett.':'Kabelkanalen står nå loddrett.')}
    else{const yc=o.y+22,vs=L.ducts.filter(d=>d.h>d.w&&yc>=d.y-10&&yc<=d.y+d.h+10),mid=o.x+o.w/2,lf=vs.filter(d=>d.x+d.w/2<mid),rt=vs.filter(d=>d.x+d.w/2>mid);
      const x0=lf.length?Math.max(...lf.map(d=>d.x+d.w)):18,x1=rt.length?Math.min(...rt.map(d=>d.x)):md.W-18;o.x=x0;o.w=x1-x0;
      status(lf.length&&rt.length?`Skinnen går nå fra kanal til kanal: ${Math.round(o.w/2)} mm.`:'Fant ikke loddrette kanaler på begge sider ved denne skinnen. Den går nå til kanten av platen. Monter de loddrette kanalene først, og flytt skinnen mellom dem.')}
    save();rcache.key='';render();return}
  if(a==='del'&&state.lSel){const L=ST()[state.view].lay,arr=state.lSel.k==='r'?L.rails:L.ducts,o=arr[state.lSel.i];if(!o)return;const k=state.lSel.k==='r'?'r':o.w>o.h?'dh':'dv';arr.splice(state.lSel.i,1);state.lSel=null;HOST.g().credits+=LPRICE[k];status(`Solgt tilbake. Du fikk ${LPRICE[k]} credits.`);save();rcache.key='';render()}});
$('lpop').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.lp)e.target.dispatchEvent(new Event('change',{bubbles:true}))});
$('lpop').addEventListener('change',e=>{const k=e.target.dataset.lp;if(!k||!state.lSel||state.testing)return;const st=ST()[state.view],L=st.lay,o=(state.lSel.k==='r'?L.rails:L.ducts)[state.lSel.i];if(!o)return;const v=Math.round(+e.target.value||0),u=v*2+18,hz=state.lSel.k==='r'||o.w>o.h;
  if(k==='x')o.x=state.lSel.k==='d'&&!hz?u-o.w/2:u;if(k==='y')o.y=state.lSel.k==='d'&&hz?u-o.h/2:u;if(k==='len'){if(hz)o.w=Math.max(40,v*2);else o.h=Math.max(40,v*2)}
  save();rcache.key='';render()});
$('asmBox').addEventListener('change',e=>{if(e.target.dataset.lag){ST()[state.view].noGhost=!e.target.checked;save();render();return}const k=e.target.dataset.lp;if(!k||!state.lSel||state.testing)return;const st=ST()[state.view],L=st.lay,o=(state.lSel.k==='r'?L.rails:L.ducts)[state.lSel.i];if(!o)return;const v=Math.round(+e.target.value||0),u=v*2+18,hz=state.lSel.k==='r'||o.w>o.h;
  if(k==='x')o.x=state.lSel.k==='d'&&!hz?u-o.w/2:u;if(k==='y')o.y=state.lSel.k==='d'&&hz?u-o.h/2:u;if(k==='len'){if(hz)o.w=Math.max(40,v*2);else o.h=Math.max(40,v*2)}
  save();rcache.key='';render()});
$('vfdBox').addEventListener('click',e=>{if(e.target.id==='a-vshop')shop();if(e.target.id==='a-pvtrip'){const v=VF();v.trip='I.t-trP';v.out=false;v.hz=0;simLive();render();status('Omformeren har løst ut med I.t-trP. Reléet 10–11 åpner, så I_OmformerKlar blir 0. Trykk Stopp/Reset på tastaturet til -U1 for å tilbakestille.')}
  if(e.target.id==='a-vreset'){const v=VF();state.live.blown=state.live.burnt=state.live.mburnt=state.live.vdead=false;state.live.alarm=null;v.trip=null;v.weird=null;v.cmd=false;v.hz=0;v.out=false;simLive();render();status('Ryddet opp: ny sikring, kabel og omformer er på plass, og feilen er tilbakestilt.')}});
$('vfdBox').addEventListener('input',e=>{if(e.target.id==='a-vpot'){state.live.pot=+e.target.value/100;simLive();vUpd()}if(e.target.id==='a-pvflow'){state.pvFlow=+e.target.value/100;if(tankT())vUpd()}});
$('vfdBox').addEventListener('change',e=>{if(e.target.id==='a-vpot')render()});
export function vSlots(){const cur=ST().slot||'a',d=DEF.vfd;return Object.entries(SLOTS).filter(([k])=>k!==cur).map(([k,p])=>`<g data-slot="${k}" style="cursor:pointer"><rect x="${p.x}" y="${p.y}" width="${d.w}" height="${d.h}" rx="10" fill="#ffffff66" stroke="#4a525c" stroke-width="3" stroke-dasharray="12 8"/>`+
  T(p.x+d.w/2,p.y+d.h/2-6,'Monteringsplass','t2','text-anchor="middle" fill="#1d2126"')+T(p.x+d.w/2,p.y+d.h/2+18,'trykk for å flytte -U1 hit','t3','text-anchor="middle" fill="#1d2126"')+`</g>`).join('')}
export function vMeasure(){const dd=vDist();if(!dd.ra||dd.cm>=25)return'';const{ra,rb}=dd,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),cx=(rb.x1+rb.x2)/2,cy=(rb.y1+rb.y2)/2;
  const p1=[cl(cx,ra.x1,ra.x2),cl(cy,ra.y1,ra.y2)],p2=[cl(p1[0],rb.x1,rb.x2),cl(p1[1],rb.y1,rb.y2)],col=dd.cm<10?'#d32f2f':'#1f9d55';
  return `<g pointer-events="none"><line x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}" stroke="${col}" stroke-width="4" stroke-dasharray="6 4"/><circle cx="${p1[0]}" cy="${p1[1]}" r="6" fill="${col}"/><circle cx="${p2[0]}" cy="${p2[1]}" r="6" fill="${col}"/>`+
    T((p1[0]+p2[0])/2,Math.max(ra.y1,rb.y1)-12>30?Math.max(ra.y1,rb.y1)-12:Math.min(ra.y2,rb.y2)+28,`${dd.cm} cm til ${dd.short}${dd.cm<10?' – for nær':''}`,'t2',`text-anchor="middle" fill="${col}" style="paint-order:stroke;stroke:#fff;stroke-width:6px"`)+`</g>`}
export function vPanelO(){const on=state.live.sw,pot=state.live.pot??0.6,ang=(-135+270*pot)*Math.PI/180;
  return `<g data-amod="B" tabindex="0" role="button" aria-label="Gå inn bak bryterpanelet +B1">`+
  `<rect x="950" y="510" width="20" height="220" fill="#8d949c"/><rect x="910" y="724" width="100" height="10" rx="3" fill="#6a737e"/>`+
  `<rect x="792" y="282" width="336" height="236" rx="14" fill="none" stroke="#f26b1d" stroke-width="5" class="hov"/>`+
  `<rect x="800" y="290" width="320" height="220" rx="10" fill="#eceff2" stroke="#5d656e" stroke-width="3"/>`+T(816,320,'+B1 Bryterpanel','o2')+
  lampO('H1',850,392,['#3ddc6f','#2a5a3a'],'KLAR')+
  `<g data-pot="1" style="cursor:pointer"><circle cx="925" cy="392" r="32" fill="#3a3f46"/><circle cx="925" cy="392" r="24" fill="#1d2126"/><line x1="925" y1="392" x2="${(925+20*Math.sin(ang)).toFixed(1)}" y2="${(392-20*Math.cos(ang)).toFixed(1)}" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>`+T(925,446,'-R1','o3','text-anchor="middle"')+T(925,468,`FART ${Math.round(pot*100)} %`,'o3','text-anchor="middle"')+
  `<g data-sw5="1" style="cursor:pointer"><circle cx="1000" cy="392" r="32" fill="#3a3f46"/><rect x="993" y="366" width="14" height="52" rx="5" fill="#d32f2f" transform="rotate(${on?45:-45} 1000 392)"/></g>`+T(1000,446,'-S5','o3','text-anchor="middle"')+T(1000,468,on?'DRIFT':'AV','o3','text-anchor="middle"')+esO('S0',1075,392)+
  `<g class="hov">${T(960,348,'Trykk for å åpne baksiden','o2','text-anchor="middle" fill="#1d2126"')}</g>`+pill(960,244,'B')+`</g>`}
export function f1Card(st){const f=st.F1||{a:10,ch:'C'};return `<div class="card" style="margin-bottom:10px;display:grid;grid-template-columns:120px minmax(0,1fr);gap:12px"><div class="pic" style="background:linear-gradient(#d3d8de,#c2c8cf);border-radius:9px;padding:6px;display:flex;align-items:center">${thumbC({uid:'F1',type:'fuse3',name:'-F1'})}</div><div><h3 style="margin:0 0 6px">Automatsikring 3-polet (-F1)</h3><p style="margin:0 0 8px;color:var(--mute);font-size:14px">Kursvern for motoren. Karakteristikken sier når sikringen løser ut momentant: B ved 3–5 × In, C ved 5–10 × In, D ved 10–20 × In.</p>
   <div class="row" style="margin:0;align-items:center"><label>Ampere <select id="a-bA">${AMPS.map(a=>`<option${a===f.a?' selected':''}>${a}</option>`).join('')}</select></label><label>Karakteristikk <select id="a-bC">${['B','C','D'].map(c=>`<option${c===f.ch?' selected':''}>${c}</option>`).join('')}</select></label><button class="main" data-buy="F1">Kjøp og monter</button></div>
   <p style="margin:8px 0 0;font-size:14px">${st.F1?`Montert nå: <b>${st.F1.ch}${st.F1.a}</b>`:'Ingen sikring montert.'} Pris: 15 credits + 1 credit per 2 A.</p></div></div>`}
export function shopV(){const st=ST(),cr=HOST.g().credits;
  modal('Butikk – del 4',`<p style="margin:0 0 10px">Du har <b>${cr} credits</b>. Det du kjøper, monteres med en gang. Bytter du, får du tilbake det du betalte for det gamle. Velg sikring og tverrsnitt selv: Ib ≤ In ≤ Iz. Er noe feil dimensjonert, smeller det når du kjører testen.</p>
  ${f1Card(st)}
  <div class="card" style="margin-bottom:10px;display:grid;grid-template-columns:120px minmax(0,1fr);gap:12px"><div class="pic" style="background:linear-gradient(#d3d8de,#c2c8cf);border-radius:9px;padding:6px;display:flex;align-items:center">${CABLE_PIC(st.W1t==='skj')}</div><div><h3 style="margin:0 0 6px">Motorkabel -W1</h3><p style="margin:0 0 8px;color:var(--mute);font-size:14px">Fra -X1 i styreskapet til motoren. Omformeren sender raske spenningspulser ut i kabelen.</p>
   <div class="row" style="margin:0;align-items:center"><label>Tverrsnitt <select id="a-bW">${XS.slice(1).map(x=>`<option value="${x}"${x===(st.W1||1.5)?' selected':''}>4G${nf(x)} mm² (Iz ${IZ[x]} A)</option>`).join('')}</select></label><label>Type <select id="a-bWT"><option value="pvc"${st.W1t!=='skj'?' selected':''}>PVC 4G, uskjermet</option><option value="skj"${st.W1t==='skj'?' selected':''}>Skjermet EMC-kabel 4G + skjerm</option></select></label>
   <button class="main" data-buy="W1">Kjøp og trekk</button></div>
   <p style="margin:8px 0 0;font-size:14px">${st.W1?`Trukket nå: <b>${st.W1t==='skj'?'skjermet':'PVC'} 4G${nf(st.W1)}</b>.`:'Ingen motorkabel trukket.'} Pris for 4G1,5: PVC ${WPRICE[1.5]}, skjermet ${WPRICE_S[1.5]} credits. Større tverrsnitt koster mer.</p></div></div>
  <div class="card" style="display:grid;grid-template-columns:120px minmax(0,1fr);gap:12px"><div class="pic" style="background:linear-gradient(#d3d8de,#c2c8cf);border-radius:9px;padding:6px;display:flex;align-items:center">${EMC_PIC}</div><div><h3 style="margin:0 0 6px">EMC-forskruing og skjermklemme</h3><p style="margin:0 0 8px;color:var(--mute);font-size:14px">Klemmer skjermen på motorkabelen 360° til jord: forskruing ved motoren og skjermklemme på montasjeplaten i skapet.</p>
   <div class="row" style="margin:0;align-items:center">${st.emc?'<b>Montert.</b>':`<button class="main" data-buy="EMC">Kjøp og monter (${EMCPRICE} credits)</button>`}</div></div></div>`)}
export const done=i=>{const s=P().T[TL()[i].id];return!!(s&&s.done)};
export const openT=i=>TL()[i].sandbox||i===0||HOST.dev()||done(i-1);
