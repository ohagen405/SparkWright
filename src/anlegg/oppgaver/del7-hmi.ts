// @ts-nocheck
// Del 7: HMI, PLS og frekvensomformer
import './del6-pls-frekvensomformer'; // kjøres etter denne, som i den gamle enkeltfilen
import { M_0, motor, panelP, w3 } from '../moduler';
import { B_P, KP_PB, LC, PM, RG } from './del5-pls';
import { IO_PV, KP_PV1, MV, PVCO, PV_CF, PV_DONE, PV_LMP, PV_MAIN, PV_PLC, PV_VFD, SPV, aoV, cabPV, pvRun } from './del6-pls-frekvensomformer';
import { PROG } from '../pls/kjoring';
import { hmiMsg } from '../hmi';

// ---------- Del 7: HMI, PLS og frekvensomformer ----------
const IO_HM=IO_PV.filter(x=>x[0]!=='AI1');
const HV7=[['HMI_Start','b','Startknapp på HMI (1 mens den holdes inne)'],['HMI_Stopp','b','Stoppknapp på HMI (1 mens den holdes inne)'],['HMI_Fart','i','Fart i prosent fra HMI (0–100)']];
export const PV_HMI=w3([['T1:+24','HMI:+24'],['T1:0V','HMI:0V']],'db').concat([['K1:ETH','HMI:ETH','eth']]);
const NETS_H1=[{k:['T1:+24','HMI:+24'],col:['db'],d:'+24 V fra -T1 til HMI-en'},{k:['T1:0V','HMI:0V'],col:['db'],d:'0 V fra -T1 til HMI-en'},{k:['K1:ETH','HMI:ETH'],col:['eth'],d:'Ethernet-kabel fra PLS-en (ETH) til HMI-en (ETH)'}];
export const KP_H1=[['-A3','+24 / 0V','spenning til HMI-en','-T1',['A:HMI:+24','A:T1:+24','A:HMI:0V','A:T1:0V']],['-A3','ETH','Ethernet (lilla kabel)','-K1 ETH',['A:HMI:ETH','A:K1:ETH']]];
const PROG_H=[RG([[LC('I_Start'),LC('HMI_Start'),LC('Q_OmformerStart')],LC('I_Stopp'),LC('HMI_Stopp',1),LC('I_NodstoppOK'),LC('I_OmformerKlar')],{t:'OUT',v:'Q_OmformerStart'}),
  RG([LC('Q_OmformerStart')],{t:'MUL',s:'HMI_Fart',k:80,v:'AO_Fart'})].concat(PV_LMP);
const PROG_H0=[RG([[LC('I_Start'),LC('Q_OmformerStart')],LC('I_Stopp'),LC('I_NodstoppOK'),LC('I_OmformerKlar')],{t:'OUT',v:'Q_OmformerStart'}),RG([LC('Q_OmformerStart')],MV(6000))].concat(PV_LMP);
let HID=0;export const HO=(t,c,r,o)=>Object.assign({id:'f'+(++HID),t,c,r,w:1,h:1},o);
const SCR_H=[HO('txt',0,0,{text:'Pumpe P1',w:2}),HO('lamp',3,0,{text:'Pumpa går',tag:'Q_OmformerStart',col:'gr'}),HO('lamp',4,0,{text:'Omformerfeil',tag:'I_OmformerKlar',inv:true,col:'rd'}),HO('lamp',5,0,{text:'Nødstopp',tag:'I_NodstoppOK',inv:true,col:'rd'}),
  HO('btn',0,2,{text:'START',tag:'HMI_Start',col:'gr'}),HO('btn',1,2,{text:'STOPP',tag:'HMI_Stopp',col:'rd'}),HO('inp',3,2,{text:'Fart',tag:'HMI_Fart',min:0,max:100,unit:'%'}),HO('num',4,2,{text:'Til omformeren',tag:'AO_Fart',gain:0.0125,dec:0,unit:'%'})];
const NEED_H=[{t:'btn',tag:'HMI_Start',msg:'HMI-bildet mangler en <b>startknapp</b>: en knapp med tag HMI_Start.'},{t:'btn',tag:'HMI_Stopp',msg:'HMI-bildet mangler en <b>stoppknapp</b>: en knapp med tag HMI_Stopp.'},
  {t:'lamp',tag:'Q_OmformerStart',inv:false,msg:'HMI-bildet mangler en <b>lampe som viser at pumpa går</b>: en lampe med tag Q_OmformerStart.'},
  {t:'lamp',tag:'I_OmformerKlar',inv:true,msg:'HMI-bildet mangler en <b>alarm for omformerfeil</b>: en lampe med tag I_OmformerKlar som lyser når tagen er 0 (kryss av for «Lyser når tag er 0»).'},
  {t:'inp',tag:'HMI_Fart',min:0,max:100,msg:'HMI-bildet mangler <b>tallinntasting for farten</b>: tallinntasting med tag HMI_Fart.'}];
const usesNO=(v,out)=>PROG().some(rg=>rg.o&&rg.o.v===out&&rg.c.some(col=>col.some(e=>e.v===v&&!e.n&&!e.op)));
const mulOK=()=>PROG().some(rg=>rg.o&&rg.o.t==='MUL'&&rg.o.v==='AO_Fart'&&rg.o.s==='HMI_Fart'&&+rg.o.k===80);
const SHM={
 rest:{n:'I hvile: omformeren står',p:{},h:{HMI_Fart:50,HMI_Start:0,HMI_Stopp:0},chk:r=>hmiMsg(r)||(r.di1?'Omformeren har startsignal før noen har trykket start.':null)},
 hstart:(f)=>({n:`Trykk START på HMI-en med fart ${f} %: omformeren går, AO_Fart = ${f*80}`,p:{},h:{HMI_Fart:f,HMI_Start:1},chk:r=>!PM().Q_OmformerStart?(PM().HMI_Start?(usesNO('HMI_Stopp','Q_OmformerStart')?'Omformeren starter ikke. HMI_Stopp er <b>0</b> når ingen trykker, så en sluttekontakt ┤ ├ med HMI_Stopp bryter linjen hele tiden. Bruk HMI_Stopp som <b>brytekontakt ┤/├</b>.':'HMI_Start er 1, men programmet setter ikke Q_OmformerStart. Legg HMI_Start (┤ ├) i parallell med I_Start.'):'HMI-knappen kommer ikke fram til PLS-en.'):aoV()!==f*80?`AO_Fart er ${aoV()}, men ${f} % skal gi ${f*80}. 100 % = 8000, så AO_Fart = HMI_Fart × 80. Bruk MUL: Fra HMI_Fart, ganger med 80, Til AO_Fart.`:pvRun(r,f*80)}),
 hrel:{n:'Slipp START på HMI-en: omformeren går videre',p:{},h:{HMI_Start:0},chk:r=>r.di1?null:'Omformeren stopper når du slipper START på HMI-en. Selvholdet må holde Q_OmformerStart.'},
 hfart:{n:'Endre farten til 100 % mens pumpa går',p:{},h:{HMI_Fart:100},chk:r=>aoV()!==8000?`AO_Fart er ${aoV()}, men 100 % skal gi 8000. Farten må regnes om hele tiden mens pumpa går.`:pvRun(r,8000)},
 hstop:{n:'Trykk STOPP på HMI-en: omformeren stopper',p:{},h:{HMI_Stopp:1},chk:r=>r.di1?(usesNO('HMI_Stopp','Q_OmformerStart')?'Omformeren stopper ikke. HMI_Stopp er <b>1</b> mens knappen holdes inne (det er ikke en brytekontakt som stoppknappen på panelet). Bruk HMI_Stopp som <b>brytekontakt ┤/├</b> i serie.':'Omformeren stopper ikke når STOPP trykkes på HMI-en. Legg HMI_Stopp som brytekontakt (┤/├) i serie på linjen for Q_OmformerStart.'):null},
 hstopRel:{n:'Slipp STOPP på HMI-en: omformeren står',p:{},h:{HMI_Stopp:0},chk:r=>r.di1?'Omformeren starter igjen når STOPP på HMI-en slippes.':null},
 pstart:{n:'Start fra bryterpanelet (-S2) virker fortsatt',p:{S2:1},chk:r=>r.di1?null:'Startknappen på bryterpanelet skal fortsatt virke. Behold I_Start i parallell med HMI_Start.'},
 pstop:{n:'Stopp fra HMI-en stopper også når pumpa er startet lokalt',p:{},h:{HMI_Stopp:1},chk:r=>r.di1?'Omformeren stopper ikke.':null}};
const FN_H=[SHM.rest,SHM.hstart(50),SHM.hrel,SHM.hfart,SHM.hstop,SHM.hstopRel,SHM.pstart,SPV.hold,SHM.pstop,SHM.hstopRel,{...SHM.hstart(60),n:'Start fra HMI-en igjen med 60 %'},{...SHM.hrel},SPV.es,SPV.esRel,{...SHM.hstart(60),n:'Start igjen'},SHM.hrel,SPV.trip,SPV.reset];
const FN_H1=[SHM.rest,SHM.hstart(50),SHM.hrel,SHM.hfart,SHM.hstop,SHM.hstopRel];
export const HCO={ED:'<p><b>HMI-editoren</b> ligger under anlegget. Trykk «Rediger skjermbildet», trykk på en tom rute og velg objekt. Hvert objekt kobles til en <b>tag</b>: en variabel i PLS-en.</p>',
 LAD:'<p><b>MUL</b> står der spolen står: den ganger en verdi med et tall og skriver svaret til en variabel. 100 % fra HMI-en × 80 = 8000 til den analoge utgangen.</p>'};
export const TASKS7=[
 {id:'h7a',emcN:['eth'],title:'Koble HMI-en',sub:'24 V, Ethernet og IP-adresser i samme nett',reward:220,pv:1,hmi:{lock:1,screen:SCR_H,ip0:{ip:'192.168.0.10',mask:'255.255.255.0',plc:'192.168.0.1'}},
  vfd:PV_CF(PV_DONE,['Pumpa skal startes, stoppes og få fart fra HMI-en -A3','HMI-en og PLS-en snakker sammen over Ethernet','PLS-en har IP-adressen 192.168.250.1']),
  plc:{io:IO_HM,hv:HV7,mem:[],lock:1,fprog:PROG_H,an:1},
  mods:{A:cabPV(1),B:panelP(false),M:motor()},fw:{A:PV_MAIN.concat(PV_PLC,PV_VFD),B:B_P,M:M_0},edit:['A'],nets:{A:NETS_H1},kp:{A:KP_H1.concat(KP_PV1),B:KP_PB},fasit:{A:PV_HMI},fn:FN_H1,fasIP:1,
  coach:{over0:'<p>Anlegget har fått et <b>HMI-panel</b> (-A3) i skapdøra: en berøringsskjerm der operatøren starter, stopper og ser hva som skjer. HMI-en snakker med PLS-en over <b>Ethernet</b>.</p><p>PLS-programmet og HMI-bildet er ferdige. Du kobler HMI-en og setter IP-adressene.</p><p><b>Trykk på styreskapet for å gå inn i det.</b></p>',
   over:'<p>Koble 24 V og Ethernet til HMI-en. Trykk så på HMI-en (i skapet eller på oversikten) og sett IP-adressen. PLS-en er på <b>192.168.250.1</b> med nettmaske 255.255.255.0.</p><p>Når HMI-en viser «FORBINDELSE OK», kan du prøve START, STOPP og farten på HMI-bildet under anlegget.</p>',
   A:'<p>Koble <b>+24 V og 0 V</b> fra -T1 til HMI-en. Velg den <b>lilla Ethernet-kabelen</b> i fargevelgeren og koble ETH på HMI-en til ETH på PLS-en (øverst til høyre på -K1).</p>'}},
 {id:'h7b',title:'Lag HMI-bildet',sub:'Knapper, lamper, alarm og tallinntasting koblet til tags',reward:240,pv:1,hmi:{screen0:[HO('txt',0,0,{text:'Pumpe P1',w:2})],need:NEED_H},
  vfd:PV_CF(PV_DONE,['START- og STOPP-knapp på HMI-en','Lampe som viser at pumpa går','Alarm som lyser ved omformerfeil','Operatøren skriver inn farten i prosent (0–100 %)']),
  plc:{io:IO_HM,hv:HV7,mem:[],lock:1,fprog:PROG_H,an:1},
  mods:{A:cabPV(1),B:panelP(false),M:motor()},fw:{A:PV_MAIN.concat(PV_PLC,PV_VFD,PV_HMI),B:B_P,M:M_0},edit:[],nets:{},kp:{A:KP_H1,B:KP_PB},fn:FN_H,hscr:SCR_H,
  coach:{over:'<p>HMI-en er koblet, og PLS-programmet er ferdig. Nå skal du lage <b>skjermbildet</b> som operatøren bruker.</p><ul style="padding-left:20px"><li>Knapp <b>START</b> med tag HMI_Start</li><li>Knapp <b>STOPP</b> med tag HMI_Stopp</li><li>Lampe med tag Q_OmformerStart: pumpa går</li><li>Alarmlampe med tag I_OmformerKlar som lyser når tagen er 0</li><li>Tallinntasting med tag HMI_Fart, begrenset til 0–100 %</li></ul>'+HCO.ED}},
 {id:'h7c',title:'Program for HMI-styring',sub:'HMI-knapper i ladder, stopp som brytekontakt og MUL for farten',reward:260,pv:1,hmi:{lock:1,screen:SCR_H},
  vfd:PV_CF(PV_DONE,['Start og stopp fra både HMI-en og bryterpanelet','Fart i prosent fra HMI-en (0–100 %) til omformeren','Nødstopp og omformerfeil stopper pumpa, og den starter ikke av seg selv']),
  plc:{io:IO_HM,hv:HV7,mem:[],prog0:PROG_H0,fprog:PROG_H,an:1},
  mods:{A:cabPV(1),B:panelP(false),M:motor()},fw:{A:PV_MAIN.concat(PV_PLC,PV_VFD,PV_HMI),B:B_P,M:M_0},edit:[],nets:{},kp:{A:KP_H1,B:KP_PB},fn:FN_H,
  coach:{over:'<p>HMI-bildet er ferdig, men PLS-programmet bruker ikke HMI-en ennå. Bygg om programmet:</p><ul style="padding-left:20px"><li><b>HMI_Start</b> i parallell med I_Start</li><li><b>HMI_Stopp</b> i serie. Den er 1 mens knappen holdes inne, så den skal være en <b>brytekontakt ┤/├</b></li><li>Farten: MUL fra HMI_Fart, ganger med 80, til AO_Fart</li></ul>'+HCO.LAD+PVCO.ED}},
 {id:'h7fri',title:'Fritt HMI-anlegg',sub:'Sandkasse: lag ditt eget HMI-bilde og program',sandbox:1,pv:1,hmi:{screen0:SCR_H},
  vfd:PV_CF(PV_DONE,['Ingen krav: prøv deg fram']),plc:{io:IO_HM,hv:HV7.concat([['HMI_Valg','b','Fri bryter fra HMI'],['HMI_Tall','i','Fritt tall fra HMI']]),mem:[['M_1','Intern'],['M_2','Intern'],['T_1','TON-timer']],prog0:PROG_H,an:1},
  mods:{A:cabPV(1),B:panelP(false),M:motor()},fw:{A:PV_MAIN.concat(PV_PLC,PV_VFD,PV_HMI),B:B_P,M:M_0},edit:[],nets:{},kp:{},fasit:{},
  coach:{over:'<p><b>Fritt HMI-anlegg</b>: alt er koblet. Endre HMI-bildet og programmet som du vil. Det er ingen test.</p>'+HCO.ED}}];
