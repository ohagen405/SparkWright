// @ts-nocheck
// Strømveiskjema for nivå 1–5
import './test'; // kjøres etter denne, som i den gamle enkeltfilen

// ---------- Strømveiskjema for nivå 1–5 (stil som tegneprogram: klemmenummer ved kontaktene, referansebetegnelse til venstre) ----------
(function(){
const ln=(a,b,c,d,ex='')=>`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}"${ex}/>`;
const tx=(x,y,t,anc='start',sz=13)=>`<text x="${x}" y="${y}" font-size="${sz}" text-anchor="${anc}" fill="#111" stroke="none">${t}</text>`;
const dot=(x,y)=>`<circle cx="${x}" cy="${y}" r="2.6" fill="#111"/>`;
const D=' stroke-dasharray="4 3"';
// Betjening, tegnet til venstre for kontakten. b = x der den stiplede linjen starter.
const ACT={
 push:(b,y)=>ln(b,y+20,b-16,y+20,D)+`<path d="M${b-12} ${y+14} h-5 v12 h5"/>`,
 mush:(b,y)=>ln(b,y+20,b-16,y+20,D)+`<path d="M${b-16} ${y+12} v16"/><path d="M${b-16} ${y+12} A8 8 0 0 0 ${b-16} ${y+28}"/>`,
 therm:(b,y)=>ln(b,y+20,b-14,y+20,D)+`<path d="M${b-14} ${y+24} h-4 v-8 h-6 v8 h-4"/>`,
 delay:(b,y)=>ln(b,y+20,b-18,y+20,D)+`<path d="M${b-6} ${y+13} a7 7 0 0 0 0 14"/>`
};
const tagX=(x,act)=>x-(act?(act==='therm'?46:act==='delay'?28:30):14);
const NO=(x,y,tag,a,b,act)=>ln(x,y,x,y+12)+ln(x,y+28,x,y+40)+ln(x,y+28,x-10,y+12)+(act?ACT[act](x-5,y):'')+
  tx(x+6,y+10,a,'start',11)+tx(x+6,y+38,b,'start',11)+tx(tagX(x,act),y+24,tag,'end');
const NC=(x,y,tag,a,b,act)=>ln(x,y,x,y+12)+ln(x,y+12,x+8,y+12)+ln(x,y+28,x,y+40)+ln(x,y+28,x+11,y+9)+(act?ACT[act](x+3,y):'')+
  tx(x+14,y+10,a,'start',11)+tx(x+6,y+38,b,'start',11)+tx(tagX(x,act),y+24,tag,'end');
const COIL=(x,y,tag,txt='')=>ln(x,y,x,y+10)+`<rect x="${x-14}" y="${y+10}" width="28" height="20"/>`+ln(x,y+30,x,y+40)+
  tx(x+18,y+9,'A1','start',11)+tx(x+18,y+39,'A2','start',11)+tx(x-20,y+25,tag,'end')+(txt?tx(x-20,y+38,txt,'end',10):'');
const LAMP=(x,y,tag,code,fill)=>ln(x,y,x,y+10)+`<circle cx="${x}" cy="${y+20}" r="10" fill="${fill}"/>`+ln(x-7,y+13,x+7,y+27)+ln(x+7,y+13,x-7,y+27)+ln(x,y+30,x,y+40)+
  tx(x+14,y+10,'X1','start',11)+tx(x+14,y+39,'X2','start',11)+tx(x+14,y+25,code,'start',11)+tx(x-16,y+25,tag,'end');
const V=(x,a,b)=>ln(x,a,x,b),H=(y,a,b)=>ln(a,y,b,y);
// Hovedstrøm: tre poler fra x med 24 mellom
const PX=x=>[x,x+24,x+48];
const BRK=(x,y,tag,sym)=>PX(x).map((p,i)=>ln(p,y,p,y+12)+ln(p,y+28,p,y+40)+ln(p,y+28,p-10,y+12)+ln(p-3,y+9,p+3,y+15)+ln(p+3,y+9,p-3,y+15)+
   tx(p+4,y+9,['1','3','5'][i],'start',10)+tx(p+4,y+39,['2','4','6'][i],'start',10)).join('')+ln(x-5,y+20,x+43,y+20,D)+ln(x-5,y+20,x-16,y+20,D)+
  `<path d="M${x-16} ${y+24} h-4 v-8 h-6 v8 h-4"/>`+(sym==='mag'?`<rect x="${x-44}" y="${y+14}" width="10" height="12"/>`+ln(x-34,y+20,x-30,y+20):'')+tx(x-(sym==='mag'?50:36),y+25,tag,'end');
const CON=(x,y,tag,coil)=>PX(x).map((p,i)=>ln(p,y,p,y+12)+`<path d="M${p} ${y+12} a4 4 0 0 1 0 -8" transform="translate(0 4)"/>`+ln(p,y+28,p,y+40)+ln(p,y+28,p-10,y+12)+
   tx(p+4,y+9,['1','3','5'][i],'start',10)+tx(p+4,y+39,['2','4','6'][i],'start',10)).join('')+
  (coil==='R'?ln(x+43,y+20,x+64,y+20,D)+`<rect x="${x+64}" y="${y+12}" width="22" height="16"/>`+tx(x+92,y+25,tag):ln(x-5,y+20,x-24,y+20,D)+ln(x+43,y+20,x+19,y+20,D)+`<rect x="${x-46}" y="${y+12}" width="22" height="16"/>`+tx(x-52,y+25,tag,'end'));
const RAILS=(x0,x1)=>['L1','L2','L3'].map((l,i)=>H(14+14*i,x0,x1)+tx(x0,11+14*i,l,'start',11)+tx(x1,11+14*i,l,'end',11)).join('')+H(56,x0,x1)+tx(x0,53,'PE','start',11);
const DROPS=(x,y)=>PX(x).map((p,i)=>dot(p,14+14*i)+V(p,14+14*i,y)).join('');
const cut=(cx,cy,r,x)=>cy-Math.sqrt(r*r-(x-cx)*(x-cx));
const MOT=(cx,cy,leads,from,lab)=>`<circle cx="${cx}" cy="${cy}" r="28"/>`+tx(cx,cy-2,'M','middle',14)+tx(cx,cy+15,'3~','middle',13)+
  leads.map((p,i)=>V(p,from,cut(cx,cy,28,p))+tx(p+3,cy-34,lab[i],'start',10)).join('')+tx(cx-34,cy+5,'-M1','end');
const PE=(x,cx,cy)=>dot(x,56)+V(x,56,cy)+H(cy,x,cx+28)+tx(x+4,cy-4,'PE','start',10);
const SRC=(w,y0,y1)=>H(y0,20,w)+H(y1,20,w)+tx(20,y0-6,'-T1 +24V','start',11)+tx(20,y1+14,'-T1 0V','start',11);
const wrap=(w,h,body,lab,split)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${lab}" style="background:#fff;border:1px solid #ccccc5;border-radius:6px"><g fill="none" stroke="#111" stroke-width="1.4" font-family="ui-monospace,Menlo,Consolas,monospace">${body}${ln(split,6,split,h-6,' stroke="#9aa1a9" stroke-dasharray="2 4"')}</g></svg>`;
// Felles øverste del av styrestrømmen: -S0 nødstopp, -F2 95–96, -S1 stopp
const TOP=(x,y0,extra)=>V(x,y0,y0+10)+NC(x,y0+10,'-S0','11','12','mush')+NC(x,y0+50,'-F2','95','96','therm')+NC(x,y0+90,'-S1','11','12','push')+(extra||'');
// Hovedstrøm direktestart (nivå 1–3)
const MAIN1=()=>RAILS(20,225)+DROPS(80,80)+BRK(80,80,'-F1','mag')+PX(80).map(p=>V(p,120,136)).join('')+BRK(80,136,'-F2','mag')+PX(80).map(p=>V(p,176,192)).join('')+CON(80,192,'-Q1','R')+MOT(104,300,PX(80),232,['U1','V1','W1'])+PE(205,104,300);
const C=240; // styrestrøm starter her
const P={
 1:wrap(C+330,350,MAIN1()+`<g transform="translate(${C} 0)">`+SRC(320,30,320)+TOP(110,30)+dot(110,160)+V(110,160,170)+H(160,110,200)+V(200,160,170)+
   NO(110,170,'-S2','13','14','push')+NO(200,170,'-Q1','13','14')+V(110,210,220)+V(200,210,220)+H(220,110,200)+dot(110,220)+V(110,220,230)+COIL(110,230,'-Q1')+V(110,270,320)+'</g>',
   'Strømveiskjema: hovedstrøm og styrestrøm for direktestart med nødstopp',C),
 2:wrap(C+560,350,MAIN1()+`<g transform="translate(${C} 0)">`+SRC(550,30,320)+TOP(110,30)+dot(110,160)+V(110,160,170)+H(160,110,200)+V(200,160,170)+
   NO(110,170,'-S2','13','14','push')+NO(200,170,'-Q1','13','14')+V(110,210,220)+V(200,210,220)+H(220,110,290)+dot(110,220)+dot(200,220)+V(110,220,230)+COIL(110,230,'-Q1')+V(110,270,320)+
   V(290,220,230)+LAMP(290,230,'-H1','GN','#3ddc6f')+V(290,270,320)+
   dot(380,30)+V(380,30,40)+NC(380,40,'-Q1','21','22')+V(380,80,230)+LAMP(380,230,'-H3','RD','#ff4d4d')+V(380,270,320)+
   dot(480,30)+V(480,30,40)+NO(480,40,'-F2','97','98','therm')+V(480,80,230)+LAMP(480,230,'-H2','YE','#ffd23f')+V(480,270,320)+
   dot(110,320)+dot(290,320)+dot(380,320)+'</g>',
   'Strømveiskjema: hovedstrøm og styrestrøm med nødstopp, motorvern, driftslampe, stopplampe og feillampe',C),
 3:wrap(C+430,390,MAIN1()+`<g transform="translate(${C} 0)">`+SRC(420,30,360)+TOP(110,30)+NC(110,160,'-S2','11','12','push')+dot(110,200)+V(110,200,210)+H(200,110,290)+V(200,200,210)+V(290,200,210)+
   NO(110,210,'-S3','13','14','push')+NO(200,210,'-S4','13','14','push')+NO(290,210,'-Q1','13','14')+[110,200,290].map(x=>V(x,250,260)).join('')+H(260,110,290)+dot(110,260)+dot(200,260)+dot(200,200)+
   V(110,260,270)+COIL(110,270,'-Q1')+V(110,310,360)+'</g>',
   'Strømveiskjema: nødstopp og stoppknapper i serie, startknapper og selvhold i parallell',C)
};
// Nivå 4: dreieretningsvender
{const W0=340,M=RAILS(20,W0)+DROPS(80,80)+BRK(80,80,'-F1','mag')+PX(80).map(p=>V(p,120,136)).join('')+BRK(80,136,'-F2','mag')+
   PX(80).map(p=>V(p,176,236)).join('')+[[80,188,248],[104,200,224],[128,212,200]].map(([a,y,b])=>dot(a,y)+H(y,a,b)+V(b,y,236)).join('')+
   CON(80,236,'-Q1')+CON(200,236,'-Q2','R')+PX(80).map(p=>V(p,276,320)).join('')+[[80,312,200],[104,300,224],[128,288,248]].map(([a,y,b])=>dot(a,y)+H(y,a,b)+V(b,276,y)).join('')+
   MOT(104,380,PX(80),320,['U1','V1','W1'])+PE(330,104,380),X=W0+40;
 P[4]=wrap(X+500,430,M+`<g transform="translate(${X} 0)">`+SRC(490,30,340)+TOP(110,30)+dot(110,160)+V(110,160,170)+H(160,110,380)+[200,290,380].map(x=>V(x,160,170)).join('')+dot(200,160)+dot(290,160)+
   NO(110,170,'-S2','13','14','push')+NO(200,170,'-Q1','13','14')+NO(290,170,'-S3','13','14','push')+NO(380,170,'-Q2','13','14')+
   [110,200,290,380].map(x=>V(x,210,220)).join('')+H(220,110,200)+H(220,290,380)+dot(110,220)+dot(290,220)+V(110,220,230)+V(290,220,230)+
   NC(110,230,'-Q2','21','22')+COIL(110,270,'-Q1')+NC(290,230,'-Q1','21','22')+COIL(290,270,'-Q2')+V(110,310,340)+V(290,310,340)+'</g>',
   'Strømveiskjema: dreieretningsvender med selvhold, forrigling og nødstopp',X)}
// Nivå 5: stjerne/trekant
{const W0=420,cx=104,cy=440,M=RAILS(20,W0)+DROPS(80,80)+BRK(80,80,'-F1','mag')+PX(80).map(p=>V(p,120,136)).join('')+BRK(80,136,'-F2','mag')+PX(80).map(p=>V(p,176,192)).join('')+
   CON(80,192,'-Q1')+[[80,250,200],[104,262,224],[128,274,248]].map(([a,y,b])=>dot(a,y)+H(y,a,b)+V(b,y,290)).join('')+CON(200,290,'-Q3','R')+
   [[200,436,'W2'],[224,448,'U2'],[248,460,'V2']].map(([b,y,l])=>V(b,330,y)+H(y,cx+Math.sqrt(784-(y-cy)*(y-cy)),b)+tx(b-4,y-3,l,'end',10)).join('')+
   [[200,346,320],[224,358,344],[248,370,368]].map(([a,y,b])=>dot(a,y)+H(y,a,b)+V(b,y,384)).join('')+CON(320,384,'-Q2','R')+[320,344,368].map(p=>V(p,424,436)).join('')+H(436,320,368)+dot(344,436)+
   MOT(cx,cy,PX(80),232,['U1','V1','W1'])+dot(400,56)+V(400,56,484)+H(484,cx,400)+V(cx,484,cy+28)+tx(404,480,'PE','start',10),X=W0+40;
 P[5]=wrap(X+560,500,M+`<g transform="translate(${X} 0)">`+SRC(550,30,380)+TOP(110,30)+dot(110,160)+V(110,160,170)+H(160,110,200)+V(200,160,170)+
   NO(110,170,'-S2','13','14','push')+NO(200,170,'-Q1','13','14')+V(110,210,220)+V(200,210,220)+H(220,110,470)+dot(110,220)+dot(200,220)+dot(230,220)+dot(330,220)+
   V(110,220,230)+COIL(110,230,'-Q1','nett')+V(110,270,380)+V(230,220,230)+COIL(230,230,'-K1','3 s')+V(230,270,380)+
   V(330,220,230)+NC(330,230,'-K1','15','16','delay')+NC(330,270,'-Q3','21','22')+COIL(330,310,'-Q2','Y')+V(330,350,380)+
   V(470,220,230)+NO(470,230,'-K1','15','18','delay')+NC(470,270,'-Q2','21','22')+COIL(470,310,'-Q3','Δ')+V(470,350,380)+[110,230,330].map(x=>dot(x,380)).join('')+'</g>',
   'Strømveiskjema: stjerne/trekant-start med tidsrelé, forrigling og nødstopp',X)}
document.querySelectorAll('[data-lad]').forEach(el=>el.innerHTML=P[el.dataset.lad]);
window.SWLAD={ln,tx,dot,D,NO,NC,COIL,LAMP,V,H,PX,BRK,CON,RAILS,DROPS,MOT,PE,SRC,wrap}})();
