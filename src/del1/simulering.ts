// @ts-nocheck
// Simulering av strømmen gjennom koblingen
import './lagring'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from './state';
import { DEF } from './komponenter';
import { L, comps, wires } from './lagring';
import { tf } from './intro';

// ---------- Simulering ----------
function UF(){const p={};const f=x=>{if(p[x]===undefined)p[x]=x;while(p[x]!==x){p[x]=p[p[x]];x=p[x]}return x};return{f,u:(a,b)=>{p[f(a)]=f(b)}}}
export function solve(press,E0,trip,force,noFuse,TD){
  let E=new Set(E0),out=null,seen=null,conv=false;TD=TD||new Set();
  const forced=u=>force===true||(force instanceof Set&&force.has(u));
  for(let it=0;it<10;it++){
    const uf=UF();
    wires().forEach(w=>uf.u(w.a,w.b));
    comps().forEach(c=>{const d=DEF[c.type],k=t=>c.uid+':'+t,j=(a,b)=>uf.u(k(a),k(b));
      if(!(noFuse&&noFuse.includes(c.type)))(d.always||[]).forEach(([a,b])=>j(a,b));
      if(c.type==='q1x'){if(trip)j('97','98');else[['1','2'],['3','4'],['5','6'],['95','96']].forEach(([a,b])=>j(a,b))}
      if(c.type==='k1'){if(forced(c.uid)||E.has(c.uid))[['1','2'],['3','4'],['5','6'],['13','14']].forEach(([a,b])=>j(a,b));else j('21','22')}
      if(c.type==='timer'){if(E.has(c.uid)&&TD.has(c.uid))j('15','18');else j('15','16')}
      if(c.type==='stop'&&!press[c.uid])j('11','12');
      if(c.type==='estop'&&!press[c.uid]&&!c.on)j('11','12');
      if(c.type==='start'&&press[c.uid])j('13','14');
      if(c.type==='sw'&&c.on)j('13','14');
    });
    const src={},add=(key,v)=>{const r=uf.f(key);(src[r]=src[r]||new Set()).add(v)};
    comps().forEach(c=>{const d=DEF[c.type];if(d.src)for(const t in d.src)add(c.uid+':'+t,d.src[t])});
    const Sx=key=>src[uf.f(key)]||new Set();
    const phOf=key=>[...Sx(key)].filter(x=>/^L/.test(x));
    const psuOn={};
    comps().forEach(c=>{if(c.type!=='psu')return;const a=phOf(c.uid+':L'),b=phOf(c.uid+':N');
      psuOn[c.uid]=a.length===1&&b.length===1&&a[0]!==b[0];if(psuOn[c.uid]){add(c.uid+':+24','+24');add(c.uid+':0V','0V')}});
    const shorts=[],earth=[];
    for(const r in src){const s=[...src[r]];if(s.length<2||(s.length===2&&s.includes('0V')&&s.includes('PE')))continue;
      if(s.length===2&&s.includes('PE')&&s.some(x=>/^L/.test(x)))earth.push(s.find(x=>/^L/.test(x)));else shorts.push(s)}
    const across=(a,b)=>!shorts.length&&((a.has('+24')&&b.has('0V'))||(a.has('0V')&&b.has('+24')));
    const nE=new Set();
    comps().forEach(c=>{if(DEF[c.type].coil&&across(Sx(c.uid+':A1'),Sx(c.uid+':A2')))nE.add(c.uid)});
    const ph=['U1','V1','W1'].map(t=>[...Sx('motor:'+t)].filter(x=>/^L/.test(x)));
    const phases=new Set();ph.forEach(p=>p.forEach(x=>phases.add(x)));
    const six=comps().some(c=>c.uid==='motor'&&c.type==='motor6'),ph2=six?['U2','V2','W2'].map(t=>[...Sx('motor:'+t)].filter(x=>/^L/.test(x))):[];
    ph2.forEach(p=>p.forEach(x=>phases.add(x)));
    let run=false,dir=0,mode=null;
    if(!shorts.length&&ph.every(p=>p.length===1)&&new Set(ph.map(p=>p[0])).size===3){
      if(!six)run=true;
      else{const n2=['U2','V2','W2'].map(t=>uf.f('motor:'+t));
        if(n2[0]===n2[1]&&n2[1]===n2[2]&&!ph2[0].length){run=true;mode='Y'}
        else if(ph2.every(p=>p.length===1)&&ph2.every((p,i)=>p[0]!==ph[i][0])&&new Set(ph2.map(p=>p[0])).size===3){run=true;mode='D'}}
      if(run){const idx=ph.map(p=>+p[0][1]);let inv=0;for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)if(idx[i]>idx[j])inv++;dir=inv%2?-1:1}}
    const lamps={};comps().forEach(c=>{if(DEF[c.type].col)lamps[c.uid]=across(Sx(c.uid+':X1'),Sx(c.uid+':X2'))});
    if(shorts.length)seen=shorts;
    out={E:nE,shorts,earth,psuOn,node:k=>uf.f(k),run,dir,mode,phases:shorts.length?0:phases.size,pe:Sx('motor:PE').has('PE'),lamps,S:Sx};
    const same=nE.size===E.size&&[...nE].every(x=>E.has(x));
    E=nE;if(same){conv=true;break}
  }
  // En kortslutning som oppstår underveis i omkoblingen, løser også ut sikringen.
  if(seen&&!out.shorts.length)Object.assign(out,{shorts:seen,run:false,mode:null,phases:0});
  return out;
}
export function simLive(){for(let k=0;k<4;k++){state.live.r=solve(state.live.press,state.live.E,state.live.trip,false,null,state.live.TD);state.live.E=state.live.r.E;
  let ch=false;comps().forEach(c=>{if(c.type!=='timer')return;if(state.live.E.has(c.uid)){if(!state.live.T[c.uid])state.live.T[c.uid]=performance.now()}else{delete state.live.T[c.uid];if(state.live.TD.delete(c.uid))ch=true}});if(!ch)break}
  if(L().intro&&Object.keys(state.live.press).length&&Object.values(state.live.r.lamps).some(Boolean))tf().lit=1}
