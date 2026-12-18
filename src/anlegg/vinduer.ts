// @ts-nocheck
// Vinduer, og EMC og støy i del 5–8
import './kobling'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from './state';
import { $, HOST, esc } from './basis';
import { IZ, WPRICE, XS, fprice, nf } from './oppgaver/del3-dimensjonering';
import { EMCPRICE, WPRICE_S } from './oppgaver/del4-frekvensomformer';
import { TL } from './oppgaver/del8-pid';
import { BUY, P, ST, TK, save, vfdT } from './lagring';
import { cpClose, done, f1Card, openT, shopV, tankT } from './frekvensomformer';
import { simLive } from './simulering';
import { ASHOP, CABLE_PIC, aBuy, aSell, prodA, shopA, tour } from './skap';
import { render, setView, status } from './kobling';
import { drawSteps, feedback } from './test';

// ---------- Vinduer ----------
let lastFocus=null;
let shopCap=null;
export function modal(title,html){if(shopCap!==null){shopCap+=html.replace(/Du har <b>\d+ credits<\/b>\. /,'');return}lastFocus=document.activeElement;document.querySelector('#a-modal .modal').style.maxWidth='';$('mTitle').textContent=title;$('mBody').innerHTML=html;$('modal').hidden=false;$('mClose').focus()}
export function closeModal(){$('modal').hidden=true;if(lastFocus&&lastFocus.focus)lastFocus.focus()}
$('mClose').onclick=closeModal;$('modal').onclick=e=>{if(e.target===$('modal'))closeModal()};
export function info(k){
  if(k==='M1')modal('Pumpemotor -M1',`<p>Asynkronmotor som driver pumpa. Motorkabelen <b>-W1</b> (4G1,5: sort, brun, grå og gul/grønn) er ferdig koblet i koblingsboksen på motoren.</p><ul><li>Merkeskilt: Δ 230 V / Y 400 V, 1,5 kW</li><li>Klemmebrett: U1, V1, W1 nederst og W2, U2, V2 øverst, pluss PE</li><li>På 230 V IT kobles motoren i trekant</li></ul><p>I styreskapet lander kabelen på rekkeklemmene <b>-X1</b>. Motorens koblingsboks kobler du selv i oppgaven «Motorens koblingsboks».</p>`);
  if(k==='B1'&&tankT()){modal('Nivåtransmitter -B1',`<p>Måler nivået i tanken T1 ovenfra med radar. Måleområde <b>0–100 %</b>, utgang <b>4–20 mA</b>, totråds.</p><ul><li>0 % = 4 mA, 100 % = 20 mA. Under 4 mA betyr brudd i sløyfen.</li><li>NX-AD2204 gjør strømmen om til 0–8000, så 1 % = 80 og 50 % = 4000.</li><li>Transmitteren demper målingen litt (1 s), og vannet bruker et par sekunder i røret fra pumpa til tanken. Derfor reagerer nivået litt forsinket, og en for hissig regulator får nivået til å svinge.</li></ul><p>Kabelen <b>-W4</b> lander på -X4 i styreskapet: 1 = +, 2 = −.</p>`);return}
  if(k==='B1')modal('Trykktransmitter -B1',`<p>Måler trykket i røret etter pumpa. Måleområde <b>0–10 bar</b>, utgang <b>4–20 mA</b>, totråds.</p><ul><li>Totråds betyr at transmitteren får spenning gjennom selve strømsløyfen: +24 V inn på +, og strømmen ut på − går videre til den analoge inngangen og tilbake til 0 V.</li><li>0 bar = 4 mA, 10 bar = 20 mA. Under 4 mA betyr brudd i sløyfen.</li><li>NX-AD2204 gjør strømmen om til 0–8000, så 1 bar = 800.</li></ul><p>Kabelen <b>-W4</b> lander på -X4 i styreskapet: 1 = +, 2 = −.</p>`);
  if(k==='W0')modal('Fordeling',`<p>Anlegget får strøm fra fordelingen gjennom kabelen <b>-W0</b>: 3 × 230 V IT-nett med jord (PE), uten nøytralleder.</p>`);
}
function taskList(){
  modal('Oppgaver i del 2',`<ul class="atasks">${TL().map((t,i)=>{const s=P().T[t.id],op=openT(i),cur=i===P().cur;
    return `<li><div class="ti"><b>${t.sandbox?'':i+1+'. '}${esc(t.title)}</b>${s&&s.done?' ✓':''}<small>${esc(t.sub)}${t.reward?` · ${t.reward} credits`:''}</small></div>${cur?'<span class="lock">spilles nå</span>':op?`<button data-task="${i}" class="${s&&s.done?'':'main'}">${s&&s.done?'Spill igjen':'Spill'}</button>`:'<span class="lock">låst</span>'}</li>`}).join('')}</ul>`+
    (TL().filter(t=>!t.sandbox).every((t,i)=>done(i))?`<div class="row"><button id="a-dip2">Vis diplom for del 2</button></div>`:''));
}
$('mBody').addEventListener('click',e=>{const tb=e.target.closest('[data-tour]');if(tb){if(tb.dataset.tour==='x')closeModal();else tour(+tb.dataset.tour);return}const eb=e.target.closest('[data-ebuy]');if(eb){eBuy(eb.dataset.ebuy);return}const ab=e.target.closest('[data-abuy]');if(ab){aBuy(ab.dataset.abuy);return}const as=e.target.closest('[data-asell]');if(as){aSell(as.dataset.asell);return}const by=e.target.closest('[data-buy]');if(by){const st=ST(),g=HOST.g();
    if(by.dataset.buy==='F1'){const a=+$('bA').value,ch=$('bC').value,pr=fprice(a),back=st.F1?fprice(st.F1.a):0;if(g.credits+back<pr){status('Du har ikke nok credits.');return}g.credits+=back-pr;st.F1={a,ch};state.live.blown=false;status(`Sikring ${ch}${a} er montert som -F1.`)}
    else if(by.dataset.buy==='EMC'){if(st.emc)return;if(g.credits<EMCPRICE){status('Du har ikke nok credits.');return}g.credits-=EMCPRICE;st.emc=true;status('EMC-forskruing og skjermklemme er montert.')}
    else{const x=+$('bW').value,tp=vfdT()?$('bWT').value:'pvc',TB=t=>t==='skj'?WPRICE_S:WPRICE,pr=TB(tp)[x],back=st.W1?TB(st.W1t)[st.W1]:0;if(g.credits+back<pr){status('Du har ikke nok credits.');return}g.credits+=back-pr;st.W1=x;st.W1t=tp;state.live.burnt=false;status(`Motorkabel ${tp==='skj'?'skjermet ':''}4G${nf(x)} er trukket.`)}
    save();simLive();render();shop();return}
  const b=e.target.closest('[data-task]');if(b){closeModal();goTask(+b.dataset.task);return}if(e.target.id==='a-dip2'){closeModal();HOST.diploma(2)}});
$('tasksBtn').onclick=()=>HOST.levels();
// ---------- EMC og støy i del 5–8 ----------
const SUP_PIC=`<svg viewBox="0 0 220 100" role="img" aria-label="Spoledemper (RC-ledd)"><path d="M20 50 H62 M158 50 H200" stroke="#7d5400" stroke-width="5"/><rect x="62" y="22" width="96" height="56" rx="6" fill="#3a3f43"/><rect x="72" y="32" width="40" height="14" fill="#e9ebe8"/><text x="92" y="43" font-size="11" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" fill="#222">RC</text><text x="110" y="68" font-size="11" text-anchor="middle" font-family="Barlow Condensed,sans-serif" fill="#e9ebe8">24 V DC · A1–A2</text><circle cx="20" cy="50" r="7" fill="#c9a24a"/><circle cx="200" cy="50" r="7" fill="#c9a24a"/></svg>`;
const SIG_PIC=`<svg viewBox="0 0 220 90" role="img" aria-label="Signalkabel"><rect x="4" y="31" width="130" height="28" rx="14" fill="#7d8388"/><path d="M128 34 L150 45 L128 56" fill="none" stroke="#b9bfc6" stroke-width="5" stroke-dasharray="3 3"/><path d="M130 45 C160 45 170 34 214 34" fill="none" stroke="#f4f4f1" stroke-width="7" stroke-linecap="round"/><path d="M130 45 C160 45 170 56 214 56" fill="none" stroke="#7a4a1d" stroke-width="7" stroke-linecap="round"/></svg>`;
const ETH_PIC=`<svg viewBox="0 0 220 90" role="img" aria-label="Ethernet-kabel med RJ45"><path d="M4 45 H120" stroke="#2e7d4f" stroke-width="16" stroke-linecap="round"/><rect x="118" y="26" width="66" height="38" rx="4" fill="#b9bfc6" stroke="#6b737b" stroke-width="2"/><rect x="184" y="32" width="26" height="26" rx="2" fill="#d6dade" stroke="#6b737b" stroke-width="2"/>${[0,1,2,3].map(k=>`<rect x="${188+k*5}" y="36" width="3" height="10" fill="#c9a24a"/>`).join('')}</svg>`;
export const EMCI={
 sup:{t:'Spoledemper (RC-ledd) for kontaktorspolene',pic:SUP_PIC,step:'spoledemper på kontaktorspolene',
  d:'Klipses over A1–A2 på kontaktoren. Når spolen slipper, tar RC-leddet spenningstoppen, så den ikke sprer støy i skapet.',
  opts:()=>[['ja',`Monter på ${TK().rev?'-Q1 og -Q2':'-Q1'}`,TK().rev?12:6]],ok:'ja',
  hint:'Kontaktorspolen styres fra en PLS-utgang. Kjøp <b>spoledemper (RC-ledd)</b> i «Butikk» under «EMC og støy».'},
 w4:{t:'Signalkabel -W4 til transmitteren',pic:SIG_PIC,step:'skjermet signalkabel, skjermen jordet i én ende',
  d:'4–20 mA-signalet fra transmitteren er svakt og følsomt for støy fra omformeren og motorkabelen.',
  opts:()=>[['pvc','2 × 0,75 uskjermet',4],['skj2','Skjermet 2 × 0,75, skjerm jordet i begge ender',8],['skj1','Skjermet 2 × 0,75, skjerm jordet i skapet',8]],ok:'skj1',
  hint:'Analoge 4–20 mA-signaler er følsomme for støy. Velg riktig <b>signalkabel -W4</b> i «Butikk» under «EMC og støy».'},
 eth:{t:'Ethernet-kabel mellom HMI og PLS',pic:ETH_PIC,step:'skjermet Ethernet-kabel',
  d:'HMI-en og PLS-en snakker over Ethernet, i et skap der omformeren lager mye støy.',
  opts:()=>[['utp','U/UTP Cat 5e, uskjermet kontorkabel',4],['stp','S/FTP Cat 6 industrikabel med skjermede RJ45',8]],ok:'stp',
  hint:'Skapet har frekvensomformer. Velg riktig <b>Ethernet-kabel</b> i «Butikk» under «EMC og støy».'},
 w1:{step:'skjermet motorkabel med jordet skjerm',hint:'Omformeren sender raske spenningspulser ut i motorkabelen. Kjøp <b>skjermet motorkabel</b> og <b>EMC-forskruing</b> i «Butikk».'}};
export const eprice=(k,v)=>{const o=EMCI[k]&&EMCI[k].opts&&EMCI[k].opts().find(x=>x[0]===v);return o?o[2]:0};
const EOF=()=>ST().E||(ST().E={});
function emcCards(){const t=TK(),E=EOF(),cr=HOST.g().credits;return (t.emcN||[]).filter(k=>k!=='w1').map(k=>{const I=EMCI[k],cur=E[k],o=I.opts().find(x=>x[0]===cur);
  return prodA(I.pic,I.t,I.d+(o?` <b>Valgt nå: ${o[1]}.</b>`:''),I.opts().map(([v,l,p])=>v===cur?`<em>✓ ${l}</em>`:`<button${p>cr+eprice(k,cur)?' disabled':''} data-ebuy="${k}:${v}">${l} – ${p} cr</button>`).join(''))}).join('')}
function eBuy(x){const [k,v]=x.split(':'),E=EOF(),g=HOST.g(),back=eprice(k,E[k]),pr=eprice(k,v);if(g.credits+back<pr){status('Du har ikke nok credits.');return}g.credits+=back-pr;E[k]=v;save();status(`${EMCI[k].t}: ${EMCI[k].opts().find(o=>o[0]===v)[1]}.`);render();shop()}
export function emcErr(){const t=TK(),st=ST(),E=st.E||{},tank=!!t.tank,ai=tank?'AI_Nivaa':'AI_Trykk';
  for(const k of t.emcN||[]){
    if(k==='w1'){if(!st.W1)return 'Motorkabelen -W1 mangler. Kjøp skjermet motorkabel i «Butikk».';
      if(st.W1t!=='skj')return 'Analogsignalet til omformeren hopper, og PLS-en mister kontakten med analogenhetene innimellom. Omformeren lager raske spenningspulser i motorkabelen, og en <b>uskjermet</b> kabel sender støyen ut som en antenne (EMI). Bruk <b>skjermet motorkabel</b> og jord skjermen i begge ender.';
      if(!st.emc)return 'Motorkabelen er skjermet, men skjermen er ikke jordet. En skjerm som ikke er koblet til jord, skjermer ikke. Kjøp <b>EMC-forskruing og skjermklemme</b> i «Butikk».';continue}
    const v=E[k];if(!v)return k==='sup'?`Pumpa startet av seg selv da kontaktoren slapp! En kontaktorspole er en induktiv last. Når strømmen brytes, lager spolen en spenningstopp på flere hundre volt. Støyen slår over på inngangsledningene, og PLS-en leser et falskt startsignal. Monter <b>spoledemper (RC-ledd)</b> over A1–A2 på ${t.rev?'kontaktorene':'kontaktoren'}. Den finner du i «Butikk» under «EMC og støy».`:`${EMCI[k].t} er ikke valgt. Åpne «Butikk» og velg under «EMC og støy».`;
    
    if(k==='w4'&&v==='pvc')return `Målingen hopper! ${ai} svinger flere hundre enheter når omformeren går. Den uskjermede signalkabelen ligger nær motorkabelen og fanger opp støy (EMI). Bruk <b>skjermet signalkabel</b> og jord skjermen i skapet.`;
    if(k==='w4'&&v==='skj2')return `Målingen driver og viser feil med flere prosent. Skjermen er jordet i begge ender, men jordpotensialet ute ved ${tank?'tanken':'røret'} er ikke helt likt det i skapet. Da går det en utjevningsstrøm i skjermen (<b>jordsløyfe</b>), som forstyrrer det svake analoge signalet. For analoge signaler jorder vi skjermen <b>i én ende</b>, i skapet.`;
    if(k==='eth'&&v==='utp')return 'HMI-en mister forbindelsen med PLS-en innimellom når omformeren går, og knappene reagerer ikke. En uskjermet kontorkabel (U/UTP) fanger opp støy fra omformeren og motorkabelen. I industrien bruker vi <b>skjermet kabel (S/FTP) med skjermede RJ45-plugger</b>, som jordes gjennom kontaktene.'}
  return null}
export function shop(){const cr=HOST.g().credits;shopCap='';if(ASHOP()){shopCap+='<h3 class="shopcat">Styreskapet</h3>';shopA()}if(BUY()){shopCap+='<h3 class="shopcat">Kurs, vern og kabel</h3>';if(vfdT())shopV();else shopD()}if((TK().emcN||[]).some(k=>k!=='w1'))shopCap+='<h3 class="shopcat">EMC og støy</h3>'+emcCards();
  const h=shopCap;shopCap=null;const mo=document.querySelector('#a-modal .modal'),ms=mo?mo.scrollTop:0,re=!$('modal').hidden&&$('mTitle').textContent==='Butikk';
  modal('Butikk',`<p style="margin:0 0 6px">Du har <b>${cr} credits</b>.</p>`+h);if(re&&mo)mo.scrollTop=ms}
function shopD(){const st=ST(),f=st.F1||{a:10,ch:'C'},cr=HOST.g().credits;
  modal(`Butikk – del ${state.PART}`,`<p style="margin:0 0 10px">Du har <b>${cr} credits</b>. Det du kjøper, monteres med en gang. Bytter du, får du tilbake det du betalte for det gamle.</p>
  ${f1Card(st)}
  <div class="card" style="display:grid;grid-template-columns:120px minmax(0,1fr);gap:12px"><div class="pic" style="background:linear-gradient(#d3d8de,#c2c8cf);border-radius:9px;padding:6px;display:flex;align-items:center">${CABLE_PIC(false)}</div><div><h3 style="margin:0 0 6px">Motorkabel -W1 (4G, PVC)</h3><p style="margin:0 0 8px;color:var(--mute);font-size:14px">Fra -X1 i styreskapet til motoren. Fire ledere: sort, brun, grå og gul/grønn.</p>
   <div class="row" style="margin:0;align-items:center"><label>Tverrsnitt <select id="a-bW">${XS.slice(1).map(x=>`<option value="${x}"${x===(st.W1||1.5)?' selected':''}>4G${nf(x)} mm² (Iz ${IZ[x]} A) – ${WPRICE[x]} credits</option>`).join('')}</select></label><button class="main" data-buy="W1">Kjøp og trekk</button></div>
   <p style="margin:8px 0 0;font-size:14px">${st.W1?`Trukket nå: <b>4G${nf(st.W1)}</b>`:'Ingen motorkabel trukket.'}</p></div></div>`)}
$('shopBtn').onclick=shop;$('menuBtn').onclick=()=>HOST.menu();
export function goTask(i){cpClose();state.plSel=null;state.plClr=0;P().cur=i;const minC=state.PART===8?150:state.PART===7?150:state.PART===6?150:state.PART===5?150:state.PART===4?160:state.PART===3?120:state.PART===2?200:0,vis=P().vis=P().vis||{};if(!vis[i]&&!TL()[i].sandbox){vis[i]=1;if(HOST.g().credits<minC)HOST.g().credits=minC}save();state.live={press:{},E:new Set(),trip:false,r:null};state.hl=[];feedback('','');drawSteps([]);simLive();setView('over');
  status(TL()[i].sandbox?(state.PART===8?'Fri tankregulering: prøv PID-innstillinger, HMI-bildet og uttaket.':state.PART===7?'Fritt HMI-anlegg: endre HMI-bildet og programmet.':state.PART===6?'Fri pumpestasjon: endre programmet, parameterne og forbruket.':state.PART===5?'Fritt PLS-anlegg: skriv programmet ditt under anlegget og prøv det med knappene.':state.PART===4?'Prøvebenk: alt er montert. Prøv tastaturet, driftsbryteren og potmeteret.':state.PART===3?'Prøvebenk: trykk på motoren for å bytte motor, og prøv deg fram.':'Fritt anlegg: alle moduler er tomme, og det er ingen test.'):`Oppgave ${i+1}: ${TL()[i].title}.`)}
