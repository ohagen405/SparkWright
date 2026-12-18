// @ts-nocheck
// Montasje i skapet: DIN-skinner, kabelkanaler og komponenter
import './tegning'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from './state';
import { $, COLORS, HOST, cap, dOf, esc, reduce, svg } from './basis';
import { nf } from './oppgaver/del3-dimensjonering';
import { BUY, MOT, ST, TK, dimT, pvT, save, vfdT, wx } from './lagring';
import { VF, tankT, vDisp, vDur, vMeasure, vMotTxt, vPanelO, vSlots } from './frekvensomformer';
import { M, MODS, comps, editable, short, tpos, wires, wiresOf } from './simulering';
import { plcT } from './pls/kjoring';
import { hmiT } from './hmi';
import { check } from './klemmeplan';
import { DUCTSOF, RAILS, STY, T, body, cables, ductsSvg, handles, railsSvg, rcache, routes, terms } from './tegning';
import { render, status } from './kobling';
import { modal, shop } from './vinduer';

// ---------- Montasje: DIN-skinner, kabelkanaler og komponenter ----------
export const DINT=new Set(['fuse3','fuse','psu','q1x','k1','plc','nxpf','nxad','nxda','strip','netm']);
export function benchify(md,extra=460){md.plateH=md.H;md.H+=extra;return md}
export const PLH=md=>md.plateH||md.H;
export const mm=u=>Math.round((u-18)/2);
export const asmM=m=>{const t=TK();return !!((t.build&&t.build[m])||(t.mount&&t.mount[m]))};
const mList=m=>(TK().mount&&TK().mount[m])||[];
// Bygg det du har bestått + butikk
const needBase=m=>!!(TK().mount&&TK().mount[m]);
export function based(m){return !needBase(m)||!!(ST()[m]&&ST()[m].base)}
const bought=(m,u)=>!!(ST()[m]&&ST()[m].buy&&ST()[m].buy[u]);
export function hidC(m,c){if(!needBase(m))return false;if(!based(m))return true;return mList(m).includes(c.uid)&&!bought(m,c.uid)}
export const LPRICE={r:12,d:10,dh:10,dv:10};
const CPRICE={fuse3:20,fuse:10,psu:25,q1x:35,k1:45,plc:90,nxpf:25,nxad:35,nxda:35,strip:8,pebar:10};
export const cprice=c=>CPRICE[c.type]||15;
export const ASHOP=()=>{const t=TK();return !!(t.build||t.mount)};
export function buildBase(m){const st=ST()[m];st.base=1;save();rcache.key='';render();status('Skinner, kabelkanaler og det du har montert og koblet i tidligere oppgaver er på plass. Kjøp de nye komponentene i «Butikk».')}
function baseSvg(md){const ph=PLH(md),cx=md.W/2,cy=ph/2;return `<g data-base="1" style="cursor:pointer" role="button" aria-label="Bygg det du har bestått"><rect x="${cx-330}" y="${cy-95}" width="660" height="190" rx="18" fill="#fff" stroke="#f26b1d" stroke-width="5"/>`+T(cx,cy-38,'Montasjeplaten er tom','t1','text-anchor="middle"')+T(cx,cy-6,'Skinner, kanaler og det du har gjort i tidligere oppgaver bygges med ett trykk.','t2','text-anchor="middle" fill="#4a525c"')+`<rect x="${cx-170}" y="${cy+18}" width="340" height="56" rx="12" fill="#f26b1d"/>`+T(cx,cy+54,'Bygg det du har bestått','t1','text-anchor="middle" fill="#fff"')+`</g>`}
const RAIL_PIC=`<svg viewBox="0 0 220 80" role="img" aria-label="DIN-skinne"><rect x="4" y="18" width="212" height="44" fill="#d6dade" stroke="#9aa1a9" stroke-width="2"/><rect x="4" y="26" width="212" height="28" fill="#e4e7ea"/>${[0,1,2,3].map(k=>`<rect x="${18+k*50}" y="35" width="22" height="10" rx="4" fill="#b9bfc6"/>`).join('')}</svg>`;
const DUCT_PIC=`<svg viewBox="0 0 220 90" role="img" aria-label="Kabelkanal"><rect x="4" y="20" width="212" height="56" fill="#c3c9cf" stroke="#8d949c" stroke-width="2"/>${Array.from({length:13},(_,k)=>`<rect x="${8+k*16}" y="20" width="9" height="11" fill="#9fa7af"/><rect x="${8+k*16}" y="65" width="9" height="11" fill="#9fa7af"/>`).join('')}<rect x="4" y="8" width="212" height="10" rx="3" fill="#dfe3e7" stroke="#8d949c"/></svg>`;
export const CABLE_PIC=skj=>`<svg viewBox="0 0 220 90" role="img" aria-label="Motorkabel"><rect x="4" y="27" width="130" height="36" rx="18" fill="${skj?'#4a5058':'#2b2f35'}"/>${skj?'<path d="M128 30 L150 45 L128 60" fill="none" stroke="#b9bfc6" stroke-width="5" stroke-dasharray="3 3"/>':''}${[['#1d2126',30],['#7a4a1d',40],['#8d949c',50],['#2e9e44',60]].map(([c,y],i)=>`<path d="M130 45 C160 45 170 ${y} 214 ${y}" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`+(i===3?`<path d="M130 45 C160 45 170 ${y} 214 ${y}" fill="none" stroke="#f2d21b" stroke-width="7" stroke-dasharray="8 8"/>`:'')).join('')}</svg>`;
export const EMC_PIC=`<svg viewBox="0 0 220 100" role="img" aria-label="EMC-forskruing"><polygon points="60,20 120,20 140,50 120,80 60,80 40,50" fill="#b9bfc6" stroke="#5d656e" stroke-width="3"/><rect x="140" y="34" width="60" height="32" fill="#9aa1a9" stroke="#5d656e" stroke-width="2"/>${[0,1,2,3,4,5].map(k=>`<line x1="${146+k*9}" y1="34" x2="${150+k*9}" y2="66" stroke="#5d656e" stroke-width="2"/>`).join('')}<circle cx="90" cy="50" r="16" fill="#2b2f35"/></svg>`;
export function thumbC(c){const d=dOf(c),cc=Object.assign({},c,{x:0,y:0});return `<svg viewBox="-30 -14 ${d.w+44} ${d.h+28}" role="img" aria-label="${esc(c.name)}">${body(cc)}${terms(cc).replace(/data-t="[^"]*"/g,'').replace(/data-out="[^"]*"/g,'').replace(/cursor:crosshair/g,'')}</svg>`}
export const prodA=(pic,t,d,act)=>`<article class="prod" style="margin-bottom:8px"><div class="pic">${pic}</div><div><h3>${t}</h3><p>${d}</p><div class="row" style="margin:0;align-items:center;flex-wrap:wrap;gap:8px">${act}</div></div></article>`;
export function shopA(){const t=TK(),g=HOST.g(),cr=g.credits;let h=`<p style="margin:0 0 10px">Du har <b>${cr} credits</b>. Det du kjøper, havner på arbeidsbenken under montasjeplaten.</p>`;
  Object.keys(t.build||{}).forEach(m=>{const L=ST()[m].lay||{rails:[],ducts:[]},nh=L.ducts.filter(d=>d.w>d.h).length,nv=L.ducts.length-nh;
    h+=prodA(RAIL_PIC,'DIN-skinne 35 mm','Komponentene klikkes fast på skinnen. I et ekte skap går skinnen fra kanal til kanal, selv om komponentene bare trenger en kort bit. Trykk på skinnen og velg «Tilpass mellom kanalene».',`<span class="price">${LPRICE.r} cr</span><button class="main" data-abuy="r"${cr<LPRICE.r?' disabled':''}>Kjøp</button><span style="font-size:14px">Du har ${L.rails.length} stk.</span>`)+
      prodA(DUCT_PIC,'Kabelkanal 60 mm','Kanal med fingre og lokk. Den kommer vannrett. Trykk på den og velg «Roter» for å gjøre den loddrett. Sett lengden i boksen ved siden av.',`<span class="price">${LPRICE.d} cr</span><button class="main" data-abuy="d"${cr<LPRICE.d?' disabled':''}>Kjøp</button><span style="font-size:14px">Du har ${nh} vannrette og ${nv} loddrette.</span>`)});
  Object.entries(t.mount||{}).forEach(([m,us])=>{const md=t.mods[m];
    if(!based(m)){h+=`<p class="card">Gå inn i styreskapet og trykk «Bygg det du har bestått» først. Da ser du hva som allerede er montert.</p>`;return}
    h+=us.map(u=>{const c=md.comps.find(c=>c.uid===u);if(!c)return '';const hp=(window.SWHELP&&window.SWHELP.get(c.type))||{},p=cprice(c),b=bought(m,u),ob=b&&onBench(md,c);
      const ds=(hp.s||'').replace(/^[^·]*·\s*/,'');return prodA(thumbC(c),esc(c.name==='PE-skinne'?'PE-skinne':c.name+' '+(hp.t||'')),esc(ds),
        b?(ob?`<em>ligger på arbeidsbenken</em><button data-asell="${u}">Selg tilbake (${p} cr)</button>`:'<em>montert ✓</em>'):`<span class="price">${p} cr</span><button class="main" data-abuy="c:${u}"${cr<p?' disabled':''}>Kjøp</button>`)}).join('')});
  modal('Butikk',h)}
export function aBuy(k){const t=TK(),g=HOST.g();
  if(k.startsWith('c:')){const u=k.slice(2),m=Object.keys(t.mount).find(m=>t.mount[m].includes(u)),c=t.mods[m].comps.find(c=>c.uid===u),p=cprice(c);if(g.credits<p){status('Du har ikke nok credits.');return}
    g.credits-=p;const st=ST()[m];(st.buy||(st.buy={}))[u]=1;if(st.pos)delete st.pos[u];status(`${c.name==='PE-skinne'?'PE-skinnen':c.name} ligger nå på arbeidsbenken. Dra den opp på montasjeplaten.`)}
  else{const m=Object.keys(t.build)[0],md=MODS()[m],st=ST()[m],L=st.lay||(st.lay={rails:[],ducts:[]}),p=LPRICE[k],y0=PLH(md)+60;if(g.credits<p){status('Du har ikke nok credits.');return}g.credits-=p;
    const n=k==='r'?L.rails.length:L.ducts.length;
    if(k==='r'){L.rails.push({x:80+(n%4)*30,y:y0+(n%4)*20,w:600});state.lSel={k:'r',i:L.rails.length-1}}
    if(k==='d'||k==='dh'){L.ducts.push({x:80+(n%4)*30,y:y0+110+(n%4)*20,w:800,h:50});state.lSel={k:'d',i:L.ducts.length-1}}
    if(k==='dv'){L.ducts.push({x:1000+(n%5)*70,y:y0,w:50,h:300});state.lSel={k:'d',i:L.ducts.length-1}}
    status(`${k==='r'?'DIN-skinnen':'Kabelkanalen'} ligger på arbeidsbenken. Dra den på plass, eller skriv inn målene i boksen ved siden av.${k==='d'?' Trykk «Roter» i boksen for å gjøre den loddrett.':''}`)}
  save();rcache.key='';render();shop()}
export function aSell(u){const t=TK(),m=Object.keys(t.mount).find(m=>t.mount[m].includes(u)),st=ST()[m],c=t.mods[m].comps.find(c=>c.uid===u);if(!bought(m,u))return;delete st.buy[u];if(st.pos)delete st.pos[u];HOST.g().credits+=cprice(c);save();rcache.key='';render();shop()}
let lpSig='';
export function placeLpop(){const box=$('lpop');if(!box)return;const t=TK(),m=state.view,B=t.build&&t.build[m];const L=B&&ST()[m].lay,o=B&&state.lSel&&L&&(state.lSel.k==='r'?L.rails:L.ducts)[state.lSel.i];
  if(!o||state.testing||state.view==='over'){box.hidden=true;lpSig='';return}
  const hz=state.lSel.k==='r'||o.w>o.h,len=Math.round((hz?o.w:o.h)/2),sig=JSON.stringify([state.lSel,o]);
  if(sig!==lpSig||box.hidden){lpSig=sig;const ae=document.activeElement,af=ae&&box.contains(ae)?ae.dataset.lp:null;
    box.innerHTML=`<div class="h"><b>${state.lSel.k==='r'?'DIN-skinne':hz?'Kabelkanal (vannrett)':'Kabelkanal (loddrett)'}</b><button data-lpx="close" aria-label="Lukk">×</button></div><label>X fra venstre (mm) <input type="number" data-lp="x" value="${mm(state.lSel.k==='d'&&!hz?o.x+o.w/2:o.x)}"></label><label>Y fra toppen (mm) <input type="number" data-lp="y" value="${mm(state.lSel.k==='d'&&hz?o.y+o.h/2:o.y)}"></label><label>Lengde (mm) <input type="number" data-lp="len" value="${len}"></label><div class="row">${state.lSel.k==='r'?'<button data-lpx="fit" class="main">Tilpass mellom kanalene</button>':'<button data-lpx="rot" class="main">Roter 90°</button>'}</div><div class="row"><button data-lpx="del">Selg tilbake (${LPRICE[state.lSel.k==='r'?'r':hz?'dh':'dv']} credits)</button></div><small>${state.lSel.k==='d'?(hz?'Y måles til midten av kanalen.':'X måles til midten av kanalen.'):'Y måles til overkanten av skinnen.'}</small>`;
    if(af){const ni=box.querySelector(`[data-lp="${af}"]`);if(ni)ni.focus()}}
  box.hidden=false;const el=svg.querySelector(`[data-li="${state.lSel.k}:${state.lSel.i}"]`),stg=$('stage');if(!el||!stg){box.hidden=true;return}
  const r=el.getBoundingClientRect(),sr=stg.getBoundingClientRect(),bw=box.offsetWidth,bh=box.offsetHeight;
  let x=r.right-sr.left+12,y=r.top-sr.top;if(x+bw>sr.width-6)x=r.left-sr.left-bw-12;if(x<6){x=Math.min(sr.width-bw-6,Math.max(6,r.left-sr.left));y=r.bottom-sr.top+10;if(y+bh>sr.height-6)y=r.top-sr.top-bh-10}
  y=Math.max(6,Math.min(sr.height-bh-6,y));box.style.left=x+'px';box.style.top=y+'px'}
export const movable=(m,u)=>!state.testing&&mList(m).includes(u);
state.mdrag=null;state.ldrag=null;
function benchPos(md,us){const P={};let x=60,y=PLH(md)+70,rowH=0;us.forEach(u=>{const c=md.comps.find(c=>c.uid===u);if(!c)return;const d=dOf(c);if(x+d.w>md.W-60){x=60;y+=rowH+40;rowH=0}P[u]={x,y};x+=d.w+40;rowH=Math.max(rowH,d.h)});return P}
export function applyMount(){const t=TK();if(!t.mount)return;Object.entries(t.mount).forEach(([m,us])=>{const md=t.mods[m],st=ST()[m];if(!md||!st)return;const sp=st.pos||(st.pos={}),B=benchPos(md,us);
  us.forEach(u=>{const c=md.comps.find(c=>c.uid===u);if(!c)return;if(c.fx===undefined){c.fx=c.x;c.fy=c.y}if(state.mdrag&&state.mdrag.c===c)return;const p=sp[u]||B[u];c.x=p.x;c.y=p.y})})}
export const onBench=(md,c)=>c.y+dOf(c).h>PLH(md)-20;
export function railOf(m,c){const d=dOf(c),cy=c.y+d.h/2;return RAILS(m).findIndex(r=>Math.abs(cy-(r.y+22))<=2&&c.x>=r.x-4&&c.x+d.w<=r.x+r.w+4)}
function fRailOf(m,c){const d=dOf(c),cy=(c.fy??c.y)+d.h/2;let bi=-1,bd=1e9;RAILS(m).forEach((r,i)=>{const dd=Math.abs(cy-(r.y+22));if(dd<bd){bd=dd;bi=i}});return bd<=4?bi:-1}
export const isLoose=(m,u)=>{const md=MODS()[m],c=md&&md.comps.find(c=>c.uid===u);if(!c||!mList(m).includes(u))return false;if(onBench(md,c))return true;return DINT.has(c.type)&&railOf(m,c)<0};
export const bb=(c,k=0)=>{const d=dOf(c);return{x1:c.x+k,y1:c.y+k,x2:c.x+d.w-k,y2:c.y+d.h-k}};
export const hit2=(a,b)=>a.x1<b.x2&&b.x1<a.x2&&a.y1<b.y2&&b.y1<a.y2;
const RN=['øverst','i midten','nederst'];
export const rname=(m,i)=>{const n=RAILS(m).length;return `skinne ${i+1}`+(n===3?` (${RN[i]})`:i===0?' (øverst)':i===n-1?' (nederst)':'')};
export function mountErr(m){applyMount();const md=MODS()[m],us=mList(m),A=md.comps.filter(c=>!hidC(m,c)),DU=DUCTSOF(m);
  if(!based(m))return 'Montasjeplaten er tom. Gå inn i styreskapet og trykk «Bygg det du har bestått».';
  for(const u of us)if(!bought(m,u)){const c=md.comps.find(c=>c.uid===u);if(c)return `${cap(c.name==='PE-skinne'?'PE-skinnen':c.name)} er ikke kjøpt. Åpne «Butikk» og kjøp den.`}
  for(const u of us){const c=A.find(c=>c.uid===u);if(!c)continue;const nm=c.name==='PE-skinne'?'PE-skinnen':c.name;
    if(onBench(md,c))return `${cap(nm)} ligger fortsatt på arbeidsbenken. Dra den opp på montasjeplaten.`;
    if(DINT.has(c.type)&&railOf(m,c)<0)return `${cap(nm)} er ikke klikket fast på en DIN-skinne. Dra den inntil skinnen til den smekker på plass, og pass på at den ikke stikker utenfor enden.`;
    for(const o of A){if(o===c)continue;if(hit2(bb(c,3),bb(o,3)))return `${cap(nm)} og ${o.name==='PE-skinne'?'PE-skinnen':o.name} står oppå hverandre.`}
    for(const d of DU)if(hit2(bb(c,3),{x1:d.x,y1:d.y,x2:d.x+d.w,y2:d.y+d.h}))return `${cap(nm)} dekker en kabelkanal. Kanalene må være frie, så lokket kan tas av og ledningene legges i.`;
    if(DINT.has(c.type)){const fr=fRailOf(m,c),cr=railOf(m,c);if(fr>=0&&cr!==fr)return `${cap(nm)} står på ${rname(m,cr)}, men monteringstegningen viser den på ${rname(m,fr)}.`}}
  // rekkefølge på hver skinne
  const RL=RAILS(m);for(let i=0;i<RL.length;i++){const on=A.filter(c=>DINT.has(c.type)&&c.fx!==undefined&&railOf(m,c)===i&&fRailOf(m,c)===i);if(on.length<2)continue;
    const cur=[...on].sort((a,b)=>a.x-b.x).map(c=>c.name),fas=[...on].sort((a,b)=>a.fx-b.fx).map(c=>c.name);
    if(cur.join()!==fas.join())return `Rekkefølgen på ${rname(m,i)} er feil. Fra venstre står det ${cur.join(', ')}, men tegningen viser ${fas.join(', ')}.`}
  const K1=A.find(c=>c.uid==='K1');if(K1&&us.some(u=>/^K1\d/.test(u))){let prev=K1;for(const u of ['K11','K12','K13']){const c=A.find(c=>c.uid===u);if(!c)continue;const g=c.x-(prev.x+dOf(prev).w);
      if(g<0||g>10||railOf(m,c)!==railOf(m,K1))return `NX-enhetene skal klikkes rett inntil hverandre og inntil høyre side av PLS-en, i rekkefølgen -K1.1, -K1.2, -K1.3. Bussen går gjennom kontaktene på sidene, så det kan ikke være mellomrom. ${c.name} står ${g>10?nf(Math.round(g/2))+' mm fra':'feil i forhold til'} ${prev.name}.`;prev=c}}
  return null}
export function fasLay(m){const md=MODS()[m];return{rails:(md.rails||[]).map(([y,x,w])=>({x,y,w})),ducts:(md.ducts||[]).map(d=>({...d}))}}
export function layErr(m){const md=MODS()[m],L=ST()[m].lay||{rails:[],ducts:[]},F=fasLay(m),ph=PLH(md);
  const onP=o=>o.y+(o.h||44)<=ph-10;
  if(L.rails.some(r=>!onP(r))||L.ducts.some(d=>!onP(d)))return 'Det ligger fortsatt en DIN-skinne eller kabelkanal på arbeidsbenken. Monter den på platen, eller selg den tilbake hvis den er til overs (trykk på den).';
  const used=new Set();
  for(let i=0;i<F.rails.length;i++){const f=F.rails[i],k=L.rails.findIndex((r,j)=>!used.has('r'+j)&&Math.abs(r.y-f.y)<=20&&Math.abs(r.x-f.x)<=30&&Math.abs(r.w-f.w)<=40);
    if(k<0){const near=L.rails.find(r=>Math.abs(r.y-f.y)<=80);return `DIN-skinne ${i+1} stemmer ikke med tegningen. Den skal ligge <b>${mm(f.y)} mm</b> fra toppen av platen, starte <b>${mm(f.x)} mm</b> fra venstre kant og være <b>${Math.round(f.w/2)} mm</b> lang.`+(near?` Den nærmeste skinnen ligger ${mm(near.y)} mm ned, starter ${mm(near.x)} mm fra venstre og er ${Math.round(near.w/2)} mm lang.`:'')}used.add('r'+k)}
  for(let i=0;i<F.ducts.length;i++){const f=F.ducts[i],hz=f.w>f.h,k=L.ducts.findIndex((d,j)=>!used.has('d'+j)&&(d.w>d.h)===hz&&(hz?Math.abs((d.y+d.h/2)-(f.y+f.h/2))<=20&&Math.abs(d.x-f.x)<=30&&Math.abs(d.w-f.w)<=40:Math.abs((d.x+d.w/2)-(f.x+f.w/2))<=20&&Math.abs(d.y-f.y)<=30&&Math.abs(d.h-f.h)<=40));
    if(k<0)return hz?`Den vannrette kabelkanalen ${['øverst','mellom skinne 1 og 2','mellom skinne 2 og 3'][i]||i+1} stemmer ikke med tegningen. Midten av kanalen skal ligge <b>${mm(f.y+f.h/2)} mm</b> fra toppen, den skal starte <b>${mm(f.x)} mm</b> fra venstre og være <b>${Math.round(f.w/2)} mm</b> lang.`:
      `Den loddrette kabelkanalen på ${f.x<md.W/2?'venstre':'høyre'} side stemmer ikke med tegningen. Midten skal ligge <b>${mm(f.x+f.w/2)} mm</b> fra venstre kant, starte <b>${mm(f.y)} mm</b> fra toppen og være <b>${Math.round(f.h/2)} mm</b> lang.`;used.add('d'+k)}
  if(L.rails.length>F.rails.length)return 'Det er flere DIN-skinner på platen enn tegningen viser. Trykk på den som er til overs og selg den tilbake.';
  if(L.ducts.length>F.ducts.length)return 'Det er flere kabelkanaler på platen enn tegningen viser. Trykk på den som er til overs og selg den tilbake.';
  for(const r of L.rails)for(const d of L.ducts)if(hit2({x1:r.x,y1:r.y,x2:r.x+r.w,y2:r.y+44},{x1:d.x,y1:d.y,x2:d.x+d.w,y2:d.y+d.h}))return 'En DIN-skinne og en kabelkanal ligger oppå hverandre.';
  return null}
export function ductErr(m){if(!DUCTSOF(m).length)return null;const sv=state.view;state.view=m;rcache.key='';routes();const fr=rcache.free||{},w=wiresOf(m).find(w=>fr[w.id]);state.view=sv;rcache.key='';
  return w?`Ledningen ${short(m,w.a)} – ${short(m,w.b)} går utenfor kabelkanalene. Alle ledninger i skapet skal ligge i kanalene. Velg ledningen og trykk «Autolegg ledningen».`:null}
function ghostSvg(m){const t=TK(),md=MODS()[m],st=ST()[m]||{};if(!asmM(m)||st.noGhost||state.testing)return '';let s='',first=true;
  const G=(x,y,w,h,lab,lx,ly)=>{const p=first;first=false;return `<g pointer-events="none"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#f26b1d" fill-opacity="${p?.22:.07}" stroke="#f26b1d" stroke-width="${p?5:3}" stroke-dasharray="14 9" opacity="${p?1:.75}">${p&&!reduce?'<animate attributeName="stroke-opacity" values="1;.3;1" dur="1.4s" repeatCount="indefinite"/>':''}</rect>`+T(lx??x+10,ly??y+h/2+6,lab,p?'t2':'t3','fill="#b9480c" style="paint-order:stroke;stroke:#fff;stroke-width:5px"')+`</g>`};
  if(t.build&&t.build[m]){const L=st.lay||{rails:[],ducts:[]},F=fasLay(m),used=new Set();
    F.ducts.forEach(f=>{const hz=f.w>f.h,k=L.ducts.findIndex((d,j)=>!used.has('d'+j)&&(d.w>d.h)===hz&&(hz?Math.abs((d.y+d.h/2)-(f.y+f.h/2))<=20&&Math.abs(d.x-f.x)<=30&&Math.abs(d.w-f.w)<=40:Math.abs((d.x+d.w/2)-(f.x+f.w/2))<=20&&Math.abs(d.y-f.y)<=30&&Math.abs(d.h-f.h)<=40));
      if(k>=0){used.add('d'+k);return}s+=hz?G(f.x,f.y,f.w,f.h,`Kabelkanal vannrett · X ${mm(f.x)} · Y ${mm(f.y+f.h/2)} (midten) · ${Math.round(f.w/2)} mm`,f.x+70):G(f.x,f.y,f.w,f.h,`Loddrett · X ${mm(f.x+f.w/2)} · ${Math.round(f.h/2)} mm`,f.x<md.W/2?f.x+f.w+10:f.x-300,f.y+100)});
    F.rails.forEach((f,i)=>{const k=L.rails.findIndex((r,j)=>!used.has('r'+j)&&Math.abs(r.y-f.y)<=20&&Math.abs(r.x-f.x)<=30&&Math.abs(r.w-f.w)<=40);if(k>=0){used.add('r'+k);return}
      s+=G(f.x,f.y,f.w,44,`DIN-skinne ${i+1} · X ${mm(f.x)} · Y ${mm(f.y)} · ${Math.round(f.w/2)} mm (fra kanal til kanal)`,f.x+20)})}
  if(t.mount&&t.mount[m]&&based(m))mList(m).forEach(u=>{const c=md.comps.find(c=>c.uid===u);if(!c||c.fx===undefined)return;
    const ok=bought(m,u)&&!isLoose(m,u)&&(!DINT.has(c.type)||railOf(m,c)===fRailOf(m,c));if(ok)return;const d=dOf(c);
    s+=G(c.fx,c.fy,d.w,d.h,(c.name==='PE-skinne'?'PE-skinne':c.name)+(bought(m,u)?'':' (kjøp)'),c.fx+8,c.fy+28)});
  return s}
const TS='<svg viewBox="0 0 420 230" style="width:100%;height:auto;background:#3a4048;border-radius:8px" role="img" aria-label="Illustrasjon">';
const tPlate='<rect x="10" y="10" width="400" height="210" rx="6" fill="#ccccc5"/>';
const tDuct=(x,y,w,h,o=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#c3c9cf" stroke="#8d949c" stroke-width="2" opacity="${o}"/>`;
const tRail=(x,y,w)=>`<rect x="${x}" y="${y}" width="${w}" height="14" fill="#e4e7ea" stroke="#9aa1a9" stroke-width="1.5"/>`;
const tBox=(x,y,w,h,l,f='#f4f5f7')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${f}" stroke="#3b434d" stroke-width="1.5"/><text x="${x+w/2}" y="${y+h/2+4}" font-size="11" font-weight="700" text-anchor="middle" fill="#1d2126">${l}</text>`;
const tGhost=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#f26b1d" fill-opacity=".2" stroke="#f26b1d" stroke-width="3" stroke-dasharray="7 5"/>`;
const tFrame=tPlate+tDuct(20,20,380,16)+tDuct(20,96,380,16)+tDuct(20,172,380,16)+tDuct(20,20,16,168)+tDuct(384,20,16,168);
const TOUR=[
 ['Et ryddig styreskap','<p>I et ekte styreskap sitter alt på <b>DIN-skinner</b>, og alle ledninger går i <b>kabelkanaler</b>. Vannrette kanaler går mellom radene, og loddrette kanaler går langs sidene.</p><p>Du bygger i tre trinn: <b>1)</b> skinner og kanaler, <b>2)</b> komponenter, <b>3)</b> kobling.</p>',
  TS+tFrame+tRail(36,58,348)+tRail(36,134,348)+tRail(36,196,348)+tBox(50,44,34,42,'-F1')+tBox(92,44,26,42,'-F3')+tBox(126,46,40,38,'-T1')+tBox(200,40,56,50,'-F2')+tBox(200,118,56,48,'-Q1')+tBox(110,190,48,26,'-X1','#b9bec4')+tBox(180,190,120,26,'-X2','#b9bec4')+'</svg>'],
 ['Kjøp og plasser skinner og kanaler','<p>Kjøp i <b>«Butikk»</b>. Delen havner på arbeidsbenken under platen. Dra den opp, eller <b>trykk på den</b>: da kommer en boks ved siden av, der du skriver inn <b>X</b>, <b>Y</b> og <b>lengde</b> i mm.</p><ul style="padding-left:20px"><li>Kabelkanalen kommer vannrett. Trykk <b>«Roter 90°»</b> for å gjøre den loddrett.</li><li>DIN-skinnen skal gå <b>fra kanal til kanal</b>, selv om komponentene bare trenger en kort bit. Trykk <b>«Tilpass mellom kanalene»</b>.</li></ul>',
  TS+tPlate+tDuct(20,20,380,16)+tDuct(20,20,16,190)+tDuct(384,20,16,190)+tRail(36,70,348)+'<rect x="34" y="66" width="352" height="22" fill="none" stroke="#f26b1d" stroke-width="3"/>'+'<rect x="226" y="96" width="176" height="112" rx="8" fill="#fff" stroke="#f26b1d" stroke-width="3"/><text x="238" y="118" font-size="13" font-weight="800">DIN-skinne</text><text x="238" y="140" font-size="12">X fra venstre  35 mm</text><text x="238" y="158" font-size="12">Y fra toppen  130 mm</text><text x="238" y="176" font-size="12">Lengde  737 mm</text><rect x="238" y="184" width="152" height="18" rx="5" fill="#f26b1d"/><text x="314" y="197" font-size="11" font-weight="700" fill="#fff" text-anchor="middle">Tilpass mellom kanalene</text></svg>'],
 ['Følg de oransje feltene','<p>Stiplede <b>oransje felt</b> viser hvor delene skal. Feltet som blinker, er det neste du bør gjøre. Feltet forsvinner når delen står riktig.</p><p>Linjalen langs kanten og «Vis monteringstegning» viser de samme målene. Du kan slå av feltene i sidepanelet hvis du vil prøve uten hjelp.</p>',
  TS+tFrame+tRail(36,58,348)+tGhost(36,130,348,22)+'<text x="48" y="146" font-size="12" font-weight="800" fill="#b9480c">DIN-skinne 2 · X 35 · Y 280 · 737 mm</text>'+tGhost(36,192,348,22)+'</svg>'],
 ['Monter komponentene','<p>Trykk <b>«Bygg det du har bestått»</b>. Da får du skinner, kanaler og det du har gjort før, montert og koblet. Kjøp de <b>nye</b> komponentene i butikken. De havner på arbeidsbenken.</p><p>Dra komponenten til det oransje feltet. Den <b>klikker fast</b> når den er nær skinnen. Ingen komponent kan dekke en kanal, og rekkefølgen på skinnen må stemme med tegningen.</p>',
  TS+tFrame+tRail(36,58,348)+tRail(36,134,348)+tBox(50,44,34,42,'-F1')+tBox(92,44,26,42,'-F3')+tGhost(200,40,56,50)+'<rect x="10" y="220" width="400" height="0"/>'+tBox(300,128,56,50,'-F2','#ffe3cf')+'<path d="M300 140 C260 120 250 100 256 92" fill="none" stroke="#f26b1d" stroke-width="4" marker-end="url(#tArr)"/><defs><marker id="tArr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#f26b1d"/></marker></defs></svg>'],
 ['Ledningene finner kanalene selv','<p>Du kobler som før: klikk på en klemme og så på en annen. Spillet legger ledningen <b>rett opp eller ned til nærmeste kanal</b>, videre i kanalene og ut igjen ved klemmen. Ligger en ledning utenfor, velger du den og trykker «Autolegg ledningen».</p><p>Innmatingen kommer inn nederst i skapet, på rekkeklemme <b>-X1 1, 2, 3 og PE</b>, ved siden av motorklemmene.</p>',
  TS+tFrame+tRail(36,58,348)+tRail(36,196,348)+tBox(200,40,56,50,'-F2')+tBox(60,190,84,26,'-X1  1 2 3 PE','#b9bec4')+'<path d="M80 190 V180 H40 V28 H214 V40" fill="none" stroke="#1d2126" stroke-width="4" stroke-linejoin="round"/><path d="M96 190 V182 H44 V32 H228 V40" fill="none" stroke="#7a4a1d" stroke-width="4" stroke-linejoin="round"/>'+tDuct(20,20,380,16,.55)+tDuct(20,172,380,16,.55)+tDuct(20,20,16,168,.55)+'<path d="M102 216 V230" stroke="#2b2f35" stroke-width="10"/><text x="120" y="228" font-size="11" font-weight="700" fill="#fff">-W0 fra fordelingen</text></svg>']];
export function tour(n){const p=TOUR[n],N=TOUR.length;modal('Slik bygger du et styreskap',`<p style="margin:0 0 6px;color:var(--mute);font-size:14px">${n+1} av ${N}</p><h3 style="margin:0 0 8px">${p[0]}</h3>${p[2]}${p[1]}<div class="row" style="margin-top:10px">${n?`<button data-tour="${n-1}">Forrige</button>`:''}${n<N-1?`<button class="main" data-tour="${n+1}">Neste</button>`:'<button class="main" data-tour="x">Sett i gang</button>'}</div>`)}
export function asmPending(){const t=TK();return Object.keys(t.build||{}).some(m=>layErr(m))||Object.keys(t.mount||{}).some(m=>mountErr(m))}
function benchSvg(md){if(!md.plateH)return '';const y=md.plateH;return `<rect x="0" y="${y}" width="${md.W}" height="${md.H-y}" fill="#8a6a45"/><rect x="0" y="${y}" width="${md.W}" height="14" fill="#6f5436"/>`+
  Array.from({length:6},(_,i)=>`<line x1="0" y1="${y+60+i*70}" x2="${md.W}" y2="${y+64+i*70}" stroke="#7a5c3b" stroke-width="3" opacity=".6"/>`).join('')+T(30,md.H-24,'Arbeidsbenk: dra delene opp på montasjeplaten','t2','fill="#f5e9d8"')}
function rulerSvg(md){const ph=PLH(md);let s='';for(let u=18;u<=md.W-18;u+=20){const k=(u-18)/2,big=k%100===0;s+=`<line x1="${u}" y1="18" x2="${u}" y2="${big?34:k%50===0?28:23}" stroke="#4a525c" stroke-width="${big?2:1}"/>`+(big&&k?T(u+3,46,k,'t4','fill="#4a525c"'):'')}
  for(let u=18;u<=ph-18;u+=20){const k=(u-18)/2,big=k%100===0;s+=`<line x1="18" y1="${u}" x2="${big?34:k%50===0?28:23}" y2="${u}" stroke="#4a525c" stroke-width="${big?2:1}"/>`+(big&&k?T(38,u+4,k,'t4','fill="#4a525c"'):'')}
  return `<g pointer-events="none">${s}${T(40,62,'mm','t4','fill="#4a525c"')}</g>`}
export function asmDrawing(){const t=TK(),m='A',md=MODS()[m],F=fasLay(m),ph=PLH(md),k=0.42,W=Math.round(md.W*k),H=Math.round(ph*k),B=t.build&&t.build[m];
  let g=`<rect x="${18*k}" y="${18*k}" width="${(md.W-36)*k}" height="${(ph-36)*k}" fill="#fff" stroke="#1d2126" stroke-width="2"/>`;
  F.ducts.forEach(d=>g+=`<rect x="${d.x*k}" y="${d.y*k}" width="${d.w*k}" height="${d.h*k}" fill="#d9dde2" stroke="#4a525c"/>`);
  F.rails.forEach((r,i)=>g+=`<rect x="${r.x*k}" y="${r.y*k}" width="${r.w*k}" height="${44*k}" fill="#eef0f2" stroke="#4a525c" stroke-dasharray="4 3"/><text x="${(r.x+r.w)*k+4}" y="${(r.y+30)*k}" font-size="11" font-weight="700" fill="#4a525c">${i+1}</text>`);
  if(!B)md.comps.forEach(c=>{const d=dOf(c),x=(c.fx??c.x),y=(c.fy??c.y),mv=mList(m).includes(c.uid);g+=`<rect x="${x*k}" y="${y*k}" width="${d.w*k}" height="${d.h*k}" rx="3" fill="${mv?'#ffe3cf':'#f4f5f7'}" stroke="${mv?'#f26b1d':'#9aa1a9'}" stroke-width="${mv?2:1}"/><text x="${(x+d.w/2)*k}" y="${(y+d.h/2)*k+4}" font-size="${d.w*k<40?8:11}" font-weight="700" text-anchor="middle" fill="#1d2126">${esc(c.name==='PE-skinne'?'PE':c.name)}</text>`});
  let tb='';if(B){tb='<table class="akp"><thead><tr><th>Del</th><th>Fra venstre</th><th>Fra toppen</th><th>Lengde</th></tr></thead><tbody>'+
    F.rails.map((r,i)=>`<tr><td>DIN-skinne ${i+1}</td><td>${mm(r.x)} mm</td><td>${mm(r.y)} mm (overkant)</td><td>${Math.round(r.w/2)} mm</td></tr>`).join('')+
    F.ducts.map(d=>d.w>d.h?`<tr><td>Kabelkanal vannrett</td><td>${mm(d.x)} mm</td><td>${mm(d.y+d.h/2)} mm (midten)</td><td>${Math.round(d.w/2)} mm</td></tr>`:`<tr><td>Kabelkanal loddrett</td><td>${mm(d.x+d.w/2)} mm (midten)</td><td>${mm(d.y)} mm</td><td>${Math.round(d.h/2)} mm</td></tr>`).join('')+'</tbody></table>'}
  modal('Monteringstegning '+md.loc,`<p>${B?'Mål fra øvre venstre hjørne av montasjeplaten. Skinnene er 35 mm DIN-skinner, og kanalene er 60 mm brede kabelkanaler med fingre.':'Komponentene i oransje skal du montere. Hver komponent skal på skinnen og i den rekkefølgen tegningen viser.'}</p><svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;background:#f7f8f9;border-radius:6px">${g}</svg>${tb}`)}
export function drawAsm(){const box=$('asmBox'),t=TK(),m=state.view;if(!box)return;const on=asmM(m)&&!state.testing;box.hidden=!(t.build||t.mount);if(box.hidden)return;
  if(!asmM(m)){box.innerHTML=`<div class="asm"><b>Montasje</b><p>Gå inn i styreskapet for å montere.</p><button id="a-asmDraw">Vis monteringstegning</button></div>`;return}
  let h=`<div class="asm"><b>Montasje ${MODS()[m].loc}</b>`;
  if(t.build&&t.build[m]){const L=ST()[m].lay||{rails:[],ducts:[]};
    h+=`<p>Kjøp DIN-skinner og kabelkanaler i «Butikk». De havner på arbeidsbenken. Dra dem til de oransje feltene, eller trykk på en del og skriv inn X, Y og lengde i boksen ved siden av. Linjalen langs kanten viser mm.</p><div class="row"><button data-la="tour">Slik bygger du skap</button></div>`;
    const o=null;
    if(o){const hz=state.lSel.k==='r'||o.w>o.h,len=Math.round((hz?o.w:o.h)/2);
      h+=`<div class="asel"><b>${state.lSel.k==='r'?'DIN-skinne':hz?'Kabelkanal, vannrett':'Kabelkanal, loddrett'}</b><label>Fra venstre (mm) <input type="number" data-lp="x" value="${mm(state.lSel.k==='d'&&!hz?o.x+o.w/2:o.x)}"></label><label>Fra toppen (mm) <input type="number" data-lp="y" value="${mm(state.lSel.k==='d'&&hz?o.y+o.h/2:o.y)}"></label><label>Lengde (mm) <input type="number" data-lp="len" value="${len}"></label><button data-la="del">Slett</button><small>${state.lSel.k==='d'?(hz?'Fra toppen måles til midten av kanalen.':'Fra venstre måles til midten av kanalen.'):'Fra toppen måles til overkanten av skinnen.'}</small></div>`}}
  if(t.mount&&t.mount[m]){const md=MODS()[m],nb=mList(m).filter(u=>!bought(m,u)).map(u=>md.comps.find(c=>c.uid===u).name),loose=mList(m).filter(u=>bought(m,u)&&isLoose(m,u)).map(u=>md.comps.find(c=>c.uid===u).name);
    if(!based(m))h+=`<p>Montasjeplaten er tom. Trykk «Bygg det du har bestått» for å få skinner, kanaler og det du har gjort før, montert og koblet.</p><div class="row"><button data-la="base" class="main">Bygg det du har bestått</button></div>`;
    else h+=`<p>Kjøp de nye komponentene i «Butikk». Dra dem fra arbeidsbenken og klikk dem fast på DIN-skinnen.</p>${nb.length?`<p>Ikke kjøpt: <b>${nb.map(esc).join(', ')}</b>.</p>`:''}<p>${loose.length?`Ikke montert: <b>${loose.map(esc).join(', ')}</b>.`:nb.length?'':'Alt er montert.'}</p><div class="row"></div>`}
  h+=`<label style="display:flex;gap:8px;align-items:center;margin:6px 0;font-size:14px"><input type="checkbox" data-lag="1"${(ST()[m]||{}).noGhost?'':' checked'} style="width:22px;height:22px"> Vis oransje hjelpefelt</label><button id="a-asmDraw">Vis monteringstegning</button>${t.build&&t.build[m]?'':' <button data-la="tour">Slik bygger du skap</button>'}</div>`;if(box.innerHTML!==h)box.innerHTML=h}

export function drawModule(){
  const md=M(),W=md.W,H=md.H;
  const PHH=PLH(md);let s=STY+`<rect width="${W}" height="${H}" fill="#3a4048"/><rect x="18" y="18" width="${W-36}" height="${PHH-36}" rx="6" fill="${md.motor?'#8d949c':'#ccccc5'}"/>`+benchSvg(md);
  for(let x=40;x<W-20;x+=40)for(let y=40;y<PHH-20;y+=40)s+=`<circle cx="${x}" cy="${y}" r="1.6" fill="${md.motor?'#7d848c':'#b2b8bf'}"/>`;
  s+=railsSvg(state.view);s+=ghostSvg(state.view);if(asmM(state.view))s+=rulerSvg(md);if(!based(state.view))s+=baseSvg(md);
  if(vfdT()&&!pvT()&&state.view==='A')s+=vSlots();
  s+=T(40,PHH-30,md.label,'t2',`fill="${md.motor?'#fff':'#4a525c'}"`);
  comps().forEach(c=>{if(!movable(state.view,c.uid)){s+=body(c);return}const d=dOf(c),lo=isLoose(state.view,c.uid);s+=`<g data-mc="${c.uid}" style="cursor:grab">${body(c)}`+(lo?`<rect x="${c.x-6}" y="${c.y-6}" width="${d.w+12}" height="${d.h+12}" rx="10" fill="none" stroke="#f26b1d" stroke-width="4" stroke-dasharray="10 7"/>`:'')+`</g>`});
  if(md.motor){[[360,480],[480,600],[600,360]].forEach(([a,b],i)=>{s+=`<path d="M${a} 440 L${b} 320" stroke="#7a5f20" stroke-width="3" stroke-dasharray="4 6" fill="none" opacity=".8"/>`});
    s+=T(680,395,'stiplet: viklingene U1–U2, V1–V2, W1–W2','t3','fill="#fff"')}
  s+=cables();
  const RT=routes(),ws=wires().map(w=>({w,d:RT[w.id]})).filter(x=>x.d);
  const fw=[state.selW,state.hoverW].find(id=>id&&ws.some(x=>x.w.id===id))||null;
  ws.sort((a,b)=>(a.w.id===fw)-(b.w.id===fw));
  const WX={0.75:3,1.5:4.5,2.5:5.5,4:7,6:8.5,10:10.5},DM=BUY();
  ws.forEach(({w,d})=>{const on=w.id===fw,dim=fw&&!on?' opacity=".3"':'',cu=w.c==='cu',wv=cu?10:DM?WX[wx(w)]||5:5;
    s+=`<g${dim}>`+(on?`<path d="${d}" fill="none" stroke="#f26b1d" stroke-width="${wv+8}" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/>`:`<path d="${d}" fill="none" stroke="#ccccc5" stroke-width="${wv+5}" stroke-linecap="round" stroke-linejoin="round"/>`)+
    `<path d="${d}" fill="none" stroke="${COLORS[w.c][1]}" stroke-width="${wv}" stroke-linecap="${cu?'square':'round'}" stroke-linejoin="round"/>`+
    (w.c==='wh'?`<path d="${d}" fill="none" stroke="#9aa1a9" stroke-width="1"/>`:'')+(w.c==='gg'?`<path d="${d}" fill="none" stroke="#f2d21b" stroke-width="${wv}" stroke-dasharray="10 10" stroke-linejoin="round"/>`:'')+`</g>`});
  s+=ductsSvg(state.view);
  ws.forEach(({w,d})=>s+=`<path d="${d}" fill="none" stroke="transparent" stroke-width="14" data-w="${w.id}" style="cursor:pointer"/>`);
  comps().forEach(c=>s+=terms(c));
  s+=handles();
  if(vfdT()&&!pvT()&&state.view==='A')s+=vMeasure();
  state.hl.filter(k=>k.startsWith(state.view+':')).forEach(k=>{const p=tpos(k.slice(2));if(p)s+=`<circle class="ring" cx="${p.x}" cy="${p.y}" r="17" fill="none" stroke="#f26b1d" stroke-width="4" pointer-events="none"/>`});
  s+=`<path id="a-rubber" pointer-events="none" fill="none" stroke="${COLORS[state.color][1]}" stroke-width="4" stroke-dasharray="6 5" d=""/>`;
  svg.innerHTML=s;placeLpop();
}
export function pill(x,y,m){const t=TK();let txt,bg='#ffffff',fg='#1d2126',bd='#9aa1a9';
  if(t.sandbox)txt='Åpen';else if(!editable(m)){txt='Ferdig montert';bg='#e3e7ec'}
  else{const c=check(m);txt=c.done?'Ferdig koblet ✓':c.okN?`${c.okN} av ${c.total} koblet`:'Ikke koblet';if(c.done){bg=bd='#1f9d55';fg='#fff'}else if(c.okN)bg='#ffe1cc'}
  const w=txt.length*10.5+32;
  return `<g transform="translate(${x-w/2} ${y})"><rect width="${w}" height="36" rx="18" fill="${bg}" stroke="${bd}" stroke-width="2"/>${T(w/2,25,txt,'o2',`text-anchor="middle" fill="${fg}"`)}</g>`}
function btn(u,x,y,col,lab){const p=state.live.press[u];return `<g data-btn="${u}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="32" fill="#3a3f46"/><circle cx="${x}" cy="${y}" r="${p?20:24}" fill="${p?col[1]:col[0]}" stroke="#111" stroke-width="2"/></g>`+T(x,y+54,'-'+u,'o3','text-anchor="middle"')+T(x,y+76,lab,'o3','text-anchor="middle"')}
export function esO(u,x,y){const on=!!state.live.es;return `<g data-es="${u}" style="cursor:pointer"><rect x="${x-30}" y="${y-30}" width="60" height="60" rx="6" fill="#ffd23f" stroke="#111" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${on?19:23}" fill="${on?'#8e1c1c':'#d32f2f'}" stroke="#111" stroke-width="2"/></g>`+T(x,y+54,'-'+u,'o3','text-anchor="middle"')+T(x,y+76,on?'LÅST':'NØDSTOPP','o3',`text-anchor="middle"${on?' fill="#b9480c"':''}`)}
export function lampO(u,x,y,col,lab){const on=state.live.r&&state.live.r.lamps[u];return `<circle cx="${x}" cy="${y}" r="28" fill="#3a3f46"/><circle cx="${x}" cy="${y}" r="20" fill="${on?col[0]:col[1]}"/>${on?`<circle cx="${x}" cy="${y}" r="34" fill="${col[0]}" opacity=".3"/>`:''}`+T(x,y+54,'-'+u,'o3','text-anchor="middle"')+T(x,y+76,lab,'o3','text-anchor="middle"')}
export function drawOverview(){
  const r=state.live.r||{lamps:{}},run=r.run,mods=MODS(),t=TK(),h2=mods.B&&mods.B.comps.some(c=>c.uid==='H2');
  let s=STY+`<rect width="1650" height="1000" fill="#e7e5dc"/><rect y="690" width="1650" height="40" fill="#d6d4ca"/><rect y="730" width="1650" height="270" fill="#b3b3ab"/>`;
  for(let x=0;x<1650;x+=110)s+=`<line x1="${x}" y1="730" x2="${x-60}" y2="1000" stroke="#a2a39b" stroke-width="2"/>`;
  s+=`<line x1="0" y1="730" x2="1650" y2="730" stroke="#8f9089" stroke-width="3"/><rect y="958" width="1650" height="14" fill="#f6b600"/>`+T(40,58,vfdT()?esc(TK().vfd.place):plcT()?'Pumpestasjon med PLS':'Pumpestasjon','big','fill="#1d2126"')+T(40,86,esc(t.title),'o2','fill="#4a525c"');
  if(mods.B)s+=`<rect x="560" y="116" width="${mods.C?760:540}" height="18" rx="3" fill="#9aa1a9"/>`;
  s+=`<path d="M115 190 V770 H300 V730" fill="none" stroke="#2b2f35" stroke-width="10" stroke-linejoin="round"/>`+T(128,520,'-W0','o3','fill="#4a525c"');
  if(mods.B)s+=`<path d="M560 170 V124 H1060 V${vfdT()?290:270}" fill="none" stroke="#4a5058" stroke-width="7" stroke-linejoin="round"/>`+T(640,108,`-W2 styrekabel, ${mods.B.comps.find(c=>c.uid==='X3').labels.length} nummererte ledere`,'o3','fill="#4a525c"');
  if(mods.C)s+=`<path d="M580 170 V130 H1300 V250" fill="none" stroke="#5d656e" stroke-width="6" stroke-linejoin="round"/>`+T(1110,160,'-W3, 4 ledere','o3','fill="#4a525c"');
  const DM=BUY(),w1=DM?ST().W1:1.5;
  s+=w1?`<path d="M600 700 H1270 V530" fill="none" stroke="${state.live.burnt?'#111':'#2b2f35'}" stroke-width="${DM?6+w1:10}" stroke-linejoin="round"/>`+(state.live.burnt?`<path d="M820 700 H1040" stroke="#d32f2f" stroke-width="4" stroke-dasharray="6 10"/>`:'')+T(700,690,`-W1 motorkabel ${vfdT()&&ST().W1t==='skj'?'skjermet ':''}4G${nf(w1)}${state.live.burnt?' – BRENT':''}`,'o3',`fill="${state.live.burnt?'#d32f2f':'#4a525c'}"`)
    :`<path d="M600 700 H1270 V530" fill="none" stroke="#7c858f" stroke-width="4" stroke-dasharray="10 10"/>`+T(700,690,'-W1 motorkabel mangler – kjøp i butikken','o3','fill="#b9480c"');
  s+=`<g data-info="W0" tabindex="0" role="button" aria-label="Fordeling, informasjon" style="cursor:pointer"><rect x="40" y="110" width="150" height="80" rx="6" fill="#cfd4da" stroke="#7c858f" stroke-width="2"/>`+T(54,140,'Fordeling','o2')+T(54,162,'3 × 230 V IT','o3')+T(54,180,'+ PE','o3')+`</g>`;
  const hov=(x,y,txt)=>`<g class="hov">${T(x,y,txt,'o2','text-anchor="middle" fill="#1d2126"')}</g>`;
  s+=`<g data-amod="A" tabindex="0" role="button" aria-label="Gå inn i styreskapet +A1">`+
    `<ellipse cx="420" cy="738" rx="200" ry="14" fill="#0002"/><rect x="232" y="162" width="376" height="576" rx="12" fill="none" stroke="#f26b1d" stroke-width="5" class="hov"/>`+
    `<rect x="240" y="170" width="360" height="560" rx="8" fill="#d5d9de" stroke="#7c858f" stroke-width="3"/><rect x="256" y="186" width="328" height="528" rx="5" fill="#e1e4e8" stroke="#9aa1a9"/>`+
    `<rect x="560" y="410" width="12" height="70" rx="4" fill="#3b434d"/><rect x="272" y="204" width="150" height="54" rx="4" fill="#fff" stroke="#9aa1a9"/>`+T(284,228,'+A1','t1')+T(284,250,'Styreskap','o3')+
    `<path d="M520 206 l26 46 h-52 z" fill="#ffd23f" stroke="#1d2126" stroke-width="2"/><path d="M523 218 l-8 16 h7 l-4 12 l11 -17 h-7 z" fill="#1d2126"/>`+
    [0,1,2,3,4].map(i=>`<rect x="290" y="${640+i*12}" width="120" height="5" rx="2" fill="#aeb4bb"/>`).join('')+
    (DM?`<rect x="272" y="290" width="200" height="40" rx="6" fill="${state.live.blown?'#d32f2f':'#fff'}" stroke="#9aa1a9"/>`+T(286,317,ST().F1?`-F1 ${ST().F1.ch}${ST().F1.a}${state.live.blown?' LØST UT':''}`:'-F1 mangler','o3',`fill="${state.live.blown?'#fff':'#1d2126'}"`):'')+
    (plcT()?(()=>{const pl=(r&&r.plc)||{inp:{},out:{}};return `<g transform="translate(0 ${vfdT()?120:0})"><rect x="272" y="350" width="296" height="104" rx="6" fill="#2b3036"/>`+T(284,376,'-K1 PLS NX1P2','o3','fill="#fff"')+`<circle cx="540" cy="370" r="7" fill="${pl.pow?'#3ddc6f':'#4a5058'}"/>`+
      T(284,404,'IN','t4','fill="#cfd6dd"')+Array.from({length:8},(_,i)=>`<rect x="${312+i*24}" y="394" width="14" height="12" rx="2" fill="${pl.inp['I0'+i]?'#ffd23f':'#55595f'}"/>`).join('')+
      T(284,436,'OUT','t4','fill="#cfd6dd"')+Array.from({length:8},(_,i)=>`<rect x="${312+i*24}" y="426" width="14" height="12" rx="2" fill="${pl.out['Q0'+i]?'#ff9f43':'#55595f'}"/>`).join('')+`</g>`})():'')+
    (vfdT()?`<g data-cp="U1" tabindex="0" role="button" aria-label="Frekvensomformer -U1: tastatur og parametere" style="cursor:pointer"><rect x="266" y="344" width="222" height="96" rx="9" fill="none" stroke="#f26b1d" stroke-width="4" class="hov"/><rect x="272" y="350" width="210" height="84" rx="6" fill="#3a4552"/><rect x="282" y="360" width="190" height="40" rx="4" fill="#0d1a12"/><text id="a-vodisp" x="462" y="389" text-anchor="end" class="vseg" style="font-size:24px">${esc(vDisp())}</text>`+T(284,424,state.live.vdead?'-U1 ØDELAGT':'-U1 BFI-E3 (trykk på meg)','o3',`fill="${state.live.vdead?'#ff8a65':'#fff'}"`)+`</g>`:dimT()?`<g data-cp="F2" tabindex="0" role="button" aria-label="Motorvern -F2: still inn" style="cursor:pointer"><rect x="266" y="344" width="212" height="52" rx="9" fill="none" stroke="#f26b1d" stroke-width="4" class="hov"/><rect x="272" y="350" width="200" height="40" rx="6" fill="${state.live.trip?'#d32f2f':'#fff'}" stroke="#9aa1a9"/>`+T(286,377,`-F2 ${ST().F2?nf(ST().F2)+' A':'still inn'}${state.live.trip?' UTLØST':''}`,'o3',`fill="${state.live.trip?'#fff':'#1d2126'}"`)+`</g>`:'')+hov(420,470,'Trykk for å åpne')+pill(420,124+(mods.C?-4:0),'A')+`</g>`;
  const xs=h2?[850,930,1010,1090]:[880,960,1040];
  if(mods.B&&vfdT()&&!pvT())s+=vPanelO();else if(mods.B){const has=u=>mods.B.comps.some(c=>c.uid===u),bt=[has('S0')?'S0':null,'S1','S2'].filter(Boolean),lp=['H1',has('H3')?'H3':null,h2?'H2':null].filter(Boolean);let X=n=>n===3?[870,990,1110]:n===2?[910,1070]:[990];
    if(has('S3'))bt.push('S3');const X0=X;X=n=>n===4?[850,945,1040,1135]:X0(n);
    s+=`<g data-amod="B" tabindex="0" role="button" aria-label="Gå inn bak bryterpanelet +B1">`+
    `<rect x="980" y="560" width="20" height="170" fill="#8d949c"/><rect x="940" y="724" width="100" height="10" rx="3" fill="#6a737e"/>`+
    `<rect x="792" y="262" width="396" height="306" rx="14" fill="none" stroke="#f26b1d" stroke-width="5" class="hov"/>`+
    `<rect x="800" y="270" width="380" height="290" rx="10" fill="#eceff2" stroke="#5d656e" stroke-width="3"/>`+T(816,298,'+B1 Bryterpanel','o2')+
    bt.map((u,i)=>{const x=X(bt.length)[i];return u==='S0'?esO('S0',x,350):u==='S1'?btn('S1',x,350,['#d32f2f','#8e1c1c'],'STOPP'):u==='S3'?btn('S3',x,350,['#1f9d55','#136437'],'REVERS'):btn('S2',x,350,['#1f9d55','#136437'],has('S3')?'FRAM':'START')}).join('')+
    lp.map((u,i)=>{const x=X(lp.length)[i];return u==='H1'?lampO('H1',x,470,['#3ddc6f','#2a5a3a'],'DRIFT'):u==='H3'?lampO('H3',x,470,['#ff4d4d','#5a2424'],'STOPPET'):lampO('H2',x,470,['#ffd23f','#6b5f2e'],'FEIL')}).join('')+
    hov(990,610,'Trykk for å åpne baksiden')+pill(990,222,'B')+`</g>`}
  if(mods.C)s+=`<g data-amod="C" tabindex="0" role="button" aria-label="Gå inn bak lokal betjening +B2">`+
    `<rect x="1182" y="242" width="236" height="176" rx="14" fill="none" stroke="#f26b1d" stroke-width="5" class="hov"/>`+
    `<rect x="1190" y="250" width="220" height="160" rx="10" fill="#ffd23f" stroke="#5d656e" stroke-width="3"/>`+T(1204,278,'+B2 ved pumpa','o3')+
    btn('S3',1250,318,['#d32f2f','#8e1c1c'],'STOPP').replace(/r="32"/,'r="28"')+btn('S4',1350,318,['#1f9d55','#136437'],'START').replace(/r="32"/,'r="28"')+
    pill(1300,200,'C')+`</g>`;
  const mEdit=editable('M');
  s+=`<g class="${vfdT()&&VF().weird&&run?'ashake':''}">`+
    `<ellipse cx="1370" cy="738" rx="230" ry="12" fill="#0002"/><rect x="1180" y="700" width="380" height="30" rx="4" fill="#7c858f"/>`+
    `<g data-mot="plate" tabindex="0" role="button" aria-label="Motor -M1: merkeskilt" style="cursor:pointer"><rect x="1140" y="562" width="280" height="146" rx="22" fill="none" stroke="#f26b1d" stroke-width="5" class="hov"/>`+
    `<rect x="1150" y="590" width="34" height="110" rx="6" fill="#3f5870"/>`+
    `<rect x="1180" y="570" width="230" height="130" rx="18" fill="#4d6a86" stroke="#2f4255" stroke-width="3"/>`+[0,1,2,3,4,5,6].map(i=>`<line x1="${1200+i*30}" y1="582" x2="${1200+i*30}" y2="688" stroke="#3f5870" stroke-width="4"/>`).join('')+
    `<rect x="1340" y="584" width="56" height="34" rx="3" fill="#111" stroke="#9aa1a9" stroke-width="2"/>`+[0,1,2].map(i=>`<rect x="${1346}" y="${590+i*8}" width="${i===1?30:44}" height="3" fill="#ccccc5"/>`).join('')+
    (state.live.mburnt?`<rect x="1180" y="570" width="230" height="130" rx="18" fill="#1d2126" opacity=".75"/>`:'')+
    (vfdT()&&!state.live.mburnt?T(1290,664,vMotTxt(r),'o2',`id="a-vhz" text-anchor="middle" fill="${run?(VF().weird?'#ffd23f':'#9ff0b8'):'#d0d8e0'}"`):T(1290,664,state.live.mburnt?'BRENT':run?(r.dir<0?(t.rev?'går revers':'går FEIL VEI'):r.mode==='Y'?'går svakt (Y)':'går'):'står','o2',`text-anchor="middle" fill="${state.live.mburnt?'#ff8a65':run?'#9ff0b8':'#d0d8e0'}"`))+`</g>`+
    `<g data-mot="box" tabindex="0" role="button" aria-label="Koblingsboksen på motor -M1: klembrett" style="cursor:pointer"><rect x="1232" y="522" width="86" height="60" rx="9" fill="none" stroke="#f26b1d" stroke-width="5" class="hov"/>`+
    `<rect x="1240" y="530" width="70" height="44" rx="5" fill="${mEdit?'#f26b1d':'#3f5870'}" stroke="#2f4255" stroke-width="2"/>`+T(1275,558,'-M1','o3','text-anchor="middle" fill="#fff"')+`</g>`+
    `<rect x="1410" y="625" width="30" height="20" fill="#9aa1a9"/>`+
    `<circle cx="1500" cy="635" r="62" fill="#3a6ea5" stroke="#244b73" stroke-width="3"/><circle cx="1500" cy="635" r="20" fill="#244b73"/>`+
    `<path d="M1530 580 V440 H1650" fill="none" stroke="#244b73" stroke-width="30"/><path d="M1530 580 V440 H1650" fill="none" stroke="#6fa8dc" stroke-width="10" stroke-dasharray="12 12" ${run?(vfdT()?`id="a-vflow" class="aflow${VF().weird?' ajerk':''}" style="animation-duration:${vDur()}s"`:r.mode==='Y'?'class="aflow" style="animation-duration:1.8s"':'class="aflow"'):'opacity=".35"'}/>`+
    `<path d="M1562 650 H1650" fill="none" stroke="#244b73" stroke-width="30"/>`+
    (DM&&MOT()?T(1275,510,`${esc(MOT().name)} ${nf(MOT().kw)} kW`,'o3','text-anchor="middle" fill="#1d2126"'):'')+
    T(1365,778,'-M1 '+(vfdT()?esc(MOT().name.toLowerCase()):'pumpemotor'),'o3','text-anchor="middle" fill="#1d2126"')+
    T(1365,802,`motoren: merkeskilt · koblingsboksen: ${mEdit?'koble klembrettet':'se klembrettet'}`,'o3','text-anchor="middle" fill="#4a525c"')+`</g>`;
  if(hmiT()){const hm=(r&&r.hmi)||{};s+=`<g data-cp="HMI" tabindex="0" role="button" aria-label="HMI -A3: IP-innstillinger" style="cursor:pointer"><rect x="272" y="266" width="190" height="72" rx="8" fill="#2b3036"/><rect x="282" y="272" width="170" height="58" rx="4" fill="${hm.pow?'#0f2a3f':'#1d2126'}"/>`+T(292,294,'-A3 HMI','t3','fill="#fff"')+T(292,318,hm.pow?(hm.ok?'online':'ingen forbindelse'):'av','t4',`fill="${hm.ok?'#59ff8a':'#ff8a65'}"`)+`</g>`}
  if(tankT()){const L=Math.max(0,Math.min(100,state.live.lvm??state.live.lvl??40)),wy=384-264*L/100,spv=(state.live.plc&&state.live.plc.a&&state.live.plc.a.SP_Nivaa),spy=spv!=null?384-264*Math.max(0,Math.min(8000,spv))/8000:null;
    s+=`<path d="M1600 440 V384" fill="none" stroke="#244b73" stroke-width="30"/><path d="M1462 360 H1400 V470" fill="none" stroke="#244b73" stroke-width="18"/>`+
      `<path d="M1386 404 L1414 424 L1414 404 L1386 424 Z" fill="#9aa1a9" stroke="#3b434d" stroke-width="3"/><line x1="1400" y1="414" x2="1400" y2="396" stroke="#3b434d" stroke-width="3"/><rect x="1390" y="388" width="20" height="8" fill="#3b434d"/>`+T(1370,418,'-V1','t4','text-anchor="end" fill="#4a525c"')+T(1400,494,`uttak ${Math.round(state.pvFlow*100)} %`,'t4','text-anchor="middle" fill="#4a525c" id="a-tkout"')+
      `<rect x="1460" y="114" width="160" height="276" rx="10" fill="#eef3f7" stroke="#3b434d" stroke-width="4"/><rect id="a-tkw" x="1464" y="${wy.toFixed(1)}" width="152" height="${(384-wy+2).toFixed(1)}" fill="#6fa8dc" opacity=".85"/>`+
      [25,50,75].map(k=>`<line x1="1460" y1="${384-2.64*k}" x2="1476" y2="${384-2.64*k}" stroke="#3b434d" stroke-width="2"/>`).join('')+
      (spy!=null?`<line id="a-tksp" x1="1464" y1="${spy.toFixed(1)}" x2="1616" y2="${spy.toFixed(1)}" stroke="#f26b1d" stroke-width="3" stroke-dasharray="8 6"/>`:'')+
      `<text id="a-tklv" x="1540" y="262" text-anchor="middle" class="o2" fill="#1d2126">${nf(Math.round(L*10)/10)} %</text>`+T(1540,140,'Tank T1','t4','text-anchor="middle" fill="#4a525c"')+
      `<g data-info="B1" tabindex="0" role="button" aria-label="Nivåtransmitter -B1, informasjon" style="cursor:pointer"><rect x="1574" y="84" width="40" height="30" rx="5" fill="#ffd23f" stroke="#5d656e" stroke-width="2"/>`+T(1594,104,'-B1','t4','text-anchor="middle"')+`<line x1="1594" y1="118" x2="1594" y2="${(wy-4).toFixed(1)}" stroke="#ffd23f" stroke-width="2" stroke-dasharray="4 5"/></g>`+
      `<path d="M1574 98 H1440 V150" fill="none" stroke="#4a5058" stroke-width="5"/>`+T(1436,172,'-W4 til +A1','t4','text-anchor="end" fill="#4a525c"')}
  if(pvT()&&!TK().tank){const b=Math.min(10,state.live.bar||0),a=-135+270*b/10;
    s+=`<g data-info="B1" tabindex="0" role="button" aria-label="Trykktransmitter -B1, informasjon" style="cursor:pointer"><rect x="1578" y="372" width="24" height="56" fill="#9aa1a9" stroke="#5d656e" stroke-width="2"/><rect x="1566" y="392" width="48" height="30" rx="5" fill="#ffd23f" stroke="#5d656e" stroke-width="2"/>`+T(1590,412,'-B1','t4','text-anchor="middle"')+
      `<circle cx="1590" cy="330" r="44" fill="#fff" stroke="#3b434d" stroke-width="4"/>`+[0,2,4,6,8,10].map(i=>{const q=(-135+27*i)*Math.PI/180;return `<line x1="${(1590+34*Math.sin(q)).toFixed(1)}" y1="${(330-34*Math.cos(q)).toFixed(1)}" x2="${(1590+40*Math.sin(q)).toFixed(1)}" y2="${(330-40*Math.cos(q)).toFixed(1)}" stroke="#3b434d" stroke-width="3"/>`}).join('')+
      `<line id="a-pvndl" x1="1590" y1="330" x2="1590" y2="296" stroke="#d32f2f" stroke-width="4" stroke-linecap="round" transform="rotate(${a.toFixed(1)} 1590 330)"/><circle cx="1590" cy="330" r="5" fill="#3b434d"/>`+
      T(1590,268,'0–10 bar','t4','text-anchor="middle" fill="#4a525c"')+`<text id="a-pvbar" x="1500" y="336" text-anchor="end" class="o2" fill="#1d2126">${nf(Math.round(b*10)/10)} bar</text>`+`</g>`+
      `<path d="M1580 440 V470 H1440" fill="none" stroke="#4a5058" stroke-width="5"/>`+T(1450,492,'-W4 til +A1','t4','fill="#4a525c"')}
  svg.innerHTML=s;
}
