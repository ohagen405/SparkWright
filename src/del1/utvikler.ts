// @ts-nocheck
// Utviklermodus (trykk 5 ganger på lynet i logoen)
import './meny'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from './state';
import { LV } from './nivaer';
import { S, freeName, save } from './lagring';
import { status } from './butikk';
import { applyLevel } from './meny';

// ---------- Utviklermodus (trykk 5 ganger på lynet i logoen) ----------
// Fasit per nivå: komponenter [uid,type] i kjøpsrekkefølge og ledninger [a,b,farge].
const FA={pw:[['net:L1','c9:1','bk'],['net:L2','c9:3','bn'],['net:L3','c9:5','gy'],['c9:2','c6:1','bk'],['c9:4','c6:3','bn'],['c9:6','c6:5','gy'],['c9:2','c7:1','bk'],['c9:4','c7:3','bn'],['c7:2','c8:L','bk'],['c7:4','c8:N','bn'],['net:PE','motor:PE','gg']],
  one:[['c6:2','q1:1','bk'],['c6:4','q1:3','bn'],['c6:6','q1:5','gy'],['q1:2','motor:U1','bk'],['q1:4','motor:V1','bn'],['q1:6','motor:W1','gy']]};
export const FASIT={
 0:{c:[['s','start'],['h','lampg']],w:[['psu:+24','s:13'],['s:14','h:X1'],['h:X2','psu:0V']]},
 1:{c:[['c9','fuse3'],['c7','fuse'],['c8','psu'],['c6','q1x'],['s0','estop'],['q1','k1'],['s1','stop'],['s2','start']],
    w:FA.pw.concat(FA.one,[['c8:+24','s0:11'],['s0:12','c6:95'],['c6:96','s1:11'],['s1:12','s2:13'],['s1:12','q1:13'],['s2:14','q1:A1'],['q1:14','q1:A1'],['q1:A2','c8:0V']])},
 2:{c:[['c9','fuse3'],['c7','fuse'],['c8','psu'],['c6','q1x'],['s0','estop'],['q1','k1'],['s1','stop'],['s2','start'],['h1','lampg'],['h2','lamp'],['h3','lampr']],
    w:FA.pw.concat(FA.one,[['c8:+24','s0:11'],['s0:12','c6:95'],['c6:96','s1:11'],['s1:12','s2:13'],['s1:12','q1:13'],['s2:14','q1:A1'],['q1:14','q1:A1'],['h1:X1','q1:14'],['q1:A2','c8:0V'],['h1:X2','q1:A2'],['h2:X2','h1:X2'],['c8:+24','c6:97'],['c6:98','h2:X1'],['c8:+24','q1:21'],['q1:22','h3:X1'],['h3:X2','h2:X2']])},
 3:{c:[['c9','fuse3'],['c7','fuse'],['c8','psu'],['c6','q1x'],['s0','estop'],['q1','k1'],['s1','stop'],['s2','stop'],['s3','start'],['s4','start']],
    w:FA.pw.concat(FA.one,[['c8:+24','s0:11'],['s0:12','c6:95'],['c6:96','s1:11'],['s1:12','s2:11'],['s2:12','s3:13'],['s2:12','q1:13'],['s3:13','s4:13'],['s4:14','s3:14'],['s3:14','q1:A1'],['q1:14','q1:A1'],['q1:A2','c8:0V']])},
 4:{c:[['c9','fuse3'],['c7','fuse'],['c8','psu'],['c6','q1x'],['s0','estop'],['q1','k1'],['q2','k1'],['s1','stop'],['s2','start'],['s3','start']],
    w:FA.pw.concat([['c6:2','q1:1','bk'],['c6:4','q1:3','bn'],['c6:6','q1:5','gy'],['q1:1','q2:5','bk'],['q1:3','q2:3','bn'],['q1:5','q2:1','gy'],['q1:2','motor:U1','bk'],['q2:2','q1:2','bk'],['q1:4','motor:V1','bn'],['q2:4','q1:4','bn'],['q1:6','motor:W1','gy'],['q2:6','q1:6','gy'],
      ['c8:+24','s0:11'],['s0:12','c6:95'],['c6:96','s1:11'],['s1:12','s2:13'],['s2:13','s3:13'],['s3:13','q1:13'],['q1:13','q2:13'],['s2:14','q2:21'],['q2:22','q1:A1'],['q1:14','s2:14'],['s3:14','q1:21'],['q1:22','q2:A1'],['q2:14','s3:14'],['q2:A2','q1:A2'],['q1:A2','c8:0V']])},
 5:{c:[['c9','fuse3'],['c7','fuse'],['c8','psu'],['c6','q1x'],['s0','estop'],['q1','k1'],['q2','k1'],['q3','k1'],['k','timer'],['s1','stop'],['s2','start']],
    w:FA.pw.concat(FA.one,[['q1:2','q3:1','bk'],['q1:4','q3:3','bn'],['q1:6','q3:5','gy'],['q3:2','motor:W2','bk'],['q3:4','motor:U2','bn'],['q3:6','motor:V2','gy'],['motor:W2','q2:1','bk'],['motor:U2','q2:3','bn'],['motor:V2','q2:5','gy'],['q2:2','q2:4','bk'],['q2:4','q2:6','bk'],
      ['c8:+24','s0:11'],['s0:12','c6:95'],['c6:96','s1:11'],['s1:12','s2:13'],['s1:12','q1:13'],['s2:14','q1:A1'],['q1:14','q1:A1'],['q1:14','k:A1'],['k:A1','k:15'],['k:16','q3:21'],['q3:22','q2:A1'],['k:18','q2:21'],['q2:22','q3:A1'],['q1:A2','c8:0V'],['k:A2','q1:A2'],['q2:A2','k:A2'],['q3:A2','q2:A2']])}
};
const FPOS={fuse3:[40,200],fuse:[240,200],psu:[410,210],q1x:[640,200]};
export function placeFasit(i,st,mut){const F=FASIT[i],kx=[40,340,640],bx=[60,200,340,480,620,760,900];let k=0,bt=0;
  st.comps=[];st.wires=[];st.pos={};st.n={};st.attempts=0;
  F.c.forEach(([u,t])=>{const p=FPOS[t]||(t==='k1'?[kx[k++],470]:t==='timer'?[940,480]:i===0?[[460,560][bt++],300]:[bx[bt++],700]);
    st.comps.push({uid:u,type:t,x:p[0],y:p[1],name:freeName(t,st.comps),on:false})});
  const W=F.w.map(w=>w.slice());if(mut)mut(W);W.forEach(([a,b,c],n)=>st.wires.push({id:'w'+n,a,b,c:c||'db'}));st.seq=999}
export function loadFasit(i){if(!FASIT[i])return;state.G.cur=i;const st=S();placeFasit(i,st);
  if(i===0)st.tut=99;save();applyLevel();status(`Fasit for ${LV[i].title.toLowerCase()} er lastet. Trykk «Kjør test», eller endre koblingen for å prøve feilmeldingene.`)}
