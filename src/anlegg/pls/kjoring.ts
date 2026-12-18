// @ts-nocheck
// PLS: kjøring av ladder-programmet
import '../simulering'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from '../state';
import { ST, TK } from '../lagring';
import { sim } from '../simulering';
import { drawPlc } from './ladder-editor';
import { render } from '../kobling';
import { root } from '../apne-lukke';

// ---------- PLS: kjøring av ladder-programmet ----------
export const plcT=()=>!!TK().plc;
export const IOV=()=>plcT()?TK().plc.io:[],MEMV=()=>plcT()?TK().plc.mem||[]:[];
export const ioAddr=v=>{const x=IOV().find(r=>r[1]===v);return x?x[0]:null};
export const progLock=()=>!!(plcT()&&TK().plc.lock);
export const cloneP=a=>JSON.parse(JSON.stringify(a||[]));
export function PROG(){const t=TK();if(!t.plc)return[];if(t.plc.lock)return t.plc.fprog;const st=ST();if(!st.prog)st.prog=cloneP(t.plc.prog0);return st.prog}
export const PLCS=()=>{const S=state.live.plc||(state.live.plc={m:{},t:{},q:{},inp:{},a:{}});if(!S.a)S.a={};return S};
export function plcVal(v,p){const S=PLCS();if(!v)return false;if(v.startsWith('I_')){const a=ioAddr(v);return !!(p&&a&&p.inp[a])}if(v.startsWith('T_'))return !!(S.t[v]&&S.t[v].q);return !!S.m[v]}
export function anVal(v,p){if(!v)return 0;if(v.startsWith('AI_'))return (p&&p.ai&&p.ai[v])||0;return PLCS().a[v]||0}
export function elOn(e,p){if(!e.v)return false;if(e.op){const x=anVal(e.v,p),k=+e.k||0;return e.op==='>'?x>k:e.op==='>='?x>=k:e.op==='<'?x<k:e.op==='<='?x<=k:x===k}return plcVal(e.v,p)!==!!e.n}
export function plcScan(p,dt){const S=PLCS();
  if(!p||!p.pow){const had=Object.values(S.m).some(Boolean)||Object.keys(S.t).length>0||Object.values(S.q).some(Boolean)||Object.keys(S.a).length>0;S.m={};S.t={};S.q={};S.inp={};S.a={};S.pid={};return had}
  const a0=JSON.stringify(S.a);
  S.inp=p.inp;
  PROG().forEach((rg,ri)=>{const o=rg.o;if(!o||!o.v)return;const ok=rg.c.length>0&&rg.c.every(col=>col.length&&col.some(e=>elOn(e,p)));
    if(o.t==='PID'){pidScan(S,o,ri,ok,p,dt);return}
    if(o.t==='MOV'){if(ok)S.a[o.v]=+o.k||0}else if(o.t==='MUL'){if(ok)S.a[o.v]=Math.round(anVal(o.s,p)*(+o.k||0))}else if(o.t==='OUT')S.m[o.v]=ok;else if(o.t==='SET'){if(ok)S.m[o.v]=true}else if(o.t==='RST'){if(ok)S.m[o.v]=false}
    else if(o.t==='TON'){const T=S.t[o.v]||(S.t[o.v]={acc:0,q:false});T.acc=ok?Math.min(o.pt||0,T.acc+dt):0;T.q=ok&&T.acc>=(o.pt||0)-1e-6;T.en=ok}});
  const q={};IOV().forEach(([a,v])=>{if(a[0]==='Q')q[a]=!!S.m[v]});const ch=JSON.stringify(q)!==JSON.stringify(S.q)||JSON.stringify(S.a)!==a0;S.q=q;return ch}
function pidScan(S,o,ri,ok,p,dt){const P=S.pid||(S.pid={}),k=o.v+':'+ri,st=P[k]||(P[k]={on:false,I:0,pp:0});
  if(!ok||!o.pv||!o.sp){st.on=false;return}
  const kp=Math.max(0,+o.kp||0),ti=Math.max(0,+o.ti||0),td=Math.max(0,+o.td||0),pv=anVal(o.pv,p)/80,sp=anVal(o.sp,p)/80,e=sp-pv;
  if(!st.on){st.on=true;st.I=ti>0?Math.max(-100,Math.min(200,anVal(o.v,p)/80-kp*e)):0;st.pp=pv}
  if(ti<=0)st.I=0;else if(dt>0){const In=st.I+kp*e*dt/ti,m=kp*e+In;if(!((m>100&&e>0)||(m<0&&e<0)))st.I=Math.max(-100,Math.min(200,In))}
  let d=0;if(td>0&&dt>0)d=-kp*td*(pv-st.pp)/dt;if(dt>0)st.pp=pv;
  st.mv=Math.max(0,Math.min(100,kp*e+st.I+d));S.a[o.v]=Math.round(st.mv*80)}
export function progErr(){const pr=PROG();if(!pr.length)return 'Programmet er tomt. Lag en linje for hver utgang i PLS-editoren under anlegget.';
  for(let i=0;i<pr.length;i++){const rg=pr[i];if(rg.c.some(col=>col.some(e=>!e.v)))return `Linje ${i+1} i programmet har en kontakt uten variabel. Velg variabel, eller slett kontakten.`;
    if(!rg.o||!rg.o.v)return `Linje ${i+1} i programmet mangler variabel på spolen.`;if(rg.o.t==='MUL'&&!rg.o.s)return `MUL på linje ${i+1} mangler hva som skal ganges (Fra).`;if(rg.o.t==='PID'&&(!rg.o.pv||!rg.o.sp))return `PID-blokken på linje ${i+1} mangler PV (måling) eller SP (settpunkt).`;if(rg.o.t==='TON'&&!(rg.o.pt>0))return `Timeren på linje ${i+1} har ingen tid (PT).`}
  const outs=pr.filter(r=>r.o.t==='OUT').map(r=>r.o.v),dup=outs.find((v,i)=>outs.indexOf(v)!==i);
  if(dup)return `${dup} er brukt som spole på flere linjer. En spole skal bare skrives ett sted, ellers bestemmer den siste linjen alene. Samle betingelsene på én linje (bruk parallell for «eller»).`;return null}
setInterval(()=>{if(root.hidden||!plcT()||state.testing)return;const S=PLCS();if(!Object.values(S.t).some(T=>T.en&&!T.q))return;
  const b=JSON.stringify(S.q)+[...state.live.E].join();state.live.r=sim(state.live.press,state.live.E,state.live.trip,0.1);state.live.E=state.live.r.E;if(JSON.stringify(S.q)+[...state.live.E].join()!==b)render();else drawPlc()},100);
