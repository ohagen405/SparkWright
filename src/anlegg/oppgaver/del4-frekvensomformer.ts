// @ts-nocheck
// Del 4: frekvensomformer
import './del3-dimensjonering'; // kjøres etter denne, som i den gamle enkeltfilen
import { FEED, NICE, XM, strip } from '../basis';
import { DUCTS, M_0, motor, w3 } from '../moduler';
import { ST } from '../lagring';

// ---------- Del 4: frekvensomformer ----------
export const SLOTS={a:{x:950,y:223},b:{x:110,y:223},c:{x:530,y:223}};
export const SENS=[['A2','nettverksmodulen -A2','-A2'],['X2','styreklemmene -X2','-X2']];
export const PXL=8;// 8 enheter = 1 cm, prikkene står 5 cm fra hverandre
export const WPRICE_S={1.5:16,2.5:22,4:30,6:40,10:56},EMCPRICE=8;
export const PARS=[
 {name:'Maksimal frekvens',u:'Hz',min:0,max:500,st:0.1,d:1},
 {name:'Minimal frekvens',u:'Hz',min:0,max:500,st:0.1,d:1},
 {name:'Akselerasjonstid (0 til P-09)',u:'s',min:0,max:600,st:0.1,d:1},
 {name:'Retardasjonstid (P-09 til 0)',u:'s',min:0,max:600,st:0.1,d:1},
 {name:'Stoppmodus',u:'',min:0,max:3,st:1,d:0,opt:['rampe til stopp (P-04)','frirulling','rampe, rask stopp ved nettutfall (P-24)','rampe med AC-fluksbrems']},
 {name:'Energioptimalisering',u:'',min:0,max:1,st:1,d:0,opt:['av','på: lavere spenning ved konstant fart og lav last']},
 {name:'Motorens merkespenning',u:'V',min:0,max:250,st:1,d:0},
 {name:'Motorens merkestrøm',u:'A',min:0,max:99,st:0.1,d:1},
 {name:'Motorens merkefrekvens',u:'Hz',min:25,max:500,st:1,d:0},
 {name:'Motorens merketurtall',u:'o/min',min:0,max:30000,st:1,d:0},
 {name:'Spenningsløft (boost)',u:'%',min:0,max:20,st:0.1,d:1},
 {name:'Styring (kommandokilde)',u:'',min:0,st:1,d:0,max:9,opt:['klemmer: start på DI1, fart fra AI1','tastatur, én retning','tastatur, begge retninger','Modbus RTU','Modbus med ramper fra Modbus','PI-regulator','PI + analog inngang','CANopen','CANopen med ramper fra CAN','slave etter en annen BFI']},
 {name:'Driftsmodus',u:'',min:0,max:2,st:1,d:0,opt:['industri (konstant moment)','pumpe (variabelt moment)','vifte (variabelt moment, flygende start)']},
 {name:'Tilgang til utvidet meny',u:'',min:0,max:65535,st:1,d:0},
 {name:'Funksjon for digitale innganger (makro)',u:'',min:0,max:17,st:1,d:0},
 {name:'Signalformat analog inngang 1 (AI1)',u:'',min:0,max:7,st:1,d:0,code:['U 0-10','b 0-10','A 0-20','t 4-20','r 4-20','t 20-4','r 20-4','U 10-0'],opt:['0–10 V','0–10 V, begge retninger','0–20 mA','4–20 mA, løser ut (4-20F) under 3 mA','4–20 mA, går på P-20 under 3 mA','20–4 mA, løser ut under 3 mA','20–4 mA, går på P-20 under 3 mA','10–0 V']}];
export const NPAR=()=>{const p=ST().par;return p&&p[14]===101?16:14};
export const FACT=drv=>({1:50,2:0,3:5,4:5,5:0,6:0,7:230,8:drv.Id,9:50,10:0,11:3,12:0,13:0,14:0,15:0,16:0});
function cabV(ctl){const c=[
  FEED(374,863),
  {uid:'F1',type:'fuse3',x:110,y:660,name:'-F1',nice:'automatsikringen (-F1)'},
  {uid:'U1',type:'vfd',x:950,y:223,name:'-U1',nice:'frekvensomformeren (-U1)'},
  {uid:'A2',type:'netm',x:1340,y:323,name:'-A2',nice:'nettverksmodulen (-A2)'},
  {uid:'PE',type:'pebar',x:1300,y:695,name:'PE-skinne',nice:'PE-skinnen'},
  XM(560,863)];
  if(ctl)c.push(strip('X2',1000,863,6,{name:'-W2',to:'bryterpanel +B1',num:1}));
  return{name:'Styreskap',loc:'+A1',W:1650,H:1180,comps:c,label:'Styreskap +A1 – prikkene står 5 cm fra hverandre',rails:[[393,88,1474],[725,88,1474],[916,88,1474]],ducts:DUCTS(1650,[[138,48],[600,50],[800,48]])}}
function panelV(){return{name:'Bryterpanel',loc:'+B1',W:1300,H:900,comps:[{uid:'H1',type:'pbGreen',x:110,y:150,name:'-H1',nice:'klarlampen (-H1)'},{uid:'R1',type:'pot',x:420,y:150,name:'-R1',nice:NICE.R1},{uid:'S5',type:'swm',x:730,y:150,name:'-S5',nice:NICE.S5},{uid:'S0',type:'pbEstop',x:1040,y:150,name:'-S0',nice:NICE.S0},strip('X3',524,620,6,{name:'-W2',to:'styreskap +A1',num:1})],
  label:'Bryterpanel +B1 – sett bakfra',rails:[[673,494,312]]}}
const V_LOCK=[['W0:L1','F1:1','bk',10],['W0:L2','F1:3','bn',10],['W0:L3','F1:5','gy',10],['W0:PE','PE:1','gg',10]];
const V_MAIN=[['F1:2','U1:L1','bk'],['F1:4','U1:L2','bn'],['F1:6','U1:L3','gy'],['U1:PE','PE:3','gg']];
const V_OUT=[['U1:U','X1:U1','bk'],['U1:V','X1:V1','bn'],['U1:W','X1:W1','gy'],['PE:2','X1:PE','gg']];
const V_CTL=w3([['U1:1','X2:1'],['X2:2','U1:2'],['U1:5','X2:3'],['X2:4','U1:6'],['U1:7','X2:5'],['U1:1','U1:10'],['U1:11','X2:6']],'db');
const B_V=w3([['X3:1','S0:11'],['S0:12','S5:13'],['S5:14','X3:2'],['X3:3','R1:1'],['R1:2','X3:4'],['R1:3','X3:5'],['X3:6','H1:X1'],['H1:X2','R1:3']],'db').map(w=>[w[0],w[1],w[2],0.75]);
const NETS_V=[
  {k:['F1:2','U1:L1'],col:['bk'],d:'L1 fra sikringen (-F1 2) til frekvensomformerens L1'},
  {k:['F1:4','U1:L2'],col:['bn'],d:'L2 fra sikringen (-F1 4) til frekvensomformerens L2'},
  {k:['F1:6','U1:L3'],col:['gy','wh'],d:'L3 fra sikringen (-F1 6) til frekvensomformerens L3'},
  {k:['U1:U','X1:U1'],col:['bk'],d:'motorutgangen U på omformeren til -X1 U1'},
  {k:['U1:V','X1:V1'],col:['bn'],d:'motorutgangen V på omformeren til -X1 V1'},
  {k:['U1:W','X1:W1'],col:['gy','wh'],d:'motorutgangen W på omformeren til -X1 W1'},
  {k:['PE:1','U1:PE','X1:PE'],col:['gg'],d:'jord: egen jordleder fra omformerens PE til PE-skinnen, og fra PE-skinnen til -X1 PE'}];
const NETS_VC=[
  {k:['U1:1','X2:1','U1:10'],col:['db'],d:'+24 V fra -U1 1 til -X2 1, og bro fra -U1 1 til reléets felles 10'},
  {k:['X2:2','U1:2'],col:['db'],d:'-X2 2 (tilbake fra driftsbryteren) til DI1 på -U1 2'},
  {k:['U1:5','X2:3'],col:['db'],d:'+10 V fra -U1 5 til -X2 3 (potmeteret)'},
  {k:['X2:4','U1:6'],col:['db'],d:'-X2 4 (potmeterets midtuttak) til AI1 på -U1 6'},
  {k:['U1:7','X2:5'],col:['db'],d:'0 V fra -U1 7 til -X2 5'},
  {k:['U1:11','X2:6'],col:['db'],d:'reléutgangen -U1 11 til -X2 6 (klarlampen)'}];
const KP_V=[['-U1','L1/L2/L3','nett inn, øverst','-F1 2/4/6',['A:F1:2','A:U1:L1','A:F1:4','A:U1:L2','A:F1:6','A:U1:L3']],['-U1','PE','egen jordleder','PE-skinnen',['A:U1:PE','A:PE:3']],['-U1','U/V/W','motor ut, nederst','-X1 U1/V1/W1',['A:U1:U','A:X1:U1','A:U1:V','A:X1:V1','A:U1:W','A:X1:W1']],['-X1','PE','jord til motor','PE-skinnen',['A:PE:2','A:X1:PE']]];
const NETS_VK=[{k:['U1:1','U1:2'],col:['db'],d:'frigivelse: bro fra +24 V (-U1 1) til DI1 (-U1 2). Også med tastaturstyring må DI1 ha signal før omformeren starter'}];
const KP_VK=[['-U1','1–2','frigivelse (enable) på DI1','bro fra 1 til 2',['A:U1:1','A:U1:2']]];
const V_EN=[['U1:1','U1:2','db']];
const KP_VC=[['-X2','1','+24 V ut til driftsbryteren','-U1 1',['A:X2:1','A:U1:1']],['-X2','2','tilbake fra driftsbryteren','-U1 2 (DI1, start)',['A:X2:2','A:U1:2']],['-X2','3','+10 V til potmeteret','-U1 5',['A:X2:3','A:U1:5']],['-X2','4','fra potmeterets midtuttak','-U1 6 (AI1, fart)',['A:X2:4','A:U1:6']],['-X2','5','0 V til potmeter og lampe','-U1 7',['A:X2:5','A:U1:7']],['-U1','10','reléets felles: +24 V','bro fra -U1 1',['A:U1:10','A:U1:1']],['-X2','6','til klarlampen','-U1 11 (relé)',['A:X2:6','A:U1:11']]];
const VC_A1='<p>Nettet kommer inn øverst på <b>L1, L2 og L3</b>. Motoren kobles nederst på <b>U, V og W</b>. Omformeren skal ha <b>egen jordleder</b> fra PE til PE-skinnen.</p><p><b>Frigivelse:</b> også med tastaturstyring må DI1 ha +24 V. Lag en bro fra styreklemme 1 til 2.</p><p><b>EMC-avstand:</b> prikkene står 5 cm fra hverandre. Hold minst <b>10 cm</b> til signalutstyr. Trykk på en stiplet monteringsplass for å flytte omformeren.</p><p><b>IT-nett:</b> trykk på EMC-skruen på omformeren for å skru den ut.</p><p>Velg tverrsnitt i menyen ved fargene før du trekker.</p>';
const vfdTask=(id,title,sub,reward,cf)=>{const ctl=cf.spec.p12===0;return{id,title,sub,reward,trip:1,vfd:cf,sandbox:cf.free?1:0,
  mods:Object.assign({A:cabV(ctl)},ctl?{B:panelV()}:{},{M:motor()}),fw:{A:V_LOCK,B:ctl?B_V:[],M:M_0},edit:['A'],
  nets:cf.free?{}:{A:NETS_V.concat(ctl?NETS_VC:NETS_VK)},kp:{A:KP_V.concat(ctl?KP_VC:KP_VK)},
  fasit:{A:V_MAIN.map(w=>[w[0],w[1],w[2],cf.fas.xi]).concat(V_OUT.map(w=>[w[0],w[1],w[2],cf.fas.x]),(ctl?V_CTL:V_EN).map(w=>[w[0],w[1],w[2],0.75]))},coach:cf.coach}};
export const VD1={kw:1.5,Id:7,Iin:9.5,model:'BFI-E3-22-0070-3F42',fr:2,mcb:16},VD2={kw:2.2,Id:10.5,Iin:12.1,model:'BFI-E3-22-0105-3F42',fr:2,mcb:16},VD3={kw:4,Id:18,Iin:20.9,model:'BFI-E3-32-0180-3F42',fr:3,mcb:25};
export const TASKS4=[
 vfdTask('v1','Pumpe på frekvensomformer','Nett inn, motor ut, EMC og de første parameterne',170,{place:'Pumpestasjon',
  mot:{name:'Sirkulasjonspumpe',kw:1.5,In:5.8,rpm:1430},drv:VD1,
  spec:{p01:50,p02:20,p03:5,p04:5,p12:1,p13:1},init:FACT(VD1),
  wish:['Start og stopp fra tastaturet på omformeren','Lasten er en pumpe','Maks 50 Hz, og aldri under 20 Hz','5 s rampe opp og 5 s rampe ned'],
  fas:{a:10,ch:'B',xi:1.5,x:1.5,w1:1.5,par:{1:50,2:20,3:5,4:5,7:230,8:5.8,9:50,10:0,12:1,13:1}},
  coach:{over:'<p>Pumpa skal nå styres av en <b>frekvensomformer</b> (-U1, Beijer BFI-E3). Den starter motoren mykt og lar deg velge farten.</p><ol style="padding-left:20px"><li>Kjøp <b>skjermet</b> motorkabel og EMC-klemme i <b>Butikk</b>. Sikringen -F1 er ferdig montert.</li><li>Gå inn i styreskapet og koble nett inn og motor ut. Sjekk avstanden og EMC-skruen.</li><li>Still parameterne med <b>tastaturet</b>: trykk på -U1 i styreskapet, etter merkeskiltet og kundens ønsker.</li><li>Start pumpa fra tastaturet, og trykk <b>Kjør test</b>.</li></ol>',A:VC_A1}}),
 vfdTask('v2','Transportbånd med bryter og potmeter','Start fra panelet, fart fra potmeter, styresignaler og avstand',200,{place:'Transportbånd',
  mot:{name:'Transportbåndmotor',kw:2.2,In:8.5,rpm:1440},drv:VD2,
  spec:{p01:50,p02:10,p03:3,p04:3,p12:0,p13:0},init:FACT(VD2),
  wish:['Start med driftsbryteren -S5 og fart fra potmeteret -R1 på bryterpanelet','Lasten er et transportbånd (konstant moment)','Fra 10 Hz til 50 Hz','3 s rampe opp og 3 s rampe ned','Den grønne lampen -H1 viser at omformeren er klar (spenning og ingen feil)'],
  fas:{a:13,ch:'B',xi:1.5,x:1.5,w1:1.5,par:{1:50,2:10,3:3,4:3,7:230,8:8.5,9:50,10:0,12:0,13:0}},
  coach:{over:'<p>Et <b>transportbånd</b> skal startes med <b>driftsbryteren -S5</b> og ha fart fra <b>potmeteret -R1</b> på bryterpanelet. Bryterpanelet er ferdig koblet.</p><p>Du kobler hovedstrømmen og <b>styreklemmene</b> på omformeren til -X2, og stiller parameterne. Husk at styresignaler er følsomme for støy.</p>',
   A:'<p>Hovedstrøm som i forrige oppgave. <b>Styreklemmene</b> nederst på omformeren:</p><ul style="padding-left:20px"><li><b>1</b>: +24 V ut, <b>2</b>: DI1 (start)</li><li><b>5</b>: +10 V, <b>6</b>: AI1 (fart), <b>7</b>: 0 V</li><li><b>10–11</b>: relé. Med standardinnstillingen (P-18 = 1) lukker det når omformeren er klar</li></ul><p>Driftsbryteren kobler +24 V tilbake til DI1. Potmeteret ligger mellom +10 V og 0 V, og midtuttaket går til AI1. Gi reléets 10 +24 V med en bro fra klemme 1.</p><p>Hold omformeren minst 10 cm fra styreklemmene -X2.</p>'}}),
 vfdTask('vfri','Prøvebenk','Alt er montert, prøv parametere, bryter og potmeter',0,{place:'Prøvebenk',free:1,
  mot:{name:'Transportbåndmotor',kw:2.2,In:8.5,rpm:1440},drv:VD2,
  spec:{p01:50,p02:10,p03:3,p04:3,p12:0,p13:0},init:FACT(VD2),
  wish:['Ingen krav: prøv deg fram','Prøv P-12 = 0 (bryter og potmeter) og P-12 = 1 (tastatur)','Hva skjer med farten når du endrer P-01, P-02, P-03 og P-04?'],
  fas:{a:13,ch:'B',xi:1.5,x:1.5,w1:1.5,par:{}},
  coach:{over:'<p><b>Prøvebenk</b>: alt er koblet og montert riktig, og parameterne står på fabrikkinnstilling. Prøv tastaturet, driftsbryteren og potmeteret, og se hva parameterne gjør.</p><p>Her er det ingen test.</p>'}})];
