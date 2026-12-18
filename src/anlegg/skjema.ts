// @ts-nocheck
// Skjema for del 2–4, med rekkeklemmer
import './sidepanel'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from './state';
import { $, HOST } from './basis';
import { WPRICE, fprice } from './oppgaver/del3-dimensjonering';
import { EMCPRICE, WPRICE_S } from './oppgaver/del4-frekvensomformer';
import { P, ST, TK, save } from './lagring';
import { rcache } from './tegning';
import { LPRICE, cprice } from './skap';
import { render, status } from './kobling';
import { closeModal, eprice, goTask, modal } from './vinduer';

// ---------- Skjema for del 2–4, med rekkeklemmer ----------
function schem(){const L=window.SWLAD;if(!L)return '';const{ln,tx,dot,NO,NC,COIL,LAMP,V,H,PX,BRK,CON,RAILS,DROPS,MOT,PE,SRC,wrap}=L,t=TK(),mods=t.mods;
  const TM=(x,y,tag,num)=>V(x,y-8,y-4)+`<circle cx="${x}" cy="${y}" r="3.6" fill="#fff"/>`+V(x,y+4,y+8)+tx(x-8,y+4,tag,'end',10)+tx(x+7,y+4,num,'start',10);
  const T3=(x,y,tag,nums)=>PX(x).map((p,i)=>`<circle cx="${p}" cy="${y}" r="3.6" fill="#fff"/>`+tx(p+6,y+4,nums[i],'start',9)).join('')+tx(x-10,y+4,tag,'end',10);
  const BOX=(x,y,w,h,lab)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" stroke="#6a737e" stroke-dasharray="6 4" fill="none"/>`+tx(x+4,y+h-4,lab,'start',10);
  const C=250;
  if(t.vfd){const ctl=t.vfd.spec.p12===0;
    const M=RAILS(20,225)+DROPS(80,80)+BRK(80,80,'-F1','mag')+PX(80).map(p=>V(p,120,150)).join('')+`<rect x="60" y="150" width="140" height="70"/>`+tx(130,180,'-U1','middle')+tx(130,198,'BFI-E3','middle',11)+
      ['L1','L2','L3'].map((l,i)=>tx(PX(80)[i]+3,146,l,'start',9)).join('')+['U','V','W'].map((l,i)=>tx(PX(80)[i]+3,234,l,'start',9)).join('')+
      PX(80).map(p=>V(p,220,262)).join('')+`<ellipse cx="104" cy="250" rx="40" ry="8"/>`+tx(150,248,'-W1','start',10)+tx(150,260,'skjermet','start',10)+MOT(104,300,PX(80),262,['U','V','W'])+PE(205,104,300);
    if(!ctl)return wrap(C+330,350,M+`<g transform="translate(${C} 0)">`+tx(20,40,'Tastaturstyring (P-12 = 1).','start',12)+tx(20,60,'Frigivelse: bro fra -U1 1 til 2 (DI1).','start',12)+
      V(110,90,110)+tx(118,100,'-U1 1 (+24 V)','start',11)+V(110,110,170)+tx(118,175,'-U1 2 (DI1)','start',11)+dot(110,110)+dot(110,170)+'</g>','Skjema: frekvensomformer med tastaturstyring',C);
    const c=V(110,40,60)+tx(118,46,'-U1 1 +24V','start',10)+TM(110,68,'-X2','1')+NC(110,76,'-S0','11','12','mush')+NO(110,116,'-S5','13','14','push')+TM(110,164,'-X2','2')+V(110,172,196)+tx(118,196,'-U1 2 DI1','start',10)+
      V(330,40,60)+tx(338,46,'-U1 5 +10V','start',10)+TM(330,68,'-X2','3')+V(330,76,96)+`<rect x="322" y="96" width="16" height="56"/>`+`<path d="M306 124 h18"/><path d="M318 120 l6 4 l-6 4"/>`+tx(316,100,'-R1','end')+V(330,152,180)+TM(330,188,'-X2','5')+V(330,196,216)+tx(338,216,'-U1 7 0V','start',10)+
      H(124,260,306)+V(260,124,148)+TM(260,156,'-X2','4')+V(260,164,226)+tx(268,232,'-U1 6 AI1','start',10)+
      V(470,40,60)+tx(478,46,'-U1 10','start',10)+NO(470,60,'-U1','10','11')+TM(470,108,'-X2','6')+LAMP(470,116,'-H1','GN','#3ddc6f')+V(470,156,180)+H(180,330,470)+dot(330,180)+
      BOX(36,58,114,120,'+B1')+tx(20,250,'Driftsbryteren -S5 starter (DI1), og potmeteret -R1 gir fart (AI1).','start',11)+tx(20,268,'Nødstoppen bryter DI1, så omformeren stopper.','start',11)+tx(20,286,'Reléet 10–11 lukker når omformeren er klar (P-18 = 1).','start',11);
    return wrap(C+560,350,M+`<g transform="translate(${C} 0)">`+c+'</g>','Skjema: frekvensomformer med driftsbryter, potmeter, nødstopp og klarlampe',C)}
  const two=!!mods.C,h2=mods.B&&mods.B.comps.some(c=>c.uid==='H2');
  const M=RAILS(20,225)+DROPS(80,80)+BRK(80,80,'-F1','mag')+PX(80).map(p=>V(p,120,136)).join('')+BRK(80,136,'-F2','mag')+PX(80).map(p=>V(p,176,192)).join('')+CON(80,192,'-Q1','R')+
    PX(80).map(p=>V(p,232,272)).join('')+T3(80,250,'-X1',['U1','V1','W1'])+tx(150,268,'-W1','start',10)+MOT(104,320,PX(80),272,['U1','V1','W1'])+PE(205,104,320)+`<circle cx="205" cy="250" r="3.6" fill="#fff"/>`+tx(211,254,'PE','start',9);
  let c=V(110,30,40)+TM(110,48,'-X2','1')+NC(110,56,'-S0','11','12','mush')+TM(110,104,'-X2','2')+NC(110,112,'-F2','95','96','therm');
  let y=152;
  if(two){c+=TM(110,y+8,'-X4','1')+NC(110,y+16,'-S3','11','12','push')+TM(110,y+64,'-X4','2');y+=72}
  c+=TM(110,y+8,'-X2','3')+NC(110,y+16,'-S1','11','12','push');y+=56;
  c+=dot(110,y)+H(y,110,200)+NO(110,y+10,'-S2','13','14','push')+V(110,y,y+10)+TM(110,y+58,'-X2','5')+V(200,y,y+4)+TM(200,y+12,'-X2','4')+V(200,y+20,y+24);
  if(two)c+=dot(200,y+24)+H(y+24,200,290)+V(290,y+24,y+28)+TM(290,y+36,'-X4','3')+NO(290,y+44,'-S4','13','14','push')+TM(290,y+92,'-X4','4')+V(290,y+100,y+104);
  c+=NO(200,y+24,'-Q1','13','14')+V(200,y+64,y+104)+V(110,y+66,y+104)+H(y+104,110,two?290:200)+dot(110,y+104)+(two?dot(200,y+104):'');
  const yb=y+104,lx=two?380:290,yr=yb+110;c=SRC(two?620:560,30,yr)+c;
  c+=V(110,yb,yb+10)+COIL(110,yb+10,'-Q1')+V(110,yb+50,yr)+H(yb,110,lx)+V(lx,yb,yb+4)+TM(lx,yb+12,'-X2','6')+LAMP(lx,yb+20,'-H1','GN','#3ddc6f')+V(lx,yb+60,yb+70);
  const rx=lx+90;c+=dot(rx,30)+V(rx,30,40)+NC(rx,40,'-Q1','21','22')+V(rx,80,yb+4)+TM(rx,yb+12,'-X2','7')+LAMP(rx,yb+20,'-H3','RD','#ff4d4d')+V(rx,yb+60,yb+70);
  let last=rx;if(h2){const yx=rx+90;last=yx;c+=dot(yx,30)+V(yx,30,40)+NO(yx,40,'-F2','97','98','therm')+V(yx,80,yb+4)+TM(yx,yb+12,'-X2','9')+LAMP(yx,yb+20,'-H2','YE','#ffd23f')+V(yx,yb+60,yb+70)}
  c+=H(yb+70,lx,last)+dot(lx,yb+70)+V(lx,yb+70,yb+76)+TM(lx,yb+84,'-X2','8')+V(lx,yb+92,yr)+dot(lx,yr)+dot(110,yr);
  c+=BOX(30,40,120,70,'+B1')+tx(20,yr+36,'-X2 i skapet og -X3 i bryterpanelet har samme nummer: leder n i -W2 går fra -X2 n til -X3 n.','start',10)+(two?tx(20,yr+52,'-X4 i skapet går på samme måte til -X5 ved pumpa.','start',10):'');
  return wrap(C+(two?640:h2?600:520),yr+(two?64:48),M+`<g transform="translate(${C} 0)">`+c+'</g>','Skjema for anlegget med rekkeklemmer, nødstopp og signallamper',C)}
// Start oppgaven på nytt: alt som er kjøpt selges tilbake, så eleven ikke taper credits
function taskValue(s,t){let v=0;const TB=x=>x==='skj'?WPRICE_S:WPRICE;
  if(s.F1)v+=fprice(s.F1.a);if(s.W1)v+=(TB(s.W1t)[s.W1]||0);if(s.emc)v+=EMCPRICE;if(s.E)Object.entries(s.E).forEach(([k,x])=>v+=eprice(k,x));
  Object.keys(t.mods).forEach(m=>{const x=s[m];if(!x)return;
    if(x.buy)Object.keys(x.buy).forEach(u=>{const c=t.mods[m].comps.find(c=>c.uid===u);if(c)v+=cprice(c)});
    if(x.lay)v+=x.lay.rails.length*LPRICE.r+x.lay.ducts.length*LPRICE.d});
  return v}
function resetTask(){const t=TK(),p=P(),old=ST(),was=taskValue(old,t),keep={done:old.done,sch:old.sch};
  delete p.T[t.id];const nw=ST();Object.assign(nw,keep);if(!nw.sch)delete nw.sch;
  const back=Math.max(0,was-taskValue(nw,t));HOST.g().credits+=back;delete p.seen[t.id+'A'];state.lSel=null;save();rcache.key='';closeModal();goTask(p.cur);
  status(`Oppgaven er startet på nytt.${back?` Alt du hadde kjøpt er solgt tilbake, og du fikk ${back} credits.`:''}`)}
$('rst').onclick=()=>{if(state.testing)return;const b=$('rst');if(!b.dataset.armed){b.dataset.armed=1;b.textContent='Trykk igjen: alt i oppgaven tømmes';b.classList.add('main');setTimeout(()=>{delete b.dataset.armed;b.textContent='Start oppgaven på nytt';b.classList.remove('main')},4000);return}
  delete b.dataset.armed;b.textContent='Start oppgaven på nytt';b.classList.remove('main');resetTask()};
$('sch').onclick=()=>{const st=ST(),g=HOST.g();if(!st.sch){if(g.credits<10){status('Du har ikke nok credits til skjemaet.');return}g.credits-=10;st.sch=1;save();render()}
  modal('Skjema: '+TK().title,`<div class="lad">${schem()}</div><p style="margin:10px 0 0;font-size:14px">Rekkeklemmene står som små sirkler med klemmenummer. Nødstoppen ligger først i serie, så motorvernets 95–96 og stoppknappene. Startknappene og selvholdet står i parallell.</p>`);
  const m=document.querySelector('#a-modal .modal');if(m)m.style.maxWidth='min(1100px,96vw)'};
