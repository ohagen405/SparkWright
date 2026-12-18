// @ts-nocheck
// HMI (del 7 og 8)
import './pls/ladder-editor'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from './state';
import { $, esc } from './basis';
import { nf } from './oppgaver/del3-dimensjonering';
import { plcHW } from './oppgaver/del5-pls';
import { ST, TK, save } from './lagring';
import { uiDown } from './frekvensomformer';
import { simLive } from './simulering';
import { IOV, MEMV, PLCS, anVal, cloneP, plcVal } from './pls/kjoring';
import { HVV, IVV } from './pls/ladder-editor';
import { render } from './kobling';
import { root } from './apne-lukke';

// ---------- HMI (del 7 og 8) ----------
export const HMI_NAME='Omron NA5-7W001 · Sysmac Studio';
export const hmiT=()=>!!TK().hmi;
const ipP=x=>{const m=String(x||'').trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);if(!m)return null;const a=m.slice(1).map(Number);return a.every(v=>v<=255)?a:null};
export function hmiIP(){const c=ST().ip||{},ip=ipP(c.ip),mk=ipP(c.mask),pl=ipP(c.plc);
  if(!ip)return 'HMI-ens IP-adresse er ikke gyldig. Skriv fire tall fra 0 til 255 med punktum mellom, for eksempel 192.168.250.10.';
  if(!mk||mk.join('.')!=='255.255.255.0')return 'Nettmasken skal være 255.255.255.0. Da må de tre første tallene i IP-adressen være like hos PLS-en og HMI-en.';
  if(ip.slice(0,3).join('.')!=='192.168.250')return `HMI-en har IP-adressen ${esc(c.ip)}, men PLS-en er på 192.168.250.1. Med nettmaske 255.255.255.0 må de tre første tallene være like: bruk 192.168.250.x.`;
  if(ip[3]===1)return 'HMI-en har samme IP-adresse som PLS-en (192.168.250.1). To enheter i samme nett kan ikke ha samme adresse. Bruk for eksempel 192.168.250.10.';
  if(ip[3]===0||ip[3]===255)return `${esc(c.ip)} kan ikke brukes: .0 er adressen til selve nettet og .255 er kringkastingsadressen. Bruk et tall fra 2 til 254.`;
  if(!pl||pl.join('.')!=='192.168.250.1')return 'HMI-en må vite hvor PLS-en er: sett PLS-adressen (kontrolleren) til 192.168.250.1.';return null}
export function hmiMsg(r){const h=r&&r.hmi;if(!h)return 'HMI-en mangler.';if(plcHW(r))return plcHW(r);
  if(!h.pow)return 'HMI-en -A3 har ikke spenning. +24 V og 0 V skal kobles fra -T1.';
  if(!h.link)return 'HMI-en har ikke nettverksforbindelse med PLS-en. Koble en Ethernet-kabel (lilla) fra ETH på HMI-en til ETH på PLS-en -K1.';
  return h.ip}
const HOK=()=>!!(state.live.r&&state.live.r.hmi&&state.live.r.hmi.ok);
export function hmiW(tag,val){if(!HOK())return false;const S=PLCS();if(HVV().some(x=>x[0]===tag&&x[1]==='i'))S.a[tag]=Math.round(+val||0);else S.m[tag]=!!val;return true}
export function hmiR(tag){const S=PLCS(),p=state.live.r&&state.live.r.plc;if(!tag)return 0;if(tag.startsWith('AI_')||tag.startsWith('AO_')||HVV().some(x=>x[0]===tag&&x[1]==='i')||IVV().some(x=>x[0]===tag))return anVal(tag,p);return plcVal(tag,p)?1:0}
export const hmiScr=()=>{const t=TK();if(t.hmi.lock)return t.hmi.screen;const st=ST();if(!st.hscr)st.hscr=cloneP(t.hmi.screen0||[]);return st.hscr};
const HTY={btn:'Knapp',sw:'Bryter (av/på)',lamp:'Lampe',num:'Tallvisning',inp:'Tallinntasting',txt:'Tekst',trend:'Trend',tank:'Tank (nivå)'};
const HCOL={gr:['Grønn','#1f9d55'],rd:['Rød','#d32f2f'],ye:['Gul','#f2b01e'],bl:['Blå','#1f6fd1'],gy:['Grå','#6a737e']};
function hTags(ty){const B=IOV().filter(x=>x[0][0]==='I'||x[0][0]==='Q').map(x=>[x[1],x[2]]).concat(HVV().filter(x=>x[1]==='b').map(x=>[x[0],x[2]]),MEMV().filter(x=>x[0].startsWith('M_')).map(x=>[x[0],x[1]])),
  N=IOV().filter(x=>x[0][0]==='A').map(x=>[x[1],x[2]]).concat(HVV().filter(x=>x[1]==='i').map(x=>[x[0],x[2]]),IVV().map(x=>[x[0],x[1]])),W=HVV().filter(x=>x[1]==='b').map(x=>[x[0],x[2]]),WI=HVV().filter(x=>x[1]==='i').map(x=>[x[0],x[2]]);
  return ty==='btn'||ty==='sw'?W:ty==='lamp'?B:ty==='inp'?WI:ty==='num'||ty==='trend'||ty==='tank'?N:[]}
let hSel=null,hEdit=false,hSig='',hNew=null;export const hTr=[];
function hVal(o){const v=hmiR(o.tag);return Math.round(v*(o.gain??1)*Math.pow(10,o.dec||0))/Math.pow(10,o.dec||0)}
function hTrend(o){const W=o.w*120,H=o.h*92-30,tags=(o.tags||[]).filter(Boolean);if(!tags.length)return '<div class="hmute">ingen tags</div>';
  const mx=o.max||8000,cols=['#ffd23f','#59c3ff','#ff7a7a'],now=hTr.length;
  let g=`<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" preserveAspectRatio="none">`+[0.25,0.5,0.75].map(k=>`<line x1="0" y1="${H*k}" x2="${W}" y2="${H*k}" stroke="#2e4255" stroke-width="1"/>`).join('');
  tags.forEach((tg,i)=>{const pts=hTr.map((x,j)=>`${(j/(Math.max(1,now-1))*W).toFixed(1)},${(H-Math.max(0,Math.min(1,(x[tg]||0)/mx))*H).toFixed(1)}`).join(' ');g+=`<polyline points="${pts}" fill="none" stroke="${cols[i]}" stroke-width="2"/>`});
  return g+`</svg><div class="hleg">${tags.map((tg,i)=>`<span style="color:${cols[i]}">■ ${esc(tg)}</span>`).join(' ')}</div>`}
function hObj(o,run){const ok=HOK(),cv=(HCOL[o.col]||HCOL.gr)[1],lab=esc(o.text||'');
  if(o.t==='btn')return run?`<button class="hb" data-hb="${o.id}" style="background:${cv}"${ok?'':' disabled'}>${lab||'Knapp'}</button>`:`<div class="hb" style="background:${cv}">${lab||'Knapp'}</div>`;
  if(o.t==='sw'){const on=ok&&hmiR(o.tag);return run?`<button class="hs${on?' on':''}" data-hs="${o.id}" aria-pressed="${!!on}"${ok?'':' disabled'}><small>${lab}</small><b>${on?'PÅ':'AV'}</b></button>`:`<div class="hs"><small>${lab}</small><b>AV</b></div>`}
  if(o.t==='lamp'){const on=ok&&run&&(!!hmiR(o.tag)!==!!o.inv);return `<div class="hl"><span class="hdot${on?' on':''}" style="--c:${cv}"></span><span>${lab}</span></div>`}
  if(o.t==='num')return `<div class="hn"><small>${lab}</small><div><b>${ok&&run?nf(hVal(o)):'####'}</b> <span>${esc(o.unit||'')}</span></div></div>`;
  if(o.t==='inp')return `<label class="hi"><small>${lab}</small><span><input type="number" data-hi="${o.id}" min="${o.min??0}" max="${o.max??100}" value="${ok&&run?hmiR(o.tag):''}"${run&&ok?'':' disabled'} placeholder="####"> ${esc(o.unit||'')}</span></label>`;
  if(o.t==='tank'){const pc=ok&&run?Math.max(0,Math.min(100,hmiR(o.tag)/(o.max||8000)*100)):0;return `<div class="htk"><small>${lab}</small><div class="htkb"><div class="htkw" style="height:${pc.toFixed(1)}%"></div><span>${ok&&run?nf(Math.round(pc)):'##'} %</span></div></div>`}
  if(o.t==='trend')return `<div class="htr"><small>${lab}</small>${run?hTrend(o):'<div class="hmute">trend</div>'}</div>`;
  return `<div class="ht">${lab}</div>`}
export function drawHmi(force){const box=$('hmi');if(!box)return;if(!hmiT()){box.hidden=true;box.innerHTML='';hSig='';return}box.hidden=false;
  const t=TK(),scr=hmiScr(),lock=!!t.hmi.lock||state.testing,ed=hEdit&&!lock,h=(state.live.r&&state.live.r.hmi)||{},S=PLCS();
  const sig=JSON.stringify([t.id,scr,ed,hSel,hNew,h,S.m,S.a,state.live.r&&state.live.r.plc&&state.live.r.plc.inp,hTr.length&&scr.some(o=>o.t==='trend')?hTr.length:0]);if(!force&&sig===hSig)return;hSig=sig;
  const ae=document.activeElement;if(!force&&(uiDown||ae&&box.contains(ae)&&ae.tagName==='INPUT'))return;
  let x=`<div class="plchd"><h3>HMI -A3</h3><span class="plcsub">${HMI_NAME}</span><span class="plcst${h.ok?' on':''}">${!h.pow?'INGEN SPENNING':h.ok?'FORBINDELSE OK':'INGEN FORBINDELSE'}</span>`+
    (lock?'<span class="plcsub">Ferdig skjermbilde (kan ikke endres i denne oppgaven)</span>':`<span style="flex:1"></span><button data-ha="mode" class="${ed?'main':''}">${ed?'Ferdig: kjør skjermbildet':'Rediger skjermbildet'}</button>`)+`</div>`;
  const used=new Set();scr.forEach(o=>{for(let i=0;i<(o.w||1);i++)for(let j=0;j<(o.h||1);j++)used.add((o.c+i)+','+(o.r+j))});
  x+=`<div class="hbez"><div class="hscr${ed?' ed':''}">`+(h.pow?'':'<div class="hoff">Ingen spenning</div>')+(h.pow&&!h.ok&&!ed?`<div class="hcomm">Ingen forbindelse med PLS-en</div>`:'');
  scr.forEach(o=>{const st=`grid-column:${o.c+1} / span ${o.w||1};grid-row:${o.r+1} / span ${o.h||1}`;
    x+=ed?`<button class="hobj ed${hSel===o.id?' sel':''}" data-ho="${o.id}" style="${st}"><span class="htag">${HTY[o.t]}${o.tag?' · '+esc(o.tag):o.tags?' · '+o.tags.filter(Boolean).map(esc).join(', '):''}</span>${hObj(o,false)}</button>`:`<div class="hobj" style="${st}">${h.pow?hObj(o,true):''}</div>`});
  if(ed)for(let r=0;r<4;r++)for(let c=0;c<6;c++)if(!used.has(c+','+r))x+=`<button class="hcell${hNew&&hNew.c===c&&hNew.r===r?' sel':''}" data-hc="${c},${r}" style="grid-column:${c+1};grid-row:${r+1}" aria-label="Legg til objekt i rute ${c+1},${r+1}">+</button>`;
  x+=`</div></div>`;
  if(ed&&hNew)x+=`<div class="lbar"><b>Nytt objekt</b>${Object.entries(HTY).filter(([k])=>(k!=='trend'&&k!=='tank')||t.hmi.trend).map(([k,n])=>`<button data-hadd="${k}">${n}</button>`).join('')}<button data-ha="close">Avbryt</button></div>`;
  const o=ed&&scr.find(o=>o.id===hSel);
  if(o){const tg=hTags(o.t),opt=(cur)=>`<option value="">– velg tag –</option>`+tg.map(([v,d])=>`<option value="${v}"${v===cur?' selected':''}>${v} – ${esc(d)}</option>`).join('');
    x+=`<div class="lbar"><b>${HTY[o.t]}</b><label>Tekst <input data-hp="text" value="${esc(o.text||'')}" maxlength="24" style="width:150px"></label>`+
      (o.t==='trend'?[0,1,2].map(i=>`<label>Kurve ${i+1} <select data-hp="tags.${i}">${opt((o.tags||[])[i])}</select></label>`).join('')+`<label>Topp <input type="number" data-hp="max" value="${o.max||8000}" style="width:90px"></label>`:o.t==='tank'?`<label>Tag <select data-hp="tag">${opt(o.tag)}</select></label><label>Full tank = <input type="number" data-hp="max" value="${o.max||8000}" style="width:90px"></label>`:o.t!=='txt'?`<label>Tag <select data-hp="tag">${opt(o.tag)}</select></label>`:'')+
      (o.t==='btn'||o.t==='lamp'?`<label>Farge <select data-hp="col">${Object.entries(HCOL).map(([k,[n]])=>`<option value="${k}"${(o.col||'gr')===k?' selected':''}>${n}</option>`).join('')}</select></label>`:'')+
      (o.t==='lamp'?`<label><input type="checkbox" data-hp="inv"${o.inv?' checked':''}> Lyser når tag er 0</label>`:'')+
      (o.t==='inp'?`<label>Min <input type="number" data-hp="min" value="${o.min??0}" style="width:80px"></label><label>Maks <input type="number" data-hp="max" value="${o.max??100}" style="width:80px"></label>`:'')+
      (o.t==='num'?`<label>Faktor <input type="number" data-hp="gain" step="any" value="${o.gain??1}" style="width:90px"></label><label>Desimaler <input type="number" data-hp="dec" min="0" max="3" value="${o.dec||0}" style="width:60px"></label>`:'')+
      (o.t==='num'||o.t==='inp'?`<label>Enhet <input data-hp="unit" value="${esc(o.unit||'')}" maxlength="8" style="width:70px"></label>`:'')+
      `<label>Bredde <select data-hp="w">${[1,2,3,4,5,6].filter(n=>o.c+n<=6).map(n=>`<option${(o.w||1)===n?' selected':''}>${n}</option>`).join('')}</select></label><button data-ha="del">Slett</button><button data-ha="close">Ferdig</button></div>`}
  if(ed)x+=`<p class="plcsub" style="margin:8px 0 0">Trykk på en tom rute (+) for å legge til et objekt, og på et objekt for å velge tag og tekst. Knapper skriver til HMI-variabler i PLS-en. Lamper og tall leser fra PLS-en.</p>`;
  else if(!lock)x+=`<p class="plcsub" style="margin:8px 0 0">Knappene virker bare når HMI-en har forbindelse med PLS-en.</p>`;
  box.innerHTML=x}
function hEditDo(fn){if(state.testing||TK().hmi.lock)return;fn(hmiScr());save();drawHmi(1)}
$('hmi').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.hs){const o=hmiScr().find(o=>o.id===b.dataset.hs);if(o&&hmiW(o.tag,!hmiR(o.tag))){simLive();render()}return}
  if(b.dataset.ha==='mode'){hEdit=!hEdit;hSel=null;hNew=null;drawHmi(1);return}
  if(b.dataset.ha==='close'){hSel=null;hNew=null;drawHmi(1);return}
  if(b.dataset.ha==='del'){hEditDo(scr=>{const i=scr.findIndex(o=>o.id===hSel);if(i>=0)scr.splice(i,1);hSel=null});return}
  if(b.dataset.hc){const[c,r]=b.dataset.hc.split(',').map(Number);hNew={c,r};hSel=null;drawHmi(1);return}
  if(b.dataset.hadd&&hNew){const ty=b.dataset.hadd;hEditDo(scr=>{const id='o'+Date.now().toString(36)+Math.floor(Math.random()*99);const D={btn:{text:'START',col:'gr'},sw:{text:'Bryter'},lamp:{text:'Lampe',col:'gr'},num:{text:'Verdi',gain:1,dec:0},inp:{text:'Verdi',min:0,max:100},txt:{text:'Tekst'},trend:{text:'Trend',tags:[],max:8000},tank:{text:'Tank',max:8000}}[ty];
    scr.push(Object.assign({id,t:ty,c:hNew.c,r:hNew.r,w:ty==='trend'?Math.min(4,6-hNew.c):1,h:ty==='trend'||ty==='tank'?Math.min(2,4-hNew.r):1},D));hSel=id;hNew=null});return}
  if(b.dataset.ho){hSel=b.dataset.ho;hNew=null;drawHmi(1);return}});
$('hmi').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-hb]');if(!b||b.disabled)return;const o=hmiScr().find(o=>o.id===b.dataset.hb);if(!o)return;e.preventDefault();b.classList.add('down');hDown=o;if(hmiW(o.tag,1)){simLive();render()}});
let hDown=null;addEventListener('pointerup',()=>{if(!hDown)return;const o=hDown;hDown=null;document.querySelectorAll('#a-hmi .hb.down').forEach(x=>x.classList.remove('down'));if(hmiW(o.tag,0)){simLive();render()}});
$('hmi').addEventListener('keydown',e=>{const b=e.target.closest('[data-hb]');if(!b||(e.key!=='Enter'&&e.key!==' ')||e.repeat)return;e.preventDefault();const o=hmiScr().find(o=>o.id===b.dataset.hb);if(o&&hmiW(o.tag,1)){simLive();render()}});
$('hmi').addEventListener('keyup',e=>{const b=e.target.closest('[data-hb]');if(!b||(e.key!=='Enter'&&e.key!==' '))return;const o=hmiScr().find(o=>o.id===b.dataset.hb);if(o&&hmiW(o.tag,0)){simLive();render()}});
$('hmi').addEventListener('change',e=>{const t=e.target;
  if(t.dataset.hi){const o=hmiScr().find(o=>o.id===t.dataset.hi);if(!o)return;let v=Math.round(+t.value||0);const lo=o.min??0,hi=o.max??100;v=Math.max(lo,Math.min(hi,v));t.value=v;if(hmiW(o.tag,v)){t.blur();simLive();render();drawHmi(1)}return}
  const k=t.dataset.hp;if(!k)return;hEditDo(scr=>{const o=scr.find(o=>o.id===hSel);if(!o)return;
    if(k.startsWith('tags.')){o.tags=o.tags||[];o.tags[+k.slice(5)]=t.value;return}
    if(k==='inv')o.inv=t.checked;else if(['min','max','gain','dec','w'].includes(k))o[k]=+t.value;else o[k]=t.value})});
export function hScreenErr(){const scr=hmiScr(),need=TK().hmi.need||[];
  for(const q of need){if(q.t==='trend'){const f=scr.find(o=>o.t==='trend'&&q.tags.every(tg=>(o.tags||[]).includes(tg)));if(!f)return q.msg;continue}
    const f=scr.find(o=>o.t===q.t&&o.tag===q.tag&&(q.inv===undefined||!!o.inv===q.inv));if(!f)return q.msg;
    if(q.gain&&Math.abs((f.gain??1)-q.gain)>1e-6)return `Tallvisningen for ${q.tag} viser råverdien 0–8000. Operatøren vil se prosent: sett Faktor til <b>0,0125</b> (100 / 8000) og enhet %.`;
    if(q.t==='inp'&&((f.max??100)>q.max||(f.min??0)<q.min))return `Tallinntastingen for ${q.tag} skal begrenses til ${q.min}–${q.max}. Sett Min og Maks, så operatøren ikke kan skrive inn en ugyldig verdi.`;
    if(q.t==='btn'&&!f.text)return `Knappen for ${q.tag} mangler tekst.`}
  return null}
setInterval(()=>{if(root.hidden||!hmiT()||state.testing)return;const scr=hmiScr();if(!scr.some(o=>o.t==='trend'))return;const row={};scr.filter(o=>o.t==='trend').forEach(o=>(o.tags||[]).forEach(tg=>{if(tg)row[tg]=hmiR(tg)}));hTr.push(row);if(hTr.length>300)hTr.shift();if(!hEdit)drawHmi()},500);
