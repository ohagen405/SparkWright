// @ts-nocheck
// Del 6: PLS + frekvensomformer med analoge signaler
import './del5-pls'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from '../state';
import { FEED, XM, strip } from '../basis';
import { DUCTS, M_0, lampG, lampR, motor, panelP, w3 } from '../moduler';
import { nf } from './del3-dimensjonering';
import { FACT, PARS, VD1 } from './del4-frekvensomformer';
import { B_P, KP_PB, LC, PIN, PM, RG, plcHW } from './del5-pls';
import { ST } from '../lagring';
import { VF, vfdFaults } from '../frekvensomformer';
import { IOV, PROG } from '../pls/kjoring';
import { benchify } from '../skap';

// ---------- Del 6: PLS + frekvensomformer med analoge signaler ----------
export function cabPV(hm){const c=[
  FEED(374,1030),
  {uid:'F1',type:'fuse3',x:100,y:285,name:'-F1',nice:'automatsikringen (-F1)'},
  {uid:'F3',type:'fuse',x:290,y:285,name:'-F3',nice:'sikringen for styrestrømmen (-F3)'},
  {uid:'T1',type:'psu',x:460,y:295,name:'-T1',nice:'strømforsyningen (-T1)'},
  {uid:'K1',type:'plc',x:640,y:200,name:'-K1',nice:'PLS-en (-K1)'},
  {uid:'K11',type:'nxpf',x:1286,y:200,name:'-K1.1',nice:'I/O-forsyningsenheten (-K1.1, NX-PF0630)'},
  {uid:'K12',type:'nxad',x:1380,y:200,name:'-K1.2',nice:'den analoge inngangsenheten (-K1.2, NX-AD2204)'},
  {uid:'K13',type:'nxda',x:1474,y:200,name:'-K1.3',nice:'den analoge utgangsenheten (-K1.3, NX-DA2203)'},
  {uid:'U1',type:'vfd',x:700,y:600,name:'-U1',nice:'frekvensomformeren (-U1)'},
  {uid:'PE',type:'pebar',x:1300,y:700,name:'PE-skinne',nice:'PE-skinnen'},
  XM(560,1030),
  strip('X2',1040,1030,9,{name:'-W2',to:'bryterpanel +B1',num:1}),
  strip('X4',1530,1030,2,{name:'-W4',to:'transmitter -B1',num:1})];
  if(hm)c.push({uid:'HMI',type:'hmi',x:110,y:620,name:'-A3',nice:'HMI-panelet (-A3)'});
  return{name:'Styreskap',loc:'+A1',W:1750,H:1330,comps:c,label:'Styreskap +A1 – sett forfra',rails:[[328,88,1574],[1083,88,1574]],ducts:DUCTS(1750,[[140,45],[515,55],[960,50]])}}
export const PV_MAIN=[['W0:L1','F1:1','bk'],['W0:L2','F1:3','bn'],['W0:L3','F1:5','gy'],['W0:PE','PE:1','gg'],['F1:2','U1:L1','bk'],['F1:4','U1:L2','bn'],['F1:6','U1:L3','gy'],['U1:PE','PE:3','gg'],
  ['U1:U','X1:U1','bk'],['U1:V','X1:V1','bn'],['U1:W','X1:W1','gy'],['PE:2','X1:PE','gg'],['F1:2','F3:1','bk'],['F1:4','F3:3','bn'],['F3:2','T1:L','bk'],['F3:4','T1:N','bn']];
export const PV_PLC=w3([['T1:+24','K1:+.1'],['T1:0V','K1:-.1'],['K1:-.2','K1:COM'],['K1:COM','K1:0V0'],['K1:+.2','X2:3'],['T1:+24','X2:1'],['X2:2','K1:C0'],['X2:4','K1:I00'],['X2:5','K1:I02'],['X2:6','K1:I03'],['K1:Q01','X2:7'],['K1:Q02','X2:8'],['K1:0V0','X2:9']],'db');
export const PV_VFD=w3([['T1:+24','K11:IOV'],['T1:0V','K11:IOG'],['K13:I1+','U1:6'],['U1:7','T1:0V'],['K1:Q00','U1:2'],['K1:+.2','U1:10'],['U1:11','K1:I01']],'db');
export const PV_TX=w3([['T1:+24','X4:1'],['X4:2','K12:In1+'],['K12:In1-','T1:0V']],'db');
const NETS_PV1=[
 {k:['T1:+24','K11:IOV','U1:10'],col:['db'],d:'+24 V til IOV på I/O-forsyningsenheten -K1.1 og til reléets felles 10 på -U1'},
 {k:['T1:0V','K11:IOG','U1:7'],col:['db'],d:'0 V til IOG på -K1.1 og til omformerens 0 V (-U1 7): felles referanse for DI1 og retur for 4–20 mA'},
 {k:['K13:I1+','U1:6'],col:['db'],d:'analog utgang I1+ på -K1.3 til AI1 (-U1 6)'},
 {k:['K1:Q00','U1:2'],col:['db'],d:'utgang Q00 (Q_OmformerStart) til DI1 (-U1 2)'},
 {k:['U1:11','K1:I01'],col:['db'],d:'reléutgangen -U1 11 til inngang I01 (I_OmformerKlar)'}];
const NETS_PV2=[
 {k:['T1:+24','X4:1'],col:['db'],d:'+24 V til -X4 1 (transmitterens +)'},
 {k:['X4:2','K12:In1+'],col:['db'],d:'-X4 2 (transmitterens −) til In1+ på -K1.2'},
 {k:['K12:In1-','T1:0V'],col:['db'],d:'In1− på -K1.2 til 0 V, så strømsløyfen er sluttet'}];
const KP_PV0=[['-K1','+ / −, COM, 0V0','spenning og felles (ferdig koblet)','-T1',['A:K1:+.1','A:K1:-.1','A:K1:COM','A:K1:0V0']],['-K1','C0 (+V)','spenning til utgangene, gjennom nødstoppen','-X2 2',['A:K1:C0','A:X2:2']],
 ['-K1','I00, I02, I03','nødstopp OK, stopp og start (ferdig koblet)','-X2 4, 5, 6',['A:K1:I00','A:K1:I02','A:K1:I03']],['-K1','Q01, Q02','lampene (ferdig koblet)','-X2 7, 8',['A:K1:Q01','A:K1:Q02']]];
export const KP_PV1=[['-K1.1','IOV','+24 V inn: I/O-spenning til NX-enhetene','-T1 +24',['A:K11:IOV','A:T1:+24']],['-K1.1','IOG','0 V inn til NX-enhetene','-T1 0V',['A:K11:IOG','A:T1:0V']],
 ['-K1.3','I1+','analog ut 4–20 mA (AO_Fart)','-U1 6 (AI1)',['A:K13:I1+','A:U1:6']],['-U1','7','0 V: felles referanse, og retur for 4–20 mA','-T1 0V',['A:U1:7','A:T1:0V']],
 ['-K1','Q00','Q_OmformerStart','-U1 2 (DI1)',['A:K1:Q00','A:U1:2']],['-U1','10','reléets felles: +24 V','-K1 + (nedre)',['A:U1:10','A:K1:+.2']],['-U1','11','relé ut: omformeren er klar','-K1 I01 (I_OmformerKlar)',['A:U1:11','A:K1:I01']]];
const KP_PV2=[['-X4','1','+24 V til transmitteren (+)','-T1 +24',['A:X4:1','A:T1:+24']],['-X4','2','fra transmitteren (−), 4–20 mA','-K1.2 In1+',['A:X4:2','A:K12:In1+']],['-K1.2','In1−','retur til 0 V','-T1 0V',['A:K12:In1-','A:T1:0V']]];
export const IO_PV=[['I00','I_NodstoppOK','Nødstopp ikke trykket (-S0 21–22, NC)'],['I01','I_OmformerKlar','Omformeren -U1 er klar (relé 10–11, P-18 = 1)'],['I02','I_Stopp','Stopp -S1 (NC): 1 når knappen ikke er trykket'],['I03','I_Start','Start -S2 (NO)'],
 ['Q00','Q_OmformerStart','Start til omformeren, DI1 (-U1 2)'],['Q01','Q_LampeDrift','Grønn driftslampe -H1'],['Q02','Q_LampeStopp','Rød stopplampe -H3'],
 ['AI1','AI_Trykk','Trykk fra -B1: 0–8000 = 0–10 bar (4–20 mA)'],['AO1','AO_Fart','Fart til -U1: 0–8000 = 4–20 mA = P-02 til P-01']];
export const MV=(k,v='AO_Fart')=>({t:'MOV',v,k}),CMP=(op,k,v='AI_Trykk')=>({v,n:0,op,k});
const PV_START=RG([[LC('I_Start'),LC('Q_OmformerStart')],LC('I_Stopp'),LC('I_NodstoppOK'),LC('I_OmformerKlar')],{t:'OUT',v:'Q_OmformerStart'});
export const PV_LMP=[RG([LC('Q_OmformerStart')],{t:'OUT',v:'Q_LampeDrift'}),RG([LC('Q_OmformerStart',1)],{t:'OUT',v:'Q_LampeStopp'})];
const PROG_PV1=[PV_START,RG([LC('Q_OmformerStart')],MV(6000))].concat(PV_LMP);
const PROG_PV2=[PV_START,RG([LC('Q_OmformerStart'),CMP('<',2400)],MV(8000)),RG([LC('Q_OmformerStart'),CMP('>',3200)],MV(2400))].concat(PV_LMP);
export const PV_FAS={a:10,ch:'B',xi:1.5,x:1.5,w1:1.5,par:{1:50,2:20,3:5,4:5,7:230,8:5.8,9:50,10:0,12:0,13:1,14:101,16:3}};
export const PV_CF=(init,wish)=>({place:'Pumpestasjon med trykkstyring',pv:1,mot:{name:'Trykkøkningspumpe',kw:1.5,In:5.8,rpm:1430},drv:VD1,
  spec:{p01:50,p02:20,p03:5,p04:5,p12:0,p13:1},init,wish,fas:PV_FAS});
export const PV_DONE=Object.assign(FACT(VD1),PV_FAS.par);
// Diagnose for del 6
const pvRef=()=>{const p=ST().par;return[p[2],Math.max(p[1],p[2])]};
export function pvHz(r){const v=VF();if(!r||!r.di1||v.trip||r.aiF||!r.vpow)return 0;const[lo,hi]=pvRef();return lo+(hi-lo)*Math.max(0,Math.min(1,r.ai||0))}
function pvDA(r){const a=r.an||{};if(plcHW(r))return plcHW(r);
  if(!a.pf)return 'Den analoge utgangsenheten -K1.3 får ikke I/O-spenning. NX1P2 gir ikke I/O-spenning til NX-enhetene. Derfor sitter I/O-forsyningsenheten -K1.1 (NX-PF0630) først: IOV skal ha +24 V og IOG 0 V.';
  if(!a.daLoop)return 'Strømsløyfen fra den analoge utgangen er ikke sluttet. I1+ på -K1.3 skal til AI1 (-U1 6), og omformerens 0 V (-U1 7) skal til 0 V i skapet, så strømmen kommer tilbake til IOG.';return null}
function pvDI(r){if(plcHW(r))return plcHW(r);const p=r.plc;
  if(!PM().Q_OmformerStart){if(!PIN(r).I01)return 'Programmet starter ikke omformeren fordi I01 (I_OmformerKlar) er 0. Reléet på omformeren lukker 10–11 når den er klar: 10 skal ha +24 V, og 11 skal til I01.';
    if(!PIN(r).I03)return 'Startknappen gir ikke signal inn på I03.';return 'Programmet setter ikke Q_OmformerStart.'}
  if(!p.sup)return 'Utgangene på PLS-en har ikke spenning. C0 (+V) får +24 V gjennom nødstoppen (-X2 1 og 2).';
  if(!r.di1v)return 'Q00 (Q_OmformerStart) er på, men DI1 (-U1 2) får ikke +24 V. Koble Q00 til -U1 2.';
  if(!r.com)return 'DI1 får +24 V fra Q00, men omformeren har ikke felles 0 V med PLS-en. Et digitalt signal trenger en referanse: koble omformerens 0 V (-U1 7) til 0 V i skapet.';return null}
export function pvRun(r,ao){const v=VF();if(v.trip==='4-20F'||r.aiF)return 'Omformeren løste ut med <b>4-20F</b>: signalet på AI1 er under 3 mA. '+(pvDA(r)||'Sjekk at den analoge utgangen sender strøm.');
  const d=pvDI(r);if(d)return d;if(!r.vpow)return 'Omformeren har ikke spenning.';
  const hz=pvHz(r),[lo,hi]=pvRef(),want=lo+(hi-lo)*ao/8000;
  if(Math.abs(hz-want)>0.6){const a=pvDA(r);if(a)return a;const fm=ST().par[16]||0;
    if(fm<2||fm===7)return `Omformeren går på ${nf(Math.round(hz*10)/10)} Hz uansett hva PLS-en sender. P-16 står på ${PARS[15].code[fm]} (spenning), men DA2203 sender <b>strøm</b> (4–20 mA). Sett P-16 til t 4-20.`;
    if(fm===2)return `Farten blir feil: P-16 står på A 0-20 (0–20 mA). Da tolker omformeren 4 mA som 20 % i stedet for 0 %. DA2203 sender 4–20 mA, så P-16 skal være t 4-20.`;
    if(fm>=5)return 'Farten går feil vei: P-16 står på 20-4 mA (invertert). Sett P-16 til t 4-20.';
    return `Omformeren går på ${nf(Math.round(hz*10)/10)} Hz, men AO_Fart = ${ao} skal gi ${nf(Math.round(want*10)/10)} Hz.`}
  return null}
export function pvParF(){const p=ST().par;
  if(p[12]!==0)return `P-12 (kommandokilde) står på ${p[12]}: ${PARS[11].opt[p[12]]}. Omformeren skal styres fra PLS-en: start på DI1 og fart på AI1. Sett P-12 = 0.`;
  const fm=p[16]||0;if(fm!==3)return `P-16 (signalformat for AI1) står på ${PARS[15].code[fm]}: ${PARS[15].opt[fm]}. DA2203 sender 4–20 mA, så P-16 skal være <b>t 4-20</b>. Da løser omformeren ut med 4-20F hvis signalet blir borte (ledningsbrudd). P-16 er i den utvidede menyen: sett P-14 = 101 først.`;
  const F=vfdFaults().find(f=>['motor','start','speed','stop','run','over'].includes(f.st));return F?F.msg:null}
export function pvAD(r){const a=r.an||{};if(plcHW(r))return plcHW(r);
  if(!a.txPow)return 'Transmitteren -B1 får ikke spenning. -X4 1 (transmitterens +) skal ha +24 V.';
  if(a.adErr==='rev')return `Strømmen går feil vei gjennom inngangen: ${AIN()} viser under 0 og enheten melder brudd.`+' Transmitterens − (-X4 2) skal til <b>In1+</b>, og In1− skal til 0 V.';
  if(a.adErr)return 'Strømsløyfen til transmitteren er ikke sluttet, så inngangen ser 0 mA (brudd). Følg sløyfen: +24 V → -X4 1 → transmitteren → -X4 2 → In1+ på -K1.2 → In1− → 0 V.';return null}
export const AIN=()=>(IOV().find(x=>x[0]==='AI1')||[0,'AI_Trykk'])[1];
export const aoV=()=>(state.live.plc&&state.live.plc.a&&state.live.plc.a.AO_Fart)||0;
const movNoCmp=()=>PROG().some(rg=>rg.o&&rg.o.t==='MOV'&&rg.o.v==='AO_Fart'&&!rg.c.some(col=>col.some(e=>e.op)));
export const SPV={
 rest:{n:'I hvile: omformeren står, og den røde lampen lyser',p:{},chk:r=>plcHW(r)||(!PIN(r).I01?'I01 (I_OmformerKlar) er 0, men omformeren er klar. Reléet 10–11 lukker når omformeren er klar (P-18 = 1): 10 skal ha +24 V, og 11 skal til I01.':r.di1?'Omformeren har startsignal før noen har trykket start. DI1 (-U1 2) skal bare få +24 V fra Q00. Har du laget en bro fra -U1 1?':!lampR(r)?'Stopplampen lyser ikke.':null)},
 start:(ao,n)=>({n:n||`Trykk start (-S2): omformeren starter, AO_Fart = ${ao}`,p:{S2:1},chk:r=>pvRun(r,ao)||(!lampG(r)?'Driftslampen lyser ikke.':null)}),
 hold:{n:'Slipp start: omformeren går videre',p:{},chk:r=>r.di1?null:'Omformeren stopper når du slipper start. Programmet trenger selvhold.'},
 stop:{n:'Trykk stopp (-S1): omformeren stopper',p:{S1:1},chk:r=>r.di1?'Omformeren stopper ikke når stopp trykkes.':null},
 rel:{n:'Slipp stopp: omformeren står',p:{},chk:r=>r.di1?'Omformeren starter igjen når stopp slippes.':null},
 es:{n:'Trykk nødstopp (-S0): omformeren stopper',p:{S0:1},chk:r=>r.di1?'Omformeren stopper ikke ved nødstopp. Nødstoppen skal bryte C0 (+V), så Q00 og DI1 mister spenning.':null},
 esRel:{n:'Nødstoppen vris ut: omformeren står til noen trykker start',p:{},chk:r=>r.di1?'Omformeren starter av seg selv etter nødstopp. Ta med I_NodstoppOK (┤ ├) i serie på linjen for Q_OmformerStart.':null},
 trip:{n:'Omformeren løser ut (I.t-trP): PLS-en ser det og slipper startsignalet',p:{},vtrip:1,chk:r=>PIN(r).I01?'I01 (I_OmformerKlar) er fortsatt 1 selv om omformeren har løst ut. 11 skal til I01, og 10 skal ha +24 V.':PM().Q_OmformerStart?'Q_OmformerStart er fortsatt på selv om omformeren har løst ut. Ta med I_OmformerKlar (┤ ├) i serie på linjen for Q_OmformerStart.':null},
 reset:{n:'Feilen tilbakestilles: omformeren starter ikke av seg selv',p:{},vtrip:0,chk:r=>r.di1?'Omformeren starter av seg selv etter tilbakestilling. I_OmformerKlar skal bryte selvholdet.':null}};
const FN_PV1=[SPV.rest,SPV.start(6000,'Trykk start (-S2): omformeren går på 42,5 Hz (AO_Fart = 6000 = 75 %)'),SPV.hold,SPV.stop,SPV.rel,SPV.start(6000,'Start igjen'),SPV.es,SPV.esRel,SPV.start(6000,'Start igjen'),SPV.trip,SPV.reset];
const FN_PV2=[{n:'Trykket er 5,0 bar: AI_Trykk viser ca. 4000',p:{},bar:5,chk:r=>pvAD(r)||(Math.abs(r.an.ad-4000)>40?`AI_Trykk viser ${r.an.ad}, men 5 bar skal gi 4000.`:null)},
 {n:'Trykket er 1,0 bar: AI_Trykk viser ca. 800',p:{},bar:1,chk:r=>pvAD(r)||(Math.abs(r.an.ad-800)>40?`AI_Trykk viser ${r.an.ad}, men 1 bar skal gi 800.`:null)},
 {...SPV.start(8000,'Trykk start ved 1 bar: full fart (AO_Fart = 8000)'),bar:1},SPV.hold,
 {n:'Trykket stiger til 4,5 bar: farten går ned (AO_Fart = 2400)',p:{},bar:4.5,chk:r=>pvAD(r)||pvRun(r,2400)},SPV.stop,SPV.rel];
const FN_PV3=[{...SPV.rest,bar:1},
 {...SPV.start(8000,'Start ved 1 bar: full fart (AO_Fart = 8000)'),bar:1,chk:r=>!PM().Q_OmformerStart?pvDI(r):aoV()!==8000?`Ved 1 bar (AI_Trykk = 800) skal AO_Fart være 8000, men den er ${aoV()}. Lag en linje: Q_OmformerStart (┤ ├) og AI_Trykk &lt; 2400 i serie styrer MOVE 8000 → AO_Fart.`:pvRun(r,8000)},
 SPV.hold,
 {n:'Trykket stiger til 3,5 bar: farten er fortsatt full',p:{},bar:3.5,chk:r=>aoV()!==8000?(movNoCmp()?'AO_Fart blir overskrevet: en linje med MOVE til AO_Fart har ingen sammenligning, så den skriver hele tiden. Slett den, eller legg en sammenligning foran.':`Mellom 3 og 4 bar skal farten ikke endres. AO_Fart ble ${aoV()}. Bare under 3 bar (2400) og over 4 bar (3200) skal programmet skrive en ny fart.`):null},
 {n:'Trykket stiger til 4,5 bar: lav fart (AO_Fart = 2400)',p:{},bar:4.5,chk:r=>aoV()!==2400?(movNoCmp()?'AO_Fart blir overskrevet av en MOVE uten sammenligning.':`Over 4 bar (AI_Trykk &gt; 3200) skal AO_Fart være 2400, men den er ${aoV()}. Lag en linje: Q_OmformerStart (┤ ├) og AI_Trykk &gt; 3200 i serie styrer MOVE 2400 → AO_Fart.`):pvRun(r,2400)},
 {n:'Trykket faller til 3,5 bar: farten er fortsatt lav',p:{},bar:3.5,chk:r=>aoV()!==2400?`Mellom 3 og 4 bar skal farten ikke endres, men AO_Fart ble ${aoV()}. Det er dette som gir <b>hysterese</b>: pumpa skifter ikke fart hele tiden.`:null},
 {n:'Trykket faller til 2 bar: full fart igjen',p:{},bar:2,chk:r=>aoV()!==8000?`Under 3 bar skal AO_Fart være 8000 igjen, men den er ${aoV()}.`:pvRun(r,8000)},
 SPV.stop,SPV.rel,{...SPV.start(8000,'Start igjen ved 2 bar'),bar:2},SPV.es,SPV.esRel,{...SPV.start(8000,'Start igjen'),bar:2},SPV.trip,SPV.reset];
export const PVCO={A1:'<p>Styreskapet har fått tre <b>NX-enheter</b> til høyre for PLS-en. <b>-K1.1 NX-PF0630</b> gir I/O-spenning til enhetene: NX1P2 gjør ikke det selv. <b>-K1.2 NX-AD2204</b> er en analog inngang (4–20 mA), og <b>-K1.3 NX-DA2203</b> en analog utgang (4–20 mA).</p><p>Koble:</p><ul style="padding-left:20px"><li>+24 V og 0 V til IOV og IOG på -K1.1</li><li>I1+ på -K1.3 til AI1 (-U1 6), og omformerens 0 V (-U1 7) til 0 V i skapet</li><li>Q00 til DI1 (-U1 2): start</li><li>Reléet: +24 V til -U1 10, og 11 til I01: klar</li></ul>',
 A2:'<p>Trykktransmitteren -B1 er en <b>totråds 4–20 mA-transmitter</b>. Den får spenning gjennom selve strømsløyfen: +24 V → -X4 1 → transmitteren → -X4 2 → <b>In1+</b> på -K1.2 → gjennom 250 Ω i enheten → <b>In1−</b> → 0 V.</p><p>NX-AD2204 gjør 4–20 mA om til tallet 0–8000. Transmitteren måler 0–10 bar, så 5 bar blir 4000.</p>',
 ED:'<p><b>Analoge verdier i ladder:</b> en <b>sammenligning</b> (for eksempel AI_Trykk &lt; 2400) står der en kontakt står, og leder når sammenligningen er sann. <b>MOVE</b> står der spolen står, og skriver et tall til en variabel når linjen leder. Velg «Sammenlign» på en kontakt, eller «MOVE» som instruksjon på spolen.</p>'};
export const TASKS6=[
 {id:'v6a',emcN:['w1'],title:'Analog fart fra PLS-en',sub:'DA2203 4–20 mA til AI1, start på DI1 og P-16',reward:220,pv:1,
  vfd:PV_CF(FACT(VD1),['Start og stopp fra bryterpanelet, gjennom PLS-en (DI1)','Farten styres fra PLS-en med 4–20 mA på AI1','Pumpe: maks 50 Hz, min 20 Hz, 5 s rampe opp og ned','Omformeren melder «klar» til PLS-en med reléet 10–11']),
  plc:{io:IO_PV,mem:[],lock:1,fprog:PROG_PV1,an:1},
  mount:{A:['K11','K12','K13']},
  mods:{A:benchify(cabPV(),470),B:panelP(false),M:motor()},fw:{A:PV_MAIN.concat(PV_PLC),B:B_P,M:M_0},edit:['A'],nets:{A:NETS_PV1},kp:{A:KP_PV0.concat(KP_PV1),B:KP_PB},fasit:{A:PV_VFD},fn:FN_PV1,
  coach:{over0:'<p>Nå skal PLS-en styre <b>frekvensomformeren</b>. Startsignalet går fra en utgang til DI1, og farten sendes som et <b>analogt signal</b>: 4–20 mA fra en analog utgangsenhet til AI1.</p><p>Programmet er ferdig: det sender AO_Fart = 6000 (75 %) når pumpa går. Du kobler skapet og stiller parameterne.</p><p><b>Trykk på styreskapet for å gå inn i det.</b></p>',
   over:'<p>Koble skapet etter klemmeplanen. Trykk så på -U1 og still parameterne: motordata fra merkeskiltet, kundens ønsker, P-12 = 0 (klemmer) og <b>P-16 = t 4-20</b>. P-16 ligger i den utvidede menyen: sett P-14 = 101 først.</p>',Am:'<p>Trykk «Bygg det du har bestått». Da får du skapet med PLS montert og koblet. Kjøp NX-enhetene i «Butikk», så havner de på arbeidsbenken.</p><p>Klikk dem fast på skinnen rett til høyre for PLS-en, i rekkefølgen <b>-K1.1 (PF0630), -K1.2 (AD2204), -K1.3 (DA2203)</b>. De skal sitte helt inntil hverandre: bussen går gjennom kontaktene på sidene.</p>',A:PVCO.A1}},
 {id:'v6b',emcN:['w4'],title:'Trykktransmitter på analog inngang',sub:'4–20 mA-sløyfe til AD2204, skalering 0–8000',reward:220,pv:1,
  vfd:PV_CF(PV_DONE,['Trykket i røret måles med -B1 (0–10 bar, 4–20 mA, totråds)','Programmet holder trykket mellom 3 og 4 bar','Omformeren er ferdig stilt inn']),
  plc:{io:IO_PV,mem:[],lock:1,fprog:PROG_PV2,an:1},
  mods:{A:cabPV(),B:panelP(false),M:motor()},fw:{A:PV_MAIN.concat(PV_PLC,PV_VFD),B:B_P,M:M_0},edit:['A'],nets:{A:NETS_PV2},kp:{A:KP_PV2.concat(KP_PV0),B:KP_PB},fasit:{A:PV_TX},fn:FN_PV2,
  coach:{over:'<p>Pumpa skal holde <b>trykket</b> i røret. Trykktransmitteren -B1 sitter på røret og er koblet til -X4 med kabelen -W4. Du kobler strømsløyfen i skapet til den analoge inngangen -K1.2.</p><p>Programmet er ferdig: under 3 bar går pumpa for fullt, over 4 bar går den sakte. Se AI_Trykk og AO_Fart i I/O-listen under anlegget, og prøv forbruket i sidepanelet.</p>',A:PVCO.A2}},
 {id:'v6c',title:'Trykkstyring i ladder',sub:'Sammenligning og MOVE: full fart under 3 bar, lav over 4 bar',reward:250,pv:1,
  vfd:PV_CF(PV_DONE,['Under 3 bar: full fart (AO_Fart = 8000)','Over 4 bar: lav fart (AO_Fart = 2400, 30 %)','Mellom 3 og 4 bar: behold farten (hysterese)','Start, stopp, nødstopp og «omformer klar» som før']),
  plc:{io:IO_PV,mem:[],prog0:PROG_PV1,fprog:PROG_PV2,an:1},
  mods:{A:cabPV(),B:panelP(false),M:motor()},fw:{A:PV_MAIN.concat(PV_PLC,PV_VFD,PV_TX),B:B_P,M:M_0},edit:[],nets:{},kp:{A:KP_PV1.concat(KP_PV2),B:KP_PB},fn:FN_PV3,
  coach:{over:'<p>Alt er koblet. Nå skal du skrive <b>trykkstyringen</b> selv. Programmet fra den første oppgaven ligger inne, med en fast fart (MOVE 6000).</p><ul style="padding-left:20px"><li>3 bar = 2400 og 4 bar = 3200 (8000 = 10 bar)</li><li>Q_OmformerStart og AI_Trykk &lt; 2400 → MOVE 8000 til AO_Fart</li><li>Q_OmformerStart og AI_Trykk &gt; 3200 → MOVE 2400 til AO_Fart</li><li>Mellom 3 og 4 bar skriver ingen linje, så farten blir stående: det er <b>hysterese</b></li></ul><p>Husk å fjerne den faste MOVE 6000.</p>'+PVCO.ED}},
 {id:'v6fri',title:'Fri pumpestasjon',sub:'Sandkasse: PLS, omformer og trykktransmitter er koblet',sandbox:1,pv:1,
  vfd:PV_CF(PV_DONE,['Ingen krav: prøv deg fram','Prøv forbruket, ulike grenser og farter','Prøv P-16 og se hva som skjer']),
  plc:{io:IO_PV,mem:[['M_1','Intern'],['M_2','Intern'],['T_1','TON-timer'],['T_2','TON-timer']],prog0:PROG_PV2,an:1},
  mods:{A:cabPV(),B:panelP(false),M:motor()},fw:{A:PV_MAIN.concat(PV_PLC,PV_VFD,PV_TX),B:B_P,M:M_0},edit:[],nets:{},kp:{},fasit:{},
  coach:{over:'<p><b>Fri pumpestasjon</b>: alt er koblet. Endre programmet, parameterne og forbruket, og se hva som skjer. Det er ingen test.</p>'+PVCO.ED}}
];
