// @ts-nocheck
// Felles hjelpere, farger og komponentene i anlegget

export const $=id=>document.getElementById('a-'+id);
export const HOST=window.SWH;
export const svg=$('svg');
export const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
export const cap=s=>s[0].toUpperCase()+s.slice(1);
export const COLORS={bk:['Svart (L1)','#222222'],bn:['Brun (L2)','#8b5a2b'],gy:['Grå (L3)','#8d939a'],wh:['Hvit (L3)','#f7f7f7'],db:['Mørkeblå (24 V)','#1f3fa8'],gg:['Gul/grønn (PE)','#2e9e44'],rd:['Rød','#d32f2f'],cu:['Kobberbro','#c27a3a'],eth:['Ethernet-kabel (RJ45)','#8e44ad']};
export const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
export const BONUS=30;

// ---------- Komponenter ----------
const PB=(a,b)=>({w:150,h:270,terms:[[a,75,0],[b,75,270]]});
export const DEF={
 feed:{w:168,h:150,terms:[['L1',21,0],['L2',63,0],['L3',105,0],['PE',147,0]]},
 fuse3:{w:120,h:130,terms:[['1',25,0],['3',60,0],['5',95,0],['2',25,130],['4',60,130],['6',95,130]],always:[['1','2'],['3','4'],['5','6']]},
 fuse:{w:90,h:130,terms:[['1',25,0],['3',65,0],['2',25,130],['4',65,130]],always:[['1','2'],['3','4']]},
 psu:{w:140,h:110,terms:[['L',40,0],['N',100,0],['+24',40,110],['0V',100,110]]},
 q1x:{w:200,h:170,terms:[['1',25,0],['3',60,0],['5',95,0],['95',140,0],['97',175,0],['2',25,170],['4',60,170],['6',95,170],['96',140,170],['98',175,170]],always:[['1','2'],['3','4'],['5','6']]},
 k1:{w:200,h:170,terms:[['A1',18,0],['1',55,0],['3',87,0],['5',119,0],['13',152,0],['21',184,0],['A2',18,170],['2',55,170],['4',87,170],['6',119,170],['14',152,170],['22',184,170]]},
 pebar:{w:230,h:60,terms:[['1',25,0],['2',70,0],['3',115,0],['4',160,0],['5',205,0]]},
 pbStop:PB('11','12'),pbStart:PB('13','14'),pbGreen:PB('X1','X2'),pbYellow:PB('X1','X2'),pbEstop:PB('11','12'),pbRed:PB('X1','X2'),
 tbu:{w:360,h:120,terms:[['W2',60,120],['U2',180,120],['V2',300,120]]},
 tbl:{w:360,h:120,terms:[['U1',60,0],['V1',180,0],['W1',300,0],['U1.k',60,120],['V1.k',180,120],['W1.k',300,120]],always:[['U1','U1.k'],['V1','V1.k'],['W1','W1.k']]},
 pes:{w:100,h:120,terms:[['PE',50,0],['PE.k',50,120]],always:[['PE','PE.k']]},
 cend:{w:520,h:70,terms:[['BK',30,0],['BN',150,0],['GY',270,0],['GNYE',480,0]]},
 vfd:{w:380,h:340,terms:[['L1',40,0],['L2',90,0],['L3',140,0],['PE',330,0],['U',40,340],['V',90,340],['W',140,340],['1',200,340],['2',226,340],['5',252,340],['6',278,340],['7',304,340],['10',330,340],['11',356,340]]},
 netm:{w:220,h:140,terms:[]},
 swm:PB('13','14'),
 pot:{w:150,h:270,terms:[['1',30,270],['2',75,270],['3',120,270]]},
 plc:{w:640,h:300,terms:[['+.1',30,0],['-.1',64,0],['COM',98,0],['ETH',618,0]].concat(Array.from({length:14},(_,i)=>['I'+String(i).padStart(2,'0'),140+i*34,0]),[['+.2',30,300],['-.2',64,300],['C0',140,300],['0V0',182,300]],Array.from({length:10},(_,i)=>['Q'+String(i).padStart(2,'0'),236+i*40,300])),always:[['+.1','+.2'],['-.1','-.2']]},
 pbEstop2:{w:150,h:270,terms:[['11',45,0],['21',105,0],['12',45,270],['22',105,270]]},
 hmi:{w:300,h:220,terms:[['+24',40,0],['0V',90,0],['ETH',250,0]]},
 nxpf:{w:90,h:300,terms:[['IOV',26,0],['IOG',64,0],['IOV.2',26,300],['IOG.2',64,300]],always:[['IOV','IOV.2'],['IOG','IOG.2']]},
 nxad:{w:90,h:300,terms:[['In1+',26,0],['In1-',64,0],['In2+',26,300],['In2-',64,300]]},
 nxda:{w:112,h:300,terms:[['I1+',20,0],['IOV',56,0],['IOG',92,0],['I2+',20,300],['IOV.2',56,300],['IOG.2',92,300]],always:[['IOV','IOV.2'],['IOG','IOG.2']]}
};
export const SW=42,SH=150;
function stripDef(c){if(!c.def)c.def={w:c.labels.length*SW,h:SH,terms:c.labels.flatMap((l,i)=>[[l,SW/2+i*SW,0],[l+'.u',SW/2+i*SW,SH]])};return c.def}
export const dOf=c=>c.type==='strip'?stripDef(c):DEF[c.type];
export const NICE={S0:'nødstoppen (-S0)',H3:'stopplampen (-H3)',S1:'stoppknappen (-S1)',S2:'startknappen (-S2)',H1:'driftslampen (-H1)',H2:'feillampen (-H2)',S3:'stoppknappen (-S3)',S4:'startknappen (-S4)',S5:'driftsbryteren (-S5)',R1:'potmeteret (-R1)'};
export const FEED=(x,y)=>({uid:'W0',type:'feed',x,y,name:'-X1',nice:'rekkeklemme -X1',labels:['1','2','3','PE'],pe:['PE'],cable:{name:'-W0',to:'fordeling',cols:['bk','bn','gy','gg']}});
export const FL=t=>({L1:'1',L2:'2',L3:'3'}[t]||t);
export const XM=(x,y)=>Object.assign(strip('X1',x,y,0,{name:'-W1',to:'motor -M1',cols:['bk','bn','gy','gg']},['U1','V1','W1','PE'],['PE']),{cont:1});
export const strip=(uid,x,y,n,cable,labels,pe)=>({uid,type:'strip',x,y,labels:labels||Array.from({length:n},(_,i)=>String(i+1)),pe,name:'-'+uid,nice:'rekkeklemme -'+uid,cable});
