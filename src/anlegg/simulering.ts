// @ts-nocheck
// Tilstand og simulering av anlegget
import './frekvensomformer'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from './state';
import { FL, dOf } from './basis';
import { AIN } from './oppgaver/del6-pls-frekvensomformer';
import { BUY, ST, TK, boom, pvT, vfdT } from './lagring';
import { plcScan, plcT } from './pls/kjoring';
import { hmiIP, hmiT } from './hmi';
import { based, hidC } from './skap';
import { status } from './kobling';

// ---------- Tilstand ----------
state.view='over';state.vb={x:0,y:0,w:1650,h:1000};state.color='bk';state.selW=null;state.hoverW=null;state.wiring=null;state.pan=null;state.hl=[];state.testing=false;
state.live={press:{},E:new Set(),trip:false,r:null};
export const MODS=()=>TK().mods;
export const M=()=>MODS()[state.view];
export const comps=()=>M().comps.filter(c=>!hidC(state.view,c));
const findC=uid=>comps().find(c=>c.uid===uid);
export const lockedW=m=>(TK().fw[m]||[]).map(([a,b,c,x],i)=>({id:'f'+i,a,b,c,x,lock:1}));
export const wiresOf=m=>!based(m)?[]:lockedW(m).concat(ST()[m]?ST()[m].wires:[]);
export const wires=()=>wiresOf(state.view);
export const editable=m=>TK().edit.includes(m);
export const tpos=key=>{const[u,t]=key.split(':'),c=findC(u);if(!c)return null;const tt=dOf(c).terms.find(x=>x[0]===t);if(!tt)return null;return{x:c.x+tt[1],y:c.y+tt[2],top:tt[2]===0}};
export const tname=t=>t.replace(/\.(u|k|\d)$/,'');
export const termName=(m,key)=>{const[u,t]=key.split(':'),c=MODS()[m].comps.find(c=>c.uid===u);if(!c)return key;
  if(c.type==='strip')return `${c.nice} ${tname(t)}`;if(c.type==='pebar')return 'PE-skinnen';if(c.type==='feed')return `innmatingen, rekkeklemme -X1 ${FL(t)}`;if(c.type==='cend')return `${c.nice} ${t}`;
  if(c.type==='tbl'||c.type==='tbu')return `klemme ${tname(t)}`;if(c.type==='pes')return 'jordklemmen';return `${c.nice} ${tname(t)}`};
export const short=(m,key)=>{const[u,t]=key.split(':'),c=MODS()[m].comps.find(c=>c.uid===u);return c.type==='pebar'?'PE-skinne':c.type==='tbl'||c.type==='tbu'||c.type==='pes'?tname(t):c.type==='cend'?'-W1 '+t:c.type==='feed'?'-X1 '+FL(t):`${c.name} ${tname(t)}`};

// ---------- Simulering ----------
export function UF(){const p={};const f=x=>{if(p[x]===undefined)p[x]=x;while(p[x]!==x){p[x]=p[p[x]];x=p[x]}return x};return{f,u:(a,b)=>{p[f(a)]=f(b)}}}
const PH=['L1','L2','L3'];
export function solve(press,E,trip){
  const uf=UF(),mods=MODS();
  Object.entries(mods).forEach(([m,md])=>{
    wiresOf(m).forEach(w=>uf.u(m+':'+w.a,m+':'+w.b));
    md.comps.forEach(c=>{const d=dOf(c),K=t=>m+':'+c.uid+':'+t;
      if(!(BUY()&&m==='A'&&c.uid==='F1'&&(!ST().F1||state.live.blown)))(d.always||[]).forEach(([a,b])=>uf.u(K(a),K(b)));
      if(c.type==='strip')c.labels.forEach(l=>uf.u(K(l),K(l+'.u')));
      if(c.type==='pebar')d.terms.forEach(t=>uf.u(K('1'),K(t[0])));
      if(c.type==='q1x'){if(trip)uf.u(K('97'),K('98'));else uf.u(K('95'),K('96'))}
      if(c.type==='k1'){if(E.has(c.uid))[['1','2'],['3','4'],['5','6'],['13','14']].forEach(([a,b])=>uf.u(K(a),K(b)));else uf.u(K('21'),K('22'))}
      if(c.type==='pbStop'&&!press[c.uid])uf.u(K('11'),K('12'));
      if(c.type==='pbEstop'&&!press[c.uid]&&!state.live.es)uf.u(K('11'),K('12'));
      if(c.type==='pbEstop2'&&!press[c.uid]&&!state.live.es){uf.u(K('11'),K('12'));uf.u(K('21'),K('22'))}
      if(c.type==='pbStart'&&press[c.uid])uf.u(K('13'),K('14'));
      if(c.type==='swm'&&state.live.sw)uf.u(K('13'),K('14'));
      if(c.type==='vfd'&&!(state.live.v&&state.live.v.trip)&&!state.live.vdead&&!state.live.blown)uf.u(K('10'),K('11'));
      if(c.type==='nxda'&&mods.A.comps.some(x=>x.uid==='K11')){uf.u(K('IOV'),'A:K11:IOV');uf.u(K('IOG'),'A:K11:IOG')}
    })});
  const X=(a,b,n)=>{for(let i=1;i<=n;i++)uf.u(a+i+'.u',b+i+'.u')};
  const st=(m,u)=>mods[m]&&mods[m].comps.find(c=>c.uid===u);
  if(st('B','X3')&&st('A','X2'))X('A:X2:','B:X3:',Math.min(st('A','X2').labels.length,st('B','X3').labels.length));
  if(st('C','X5')&&st('A','X4'))X('A:X4:','C:X5:',4);
  if(!(BUY()&&(!ST().W1||state.live.burnt)))[['U1','BK'],['V1','BN'],['W1','GY'],['PE','GNYE']].forEach(([a,b])=>uf.u('A:X1:'+a+'.u','M:CE:'+b));
  const lab={};const add=(k,l)=>{const r=uf.f(k);(lab[r]=lab[r]||new Set()).add(l)};const L=k=>lab[uf.f(k)]||new Set();
  PH.forEach(p=>add('A:W0:'+p,p));add('A:W0:PE','PE');
  const ph=k=>PH.filter(p=>L(k).has(p));
  const tl=ph('A:T1:L'),tn=ph('A:T1:N'),psu=tl.length===1&&tn.length===1&&tl[0]!==tn[0];
  if(psu){add('A:T1:+24','24');add('A:T1:0V','0')}
  let plc=null;
  if(plcT()&&st('A','K1')){const K='A:K1:',pow=L(K+'+.1').has('24')&&L(K+'-.1').has('0')&&!L(K+'+.1').has('0'),com0=L(K+'COM').has('0'),inp={},out={},q=(state.live.plc&&state.live.plc.q)||{};
    for(let i=0;i<14;i++){const n='I'+String(i).padStart(2,'0');inp[n]=pow&&com0&&L(K+n).has('24')&&!L(K+n).has('0')}
    const sup=pow&&L(K+'C0').has('24')&&L(K+'0V0').has('0');
    for(let i=0;i<10;i++){const n='Q'+String(i).padStart(2,'0');out[n]=sup&&!!q[n];if(out[n])add(K+n,'24')}
    plc={pow,com0,inp,out,sup}}
  let vpow=false,mo=false;
  if(vfdT()){const a=['L1','L2','L3'].map(t=>ph('A:U1:'+t));mo=['U','V','W'].some(t=>ph('A:U1:'+t).length>0);
    vpow=a.every(x=>x.length===1)&&new Set(a.map(x=>x[0])).size===3&&!state.live.vdead;
    if(vpow){add('A:U1:1','24');add('A:U1:7','0');add('A:U1:5','10V');if(state.live.v&&state.live.v.out)['U','V','W'].forEach(t=>add('A:U1:'+t,'o'+t))}}
  const shorts=[];
  Object.values(lab).forEach(s=>{const a=[...s].filter(x=>x!=='PE');if(a.length>1)shorts.push(a);else if(a.length&&s.has('PE'))shorts.push(['PE',...a])});
  const ok=!shorts.length,same=(a,b)=>uf.f(a)===uf.f(b);
  const pw=(a,b)=>ok&&L(a).has('24')&&L(b).has('0');
  const coil=pw('A:Q1:A1','A:Q1:A2'),coils={};(mods.A?mods.A.comps:[]).forEach(c=>{if(c.type==='k1')coils[c.uid]=pw('A:'+c.uid+':A1','A:'+c.uid+':A2')});
  const SRC=vfdT()?['oU','oV','oW']:PH;
  const p3=['U1','V1','W1'].map(t=>{const x=SRC.filter(p=>L('M:TL:'+t).has(p));return x.length===1?x[0]:null});
  const delta=same('M:TL:U1','M:TU:W2')&&same('M:TL:V1','M:TU:U2')&&same('M:TL:W1','M:TU:V2');
  const star=!delta&&same('M:TU:U2','M:TU:V2')&&same('M:TU:V2','M:TU:W2');
  const run=ok&&p3.every(Boolean)&&new Set(p3).size===3&&(delta||star);
  const idx=p3.map(p=>SRC.indexOf(p)),dir=run?((idx[1]-idx[0]+3)%3===1?1:-1):0;
  const lamps={H1:mods.B&&pw('B:H1:X1','B:H1:X2'),H2:mods.B&&st('B','H2')&&pw('B:H2:X1','B:H2:X2'),H3:mods.B&&st('B','H3')&&pw('B:H3:X1','B:H3:X2')};
  let hmi=null;
  if(hmiT()&&st('A','HMI')){const A='A:',pow=ok&&L(A+'HMI:+24').has('24')&&L(A+'HMI:0V').has('0'),e=L(A+'HMI:ETH'),link=same(A+'HMI:ETH',A+'K1:ETH')&&!e.size,ip=hmiIP();
    hmi={pow,link,ip,ok:pow&&link&&!ip&&!!(plc&&plc.pow)}}
  let di1=false,ai=0,an=null,aiF=null,di1v=false,com=false;
  if(pvT()&&st('A','K11')){const A='A:',pf=ok&&L(A+'K11:IOV').has('24')&&L(A+'K11:IOG').has('0'),daOn=pf&&!!(plc&&plc.pow),ao=Math.max(-400,Math.min(8400,(state.live.plc&&state.live.plc.a&&state.live.plc.a.AO_Fart)||0));
    const daLoop=same(A+'K13:I1+',A+'U1:6')&&same(A+'U1:7',A+'K13:IOG'),daMA=daOn&&daLoop&&vpow?4+16*ao/8000:0;
    const tp=A+'X4:1',tm=A+'X4:2',txPow=ok&&L(tp).has('24'),bar=Math.max(0,Math.min(10,state.live.bar||0));let ad=-400,adErr='open';
    if(!(plc&&plc.pow))adErr='off';else if(txPow&&same(tm,A+'K12:In1+')&&L(A+'K12:In1-').has('0')){ad=Math.round(TK().tank?Math.max(0,Math.min(100,state.live.lvm??state.live.lvl??40))*80:bar*800);adErr=null}else if(txPow&&same(tm,A+'K12:In1-')&&L(A+'K12:In1+').has('0'))adErr='rev';
    an={pf,daOn,daLoop,daMA,ad,adErr,txPow};if(plc)plc.ai={[AIN()]:ad};
    if(vpow){di1v=L(A+'U1:2').has('24');com=same(A+'U1:7',A+'T1:0V');di1=di1v&&com;const fm=ST().par[16]||0,mA=daMA;
      if(fm===3||fm===4){if(mA<3){if(fm===3)aiF='4-20F'}else ai=(mA-4)/16}else if(fm===5||fm===6){if(mA<3){if(fm===5)aiF='4-20F'}else ai=(20-mA)/16}else if(fm===2)ai=mA/20;else ai=mA>0.1?1:0;
      ai=Math.max(0,Math.min(1,ai))}}
  else if(vfdT()&&vpow){di1=same('A:U1:1','A:U1:2');
    if(st('B','R1')){const pot=state.live.pot??0.6;if(same('A:U1:5','B:R1:1')&&same('A:U1:6','B:R1:2')&&same('A:U1:7','B:R1:3'))ai=pot;else if(same('A:U1:5','B:R1:3')&&same('A:U1:6','B:R1:2')&&same('A:U1:7','B:R1:1'))ai=1-pot}}
  return{coil,coils,plc,psu,shorts,run,dir,mode:run?(delta?'D':'Y'):null,lamps,pe:same('M:PM:PE','A:W0:PE'),vpow,mo,di1,ai,an,aiF,di1v,com,hmi};
}
export function sim(press,E,trip,dt=0){let e=new Set(E),r,first=true;
  for(let i=0;i<8;i++){r=solve(press,e,trip);let ch=false;if(plcT()){ch=plcScan(r.plc,first?dt:0);first=false}
    const n=new Set(Object.keys(r.coils).filter(k=>r.coils[k]));const same=n.size===e.size&&[...n].every(x=>e.has(x));e=n;if(same&&!ch&&i>0)break}
  r=solve(press,e,trip);r.E=e;return r}
export function simLive(){state.live.r=sim(state.live.press,state.live.E,state.live.trip);state.live.E=state.live.r.E;
  if(vfdT()&&state.live.r.mo&&ST().F1&&!state.live.blown&&!state.live.vdead&&!state.testing){state.live.vdead=true;boom('U1');status('PANG! Nettet er koblet til motorutgangen U/V/W på frekvensomformeren, og omformeren ble ødelagt. Nettet skal inn på L1, L2 og L3 øverst, og motoren ut på U, V og W nederst. Rett koblingen og trykk «Rydd opp og tilbakestill».');state.live.r=sim(state.live.press,state.live.E,state.live.trip);state.live.E=state.live.r.E}}
