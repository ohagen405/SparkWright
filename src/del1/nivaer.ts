// @ts-nocheck
// Nivåene i del 1: oppdrag, krav og veileder
import './tilbakemeldinger'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from './state';
import { FIXED, FIXED6 } from './komponenter';
import { M2, M3, M4, M5, MS, diag1, mainDiag } from './tilbakemeldinger';
import { S } from './lagring';
import { solve } from './simulering';

// ---------- Nivåer ----------
const lit=(r,type)=>S().comps.some(c=>c.type===type&&r.lamps[c.uid]);
// Nødstopp: start, trykk nødstopp, vri ut igjen. Brukes på slutten av nivå 1–5.
const ESTEPS=(id,s,go)=>[{n:'Trykk start: pumpen går',p:{[s]:1},chk:go||(r=>!r.run?(r.E.size?mainDiag(r):M2.path):null)},
  {n:'Trykk nødstopp: pumpen stopper',p:{[id.estop]:1},chk:r=>r.run||r.E.size?MS.estop:null},
  {n:'Nødstoppen vris ut igjen: pumpen står til noen trykker start',p:{},chk:r=>r.run||r.E.size?MS.restart:null}];
const FIXED0=[{uid:'net',type:'net',x:30,y:30,name:'Innmating'},{uid:'psu',type:'psu',x:260,y:40,name:'-T1'}];
export const LV=[
 {title:'Introduksjon',head:'Intro · Bli kjent med riggbyggeren',intro:1,shop:['start','lampg'],need:['start','lampg'],reward:20,noFinal:1,fixed:FIXED0,
  fw:[{id:'f1',a:'net:L1',b:'psu:L',c:'bk',lock:1},{id:'f2',a:'net:L2',b:'psu:N',c:'bn',lock:1}],
  steps:id=>{const g=r=>lit(r,'lampg'),path='Følg strømveien: +24 V på strømforsyningen → 13 på startknappen → 14 på startknappen → X1 på lampen, og fra X2 på lampen tilbake til 0V på strømforsyningen.';return[
   {n:'I hvile: lampen er slukket',p:{},chk:r=>g(r)?'Lampen lyser uten at knappen er trykket. Startknappen må ligge mellom +24 V og lampen, så den bryter strømmen.':null},
   {n:'Trykk start: lampen lyser',p:{[id.start]:1},chk:r=>!g(r)?'Lampen lyser ikke når du trykker. '+path:null},
   {n:'Slipp start: lampen slukker',p:{},chk:r=>g(r)?'Lampen lyser fortsatt når du slipper knappen. '+path:null}]}},
 {title:'Direktestart med kontaktor',head:'Nivå 1 · Direktestart av pumpe med kontaktor',shop:['fuse3','q1x','fuse','psu','k1','start','stop','estop'],need:['fuse3','q1x','fuse','psu','k1','start','stop','estop'],reward:170,
  fixed:FIXED,
  finalName:'Vern, dreieretning, fasefarger og jording',
  steps:id=>{const run=(i,exp)=>r=>r.run!==exp?diag1(i,r):null;return[
   {n:'I hvile: pumpen skal stå',p:{},chk:run(0,false)},
   {n:'Trykk start: pumpen skal gå',p:{[id.start]:1},chk:run(1,true),keep:1},
   {n:'Slipp start: pumpen skal fortsatt gå',p:{},chk:run(2,true)},
   {n:'Trykk stopp: pumpen skal stoppe',p:{[id.stop]:1},chk:run(3,false)},
   {n:'Slipp stopp: pumpen skal fortsatt stå',p:{},chk:run(4,false)}].concat(ESTEPS(id,id.start))}},
 {title:'Motorvern og signallamper',head:'Nivå 2 · Motorvern med drift- og feillampe',shop:['fuse3','q1x','fuse','psu','k1','start','stop','lampg','lamp','lampr','estop'],need:['fuse3','q1x','fuse','psu','k1','start','stop','lampg','lamp','lampr','estop'],reward:190,
  fixed:FIXED,
  finalName:'Vern, dreieretning, fasefarger og jording',
  steps:id=>{const g=r=>lit(r,'lampg'),y=r=>lit(r,'lamp'),rd=r=>lit(r,'lampr');return[
   {n:'I hvile: pumpen står og bare den røde lampen lyser',p:{},chk:r=>r.run?diag1(0,r):g(r)?M2.gEarly:y(r)?M2.yEarly:!rd(r)?MS.rMissing:null},
   {n:'Trykk start: pumpen går, grønn lampe lyser og rød slukker',p:{[id.start]:1},keep:1,chk:r=>!r.run?(r.E.size?mainDiag(r):M2.path):!g(r)?(y(r)?M2.swap:M2.gMissing):y(r)?M2.yEarly:rd(r)?MS.rRun:null},
   {n:'Slipp start: pumpen går fortsatt',p:{},chk:r=>!r.run?diag1(2,r):!g(r)?M2.gMissing:null},
   {n:'Overlast: motorvernbryteren løser ut, pumpen stopper og gul lampe lyser',p:{},trip:1,chk:r=>r.E.size?M2.q1series:!y(r)?(g(r)?M2.swap:M2.yMissing):g(r)?M2.gAfter:null},
   {n:'Motorvernbryteren slås inn igjen: pumpen skal ikke starte av seg selv',p:{},chk:r=>(r.run||r.E.size)?M2.restart:y(r)?M2.yStays:null},
   {n:'Trykk start igjen: pumpen går',p:{[id.start]:1},chk:r=>!r.run?(r.E.size?mainDiag(r):M2.path):null},
   {n:'Trykk stopp: pumpen stopper, grønn slukker og rød lyser',p:{[id.stop]:1},chk:r=>r.run?diag1(3,r):g(r)?M2.gStays:!rd(r)?MS.rAfter:null},
   {n:'Slipp stopp: pumpen står fortsatt',p:{},chk:r=>r.run?diag1(4,r):null}].concat(ESTEPS(id,id.start))}},
 {title:'Start og stopp fra to steder',head:'Nivå 3 · Start og stopp fra to steder',shop:['fuse3','q1x','fuse','psu','k1','start','stop','estop'],need:['fuse3','q1x','fuse','psu','k1','start','start','stop','stop','estop'],reward:220,
  fixed:FIXED,finalName:'Vern, dreieretning, fasefarger og jording',
  steps:id=>{const n=u=>id.nm[u],[a,b]=id.all.start,[x,y]=id.all.stop,go=u=>r=>!r.run?(r.E.size?mainDiag(r):M3.start(n(u))):null,halt=u=>r=>r.run?M3.stop(n(u)):null,hold=r=>!r.run?diag1(2,r):null,rest=r=>r.run||r.E.size?diag1(4,r):null;return[
   {n:'I hvile: pumpen skal stå',p:{},chk:r=>r.run||r.E.size?diag1(0,r):null},
   {n:`Trykk startknappen ${n(a)}: pumpen går`,p:{[a]:1},keep:1,chk:go(a)},
   {n:'Slipp: pumpen går fortsatt',p:{},chk:hold},
   {n:`Trykk stoppknappen ${n(y)}: pumpen stopper`,p:{[y]:1},chk:halt(y)},
   {n:'Slipp: pumpen står fortsatt',p:{},chk:rest},
   {n:`Trykk startknappen ${n(b)}: pumpen går`,p:{[b]:1},chk:go(b)},
   {n:'Slipp: pumpen går fortsatt',p:{},chk:hold},
   {n:`Trykk stoppknappen ${n(x)}: pumpen stopper`,p:{[x]:1},chk:halt(x)},
   {n:'Slipp: pumpen står fortsatt',p:{},chk:rest}].concat(ESTEPS(id,a,go(a)))}},
 {title:'Dreieretningsvender',head:'Nivå 4 · Dreieretningsvender med forrigling',rev:1,shop:['fuse3','q1x','fuse','psu','k1','start','stop','estop'],need:['fuse3','q1x','fuse','psu','k1','k1','start','start','stop','estop'],reward:260,
  fixed:FIXED,finalName:'Vern, fasefarger og jording',
  steps:id=>{const n=u=>id.nm[u],[a,b]=id.all.start,p=id.stop,both=()=>M4.both;
   const go=u=>(r,c)=>{if(!r.run)return r.E.size?mainDiag(r):M4.path(n(u));if(u===a)c.d=r.dir;else if(r.dir===c.d)return M4.same;return null};
   const keep=(sgn,msg)=>(r,c)=>r.E.size>1||(r.run&&r.dir!==sgn*c.d)?M4.both:!r.run?msg:null;return[
   {n:'I hvile: pumpen skal stå',p:{},chk:r=>r.run||r.E.size?diag1(0,r):null},
   {n:`Trykk ${n(a)}: pumpen går`,p:{[a]:1},keep:1,chk:go(a)},
   {n:'Slipp: pumpen går fortsatt',p:{},chk:keep(1,M4.hold)},
   {n:`Trykk ${n(b)} mens pumpen går: ingenting skal skje`,p:{[b]:1},short:both,chk:keep(1,M4.lost(n(b)))},
   {n:'Slipp: pumpen går fortsatt samme vei',p:{},short:both,chk:keep(1,M4.lost(n(b)))},
   {n:'Trykk stopp: pumpen stopper',p:{[p]:1},chk:r=>r.run||r.E.size?M4.stop:null},
   {n:'Slipp stopp: pumpen står fortsatt',p:{},chk:r=>r.run||r.E.size?diag1(4,r):null},
   {n:`Trykk ${n(b)}: pumpen går motsatt vei`,p:{[b]:1},chk:go(b)},
   {n:'Slipp: pumpen går fortsatt motsatt vei',p:{},chk:keep(-1,M4.hold)},
   {n:`Trykk ${n(a)} mens pumpen går motsatt vei: ingenting skal skje`,p:{[a]:1},short:both,chk:keep(-1,M4.lost(n(a)))},
   {n:'Trykk stopp: pumpen stopper',p:{[p]:1},chk:r=>r.run||r.E.size?M4.stop:null}].concat(ESTEPS(id,a,r=>!r.run?(r.E.size?mainDiag(r):M4.path(n(a))):null))}},
 {title:'Stjerne/trekant-start',head:'Nivå 5 · Stjerne/trekant-start med tidsrelé',shop:['fuse3','q1x','fuse','psu','k1','timer','start','stop','estop'],need:['fuse3','q1x','fuse','psu','k1','k1','k1','timer','start','stop','estop'],reward:320,
  fixed:FIXED6,finalName:'Vern, dreieretning, fasefarger og jording',
  steps:id=>{const both=()=>M5.both,st=r=>!r.run?(r.E.size?(r.phases<3?mainDiag(r):M5.noY):M5.path):null;return[
   {n:'I hvile: pumpen står, ingen kontaktor trekker',p:{},chk:r=>r.run||r.E.size?M5.rest:null},
   {n:'Trykk start: pumpen starter i stjerne',p:{[id.start]:1},keep:1,short:both,chk:r=>st(r)||(r.mode==='D'?M5.directD:null)},
   {n:'Slipp start: pumpen går fortsatt i stjerne',p:{},short:both,chk:(r,c)=>{c.E3=r.E;return !r.run?M5.hold:r.mode!=='Y'?M5.early:null}},
   {n:'Etter 3 sekunder: tidsreléet kobler om til trekant',p:{},wait:1,short:both,chk:(r,c)=>{if(!r.run)return M5.noD;if(r.mode!=='D')return M5.stayY;
     // Forrigling: hold stjernekontaktoren inne (som om den henger) og se om trekantkontaktoren likevel får spenning, og omvendt.
     const y=[...c.E3].find(u=>!r.E.has(u)),d=[...r.E].find(u=>!c.E3.has(u)),T=new Set(id.all.timer);if(!y||!d)return null;
     const a=solve({},c.E3,false,new Set([y]),null,T),b=solve({},r.E,false,new Set([d]),null,new Set());
     return a.shorts.length||a.E.has(d)||b.shorts.length||b.E.has(y)?M5.lock:null}},
   {n:'Trykk stopp: pumpen stopper',p:{[id.stop]:1},chk:r=>r.run||r.E.size?M5.stop:null},
   {n:'Trykk start igjen: pumpen starter i stjerne igjen',p:{[id.start]:1},short:both,chk:r=>st(r)||(r.mode==='D'?M5.reset:null)},
   {n:'Trykk nødstopp: alt stopper',p:{[id.estop]:1},chk:r=>r.run||r.E.size?MS.estop:null},
   {n:'Nødstoppen vris ut igjen: pumpen står til noen trykker start',p:{},chk:r=>r.run||r.E.size?MS.restart:null}]}},
 {title:'PLS-styring med NX1P2'},{title:'Pumpe med frekvensomformer'},
 {title:'Fritt verksted',head:'Fritt verksted · bygg hva du vil',sandbox:1,shop:['fuse3','q1x','fuse','psu','k1','timer','estop','start','stop','sw','lampg','lampr','lamp'],fixed:FIXED},
 // Sideoppdrag: en fasit fra et fullført nivå med én feil lagt inn. Alt annet hentes fra kildenivået.
 {title:'Feilsøking',fault:1,get head(){return 'Sideoppdrag · Feilsøking på '+LV[fsrc()].title.toLowerCase()},
  get shop(){return LV[fsrc()].shop},get need(){return LV[fsrc()].need},get fixed(){return LV[fsrc()].fixed},get rev(){return LV[fsrc()].rev},
  get finalName(){return LV[fsrc()].finalName},steps:id=>LV[fsrc()].steps(id)}
];
export const FLV=9,fsrc=()=>{const f=state.G.L[FLV]&&state.G.L[FLV].fault;return f?f.src:1};
