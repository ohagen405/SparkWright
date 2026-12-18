// @ts-nocheck
// Modulene i anlegget: styreskap, betjeningspaneler og motor
import './basis'; // kjøres etter denne, som i den gamle enkeltfilen
import { FEED, NICE, SW, XM, strip } from './basis';
import { MODS } from './simulering';

// ---------- Moduler ----------
const DK=(x,y,w,h)=>({x,y,w,h});
// standard kanaler: vannrette mellom radene, loddrette i begge sider
export const DUCTS=(W,hs)=>hs.map(([y,h])=>DK(38,y,W-76,h)).concat([DK(38,hs[0][0],50,hs[hs.length-1][0]+hs[hs.length-1][1]-hs[0][0]),DK(W-88,hs[0][0],50,hs[hs.length-1][0]+hs[hs.length-1][1]-hs[0][0])]);
export function cab(n2,x4){const c=[
  FEED(374,785),
  {uid:'F1',type:'fuse3',x:100,y:235,name:'-F1',nice:'automatsikringen (-F1)'},
  {uid:'F3',type:'fuse',x:290,y:235,name:'-F3',nice:'sikringen for styrestrømmen (-F3)'},
  {uid:'T1',type:'psu',x:460,y:245,name:'-T1',nice:'strømforsyningen (-T1)'},
  {uid:'F2',type:'q1x',x:720,y:215,name:'-F2',nice:'motorvernbryteren (-F2)'},
  {uid:'Q1',type:'k1',x:720,y:515,name:'-Q1',nice:'kontaktoren (-Q1)'},
  {uid:'PE',type:'pebar',x:1240,y:560,name:'PE-skinne',nice:'PE-skinnen'},
  XM(560,785),
  strip('X2',830,785,n2,{name:'-W2',to:'bryterpanel +B1',num:1})];
  if(x4)c.push(strip('X4',1250,785,4,{name:'-W3',to:'lokal betjening +B2',num:1}));
  return{name:'Styreskap',loc:'+A1',W:1650,H:1150,comps:c,label:'Styreskap +A1 – sett forfra med døra åpen',rails:[[278,88,1474],[578,88,1474],[838,88,1474]],ducts:DUCTS(1650,[[138,48],[410,56],[704,48]])}}
export function panel(h2){const dv=[['S0','pbEstop'],['S1','pbStop'],['S2','pbStart'],['H1','pbGreen'],['H3','pbRed']].concat(h2?[['H2','pbYellow']]:[]).reverse();
  const n=h2?9:8,sx=650-n*SW/2,step=(1300-80-150)/(dv.length-1);
  return{name:'Bryterpanel',loc:'+B1',W:1300,H:900,comps:dv.map(([u,t],i)=>({uid:u,type:t,x:Math.round(40+i*step),y:150,name:'-'+u,nice:NICE[u]})).concat([strip('X3',sx,620,n,{name:'-W2',to:'styreskap +A1',num:1})]),
    label:'Bryterpanel +B1 – sett bakfra (speilvendt: nødstoppen er lengst til høyre)',rails:[[673,sx-30,n*SW+60]]}}
export function local(){return{name:'Lokal betjening',loc:'+B2',W:1000,H:900,comps:[{uid:'S4',type:'pbStart',x:220,y:150,name:'-S4',nice:NICE.S4},{uid:'S3',type:'pbStop',x:630,y:150,name:'-S3',nice:NICE.S3},strip('X5',416,620,4,{name:'-W3',to:'styreskap +A1',num:1})],
  label:'Lokal betjening +B2 ved pumpa – sett bakfra',rails:[[673,386,228]]}}
export function motor(){return{name:'Motor',loc:'-M1',W:1100,H:900,motor:1,comps:[
  {uid:'TU',type:'tbu',x:300,y:200,name:'Klemmebrett',nice:'klemmebrettet'},
  {uid:'TL',type:'tbl',x:300,y:440,name:'Klemmebrett',nice:'klemmebrettet'},
  {uid:'PM',type:'pes',x:760,y:440,name:'PE',nice:'jordklemmen i koblingsboksen'},
  {uid:'CE',type:'cend',x:330,y:700,name:'-W1',nice:'motorkabelen -W1, leder'}],
  label:'Koblingsboksen på motor -M1 – merkeskilt Δ 230 V / Y 400 V',rails:[]}}

// ---------- Del 5: PLS-anlegg ----------
export function cabP(rev){const c=[
  FEED(374,850),
  {uid:'F1',type:'fuse3',x:100,y:285,name:'-F1',nice:'automatsikringen (-F1)'},
  {uid:'F3',type:'fuse',x:290,y:285,name:'-F3',nice:'sikringen for styrestrømmen (-F3)'},
  {uid:'T1',type:'psu',x:460,y:295,name:'-T1',nice:'strømforsyningen (-T1)'},
  {uid:'F2',type:'q1x',x:720,y:265,name:'-F2',nice:'motorvernbryteren (-F2)'},
  {uid:'Q1',type:'k1',x:720,y:595,name:'-Q1',nice:rev?'kontaktoren fram (-Q1)':'kontaktoren (-Q1)'},
  {uid:'K1',type:'plc',x:1000,y:200,name:'-K1',nice:'PLS-en (-K1)'},
  {uid:'PE',type:'pebar',x:1400,y:650,name:'PE-skinne',nice:'PE-skinnen'},
  XM(560,850),
  strip('X2',830,850,rev?10:9,{name:'-W2',to:'bryterpanel +B1',num:1})];
  if(rev)c.push({uid:'Q2',type:'k1',x:980,y:595,name:'-Q2',nice:'kontaktoren revers (-Q2)'});
  return{name:'Styreskap',loc:'+A1',W:1800,H:1250,comps:c,label:'Styreskap +A1 – sett forfra med døra åpen',rails:[[328,88,1624],[658,88,1624],[903,88,1624]],ducts:DUCTS(1800,[[140,45],[515,55],[785,50]])}}
export function panelP(rev){const dv=[['S0','pbEstop2'],['S1','pbStop'],['S2','pbStart']].concat(rev?[['S3','pbStart']]:[]).concat([['H1','pbGreen'],['H3','pbRed']]).reverse();
  const n=rev?10:9,sx=650-n*SW/2,step=(1300-80-150)/(dv.length-1),nice={S0:'nødstoppen (-S0)',S1:'stoppknappen (-S1)',S2:rev?'startknappen fram (-S2)':'startknappen (-S2)',S3:'startknappen revers (-S3)',H1:'driftslampen (-H1)',H3:'stopplampen (-H3)'};
  return{name:'Bryterpanel',loc:'+B1',W:1300,H:900,comps:dv.map(([u,t],i)=>({uid:u,type:t,x:Math.round(40+i*step),y:150,name:'-'+u,nice:nice[u]})).concat([strip('X3',sx,620,n,{name:'-W2',to:'styreskap +A1',num:1})]),
    label:'Bryterpanel +B1 – sett bakfra (speilvendt: nødstoppen er lengst til høyre)',rails:[[673,sx-30,n*SW+60]]}}

// Standardkoblinger
export const w3=(a,c)=>a.map(x=>x.length===3?x:[x[0],x[1],c]);
export const A_BASE=[['W0:L1','F1:1','bk'],['W0:L2','F1:3','bn'],['W0:L3','F1:5','gy'],['W0:PE','PE:1','gg'],['F1:2','F2:1','bk'],['F1:4','F2:3','bn'],['F1:6','F2:5','gy'],['F1:2','F3:1','bk'],['F1:4','F3:3','bn'],
  ['F3:2','T1:L','bk'],['F3:4','T1:N','bn'],['F2:2','Q1:1','bk'],['F2:4','Q1:3','bn'],['F2:6','Q1:5','gy'],['T1:0V','Q1:A2','db']];
export const A_MOT=[['Q1:2','X1:U1','bk'],['Q1:4','X1:V1','bn'],['Q1:6','X1:W1','gy'],['PE:2','X1:PE','gg']];
// -W2: 1 +24 V til nødstoppen, 2 tilbake til 95, 3 fra 96 til stopp, 4 tilbake fra stopp, 5 tilbake fra start, 6 driftslampe, 7 stopplampe, 8 0 V, 9 feillampe
export const A_EST=w3([['T1:+24','X2:1'],['X2:2','F2:95'],['T1:+24','Q1:21'],['Q1:22','X2:7']],'db');
export const A_CTL=A_EST.concat(w3([['F2:96','X2:3'],['X2:4','Q1:13'],['X2:5','Q1:14'],['Q1:14','Q1:A1'],['Q1:A1','X2:6'],['X2:8','T1:0V']],'db'));
export const B_0=w3([['X3:1','S0:11'],['S0:12','X3:2'],['X3:3','S1:11'],['S1:12','X3:4'],['S1:12','S2:13'],['S2:14','X3:5'],['X3:6','H1:X1'],['X3:7','H3:X1'],['H1:X2','X3:8'],['H3:X2','H1:X2']],'db');
export const B_H2=w3([['X3:9','H2:X1'],['H2:X2','H3:X2']],'db'),A_H2=w3([['T1:+24','F2:97'],['F2:98','X2:9']],'db');
export const M_0=[['CE:BK','TL:U1.k','bk'],['CE:BN','TL:V1.k','bn'],['CE:GY','TL:W1.k','gy'],['CE:GNYE','PM:PE.k','gg'],['TU:W2','TL:U1','cu'],['TU:U2','TL:V1','cu'],['TU:V2','TL:W1','cu']];
export const NETS_A_MOT=[
  {k:['Q1:2','X1:U1'],col:['bk'],d:'L1 fra kontaktoren (-Q1 2) til -X1 U1'},
  {k:['Q1:4','X1:V1'],col:['bn'],d:'L2 fra kontaktoren (-Q1 4) til -X1 V1'},
  {k:['Q1:6','X1:W1'],col:['gy','wh'],d:'L3 fra kontaktoren (-Q1 6) til -X1 W1'},
  {k:['PE:1','X1:PE'],col:['gg'],d:'jord fra PE-skinnen til -X1 PE'}];
export const KP_A_MOT=[['-X1','U1','L1 til motor (sort)','-Q1 2',['A:Q1:2','A:X1:U1']],['-X1','V1','L2 til motor (brun)','-Q1 4',['A:Q1:4','A:X1:V1']],['-X1','W1','L3 til motor (grå)','-Q1 6',['A:Q1:6','A:X1:W1']],['-X1','PE','jord til motor (gul/grønn)','PE-skinnen',['A:PE:2','A:X1:PE']]];
export const KP_B_0=[['-X3','1','+24 V fra skapet','-S0 11 (nødstopp)',['B:X3:1','B:S0:11']],['-X3','2','tilbake til skapet (motorvernets 95)','-S0 12',['B:X3:2','B:S0:12']],
  ['-X3','3','fra motorvernets 96','-S1 11 (stopp)',['B:X3:3','B:S1:11']],['-X3','4','tilbake til skapet','-S1 12, og bro til -S2 13',['B:X3:4','B:S1:12','B:S2:13']],['-X3','5','tilbake til skapet','-S2 14 (start)',['B:X3:5','B:S2:14']],
  ['-X3','6','+24 V til driftslampen','-H1 X1 (grønn)',['B:X3:6','B:H1:X1']],['-X3','7','+24 V til stopplampen','-H3 X1 (rød)',['B:X3:7','B:H3:X1']]];
export const NETS_B_0=[
  {k:['X3:1','S0:11'],col:['db'],d:'-X3 1 (+24 V) til nødstoppens 11'},
  {k:['X3:2','S0:12'],col:['db'],d:'nødstoppens 12 tilbake til skapet på -X3 2'},
  {k:['X3:3','S1:11'],col:['db'],d:'-X3 3 (fra motorvernets 96) til stoppknappens 11'},
  {k:['X3:4','S1:12','S2:13'],col:['db'],d:'stoppknappens 12 til startknappens 13 og tilbake til skapet på -X3 4'},
  {k:['X3:5','S2:14'],col:['db'],d:'startknappens 14 til -X3 5'},
  {k:['X3:6','H1:X1'],col:['db'],d:'-X3 6 til driftslampens X1'},
  {k:['X3:7','H3:X1'],col:['db'],d:'-X3 7 til stopplampens X1'}];
export const NETS_B_0V={k:['X3:8','H1:X2','H3:X2'],col:['db'],d:'0 V fra -X3 8 til X2 på lampene, med bro fra lampe til lampe'};
export const KP_B_0V=['-X3','8','0 V til lampene','-H1 X2, og bro til -H3 X2',['B:X3:8','B:H1:X2','B:H3:X2']];

// Funksjonstest: hjelpere
export const lampG=r=>r.lamps.H1,lampY=r=>r.lamps.H2,lampR=r=>r.lamps.H3,hasR=()=>!!(MODS().B&&MODS().B.comps.some(c=>c.uid==='H3'));
export const S={
  rest:{n:'I hvile: pumpa står, og bare den røde stopplampen lyser',p:{},chk:r=>r.run?'Pumpa går før noen har trykket start. Sjekk at startknappen og selvholdet ikke får +24 V rett fra stoppknappen.':lampG(r)?'Driftslampen lyser før pumpa er startet. Lampen skal få spenning fra kontaktorens A1, etter start og selvhold.':hasR()&&!lampR(r)?'Stopplampen (rød, -H3) lyser ikke når pumpa står. Den skal få +24 V gjennom brytekontakten 21–22 på kontaktoren, via -X2 7.':null},
  start:(b='S2',lamp=1)=>({n:`Trykk ${b==='S2'?'start på bryterpanelet (-S2)':'start ved pumpa (-S4)'}: pumpa går${lamp?' og driftslampen lyser':''}`,p:{[b]:1},chk:r=>!r.run?`Pumpa starter ikke når ${NICE[b]} holdes inne. Følg strømveien fra +24 V gjennom stoppknappene og ${NICE[b]} til spolen A1.`:r.dir<0?'Pumpa går feil vei. L1 skal til U1, L2 til V1 og L3 til W1.':r.mode==='Y'?'Pumpa går i stjerne. Motoren er merket Δ 230 V / Y 400 V, så på 230 V IT må den kobles i trekant.':lamp&&!lampG(r)?'Driftslampen lyser ikke når pumpa går.':lamp&&hasR()&&lampR(r)?'Stopplampen lyser selv om pumpa går. Den skal gå gjennom 21–22 (NC) på kontaktoren, som åpner når kontaktoren trekker.':null}),
  hold:{n:'Slipp start: pumpa går videre',p:{},chk:r=>r.run?null:'Pumpa stopper når startknappen slippes. Selvholdet (13–14 på kontaktoren) må ligge i parallell med startknappene.'},
  stop:(b='S1')=>({n:`Trykk ${b==='S1'?'stopp på bryterpanelet (-S1)':'stopp ved pumpa (-S3)'}: pumpa stopper`,p:{[b]:1},chk:r=>r.run?`Pumpa stopper ikke når ${NICE[b]} trykkes. Stoppknappene (NC) må ligge i serie foran startknappene og selvholdet.`:lampG(r)?'Driftslampen lyser fortsatt etter stopp.':null}),
  es:{n:'Trykk nødstopp (-S0): pumpa stopper',p:{S0:1},chk:r=>r.run?'Pumpa stopper ikke når nødstoppen trykkes. Nødstoppen skal ligge først i serie: +24 V → -X2 1 → nødstoppen 11–12 → -X2 2 → motorvernets 95–96 → stoppknappen.':null},
  esRel:{n:'Nødstoppen vris ut igjen: pumpa står til noen trykker start',p:{},chk:r=>r.run?'Pumpa starter av seg selv når nødstoppen vris ut igjen. Selvholdet må ligge etter nødstoppen, så det faller ut ved nødstopp.':hasR()&&!lampR(r)?'Stopplampen lyser ikke etter nødstopp. Den skal lyse når kontaktoren er ute.':null},
  rel:{n:'Slipp stopp: pumpa står fortsatt',p:{},chk:r=>r.run?'Pumpa starter igjen når stoppknappen slippes. Selvholdet må ligge etter stoppknappene.':null}
};
