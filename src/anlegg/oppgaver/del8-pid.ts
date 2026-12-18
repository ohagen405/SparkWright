// @ts-nocheck
// Del 8: PID-regulering av nivå
import './del7-hmi'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from '../state';
import { esc } from '../basis';
import { M_0, motor, panelP } from '../moduler';
import { TASKS2 } from './del2';
import { TASKS3, nf } from './del3-dimensjonering';
import { TASKS4, VD1 } from './del4-frekvensomformer';
import { B_P, KP_PB, LC, PM, RG, TASKS5 } from './del5-pls';
import { IO_PV, PV_DONE, PV_FAS, PV_LMP, PV_MAIN, PV_PLC, PV_TX, PV_VFD, TASKS6, aoV, cabPV, pvAD, pvRun } from './del6-pls-frekvensomformer';
import { HCO, HO, KP_H1, PV_HMI, TASKS7 } from './del7-hmi';
import { PROG } from '../pls/kjoring';
import { hmiMsg } from '../hmi';

// ---------- Del 8: PID-regulering av nivå ----------
const IO_N=IO_PV.map(x=>x[0]==='AI1'?['AI1','AI_Nivaa','Nivå i tanken fra -B1: 0–8000 = 0–100 % (4–20 mA)']:x);
const HV8=[['HMI_Start','b','Startknapp på HMI (1 mens den holdes inne)'],['HMI_Stopp','b','Stoppknapp på HMI (1 mens den holdes inne)'],['HMI_Auto','b','Bryter på HMI: 1 = auto (PID), 0 = manuell'],
  ['HMI_SP','i','Settpunkt for nivået i prosent (0–100)'],['HMI_ManFart','i','Manuell fart i prosent (0–100)']];
const IV8=[['SP_Nivaa','Settpunkt skalert til 0–8000, samme skala som AI_Nivaa']];
const N_START=RG([[LC('I_Start'),LC('HMI_Start'),LC('Q_OmformerStart')],LC('I_Stopp'),LC('HMI_Stopp',1),LC('I_NodstoppOK'),LC('I_OmformerKlar')],{t:'OUT',v:'Q_OmformerStart'});
const N_MAN=RG([LC('Q_OmformerStart'),LC('HMI_Auto',1)],{t:'MUL',s:'HMI_ManFart',k:80,v:'AO_Fart'});
const N_SP=RG([LC('Q_OmformerStart')],{t:'MUL',s:'HMI_SP',k:80,v:'SP_Nivaa'});
const N_PID=(kp,ti)=>RG([LC('Q_OmformerStart'),LC('HMI_Auto')],{t:'PID',pv:'AI_Nivaa',sp:'SP_Nivaa',v:'AO_Fart',kp,ti,td:0});
const PROG_N0=[N_START,N_MAN].concat(PV_LMP),PROG_NP=[N_START,N_MAN,N_SP,N_PID(2,0)].concat(PV_LMP),PROG_N=[N_START,N_MAN,N_SP,N_PID(2,20)].concat(PV_LMP);
const N_PLC=(o)=>Object.assign({io:IO_N,hv:HV8,iv:IV8,mem:[],an:1,pid:1,aiEng:x=>nf(Math.round(x/8)/10)+' %'},o);
const SCR_N=[HO('txt',0,0,{text:'Tank T1 – nivå',w:3}),HO('lamp',3,0,{text:'Pumpa går',tag:'Q_OmformerStart',col:'gr'}),HO('lamp',4,0,{text:'Omformerfeil',tag:'I_OmformerKlar',inv:true,col:'rd'}),HO('lamp',5,0,{text:'Nødstopp',tag:'I_NodstoppOK',inv:true,col:'rd'}),
  HO('tank',0,1,{text:'Nivå',tag:'AI_Nivaa',max:8000,h:2}),HO('trend',1,1,{text:'Nivå (gul), settpunkt (blå), pådrag (rød)',tags:['AI_Nivaa','SP_Nivaa','AO_Fart'],max:8000,w:4,h:2}),
  HO('num',5,1,{text:'Nivå',tag:'AI_Nivaa',gain:0.0125,dec:1,unit:'%'}),HO('inp',5,2,{text:'Settpunkt',tag:'HMI_SP',min:0,max:100,unit:'%'}),
  HO('btn',0,3,{text:'START',tag:'HMI_Start',col:'gr'}),HO('btn',1,3,{text:'STOPP',tag:'HMI_Stopp',col:'rd'}),HO('sw',2,3,{text:'Auto',tag:'HMI_Auto'}),
  HO('inp',3,3,{text:'Manuell fart',tag:'HMI_ManFart',min:0,max:100,unit:'%'}),HO('num',4,3,{text:'Pådrag',tag:'AO_Fart',gain:0.0125,dec:0,unit:'%'})];
const NEED_N=[{t:'btn',tag:'HMI_Start',msg:'HMI-bildet mangler en <b>startknapp</b> med tag HMI_Start.'},{t:'btn',tag:'HMI_Stopp',msg:'HMI-bildet mangler en <b>stoppknapp</b> med tag HMI_Stopp.'},
  {t:'sw',tag:'HMI_Auto',msg:'HMI-bildet mangler en <b>bryter for auto/manuell</b>: bryter (av/på) med tag HMI_Auto.'},
  {t:'inp',tag:'HMI_SP',min:0,max:100,msg:'HMI-bildet mangler <b>tallinntasting for settpunktet</b>: tallinntasting med tag HMI_SP, 0–100 %.'},
  {t:'inp',tag:'HMI_ManFart',min:0,max:100,msg:'HMI-bildet mangler <b>tallinntasting for manuell fart</b>: tallinntasting med tag HMI_ManFart, 0–100 %.'},
  {t:'num',tag:'AI_Nivaa',gain:0.0125,msg:'HMI-bildet mangler en <b>tallvisning av nivået</b>: tallvisning med tag AI_Nivaa.'},
  {t:'trend',tags:['AI_Nivaa','SP_Nivaa'],msg:'HMI-bildet mangler en <b>trend</b> som viser både nivået (AI_Nivaa) og settpunktet (SP_Nivaa). Da ser operatøren hvordan reguleringen oppfører seg.'}];
const pidRg=()=>PROG().find(rg=>rg.o&&rg.o.t==='PID'&&rg.o.v==='AO_Fart');
function pidDiag(){const rg=pidRg();
  if(!rg)return PROG().some(rg=>rg.o&&rg.o.t==='PID')?'PID-blokken skal skrive pådraget til <b>AO_Fart</b> (Til).':'Programmet har ingen PID-blokk. Lag en linje med Q_OmformerStart og HMI_Auto (┤ ├) i serie, og velg instruksjonen <b>PID</b> på spolen: PV = AI_Nivaa, SP = SP_Nivaa, Til = AO_Fart.';
  const o=rg.o;if(o.pv!=='AI_Nivaa')return `PV (måling) på PID-blokken er ${esc(o.pv||'tom')}. PV er det vi måler: <b>AI_Nivaa</b>.`;
  if(o.sp==='HMI_SP')return 'SP på PID-blokken er HMI_SP. Men HMI_SP er i prosent (0–100), mens AI_Nivaa er 0–8000. Da tror regulatoren at settpunktet er nesten tomt. Skaler først: MUL fra HMI_SP, ganger med 80, til <b>SP_Nivaa</b>, og bruk SP_Nivaa som SP.';
  if(o.sp!=='SP_Nivaa')return `SP (settpunkt) på PID-blokken skal være <b>SP_Nivaa</b>, ikke ${esc(o.sp||'tom')}.`;
  if(!PROG().some(r=>r.o&&r.o.t==='MUL'&&r.o.v==='SP_Nivaa'&&r.o.s==='HMI_SP'&&+r.o.k===80))return 'SP_Nivaa blir ikke regnet ut. Lag en linje: Q_OmformerStart (┤ ├) → MUL fra HMI_SP, ganger med 80, til SP_Nivaa. 50 % × 80 = 4000.';
  if(!rg.c.some(col=>col.length===1&&col[0].v==='HMI_Auto'&&!col[0].n&&!col[0].op))return 'PID-linjen skal bare være aktiv i auto. Legg <b>HMI_Auto (┤ ├)</b> i serie foran PID-blokken. Ellers kjemper PID-en og den manuelle farten om AO_Fart.';
  if(!rg.c.some(col=>col.length===1&&col[0].v==='Q_OmformerStart'&&!col[0].n))return 'PID-linjen skal bare regne når pumpa går. Legg Q_OmformerStart (┤ ├) i serie foran PID-blokken.';
  return null}
const pct=x=>nf(Math.round(x*10)/10)+' %';
function tkEval(m,sp,o){const kp=+pidRg().o.kp||0,ti=+pidRg().o.ti||0;
  if(m.rng>2)return `Nivået svinger opp og ned (${pct(m.rng)} mellom topp og bunn det siste halve minuttet). Regulatoren er for hissig: <b>senk Kp</b> eller <b>øk Ti</b>. Se på trenden på HMI-en.`;
  if(o&&o.min!=null&&m.min<o.min)return `Nivået falt helt ned til ${pct(m.min)} da uttaket økte. Regulatoren er for treg: øk Kp, eller senk Ti litt.`;
  if(Math.abs(m.end-sp)>2)return m.end<sp?`Nivået ble ${pct(m.end)}, men skal være ${sp} ± 2 %. `+(ti<=0?'Med Ti = 0 er regulatoren bare P, og da blir det alltid et <b>varig avvik</b>. Sett Ti, for eksempel 20 s.':`Regulatoren er for treg til å nå settpunktet i tide (Kp ${nf(kp)}, Ti ${nf(ti)} s). Senk Ti, eller øk Kp.`):`Nivået ble ${pct(m.end)}, men skal være ${sp} ± 2 %.`;
  if(o&&o.over!=null&&m.max-sp>o.over)return `Nivået gikk opp til ${pct(m.max)}: ${pct(m.max-sp)} over settpunktet. Kunden tåler høyst ${o.over} %. <b>Senk Kp</b> eller <b>øk Ti</b>, så regulatoren blir roligere.`;
  return null}
const SN={
 rest:{n:'I hvile: pumpa står',p:{},h:{HMI_Start:0,HMI_Stopp:0,HMI_Auto:0,HMI_ManFart:0,HMI_SP:50},chk:r=>hmiMsg(r)||(r.di1?'Omformeren har startsignal før noen har trykket start.':null)},
 lv:x=>({n:`Nivået er ${x} %: AI_Nivaa viser ca. ${x*80}`,p:{},lvl:x,chk:r=>pvAD(r)||(Math.abs(r.an.ad-x*80)>40?`AI_Nivaa viser ${r.an.ad}, men ${x} % skal gi ${x*80}.`:null)}),
 man:f=>({n:`Manuell drift: START på HMI-en med manuell fart ${f} %`,p:{},h:{HMI_Auto:0,HMI_ManFart:f,HMI_Start:1},chk:r=>hmiMsg(r)||(!PM().Q_OmformerStart?'Pumpa starter ikke fra HMI-en.':aoV()!==f*80?`I manuell drift skal AO_Fart være HMI_ManFart × 80 = ${f*80}, men den er ${aoV()}.`:pvRun(r,f*80))}),
 auto:(sp,l)=>({n:`Auto med settpunkt ${sp} %: START på HMI-en (nivået er ${l} %)`,p:{},lvl:l,flow:.5,h:{HMI_Auto:1,HMI_SP:sp,HMI_Start:1},chk:r=>hmiMsg(r)||(!PM().Q_OmformerStart?'Pumpa starter ikke fra HMI-en.':pidDiag())}),
 rel:{n:'Slipp START: pumpa går videre',p:{},h:{HMI_Start:0},chk:r=>r.di1?null:'Pumpa stopper når START slippes.'},
 stop:{n:'STOPP på HMI-en: pumpa stopper',p:{},h:{HMI_Stopp:1},chk:r=>r.di1?'Pumpa stopper ikke.':null},
 stopRel:{n:'Slipp STOPP: pumpa står',p:{},h:{HMI_Stopp:0},chk:r=>r.di1?'Pumpa starter igjen når STOPP slippes.':null}};
const FN_N1=[SN.lv(50),SN.lv(25),SN.rest,SN.man(60),SN.rel,{...SN.man(30),h:{HMI_ManFart:30},n:'Endre manuell fart til 30 % mens pumpa går'},SN.stop,SN.stopRel,SN.auto(50,30),SN.rel,
 {n:'Auto i 2 minutter: PID-en holder nivået på 50 %',run:120,p:{},chk:(r,m)=>tkEval(m,50),say:m=>`Auto i 2 minutter: nivået holdes på ${pct(m.end)}`},SN.stop,SN.stopRel];
const FN_N2=[SN.rest,SN.man(50),SN.rel,SN.stop,SN.stopRel,SN.auto(60,30),SN.rel,
 {n:'Auto i 2 minutter med settpunkt 60 %',run:120,p:{},chk:(r,m)=>tkEval(m,60),say:m=>`Auto i 2 minutter: nivået holdes på ${pct(m.end)}`},SN.stop,SN.stopRel];
const pOnly=()=>{const o=pidRg().o;return +o.kp!==2||+o.ti!==0?`Kunden vil først prøve en ren <b>P-regulator</b>: Kp = 2 og Ti = 0 (av). PID-blokken har Kp ${nf(+o.kp||0)} og Ti ${nf(+o.ti||0)}.`:null};
const FN_N3=[SN.rest,SN.man(50),SN.rel,SN.stop,SN.stopRel,SN.auto(50,30),SN.rel,
 {n:'P-regulator, settpunkt 50 %: nivået blir stabilt',run:90,p:{},chk:(r,m)=>pidDiag()||pOnly()||(m.rng>2?'Nivået svinger. Med Kp = 2 skal det bli rolig.':m.end>49.5||m.end<30?`Nivået ble ${pct(m.end)}.`:null),say:m=>`P-regulator: nivået ble stabilt på ${pct(m.end)}, ${pct(50-m.end)} under settpunktet (varig avvik)`},
 {n:'Settpunkt 70 %',run:90,p:{},h:{HMI_SP:70},chk:(r,m)=>m.rng>2?'Nivået svinger.':m.end>69.5?`Nivået ble ${pct(m.end)}.`:null,say:m=>`Settpunkt 70 %: nivået ble ${pct(m.end)}, ${pct(70-m.end)} under. En P-regulator trenger et avvik for å gi pådrag`},
 SN.stop,SN.stopRel];
const FN_N4=[SN.rest,SN.auto(50,30),SN.rel,
 {n:'PI-regulator, settpunkt 50 %: innen ± 2 % og maks 5 % oversving',run:120,p:{},chk:(r,m)=>pidDiag()||tkEval(m,50,{over:5}),say:m=>`Settpunkt 50 %: nivået ble ${pct(m.end)}, høyeste ${pct(m.max)}`},
 {n:'Settpunkt 70 %: innen ± 2 % og maks 5 % oversving',run:120,p:{},h:{HMI_SP:70},chk:(r,m)=>tkEval(m,70,{over:5}),say:m=>`Settpunkt 70 %: nivået ble ${pct(m.end)}, høyeste ${pct(m.max)}`},
 {n:'Forstyrrelse: uttaket øker fra 50 % til 70 %',run:120,p:{},flow:.7,chk:(r,m)=>tkEval(m,70,{min:58}),say:m=>`Uttaket økte: nivået falt til ${pct(m.min)} og kom tilbake til ${pct(m.end)}`},
 {n:'Manuell drift: bryteren til manuell gir fast fart',p:{},h:{HMI_Auto:0,HMI_ManFart:40},chk:r=>aoV()!==3200?`I manuell drift skal AO_Fart være HMI_ManFart × 80 = 3200, men den er ${aoV()}.`:null},
 SN.stop,SN.stopRel];
const TK_CF=(wish)=>({place:'Tank med nivåregulering',pv:1,mot:{name:'Fyllepumpe',kw:1.5,In:5.8,rpm:1430},drv:VD1,spec:{p01:50,p02:20,p03:5,p04:5,p12:0,p13:1},init:PV_DONE,wish,fas:PV_FAS});
const NETS_N2=[{k:['T1:+24','X4:1'],col:['db'],d:'+24 V til -X4 1 (nivåtransmitterens +)'},{k:['X4:2','K12:In1+'],col:['db'],d:'-X4 2 (transmitterens −) til In1+ på -K1.2'},{k:['K12:In1-','T1:0V'],col:['db'],d:'In1− på -K1.2 til 0 V, så strømsløyfen er sluttet'}];
const KP_N2=[['-X4','1','+24 V til nivåtransmitteren (+)','-T1 +24',['A:X4:1','A:T1:+24']],['-X4','2','fra transmitteren (−), 4–20 mA','-K1.2 In1+',['A:X4:2','A:K12:In1+']],['-K1.2','In1−','retur til 0 V','-T1 0V',['A:K12:In1-','A:T1:0V']]];
const NCO={PID:'<p><b>PID-blokken</b> står der spolen står. Den sammenligner <b>PV</b> (målingen, AI_Nivaa) med <b>SP</b> (settpunktet, SP_Nivaa) og regner ut <b>pådraget</b> til AO_Fart. Avviket e = SP − PV.</p><ul style="padding-left:20px"><li><b>Kp</b> (P-leddet): pådraget er Kp × avviket. Stor Kp gir rask, men urolig regulering.</li><li><b>Ti</b> (I-leddet): skyver pådraget sakte så lenge det er avvik, og fjerner det varige avviket. Liten Ti gir sterkt I-ledd. Ti = 0 betyr av.</li><li><b>Td</b> (D-leddet): brukes sjelden på nivå. La det stå på 0.</li></ul>',
 TR:'<p>Følg med på <b>trenden</b> på HMI-en under testen: gul er nivået, blå settpunktet og rød pådraget.</p>'};
const TASKS8=[
 {id:'n8a',emcN:['w4'],title:'Nivåtransmitter og manuell drift',sub:'4–20 mA fra tanken, HMI i manuell og auto',reward:240,pv:1,tank:1,hmi:{lock:1,screen:SCR_N,trend:1},
  vfd:TK_CF(['Pumpa fyller tanken T1, og uttaket går ut gjennom ventilen -V1','Nivået måles med -B1 (0–100 %, 4–20 mA, totråds)','Operatøren styrer fra HMI-en: manuell fart eller auto med settpunkt','PLS-programmet og HMI-bildet er ferdige']),
  plc:N_PLC({lock:1,fprog:PROG_N}),
  mods:{A:cabPV(1),B:panelP(false),M:motor()},fw:{A:PV_MAIN.concat(PV_PLC,PV_VFD,PV_HMI),B:B_P,M:M_0},edit:['A'],nets:{A:NETS_N2},kp:{A:KP_N2.concat(KP_H1),B:KP_PB},fasit:{A:PV_TX},fn:FN_N1,
  coach:{over0:'<p>Pumpa fyller nå en <b>tank</b>. Vannet renner ut gjennom ventilen -V1, og nivået måles med en <b>nivåtransmitter</b> (-B1) på toppen av tanken.</p><p>Målet i denne delen er å holde nivået på et <b>settpunkt</b> med en <b>PID-regulator</b> i PLS-en, styrt og overvåket fra HMI-en.</p><p>Først kobler du transmitteren. <b>Trykk på styreskapet for å gå inn i det.</b></p>',
   over:'<p>Når transmitteren er koblet, viser HMI-en nivået. Prøv selv:</p><ul style="padding-left:20px"><li>Bryteren <b>Auto</b> av: skriv en manuell fart og trykk START</li><li>Bryteren <b>Auto</b> på: skriv et settpunkt, så styrer PID-en farten</li><li>Endre uttaket i sidepanelet og se hva som skjer</li></ul>'+NCO.TR,
   A:'<p>Nivåtransmitteren -B1 er en <b>totråds 4–20 mA-transmitter</b>, akkurat som trykktransmitteren i del 6: +24 V → -X4 1 → transmitteren → -X4 2 → <b>In1+</b> på -K1.2 → <b>In1−</b> → 0 V.</p><p>0 % = 4 mA = 0 og 100 % = 20 mA = 8000. Så 50 % blir 4000.</p>'}},
 {id:'n8b',title:'HMI-bilde for nivåregulering',sub:'Settpunkt, auto/manuell, nivå i prosent og trend',reward:250,pv:1,tank:1,hmi:{screen0:[HO('txt',0,0,{text:'Tank T1 – nivå',w:3})],need:NEED_N,trend:1},
  vfd:TK_CF(['START og STOPP på HMI-en','Bryter for auto (PID) og manuell','Operatøren skriver inn settpunkt og manuell fart i prosent','Nivået vises i prosent, og en trend viser nivå og settpunkt']),
  plc:N_PLC({lock:1,fprog:PROG_N}),
  mods:{A:cabPV(1),B:panelP(false),M:motor()},fw:{A:PV_MAIN.concat(PV_PLC,PV_VFD,PV_HMI,PV_TX),B:B_P,M:M_0},edit:[],nets:{},kp:{A:KP_H1.concat(KP_N2),B:KP_PB},fn:FN_N2,hscr:SCR_N,
  coach:{over:'<p>Alt er koblet, og PLS-programmet med PID-regulatoren er ferdig. Lag <b>skjermbildet</b> som operatøren bruker:</p><ul style="padding-left:20px"><li>Knapper START (HMI_Start) og STOPP (HMI_Stopp)</li><li>Bryter for auto/manuell (HMI_Auto)</li><li>Tallinntasting for settpunkt (HMI_SP) og manuell fart (HMI_ManFart), 0–100 %</li><li>Tallvisning av nivået (AI_Nivaa) i prosent: <b>Faktor 0,0125</b> gjør 0–8000 om til 0–100</li><li><b>Trend</b> med AI_Nivaa og SP_Nivaa</li></ul><p>Tank-objektet er frivillig, men fint å ha.</p>'+HCO.ED}},
 {id:'n8c',title:'P-regulator',sub:'Skaler settpunktet og sett inn PID-blokken med bare P',reward:260,pv:1,tank:1,hmi:{lock:1,screen:SCR_N,trend:1},
  vfd:TK_CF(['Nivået skal holdes på settpunktet fra HMI-en','Kunden vil først prøve en ren P-regulator: Kp = 2, Ti = 0','Manuell drift virker som før']),
  plc:N_PLC({prog0:PROG_N0,fprog:PROG_NP}),
  mods:{A:cabPV(1),B:panelP(false),M:motor()},fw:{A:PV_MAIN.concat(PV_PLC,PV_VFD,PV_HMI,PV_TX),B:B_P,M:M_0},edit:[],nets:{},kp:{A:KP_H1.concat(KP_N2),B:KP_PB},fn:FN_N3,
  coach:{over:'<p>Programmet har start/stopp og manuell drift, men ingen regulator. Lag to nye linjer:</p><ol style="padding-left:20px"><li>Q_OmformerStart (┤ ├) → <b>MUL</b> fra HMI_SP, ganger med 80, til <b>SP_Nivaa</b>. Settpunktet må ha samme skala som målingen (0–8000).</li><li>Q_OmformerStart og HMI_Auto (┤ ├) i serie → <b>PID</b>: PV = AI_Nivaa, SP = SP_Nivaa, Til = AO_Fart, <b>Kp = 2, Ti = 0</b>.</li></ol><p>Legg merke til hvor nivået legger seg i testen.</p>'+NCO.PID+NCO.TR}},
 {id:'n8d',title:'PI-regulator og innstilling',sub:'Fjern det varige avviket og still inn Kp og Ti',reward:280,pv:1,tank:1,hmi:{lock:1,screen:SCR_N,trend:1},
  vfd:TK_CF(['Nivået skal holdes innen ± 2 % av settpunktet','Høyst 5 % oversving når settpunktet endres','Nivået skal holde seg når uttaket øker','Velg Kp og Ti selv']),
  plc:N_PLC({prog0:PROG_NP,fprog:PROG_N}),
  mods:{A:cabPV(1),B:panelP(false),M:motor()},fw:{A:PV_MAIN.concat(PV_PLC,PV_VFD,PV_HMI,PV_TX),B:B_P,M:M_0},edit:[],nets:{},kp:{A:KP_H1.concat(KP_N2),B:KP_PB},fn:FN_N4,
  coach:{over:'<p>P-regulatoren ga et <b>varig avvik</b>: pumpa trenger et pådrag for å holde nivået, og en P-regulator gir bare pådrag når det er avvik.</p><p>Slå på <b>I-leddet</b> med Ti på PID-blokken, og still inn Kp og Ti så nivået blir raskt og rolig. Prøv i auto med HMI-en og se på trenden før du kjører testen.</p><ul style="padding-left:20px"><li>Svinger nivået? Senk Kp eller øk Ti.</li><li>For tregt? Øk Kp eller senk Ti.</li></ul>'+NCO.PID}},
 {id:'n8fri',title:'Fri tankregulering',sub:'Sandkasse: prøv PID-innstillinger, HMI-bilde og uttak',sandbox:1,pv:1,tank:1,hmi:{screen0:SCR_N,trend:1},
  vfd:TK_CF(['Ingen krav: prøv deg fram','Prøv store og små Kp og Ti, og se trenden','Prøv å øke uttaket mens PID-en regulerer']),
  plc:N_PLC({mem:[['M_1','Intern'],['T_1','TON-timer']],prog0:PROG_N}),
  mods:{A:cabPV(1),B:panelP(false),M:motor()},fw:{A:PV_MAIN.concat(PV_PLC,PV_VFD,PV_HMI,PV_TX),B:B_P,M:M_0},edit:[],nets:{},kp:{},fasit:{},
  coach:{over:'<p><b>Fri tankregulering</b>: alt er koblet. Endre PID-innstillingene, programmet og HMI-bildet, og se hva som skjer på trenden. Det er ingen test.</p>'+NCO.PID}}];
state.PART=2;export const TL=()=>state.PART===8?TASKS8:state.PART===7?TASKS7:state.PART===6?TASKS6:state.PART===5?TASKS5:state.PART===4?TASKS4:state.PART===3?TASKS3:TASKS2;
export const OVR={A:{x:240,y:170,w:360,h:560},B:{x:800,y:270,w:380,h:290},C:{x:1190,y:250,w:220,h:160},M:{x:1150,y:470,w:430,h:260}};
