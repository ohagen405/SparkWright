// @ts-nocheck
// Del 5: PLS (Omron NX1P2-9B24DT1)
import './del4-frekvensomformer'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from '../state';
import { A_BASE, A_MOT, M_0, cabP, lampG, lampR, motor, panelP, w3 } from '../moduler';
import { PROG } from '../pls/kjoring';
import { benchify } from '../skap';

// ---------- Del 5: PLS (Omron NX1P2-9B24DT1) ----------
const W_PPWR=w3([['T1:+24','K1:+.1'],['T1:0V','K1:-.1'],['K1:-.2','K1:COM'],['K1:COM','K1:0V0'],['K1:+.2','X2:3'],['K1:+.2','F2:97'],['T1:+24','X2:1'],['X2:2','F2:95'],['F2:96','K1:C0']],'db');
const W_PIO=w3([['X2:4','K1:I00'],['F2:98','K1:I01'],['X2:5','K1:I02'],['X2:6','K1:I03'],['K1:Q01','X2:7'],['K1:Q02','X2:8'],['Q1:A2','X2:9']],'db');
const W_PQ1=w3([['K1:Q00','Q1:A1']],'db');
const W_PREV=w3([['X2:10','K1:I04'],['K1:Q00','Q2:21'],['Q2:22','Q1:A1'],['K1:Q03','Q1:21'],['Q1:22','Q2:A1'],['Q2:A2','K1:0V0']],'db').concat([['Q1:1','Q2:5','bk'],['Q1:3','Q2:3','bn'],['Q1:5','Q2:1','gy'],['Q2:2','Q1:2','bk'],['Q2:4','Q1:4','bn'],['Q2:6','Q1:6','gy']]);
export const B_P=w3([['X3:1','S0:11'],['S0:12','X3:2'],['X3:3','S0:21'],['S0:21','S1:11'],['S1:11','S2:13'],['S0:22','X3:4'],['S1:12','X3:5'],['S2:14','X3:6'],['X3:7','H1:X1'],['X3:8','H3:X1'],['X3:9','H1:X2'],['H1:X2','H3:X2']],'db');
const B_PREV=w3([['S2:13','S3:13'],['S3:14','X3:10']],'db');
const NETS_PA=[
 {k:['T1:+24','K1:+.1','K1:+.2','X2:1','X2:3','F2:97'],col:['db'],d:'+24 V fra -T1 til PLS-ens +, og videre til -X2 1 (nødstoppkjeden), -X2 3 (knappene) og motorvernets 97'},
 {k:['T1:0V','K1:-.1','K1:-.2','K1:COM','K1:0V0','Q1:A2','X2:9'],col:['db'],d:'0 V til PLS-ens −, COM (inngangene), 0V0 (utgangene) og -X2 9 (lampene)'},
 {k:['X2:2','F2:95'],col:['db'],d:'tilbake fra nødstoppen (-X2 2) til motorvernets 95'},
 {k:['F2:96','K1:C0'],col:['db'],d:'motorvernets 96 til C0 (+V): all spenning til utgangene går gjennom nødstoppen og motorvernet'},
 {k:['X2:4','K1:I00'],col:['db'],d:'nødstoppens signalkontakt (-X2 4) til inngang 00'},
 {k:['F2:98','K1:I01'],col:['db'],d:'motorvernets 98 til inngang 01'},
 {k:['X2:5','K1:I02'],col:['db'],d:'stoppknappen (-X2 5) til inngang 02'},
 {k:['X2:6','K1:I03'],col:['db'],d:'startknappen (-X2 6) til inngang 03'},
 {k:['K1:Q00','Q1:A1'],col:['db'],d:'utgang 00 til spolen A1 på kontaktoren'},
 {k:['K1:Q01','X2:7'],col:['db'],d:'utgang 01 til -X2 7 (driftslampen)'},
 {k:['K1:Q02','X2:8'],col:['db'],d:'utgang 02 til -X2 8 (stopplampen)'}];
const KP_PA=[['-K1','+ / −','24 V DC til PLS-en','-T1 +24 og 0V',['A:K1:+.1','A:T1:+24','A:K1:-.1','A:T1:0V']],
 ['-K1','COM','felles for inngangene (PNP: til 0 V)','-K1 − (nedre)',['A:K1:COM','A:K1:-.2']],
 ['-K1','0V0','0 V til utgangskretsen','-K1 COM',['A:K1:0V0','A:K1:COM']],
 ['-X2','1','+24 V ut til nødstoppen 11','-T1 +24',['A:X2:1','A:T1:+24']],
 ['-X2','2','tilbake fra nødstoppen 12','-F2 95',['A:X2:2','A:F2:95']],
 ['-K1','C0 (+V)','spenning til utgangene, etter nødstopp og motorvern','-F2 96',['A:K1:C0','A:F2:96']],
 ['-X2','3','+24 V ut til knappene','-K1 + (nedre)',['A:X2:3','A:K1:+.2']],
 ['-F2','97','+24 V inn på feilkontakten','-K1 + (nedre)',['A:F2:97','A:K1:+.2']],
 ['-K1','I00','I_NodstoppOK','-X2 4',['A:K1:I00','A:X2:4']],
 ['-K1','I01','I_MotorvernFeil','-F2 98',['A:K1:I01','A:F2:98']],
 ['-K1','I02','I_Stopp','-X2 5',['A:K1:I02','A:X2:5']],
 ['-K1','I03','I_Start','-X2 6',['A:K1:I03','A:X2:6']],
 ['-K1','Q00','Q_Pumpe','-Q1 A1',['A:K1:Q00','A:Q1:A1']],
 ['-K1','Q01','Q_LampeDrift','-X2 7',['A:K1:Q01','A:X2:7']],
 ['-K1','Q02','Q_LampeStopp','-X2 8',['A:K1:Q02','A:X2:8']],
 ['-X2','9','0 V til lampene','-Q1 A2',['A:X2:9','A:Q1:A2']]];
export const KP_PB=[['-X3','1–2','nødstoppkjeden','-S0 11–12',['B:X3:1','B:S0:11','B:X3:2','B:S0:12']],['-X3','3','+24 V til knappene','-S0 21, bro til -S1 11 og -S2 13',['B:X3:3','B:S0:21','B:S1:11','B:S2:13']],
 ['-X3','4','signal fra nødstoppen (I00)','-S0 22',['B:X3:4','B:S0:22']],['-X3','5','stopp (I02)','-S1 12',['B:X3:5','B:S1:12']],['-X3','6','start (I03)','-S2 14',['B:X3:6','B:S2:14']],
 ['-X3','7','driftslampen (Q01)','-H1 X1',['B:X3:7','B:H1:X1']],['-X3','8','stopplampen (Q02)','-H3 X1',['B:X3:8','B:H3:X1']],['-X3','9','0 V til lampene','-H1 X2, bro til -H3 X2',['B:X3:9','B:H1:X2','B:H3:X2']]];
const IO_P=[['I00','I_NodstoppOK','Nødstopp ikke trykket (-S0 21–22, NC)'],['I01','I_MotorvernFeil','Motorvern -F2 har løst ut (97–98, NO)'],['I02','I_Stopp','Stopp -S1 (NC): 1 når knappen ikke er trykket'],['I03','I_Start','Start -S2 (NO)'],
 ['Q00','Q_Pumpe','Kontaktor -Q1, pumpe'],['Q01','Q_LampeDrift','Grønn driftslampe -H1'],['Q02','Q_LampeStopp','Rød stopplampe -H3']];
const IO_PR=[['I00','I_NodstoppOK','Nødstopp ikke trykket (-S0 21–22, NC)'],['I01','I_MotorvernFeil','Motorvern -F2 har løst ut (97–98, NO)'],['I02','I_Stopp','Stopp -S1 (NC): 1 når knappen ikke er trykket'],['I03','I_StartFram','Start fram -S2 (NO)'],['I04','I_StartRevers','Start revers -S3 (NO)'],
 ['Q00','Q_PumpeFram','Kontaktor fram -Q1'],['Q01','Q_LampeDrift','Grønn driftslampe -H1'],['Q02','Q_LampeStopp','Rød stopplampe -H3'],['Q03','Q_PumpeRevers','Kontaktor revers -Q2']];
export const LC=(v,n)=>({v,n:n?1:0}),RG=(cols,o)=>({c:cols.map(col=>Array.isArray(col)?col:[col]),o});
const PROG1=[RG([[LC('I_Start'),LC('Q_Pumpe')],LC('I_Stopp'),LC('I_NodstoppOK'),LC('I_MotorvernFeil',1)],{t:'OUT',v:'Q_Pumpe'}),RG([LC('Q_Pumpe')],{t:'OUT',v:'Q_LampeDrift'}),RG([LC('Q_Pumpe',1)],{t:'OUT',v:'Q_LampeStopp'})];
const PROG_TON=[RG([[LC('I_Start'),LC('M_Start')],LC('I_Stopp'),LC('I_NodstoppOK'),LC('I_MotorvernFeil',1)],{t:'OUT',v:'M_Start'}),RG([LC('M_Start')],{t:'TON',v:'T_Varsel',pt:3}),RG([LC('M_Start'),LC('T_Varsel')],{t:'OUT',v:'Q_Pumpe'}),RG([LC('M_Start')],{t:'OUT',v:'Q_LampeDrift'}),RG([LC('M_Start',1)],{t:'OUT',v:'Q_LampeStopp'})];
const PROG_REV=[RG([[LC('I_StartFram'),LC('Q_PumpeFram')],LC('I_Stopp'),LC('I_NodstoppOK'),LC('I_MotorvernFeil',1),LC('Q_PumpeRevers',1)],{t:'OUT',v:'Q_PumpeFram'}),
 RG([[LC('I_StartRevers'),LC('Q_PumpeRevers')],LC('I_Stopp'),LC('I_NodstoppOK'),LC('I_MotorvernFeil',1),LC('Q_PumpeFram',1)],{t:'OUT',v:'Q_PumpeRevers'}),
 RG([[LC('Q_PumpeFram'),LC('Q_PumpeRevers')]],{t:'OUT',v:'Q_LampeDrift'}),RG([LC('Q_PumpeFram',1),LC('Q_PumpeRevers',1)],{t:'OUT',v:'Q_LampeStopp'})];
// Funksjonstest for PLS-oppgavene
export const PM=()=>(state.live.plc&&state.live.plc.m)||{},PIN=r=>(r.plc&&r.plc.inp)||{};
export function plcHW(r){const p=r.plc;if(!p||!p.pow)return 'PLS-en -K1 har ikke spenning. + skal ha +24 V og − skal ha 0 V fra strømforsyningen -T1.';if(!p.com0)return 'Inngangene på PLS-en virker ikke: COM er ikke koblet til 0 V. Knappene gir +24 V inn (PNP), så COM skal ligge på 0 V.';return null}
const usesNC=(v,out)=>PROG().some(rg=>rg.o&&rg.o.v===out&&rg.c.some(col=>col.some(e=>e.v===v&&e.n)));
function whyOff(r,out,qa,ia,iv,what){const h=plcHW(r);if(h)return h;const p=r.plc,i=PIN(r);
  if(ia&&!i[ia])return `${what} gir ikke signal inn på PLS-en: inngang ${ia} (${iv}) er 0 når knappen holdes inne. Følg ledningen fra knappen via -X3 og -X2 til ${ia} på -K1, og sjekk at knappen får +24 V.`;
  if(!i.I02)return 'Inngang I02 (I_Stopp) er 0 selv om stoppknappen ikke er trykket. Stoppknappen er en brytekontakt (NC) og skal gi +24 V inn når den ikke er trykket.';
  if(!i.I00)return 'Inngang I00 (I_NodstoppOK) er 0. Nødstoppens andre kontakt (21–22) skal gi +24 V inn når nødstoppen ikke er trykket.';
  if(!PM()[out]){if(usesNC('I_Stopp',out))return `Programmet setter ikke ${out}. I_Stopp er 1 når stoppknappen <b>ikke</b> er trykket, fordi knappen er en brytekontakt (NC). Derfor skal I_Stopp stå som <b>sluttekontakt ┤ ├</b> i programmet.`;
    if(usesNC('I_NodstoppOK',out))return `Programmet setter ikke ${out}. I_NodstoppOK er 1 når alt er i orden, så den skal stå som sluttekontakt ┤ ├.`;
    return `Inngangen kommer fram, men programmet setter ikke ${out}. Sjekk linjen for ${out}: ${iv} (┤ ├) i serie med I_Stopp (┤ ├), I_NodstoppOK (┤ ├) og I_MotorvernFeil (┤/├).`}
  if(!p.sup)return 'Programmet setter utgangen, men utgangene har ikke spenning. C0 (+V) skal få +24 V gjennom nødstoppen (-X2 1 og 2) og motorvernets 95–96, og 0V0 skal til 0 V.';
  return `Utgang ${qa} (${out}) er på, men kontaktoren trekker ikke. Følg ledningen fra ${qa} på -K1 til spolen A1, og fra A2 til 0 V.`}
function lampMsg(r,qa,v,name,hint){if(plcHW(r))return plcHW(r);if(!PM()[v])return hint;if(!r.plc.sup)return 'Utgangene på PLS-en har ikke spenning. C0 (+V) skal få +24 V gjennom nødstoppen og motorvernets 95–96, og 0V0 skal til 0 V.';
  return `Utgang ${qa} (${v}) er på, men ${name} lyser ikke. Følg ledningen fra ${qa} via -X2 og -X3 til X1 på lampen, og fra X2 på lampen til 0 V.`}
const SP={
 rest:(pv='Q_Pumpe')=>({n:'I hvile: pumpa står, og den røde stopplampen lyser',p:{},chk:r=>plcHW(r)||(r.run?`Pumpa går før noen har trykket start. Sjekk linjen for ${pv}: startknappen skal stå som sluttekontakt (┤ ├).`:lampG(r)?'Driftslampen lyser selv om pumpa står.':!lampR(r)?lampMsg(r,'Q02','Q_LampeStopp','stopplampen -H3',`Stopplampen lyser ikke. Q_LampeStopp skal være 1 når pumpa står: bruk ${pv} som brytekontakt (┤/├) på linjen for Q_LampeStopp.`):null)}),
 start:{n:'Trykk start (-S2): pumpa går, grønn lampe lyser og rød slukker',p:{S2:1},chk:r=>!r.run?whyOff(r,'Q_Pumpe','Q00','I03','I_Start','Startknappen -S2'):r.dir<0?'Pumpa går feil vei.':!lampG(r)?lampMsg(r,'Q01','Q_LampeDrift','driftslampen -H1','Driftslampen lyser ikke. Lag en linje der Q_Pumpe (┤ ├) styrer Q_LampeDrift.'):lampR(r)?'Stopplampen lyser selv om pumpa går. Bruk Q_Pumpe som brytekontakt (┤/├) på linjen for Q_LampeStopp.':null},
 hold:(v='Q_Pumpe',st='I_Start')=>({n:'Slipp start: pumpa går videre',p:{},chk:r=>r.run?null:`Pumpa stopper når du slipper start. Programmet trenger <b>selvhold</b>: legg ${v} som sluttekontakt (┤ ├) i parallell med ${st}.`}),
 stop:{n:'Trykk stopp (-S1): pumpa stopper',p:{S1:1},chk:r=>r.run?'Pumpa stopper ikke når stopp trykkes. I_Stopp (┤ ├) må stå i serie etter parallellen med start og selvhold, så den bryter begge.':lampG(r)?'Driftslampen lyser fortsatt etter stopp.':null},
 rel:{n:'Slipp stopp: pumpa står fortsatt',p:{},chk:r=>r.run?'Pumpa starter igjen når stopp slippes. Selvholdet skal stå i parallell med startknappen, ikke rundt I_Stopp.':null},
 es:{n:'Trykk nødstopp (-S0): pumpa stopper',p:{S0:1},chk:r=>r.run?'Pumpa stopper ikke når nødstoppen trykkes. Nødstoppen skal bryte spenningen til utgangene i maskinvaren: +24 V → -X2 1 → nødstoppen 11–12 → -X2 2 → motorvernets 95–96 → C0 (+V) på PLS-en.':null},
 esRel:(v='Q_Pumpe')=>({n:'Nødstoppen vris ut igjen: pumpa står til noen trykker start',p:{},chk:r=>r.run?`Pumpa starter av seg selv når nødstoppen vris ut. Nødstoppen bryter utgangene i maskinvaren, men programmet husker fortsatt at ${v} er på. Ta med I_NodstoppOK (┤ ├) i serie på linjen for ${v}, så selvholdet faller ut.`:!lampR(r)?'Stopplampen lyser ikke etter nødstopp.':null}),
 trip:{n:'Overlast: motorvernet løser ut, og pumpa stopper',p:{},trip:true,chk:r=>r.run?'Pumpa går videre når motorvernet løser ut. 95–96 skal ligge i serie før C0 (+V), så utgangene mister spenning.':!PIN(r).I01?'PLS-en ser ikke at motorvernet har løst ut. 97 skal ha +24 V, og 98 skal til inngang I01 (I_MotorvernFeil).':null},
 tripRel:(v='Q_Pumpe')=>({n:'Motorvernet slås inn igjen: pumpa starter ikke av seg selv',p:{},trip:false,chk:r=>r.run?`Pumpa starter av seg selv når motorvernet slås inn igjen. Ta med I_MotorvernFeil som brytekontakt (┤/├) i serie på linjen for ${v}, så selvholdet faller ut ved overlast.`:null})};
const FN_P=[SP.rest(),SP.start,SP.hold(),SP.stop,SP.rel,SP.start,SP.es,SP.esRel(),SP.start,SP.trip,SP.tripRel(),SP.start,SP.stop];
const tv=()=>state.live.plc&&state.live.plc.t&&state.live.plc.t.T_Varsel;
const FN_TON=[SP.rest('M_Start'),
 {n:'Trykk start: grønn lampe varsler, pumpa står',p:{S2:1},chk:r=>plcHW(r)||(r.run?'Pumpa starter med en gang. Den skal vente 3 sekunder mens driftslampen varsler. Bruk TON-timeren T_Varsel, og la Q_Pumpe styres av M_Start og T_Varsel.':!PM().M_Start?(PIN(r).I03?'Programmet setter ikke M_Start når du trykker start. Linjen for M_Start: I_Start (┤ ├) i parallell med M_Start, i serie med I_Stopp, I_NodstoppOK og /I_MotorvernFeil.':whyOff(r,'M_Start','Q00','I03','I_Start','Startknappen -S2')):!lampG(r)?lampMsg(r,'Q01','Q_LampeDrift','driftslampen -H1','Driftslampen lyser ikke under startvarselet. La M_Start (┤ ├) styre Q_LampeDrift.'):lampR(r)?'Stopplampen lyser fortsatt etter start. Bruk M_Start som brytekontakt (┤/├) på linjen for Q_LampeStopp.':null)},
 {n:'Slipp start: varselet fortsetter',p:{},chk:r=>!PM().M_Start?'Startvarselet stopper når du slipper start. M_Start trenger selvhold: M_Start (┤ ├) i parallell med I_Start.':r.run?'Pumpa starter før tiden er ute.':null},
 {n:'Etter 2 sekunder: pumpa står fortsatt',p:{},wait:2,chk:r=>r.run?'Pumpa starter for tidlig. Startvarselet skal vare 3 sekunder (PT = 3 s).':null},
 {n:'Etter 3 sekunder: pumpa starter',p:{},wait:1.2,chk:r=>r.run?null:!tv()?'Timeren T_Varsel finnes ikke i programmet. Lag en linje der M_Start (┤ ├) styrer TON-timeren T_Varsel med PT = 3 s.':!tv().q?'Timeren T_Varsel er ikke ferdig etter 3 sekunder. Sjekk at PT er 3 s, og at M_Start styrer timeren.':!PM().Q_Pumpe?'T_Varsel er ferdig, men Q_Pumpe blir ikke satt. Lag en linje der M_Start (┤ ├) og T_Varsel (┤ ├) i serie styrer Q_Pumpe.':whyOff(r,'Q_Pumpe','Q00',null,'','')},
 {...SP.stop,chk:r=>r.run?'Pumpa stopper ikke når stopp trykkes. I_Stopp (┤ ├) skal bryte M_Start.':lampG(r)?'Driftslampen lyser fortsatt etter stopp.':tv()&&tv().q?'Timeren er fortsatt ferdig etter stopp. La M_Start styre timeren, så den nullstilles når M_Start faller.':null},
 SP.rel,
 {n:'Trykk start, og så stopp før tiden er ute',p:{S2:1},chk:r=>r.run?'Pumpa starter med en gang.':null},
 {n:'Stopp under varselet: pumpa skal ikke starte',p:{S1:1},wait:3.5,chk:r=>r.run?'Pumpa starter selv om stopp ble trykket under varselet. Timeren må nullstilles: la M_Start styre timeren, og la I_Stopp bryte M_Start.':null},
 SP.rel,{n:'Trykk start igjen og vent 3 sekunder: pumpa går',p:{S2:1},wait:3.2,chk:r=>r.run?null:'Pumpa starter ikke etter 3 sekunder.'},SP.es,SP.esRel('M_Start')];
const FN_REV=[SP.rest('Q_PumpeFram'),
 {n:'Trykk fram (-S2): pumpa går fram',p:{S2:1},chk:r=>!r.run?whyOff(r,'Q_PumpeFram','Q00','I03','I_StartFram','Startknappen fram -S2'):r.dir<0?'Pumpa går revers når du trykker fram. I_StartFram skal styre Q_PumpeFram.':!lampG(r)?lampMsg(r,'Q01','Q_LampeDrift','driftslampen -H1','Driftslampen lyser ikke. Q_LampeDrift skal være 1 når Q_PumpeFram eller Q_PumpeRevers er på (parallell).'):null},
 SP.hold('Q_PumpeFram','I_StartFram'),
 {n:'Trykk revers (-S3) mens pumpa går fram: ingenting skal skje',p:{S3:1},chk:r=>PM().Q_PumpeRevers?'Programmet slår på Q_PumpeRevers mens pumpa går fram. Forriglingen i skapet (21–22 på kontaktorene) hindrer kortslutning, men programmet skal også ha forrigling: legg Q_PumpeFram som brytekontakt (┤/├) i serie på linjen for Q_PumpeRevers, og Q_PumpeRevers som brytekontakt på linjen for Q_PumpeFram.':!r.run||r.dir<0?'Pumpa skal fortsette fram når du trykker revers.':null},
 {...SP.rel,n:'Slipp revers: pumpa går fortsatt fram',chk:r=>!r.run||r.dir<0?'Pumpa skal fortsette fram.':null},SP.stop,SP.rel,
 {n:'Trykk revers (-S3): pumpa går revers',p:{S3:1},chk:r=>!r.run?whyOff(r,'Q_PumpeRevers','Q03','I04','I_StartRevers','Startknappen revers -S3'):r.dir>0?'Pumpa går fram når du trykker revers. I_StartRevers skal styre Q_PumpeRevers.':!lampG(r)?'Driftslampen lyser ikke når pumpa går revers. Legg Q_PumpeRevers i parallell med Q_PumpeFram på linjen for Q_LampeDrift.':lampR(r)?'Stopplampen lyser selv om pumpa går revers. Q_LampeStopp skal ha både Q_PumpeFram og Q_PumpeRevers som brytekontakter i serie.':null},
 SP.hold('Q_PumpeRevers','I_StartRevers'),
 {n:'Trykk fram mens pumpa går revers: ingenting skal skje',p:{S2:1},chk:r=>PM().Q_PumpeFram?'Programmet slår på Q_PumpeFram mens pumpa går revers. Legg Q_PumpeRevers som brytekontakt (┤/├) i serie på linjen for Q_PumpeFram.':!r.run||r.dir>0?'Pumpa skal fortsette revers når du trykker fram.':null},
 SP.stop,SP.rel,{...SP.start,n:'Trykk fram igjen: pumpa går fram',chk:r=>!r.run||r.dir<0?'Pumpa starter ikke fram igjen etter stopp.':null},SP.es,SP.esRel('Q_PumpeFram')];
const PCO={A0:'<p>Styreskapet har fått en <b>PLS (-K1)</b>. Øverst sitter inngangsblokken: <b>+ og −</b> (24 V til PLS-en), <b>COM</b> og inngangene <b>I00–I13</b>. Nederst sitter utgangsblokken: <b>C0 (+V)</b>, <b>0V0</b> og utgangene <b>Q00–Q09</b>.</p><p>Knappene gir +24 V inn (PNP), så <b>COM skal til 0 V</b>. Utgangene får spenning fra C0. Nødstoppen og motorvernets 95–96 ligger i serie før C0, så alle utgangene mister spenning ved nødstopp og overlast. PLS-en leser i tillegg nødstoppen (21–22) og motorvernet (97–98) på innganger. Følg klemmeplanen.</p>',
 ED:'<p>Programmet skrives i <b>PLS-editoren under anlegget</b>, i ladder (LD) som i Sysmac Studio. Trykk på en kontakt eller en spole for å velge variabel og type. Grønt betyr at kontakten leder eller at spolen er på.</p>'};
export const TASKS5=[
 {id:'p0',emcN:['sup'],title:'Monter og koble PLS-en',sub:'PLS-en på DIN-skinnen, så spenning, COM, innganger og utganger',reward:150,trip:1,plc:{io:IO_P,mem:[],lock:1,fprog:PROG1},mount:{A:['K1']},
  mods:{A:benchify(cabP(false),470),B:panelP(false),M:motor()},fw:{A:A_BASE.concat(A_MOT),B:B_P,M:M_0},edit:['A'],
  nets:{A:NETS_PA},kp:{A:KP_PA,B:KP_PB},fasit:{A:W_PPWR.concat(W_PIO,W_PQ1)},fn:FN_P,
  coach:{over0:'<p>Nå får anlegget en <b>PLS</b>: Omron NX1P2-9B24DT1. Knappene og lampene går ikke lenger rett til kontaktoren, men inn og ut av PLS-en. Programmet bestemmer hva som skjer.</p><p>Bryterpanelet er ferdig koblet. Programmet er lastet ned og vises under anlegget. Du skal koble PLS-en i styreskapet.</p><p><b>Trykk på styreskapet for å gå inn i det.</b></p>',
   Am:'<p>Trykk «Bygg det du har bestått». Da får du skapet fra del 2 montert og koblet. Kjøp PLS-en i «Butikk», så havner den på arbeidsbenken.</p><p>Klikk den fast på skinne 1 til høyre for motorvernet, slik tegningen viser. Først da kan du koble den.</p>',
   over:'<p>Monter PLS-en på skinnen og koble den i styreskapet etter klemmeplanen. Programmet er ferdig og vises under anlegget, så du kan se inngangene og utgangene skifte når du prøver knappene.</p>',A:PCO.A0}},
 {id:'p1',title:'Første program: start og stopp',sub:'Ladder med selvhold, nødstopp og motorvern',reward:170,trip:1,plc:{io:IO_P,mem:[['M_Hjelp','Intern hjelpevariabel (fri bruk)']],prog0:[],fprog:PROG1},
  mods:{A:cabP(false),B:panelP(false),M:motor()},fw:{A:A_BASE.concat(A_MOT,W_PPWR,W_PIO,W_PQ1),B:B_P,M:M_0},edit:[],nets:{},kp:{A:KP_PA,B:KP_PB},fn:FN_P,
  coach:{over:'<p>Alt er koblet. Nå skal du skrive <b>programmet</b>. Pumpa skal starte med start, gå videre når du slipper (selvhold) og stoppe med stopp. Lampene skal vise om pumpa går.</p><p><b>Husk:</b> stoppknappen er en brytekontakt (NC). Inngangen I_Stopp er derfor <b>1</b> når knappen ikke er trykket. I programmet bruker du da en <b>sluttekontakt ┤ ├</b>.</p><p>Nødstopp og motorvern bryter utgangene i maskinvaren, men programmet må også se dem. Ellers starter pumpa igjen av seg selv.</p>'+PCO.ED}},
 {id:'p2',title:'Startvarsel med timer',sub:'TON: lampa varsler i 3 sekunder før pumpa starter',reward:190,trip:1,plc:{io:IO_P,mem:[['M_Start','Intern: start er gitt, varsel eller drift'],['T_Varsel','TON-timer for startvarselet']],prog0:PROG1,fprog:PROG_TON},
  mods:{A:cabP(false),B:panelP(false),M:motor()},fw:{A:A_BASE.concat(A_MOT,W_PPWR,W_PIO,W_PQ1),B:B_P,M:M_0},edit:[],nets:{},kp:{A:KP_PA,B:KP_PB},fn:FN_TON,
  coach:{over:'<p><b>Kundens ønske:</b> pumpa står ved en gangvei. Når noen trykker start, skal den grønne lampen <b>lyse i 3 sekunder som et varsel</b> før pumpa starter, så ingen blir overrasket.</p><p>Alt i skapet er koblet, så denne oppgaven handler bare om <b>programmet</b>. Programmet fra forrige oppgave ligger inne, og der starter pumpa med en gang. Prøv START først og se.</p><p>Bygg programmet om slik:</p><ul><li><b>M_Start</b> husker at start er gitt (selvhold, stopp, nødstopp og motorvern)</li><li><b>TON T_Varsel</b> med PT = 3 s styres av M_Start</li><li><b>Q_Pumpe</b> = M_Start og T_Varsel</li><li>Lampene følger M_Start</li></ul><p><b>Slik lager du timeren:</b> trykk «Ny linje», trykk på spolen og velg instruksjonen «TON – forsinket på». Velg T_Varsel og skriv PT = 3 s. Timer-kontakten T_Varsel finner du under «Timere» når du velger variabel på en kontakt.</p>'+PCO.ED}},
 {id:'p3',emcN:['sup'],title:'Dreieretningsvender med PLS',sub:'Fram og revers med forrigling i program og maskinvare',reward:220,trip:1,rev:1,plc:{io:IO_PR,mem:[['M_Hjelp','Intern hjelpevariabel (fri bruk)']],prog0:[],fprog:PROG_REV},
  mods:{A:cabP(true),B:panelP(true),M:motor()},fw:{A:A_BASE.concat(A_MOT,W_PPWR,W_PIO,W_PREV),B:B_P,M:M_0},edit:['B'],
  nets:{B:[{k:['S2:13','S3:13'],col:['db'],d:'+24 V fra startknappen fram (-S2 13) videre til startknappen revers (-S3 13)'},{k:['S3:14','X3:10'],col:['db'],d:'-S3 14 tilbake til skapet på -X3 10 (inngang I04)'}]},
  kp:{A:[['-K1','I04','I_StartRevers','-X2 10',['A:K1:I04','A:X2:10']],['-K1','Q00','Q_PumpeFram, via -Q2 21–22','-Q1 A1',['A:K1:Q00','A:Q2:21']],['-K1','Q03','Q_PumpeRevers, via -Q1 21–22','-Q2 A1',['A:K1:Q03','A:Q1:21']]],
   B:[['-S3','13','+24 V (bro fra -S2 13)','-S2 13',['B:S3:13','B:S2:13']],['-X3','10','start revers til inngang I04','-S3 14',['B:X3:10','B:S3:14']]]},
  fasit:{B:B_PREV},fn:FN_REV,
  coach:{over:'<p>Pumpa skal kunne gå <b>fram og revers</b>. Styreskapet har fått kontaktoren <b>-Q2</b>, som bytter to faser. Den elektriske forriglingen (21–22 på hver kontaktor) er allerede koblet i skapet.</p><p>1. Koble den nye startknappen <b>-S3 (revers)</b> i bryterpanelet til -X3 10.</p><p>2. Skriv programmet: Q_PumpeFram og Q_PumpeRevers med selvhold, stopp, nødstopp, motorvern og <b>forrigling i programmet</b>. Operatøren må trykke stopp før pumpa kan bytte retning.</p>'+PCO.ED,
   B:'<p>Panelet er koblet som før, men den nye knappen <b>-S3</b> mangler. Gi den +24 V med en bro fra -S2 13, og koble 14 til -X3 10.</p>'}},
 {id:'pfri',title:'Fritt PLS-anlegg',sub:'Sandkasse: alt er koblet, skriv ditt eget program',sandbox:1,trip:1,rev:1,plc:{io:IO_PR,mem:[['M_1','Intern'],['M_2','Intern'],['M_3','Intern'],['M_4','Intern'],['T_1','TON-timer'],['T_2','TON-timer']],prog0:[]},
  mods:{A:cabP(true),B:panelP(true),M:motor()},fw:{A:A_BASE.concat(A_MOT,W_PPWR,W_PIO,W_PREV),B:B_P.concat(B_PREV),M:M_0},edit:[],nets:{},kp:{},fasit:{},
  coach:{over:'<p><b>Fritt PLS-anlegg</b>: alt er koblet, med fram, revers, lamper, nødstopp og motorvern. Skriv det programmet du vil, og prøv det med knappene. Det er ingen test.</p>'+PCO.ED}}
];
