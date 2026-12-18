// @ts-nocheck
// Komponentene på montasjeplaten: mål, klemmer og interne forbindelser

export const $=id=>document.getElementById(id);
export const svg=$('svg');
export const DEF={
 net:{w:160,h:100,fixed:1,terms:[['L1',25,100],['L2',60,100],['L3',95,100],['PE',130,100]],src:{L1:'L1',L2:'L2',L3:'L3',PE:'PE'}},
 q1:{w:120,h:150,fixed:1,terms:[['1',25,0],['3',60,0],['5',95,0],['2',25,150],['4',60,150],['6',95,150]],always:[['1','2'],['3','4'],['5','6']]},
 q1x:{w:200,h:170,pre:'F',start:2,price:35,name:'Motorvernbryter',desc:'1/3/5 inn, 2/4/6 ut. Feilkontakter: 95–96 (NC, åpner når den løser ut) og 97–98 (NO, lukker når den løser ut).',terms:[['1',25,0],['3',60,0],['5',95,0],['95',140,0],['97',175,0],['2',25,170],['4',60,170],['6',95,170],['96',140,170],['98',175,170]]},
 psu:{w:140,h:110,pre:'T',price:25,name:'Strømforsyning 24 V DC',desc:'Inn: L og N (230 V). Ut: +24 V og 0 V. I IT-nett kobles L og N til to faser.',terms:[['L',40,0],['N',100,0],['+24',40,110],['0V',100,110]]},
 fuse3:{w:120,h:130,pre:'F',start:1,skip:[2,3],price:20,name:'Automatsikring 3-polet',desc:'Kursvern for hovedstrømmen til motoren. 1–2, 3–4 og 5–6.',terms:[['1',25,0],['3',60,0],['5',95,0],['2',25,130],['4',60,130],['6',95,130]],always:[['1','2'],['3','4'],['5','6']]},
 fuse:{w:90,h:130,start:3,pre:'F',price:10,name:'Automatsikring 2-polet',desc:'Kursvern for styrestrømmen. 1–2 og 3–4.',terms:[['1',25,0],['3',65,0],['2',25,130],['4',65,130]],always:[['1','2'],['3','4']]},
 motor:{w:190,h:190,fixed:1,mot:1,terms:[['U1',30,0],['V1',70,0],['W1',110,0],['PE',160,0]]},
 motor6:{w:270,h:190,fixed:1,mot:1,terms:[['U1',24,0],['V1',56,0],['W1',88,0],['W2',138,0],['U2',170,0],['V2',202,0],['PE',248,0]]},
 k1:{w:200,h:170,pre:'Q',start:1,price:45,coil:1,name:'Kontaktor',desc:'3-polet med hjelpekontakter 13–14 (NO, lukker når den trekker) og 21–22 (NC, åpner når den trekker). Spole 24 V DC (A1–A2).',terms:[['A1',18,0],['1',55,0],['3',87,0],['5',119,0],['13',152,0],['21',184,0],['A2',18,170],['2',55,170],['4',87,170],['6',119,170],['14',152,170],['22',184,170]]},
 timer:{w:140,h:150,pre:'K',price:30,coil:1,name:'Tidsrelé 3 s',desc:'Forsinket tiltrekk. Spole 24 V DC (A1–A2). 15–16 (NC) åpner og 15–18 (NO) lukker 3 sekunder etter at spolen får spenning.',terms:[['A1',25,0],['15',105,0],['A2',25,150],['16',85,150],['18',120,150]]},
 start:{w:80,h:150,pre:'S',price:12,name:'Startknapp',desc:'Grønn trykknapp. Sluttekontakt (NO) 13–14.',terms:[['13',40,0],['14',40,150]]},
 stop:{w:80,h:150,pre:'S',price:12,name:'Stoppknapp',desc:'Rød trykknapp. Brytekontakt (NC) 11–12.',terms:[['11',40,0],['12',40,150]]},
 sw:{w:80,h:150,pre:'S',price:10,name:'Vender av/på',desc:'Blir stående i stillingen du setter den. Sluttekontakt 13–14.',terms:[['13',40,0],['14',40,150]]},
 lampg:{w:80,h:150,pre:'H',price:8,name:'Grønn signallampe',desc:'24 V. Grønn betyr normal drift. Lyser når X1–X2 får spenning.',col:'#3ddc6f',dim:'#2a5a3a',terms:[['X1',40,0],['X2',40,150]]},
 estop:{w:80,h:150,pre:'S',start:0,price:15,name:'Nødstopp',desc:'Rød soppknapp på gul bunn. Brytekontakt (NC) 11–12. Låser seg når den trykkes inn, og må vris ut igjen (tilbakestilles). Skal ligge først i serie i styrestrømmen.',terms:[['11',40,0],['12',40,150]]},
 lampr:{w:80,h:150,pre:'H',price:8,name:'Rød signallampe',desc:'24 V. Rød lampe: pumpen står (stopp). Lyser når X1–X2 får spenning. Kobles gjennom brytekontakten 21–22 på kontaktoren.',col:'#ff4d4d',dim:'#5a2424',terms:[['X1',40,0],['X2',40,150]]},
 lamp:{w:80,h:150,pre:'H',price:8,name:'Gul signallampe',desc:'24 V. Gul betyr unormal tilstand. Lyser når X1–X2 får spenning.',col:'#ffd23f',dim:'#6b5f2e',terms:[['X1',40,0],['X2',40,150]]}
};
export const COLORS={bk:['Svart (L1)','#222222'],bn:['Brun (L2)','#8b5a2b'],gy:['Grå (L3)','#8d939a'],wh:['Hvit (L3)','#f7f7f7'],db:['Mørkeblå (24 V)','#1f3fa8'],gg:['Gul/grønn (PE)','#2e9e44'],rd:['Rød','#d32f2f']};
export const W=1650,H=1090,STORE=H-175;
export const PL={start:'startknapper',stop:'stoppknapper',estop:'nødstopper',k1:'kontaktorer',timer:'tidsreléer'};
export const NEED={timer:'et tidsrelé',fuse3:'en 3-polet automatsikring for hovedstrømmen',q1x:'en motorvernbryter',psu:'en strømforsyning',fuse:'en automatsikring',k1:'en kontaktor',start:'en startknapp',stop:'en stoppknapp',lampg:'en grønn signallampe',lamp:'en gul signallampe',lampr:'en rød signallampe',estop:'en nødstopp'};
export const START=180,BONUS=30,KEY='riggbygger-v4',OLDKEY='riggbygger-v3';
export const PHC={L1:['bk'],L2:['bn'],L3:['gy','wh']},PHN={L1:'sort',L2:'brun',L3:'grå eller hvit'};
export const FIXED=[{uid:'net',type:'net',x:30,y:30,name:'Innmating'},{uid:'motor',type:'motor',x:1300,y:420,name:'-M1'}];
export const FIXED6=[{uid:'net',type:'net',x:30,y:30,name:'Innmating'},{uid:'motor',type:'motor6',x:1330,y:420,name:'-M1'}];
