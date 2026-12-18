// @ts-nocheck
// Del 3: dimensjonering
import './del2'; // kjøres etter denne, som i den gamle enkeltfilen
import { A_BASE, A_CTL, A_MOT, B_0, KP_A_MOT, M_0, NETS_A_MOT, cab, motor, panel } from '../moduler';

// ---------- Del 3: dimensjonering ----------
export const IZ={0.75:0,1.5:15,2.5:20,4:27,6:34,10:46},XS=[0.75,1.5,2.5,4,6,10],AMPS=[6,10,13,16,20,25,32,40,50],KL={B:3,C:5,D:10},KH={B:5,C:10,D:20};
export const WPRICE={1.5:10,2.5:14,4:20,6:28,10:40},fprice=a=>15+Math.round(a/2);
export const nf=v=>String(v<1?Math.round(v*100)/100:Math.round(v*10)/10).replace('.',',');
const A_P3_LOCK=A_BASE.filter(w=>!(/^F1:/.test(w[0])&&/^F2:/.test(w[1]))&&!(/^F2:/.test(w[0])&&/^Q1:/.test(w[1]))).map(w=>[w[0],w[1],w[2],w[0].startsWith('W0:')?10:w[2]==='db'?0.75:1.5]).concat(A_CTL.map(w=>[w[0],w[1],w[2],0.75]));
export const P3W=[['F1:2','F2:1','bk'],['F1:4','F2:3','bn'],['F1:6','F2:5','gy'],['F2:2','Q1:1','bk'],['F2:4','Q1:3','bn'],['F2:6','Q1:5','gy']].concat(A_MOT);
const NETS_A_P3=[
  {k:['F1:2','F2:1'],col:['bk'],d:'L1 fra sikringen (-F1 2) til motorvernbryteren (-F2 1)'},
  {k:['F1:4','F2:3'],col:['bn'],d:'L2 fra sikringen (-F1 4) til motorvernbryteren (-F2 3)'},
  {k:['F1:6','F2:5'],col:['gy','wh'],d:'L3 fra sikringen (-F1 6) til motorvernbryteren (-F2 5)'},
  {k:['F2:2','Q1:1'],col:['bk'],d:'L1 fra motorvernbryteren (-F2 2) til kontaktoren (-Q1 1)'},
  {k:['F2:4','Q1:3'],col:['bn'],d:'L2 fra motorvernbryteren (-F2 4) til kontaktoren (-Q1 3)'},
  {k:['F2:6','Q1:5'],col:['gy','wh'],d:'L3 fra motorvernbryteren (-F2 6) til kontaktoren (-Q1 5)'}].concat(NETS_A_MOT);
const KP_A_P3=[['-F1','2/4/6','L1, L2, L3 ut fra sikringen','-F2 1/3/5',['A:F1:2','A:F2:1']],['-F2','2/4/6','ut fra motorvernet','-Q1 1/3/5',['A:F2:2','A:Q1:1']]].concat(KP_A_MOT);
export const MOTORS=[{kw:0.75,In:3.2,ia:6,name:'Vifte'},{kw:1.5,In:5.8,ia:7,name:'Sirkulasjonspumpe'},{kw:4,In:14.5,ia:6,name:'Trykkøkningspumpe'},{kw:7.5,In:26,ia:7,name:'Kompressor'},{kw:11,In:37,ia:7,name:'Stor kompressor'}];
const DIMCOACH={over:'<p>Nå skal du <b>dimensjonere</b> kursen til motoren. Les merkeskiltet på motoren (trykk på motoren), og bruk regelen <b>Ib ≤ In ≤ Iz</b>:</p><ul><li><b>Ib</b>: strømmen motoren trekker i drift</li><li><b>In</b>: sikringens merkestrøm</li><li><b>Iz</b>: hvor mye kabelen tåler</li></ul><p>1) Kjøp sikring -F1 og motorkabel -W1 i <b>Butikk</b>. 2) Gå inn i styreskapet og trekk hovedstrømmen med riktig tverrsnitt. 3) Still inn motorvernet: trykk på -F2. 4) Kjør test.</p>',
  A:'<p>Styrestrømmen er ferdig. Trekk hovedstrømmen fra sikringen -F1 til motorvernet, kontaktoren og -X1. Velg <b>tverrsnitt</b> i menyen ved fargene før du trekker. En valgt ledning kan få nytt tverrsnitt i samme meny.</p><p>Jordlederen skal ha samme tverrsnitt som faselederne.</p>'};
const dimTask=(id,title,sub,reward,mot,fas)=>({id,title,sub,reward,dim:mot,fas,trip:1,
  mods:{A:cab(8),B:panel(false),M:motor()},fw:{A:A_P3_LOCK,B:B_0,M:M_0},edit:['A'],nets:{A:NETS_A_P3},kp:{A:KP_A_P3},
  fasit:{A:P3W.map(w=>[w[0],w[1],w[2],fas.x])},coach:DIMCOACH});
export const TASKS3=[
  dimTask('d1','Liten pumpe 1,5 kW','Sikring og tverrsnitt for en liten motor',150,MOTORS[1],{a:10,ch:'C',x:1.5,w1:1.5,f2:5.8}),
  dimTask('d2','Trykkøkningspumpe 4 kW','Startstrøm og karakteristikk',180,MOTORS[2],{a:20,ch:'C',x:2.5,w1:2.5,f2:14.5}),
  dimTask('d3','Kompressor 7,5 kW','C eller D, og hva det betyr for kabelen',220,MOTORS[3],{a:32,ch:'D',x:6,w1:6,f2:26}),
  Object.assign(dimTask('p3fri','Prøvebenk','Velg motor selv og prøv deg fram, ingen test',0,'free',{a:10,ch:'C',x:1.5,w1:1.5,f2:5.8}),{sandbox:1})];
