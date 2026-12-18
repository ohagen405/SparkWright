// @ts-nocheck
// Sjekk av en modul mot klemmeplanen
import './hmi'; // kjøres etter denne, som i den gamle enkeltfilen
import { COLORS, cap, dOf } from './basis';
import { ST, TK } from './lagring';
import { UF, lockedW, short, termName, wiresOf } from './simulering';

// ---------- Sjekk av en modul mot klemmeplanen ----------
export function check(m){
  const t=TK(),md=t.mods[m],nets=(t.nets||{})[m]||[],all=[];md.comps.forEach(c=>dOf(c).terms.forEach(x=>{if(!x[0].endsWith('.u'))all.push(c.uid+':'+x[0])}));
  const bond=uf=>md.comps.forEach(c=>{const d=dOf(c);if(c.type==='nxda'&&md.comps.some(x=>x.uid==='K11')){uf.u(c.uid+':IOV','K11:IOV');uf.u(c.uid+':IOG','K11:IOG')}if(c.type==='plc'||c.type==='nxpf'||c.type==='nxda')(d.always||[]).forEach(([a,b])=>uf.u(c.uid+':'+a,c.uid+':'+b));if(c.type==='pebar')d.terms.forEach(x=>uf.u(c.uid+':1',c.uid+':'+x[0]));if(c.type==='tbl'||c.type==='pes')(d.always||[]).forEach(([a,b])=>uf.u(c.uid+':'+a,c.uid+':'+b))});
  const lu=UF();lockedW(m).forEach(w=>lu.u(w.a,w.b));bond(lu);
  const id={};nets.forEach((n,i)=>n.k.forEach(k=>id[k]='n'+i));
  const grpId={};all.forEach(k=>{if(id[k])grpId[lu.f(k)]=id[k]});
  all.forEach(k=>{if(!id[k])id[k]=grpId[lu.f(k)]||'g'+lu.f(k)});
  const au=UF();wiresOf(m).forEach(w=>au.u(w.a,w.b));bond(au);
  const groups={};all.forEach(k=>(groups[au.f(k)]=groups[au.f(k)]||[]).push(k));
  const errs=[],bad=new Set();
  Object.values(groups).forEach(g=>{const ids=[...new Set(g.map(k=>id[k]))];if(ids.length<2)return;
    const net=ids.map(x=>x[0]==='n'?nets[+x.slice(1)]:null).find(Boolean);
    const a=g.find(k=>id[k]===ids[0]),b=g.find(k=>id[k]===ids[1]);ids.forEach(x=>bad.add(x));
    errs.push(`${cap(termName(m,a))} og ${termName(m,b)} er koblet sammen, men skal ikke det.${net?' Se klemmeplanen: '+net.d+'.':''}`)});
  let okN=0;
  nets.forEach((n,i)=>{const r=au.f(n.k[0]),miss=n.k.find(k=>au.f(k)!==r);
    if(miss){const have=n.k.filter(k=>au.f(k)===r);errs.push(`Mangler forbindelse: ${termName(m,have[have.length-1])} skal kobles til ${termName(m,miss)} (${n.d}).`);return}
    if(!bad.has('n'+i))okN++});
  const colErr=[];const cn=c=>COLORS[c][0].split(' ')[0].toLowerCase();
  (ST()[m]?ST()[m].wires:[]).forEach(w=>{const x=id[w.a]||id[w.b];if(!x||x[0]!=='n')return;const n=nets[+x.slice(1)];
    if(!n.col.includes(w.c)){const hv=n.col.includes('gg')?'gul/grønn, fordi den er jord':n.col.includes('db')?'mørkeblå, fordi den er 24 V styrestrøm':n.col.map(cn).join(' eller ');
      colErr.push(`Ledningen ${short(m,w.a)} – ${short(m,w.b)} har feil farge (${cn(w.c)}). Den skal være ${hv}.`)}});
  return{errs,colErr,okN,total:nets.length,done:!errs.length&&!colErr.length};
}
