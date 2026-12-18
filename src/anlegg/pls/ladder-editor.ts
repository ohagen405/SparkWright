// @ts-nocheck
// PLS: ladder-editor
import './kjoring'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from '../state';
import { $, esc } from '../basis';
import { nf } from '../oppgaver/del3-dimensjonering';
import { TK, save } from '../lagring';
import { uiDown } from '../frekvensomformer';
import { simLive } from '../simulering';
import { IOV, MEMV, PLCS, PROG, anVal, elOn, ioAddr, plcT, progLock } from './kjoring';
import { render } from '../kobling';

// ---------- PLS: ladder-editor ----------
state.plSel=null;let plSig='';state.plClr=0;
const VSV=(w,d)=>`<svg width="${w}" height="24" viewBox="0 0 ${w} 24" aria-hidden="true">${d}</svg>`;
const symC=n=>VSV(60,`<line x1="0" y1="12" x2="22" y2="12"/><line x1="22" y1="2" x2="22" y2="22"/><line x1="38" y1="2" x2="38" y2="22"/><line x1="38" y1="12" x2="60" y2="12"/>${n?'<line x1="19" y1="22" x2="41" y2="2"/>':''}`);
const symO=t=>VSV(60,`<line x1="0" y1="12" x2="18" y2="12"/><path d="M24 2 Q16 12 24 22"/><path d="M36 2 Q44 12 36 22"/><line x1="42" y1="12" x2="60" y2="12"/>${t==='SET'||t==='RST'?`<text x="30" y="17" text-anchor="middle" style="font:800 12px Barlow,sans-serif;stroke:none;fill:currentColor">${t[0]==='S'?'S':'R'}</text>`:''}`);
const ioLab=a=>a.startsWith('AI')?'Analog inn '+a.slice(2):a.startsWith('AO')?'Analog ut '+a.slice(2):a[0]==='I'?'Inngang '+a.slice(1):'Utgang '+a.slice(1);
const vKind=v=>{const a=ioAddr(v);return a?(a.startsWith('AI')?'analog inn':a.startsWith('AO')?'analog ut':a[0]==='I'?'inngang '+a:'utgang '+a):v&&v.startsWith('T_')?'timer':v&&v.startsWith('HMI_')?'fra HMI':v?'intern':''};
function vOpts(cur,kind){const g=(lab,arr)=>arr.length?`<optgroup label="${lab}">${arr.map(([v,a,t])=>`<option value="${v}"${v===cur?' selected':''}>${v}${a?' ('+a+')':''} – ${esc(t)}</option>`).join('')}</optgroup>`:'';
  const I=IOV().filter(x=>x[0][0]==='I').map(x=>[x[1],x[0],x[2]]),Q=IOV().filter(x=>x[0][0]==='Q').map(x=>[x[1],x[0],x[2]]),M=MEMV().filter(x=>!x[0].startsWith('T_')).map(x=>[x[0],'',x[1]]),Tm=MEMV().filter(x=>x[0].startsWith('T_')).map(x=>[x[0],'',x[1]]);
  const AN=IOV().filter(x=>x[0][0]==='A').map(x=>[x[1],x[0],x[2]]),HV=HVV(),HB=HV.filter(x=>x[1]==='b').map(x=>[x[0],'HMI',x[2]]),HI=HV.filter(x=>x[1]==='i').map(x=>[x[0],'HMI',x[2]]),IV=IVV().map(x=>[x[0],'',x[1]]);
  return `<option value=""${cur?'':' selected'}>– velg –</option>`+(kind==='cmp'||kind==='src'?g('Analoge verdier',AN)+g('Fra HMI',HI)+g('Interne tall',IV):kind==='MOV'?g('Analoge utganger',AN.filter(x=>x[1].startsWith('AO')))+g('Interne tall',IV):kind==='TON'?g('Timere',Tm):kind==='coil'?g('Utganger',Q)+g('Interne',M):g('Innganger',I)+g('Fra HMI',HB)+g('Utganger',Q)+g('Interne',M)+g('Timere',Tm))}
export const HVV=()=>(plcT()&&TK().plc.hv)||[];
export const IVV=()=>(plcT()&&TK().plc.iv)||[];
let plScT=0;
export function drawPlc(force){const box=$('plcEd');if(!box)return;if(!box.dataset.scw){box.dataset.scw=1;box.addEventListener('scroll',()=>{plScT=Date.now()},true)}{const ae=document.activeElement;if(!force&&(uiDown||Date.now()-plScT<600||ae&&box.contains(ae)&&(ae.tagName==='INPUT'||ae.tagName==='SELECT')))return}if(!plcT()){box.hidden=true;box.innerHTML='';plSig='';return}box.hidden=false;
  const prog=PROG(),lock=progLock()||state.testing,S=PLCS(),p=state.live.r&&state.live.r.plc,pw=!!(p&&p.pow);
  const sig=JSON.stringify([TK().id,prog,state.plSel,lock,pw,S.m,S.inp,S.a,p&&p.ai,TK().plc.aiEng?1:0,Object.entries(S.t).map(([k,T])=>[k,Math.round(T.acc*10),T.q]),state.plClr]);if(!force&&sig===plSig)return;plSig=sig;
  const fmtT=x=>x.toFixed(1).replace('.',',');
  let h=`<div class="plchd"><h3>PLS-program -K1</h3><span class="plcsub">Omron NX1P2 · ladder (LD) · Sysmac Studio-stil</span><span class="plcst${pw?' on':''}">${pw?'RUN · online':'INGEN SPENNING'}</span>`+
    (progLock()?'<span class="plcsub">Ferdig program (kan ikke endres i denne oppgaven)</span>':`<span style="flex:1"></span><button data-pa="add"${lock?' disabled':''}>+ Ny linje</button><button data-pa="clr"${lock?' disabled':''}>${state.plClr?'Trykk igjen for å slette alt':'Slett programmet'}</button>`)+`</div>`;
  if(!prog.length)h+=`<p class="plcempty">Programmet er tomt. Trykk <b>+ Ny linje</b> for å lage den første linjen (rung).</p>`;
  const CW=132,RH=80,TP=42,X0=40,mc=Math.max(3,...prog.map(r=>r.c.length)),SX=X0+mc*CW+(lock?0:30),CX=SX+70,RX=CX+80,W=RX+6;
  const hit=(att,x,y,w,hh,on,sel,lab)=>`<g ${att} tabindex="0" role="button" aria-label="${esc(lab)}"><rect class="lh${on?' on':''}${sel?' sel':''}" x="${x}" y="${y}" width="${w}" height="${hh}" rx="8"/>`;
  const txt=(x,y,t,c)=>`<text x="${x}" y="${y}" class="${c}" text-anchor="middle">${t}</text>`;
  h+=`<div class="ladwrap">`;
  prog.forEach((rg,ri)=>{const o=rg.o||{t:'OUT',v:''},osel=state.plSel&&state.plSel.r===ri&&state.plSel.o,oon=pw&&o.v&&(o.t==='TON'?!!(S.t[o.v]&&S.t[o.v].q):!!S.m[o.v]);
    const rows=Math.max(1,...rg.c.map(c=>c.length)),H=TP+(rows-1)*RH+(lock?38:66)+(o.t==='PID'?30:0),y0=TP;let g='';
    g+=`<text x="6" y="${y0+5}" class="lno">${ri+1}</text>`;
    rg.c.forEach((col,ci)=>{const x1=X0+ci*CW,x2=x1+CW,cx=x1+CW/2,bl=x1+12,br=x2-12;
      if(col.length>1){const yl=y0+(col.length-1)*RH;g+=`<line class="lw" x1="${bl}" y1="${y0}" x2="${bl}" y2="${yl}"/><line class="lw" x1="${br}" y1="${y0}" x2="${br}" y2="${yl}"/>`}
      col.forEach((e,ei)=>{const y=y0+ei*RH,on=pw&&elOn(e,p),sel=state.plSel&&state.plSel.r===ri&&state.plSel.c===ci&&state.plSel.e===ei;
        g+=lock?`<g><rect class="lh${on?' on':''}" x="${x1+16}" y="${y-38}" width="${CW-32}" height="68" rx="8"/>`:hit(`data-hit="1" data-lr="${ri}" data-lcol="${ci}" data-le="${ei}"`,x1+16,y-38,CW-32,68,on,sel,`Kontakt ${e.v||'uten variabel'}`);
        if(e.op){g+=`<line class="lw" x1="${ei?bl:x1}" y1="${y}" x2="${cx-38}" y2="${y}"/><line class="lw" x1="${cx+38}" y1="${y}" x2="${ei?br:x2}" y2="${y}"/><rect class="ltb${on?' on':''}" x="${cx-38}" y="${y-14}" width="76" height="28" rx="3"/>`+txt(cx,y+5,`${{'<':'&lt;','<=':'≤','>':'&gt;','>=':'≥','=':'='}[e.op]||e.op} ${+e.k||0}`,'lton')+
          txt(cx,y-20,e.v?esc(e.v):'velg verdi','ln'+(e.v?'':' bad'))+txt(cx,y+27,pw&&e.v?'= '+anVal(e.v,p):'sammenligning','lk')+`<title>Sammenligning: leder når ${e.v||'verdien'} ${e.op} ${+e.k||0}</title></g>`;return}
        g+=`<line class="lw" x1="${ei?bl:x1}" y1="${y}" x2="${cx-9}" y2="${y}"/><line class="lw" x1="${cx+9}" y1="${y}" x2="${ei?br:x2}" y2="${y}"/><line class="ls${on?' on':''}" x1="${cx-9}" y1="${y-13}" x2="${cx-9}" y2="${y+13}"/><line class="ls${on?' on':''}" x1="${cx+9}" y1="${y-13}" x2="${cx+9}" y2="${y+13}"/>`+
          (e.n?`<line class="ls${on?' on':''}" x1="${cx-14}" y1="${y+13}" x2="${cx+14}" y2="${y-13}"/>`:'')+
          txt(cx,y-20,e.v?esc(e.v):'velg variabel','ln'+(e.v?(e.v.length>13?' sm':''):' bad'))+txt(cx,y+27,vKind(e.v),'lk')+`<title>${e.n?'Brytekontakt (NC): leder når variabelen er 0':'Sluttekontakt (NO): leder når variabelen er 1'}</title></g>`});
      if(!lock){const y=y0+(col.length-1)*RH+46;g+=hit(`data-hit="1" data-pa="par" data-lr="${ri}" data-lcol="${ci}"`,cx-26,y-11,52,22,0,0,'Legg til kontakt i parallell')+txt(cx,y+4,'+ ∥','lpl')+`<title>Legg til en kontakt i parallell (eller)</title></g>`}});
    const xe=X0+rg.c.length*CW,box=o.t==='TON'||o.t==='MOV'||o.t==='MUL'||o.t==='PID';g+=`<line class="lw" x1="${xe}" y1="${y0}" x2="${(box?CX-46:CX-9)}" y2="${y0}"/>`;
    if(!lock){const x=xe+16;g+=hit(`data-hit="1" data-pa="sere" data-lr="${ri}"`,x-12,y0-12,24,24,0,0,'Legg til kontakt i serie')+`<circle class="lplc" cx="${x}" cy="${y0}" r="10"/>`+txt(x,y0+5,'+','lpl')+`<title>Legg til en kontakt i serie (og)</title></g>`}
    const oatt=`data-hit="1" data-lr="${ri}" data-lo="1"`;
    if(o.t==='PID'){const mon=pw&&rg.c.length>0&&rg.c.every(col=>col.length&&col.some(e=>elOn(e,p))),sh=x=>x?esc(x.length>10?x.slice(0,9)+'…':x):'?';g+=(lock?`<g>`:hit(oatt,CX-54,y0-42,108,112,mon,osel,`PID til ${o.v||'uten variabel'}`))+
      `<rect class="ltb${mon?' on':''}" x="${CX-46}" y="${y0-16}" width="92" height="64" rx="3"/>`+txt(CX,y0-2,'PID','lton')+txt(CX,y0+12,'PV '+sh(o.pv),'lk')+txt(CX,y0+25,'SP '+sh(o.sp),'lk')+txt(CX,y0+38,`Kp ${nf(+o.kp||0)} · Ti ${nf(+o.ti||0)}`+(+o.td?` · Td ${nf(+o.td)}`:''),'lk')+txt(CX,y0-22,o.v?esc(o.v):'velg utgang','ln'+(o.v?'':' bad'))+txt(CX,y0+62,pw&&o.v?(mon?'auto = ':'holder ')+(S.a[o.v]||0):'regulator','lk')+`<title>PID: ${esc(o.v||'?')} styres slik at ${esc(o.pv||'PV')} følger ${esc(o.sp||'SP')}. Kp ${+o.kp||0}, Ti ${+o.ti||0} s, Td ${+o.td||0} s</title></g>`+
      `<line class="lw" x1="${CX+46}" y1="${y0}" x2="${RX}" y2="${y0}"/>`}
    else if(o.t==='MUL'){const mon=pw&&rg.c.length>0&&rg.c.every(col=>col.length&&col.some(e=>elOn(e,p)));g+=(lock?`<g>`:hit(oatt,CX-54,y0-42,108,82,mon,osel,`MUL til ${o.v||'uten variabel'}`))+
      `<rect class="ltb${mon?' on':''}" x="${CX-46}" y="${y0-16}" width="92" height="34" rx="3"/>`+txt(CX,y0-2,'MUL','lton')+txt(CX,y0+12,`${o.s?esc(o.s.length>9?o.s.slice(0,8)+'…':o.s):'?'} × ${+o.k||0}`,'lk')+txt(CX,y0-22,o.v?esc(o.v):'velg utgang','ln'+(o.v?'':' bad'))+txt(CX,y0+32,pw&&o.v?'= '+(S.a[o.v]||0):'gange','lk')+`<title>${esc(o.v||'?')} = ${esc(o.s||'?')} × ${+o.k||0}</title></g>`+
      `<line class="lw" x1="${CX+46}" y1="${y0}" x2="${RX}" y2="${y0}"/>`}
    else if(o.t==='MOV'){const mon=pw&&rg.c.length>0&&rg.c.every(col=>col.length&&col.some(e=>elOn(e,p)));g+=(lock?`<g>`:hit(oatt,CX-54,y0-42,108,82,mon,osel,`MOVE til ${o.v||'uten variabel'}`))+
      `<rect class="ltb${mon?' on':''}" x="${CX-46}" y="${y0-16}" width="92" height="34" rx="3"/>`+txt(CX,y0-2,'MOVE','lton')+txt(CX,y0+12,`${+o.k||0} →`,'lk')+txt(CX,y0-22,o.v?esc(o.v):'velg utgang','ln'+(o.v?'':' bad'))+txt(CX,y0+32,pw&&o.v?'= '+(S.a[o.v]||0):'flytt tall','lk')+`</g>`+
      `<line class="lw" x1="${CX+46}" y1="${y0}" x2="${RX}" y2="${y0}"/>`}
    else if(o.t==='TON'){const T=S.t[o.v]||{acc:0};g+=(lock?`<g>`:hit(oatt,CX-54,y0-42,108,82,oon,osel,`Timer ${o.v||'uten variabel'}`))+
      `<rect class="ltb${oon?' on':''}" x="${CX-46}" y="${y0-16}" width="92" height="34" rx="3"/>`+txt(CX,y0-2,'TON','lton')+txt(CX,y0+12,`PT ${fmtT(o.pt||0)} s`,'lk')+txt(CX,y0-22,o.v?esc(o.v):'velg timer','ln'+(o.v?'':' bad'))+txt(CX,y0+32,`ET ${fmtT(pw?T.acc||0:0)} s`,'lk')+`</g>`+
      `<line class="lw" x1="${CX+46}" y1="${y0}" x2="${RX}" y2="${y0}"/>`}
    else{g+=(lock?`<g>`:hit(oatt,CX-54,y0-38,108,68,oon,osel,`Spole ${o.v||'uten variabel'}`))+``+
      `<path class="ls${oon?' on':''}" d="M${CX-7} ${y0-14} Q${CX-19} ${y0} ${CX-7} ${y0+14}"/><path class="ls${oon?' on':''}" d="M${CX+7} ${y0-14} Q${CX+19} ${y0} ${CX+7} ${y0+14}"/>`+
      (o.t==='SET'||o.t==='RST'?txt(CX,y0+5,o.t[0],'lsr'):'')+txt(CX,y0-20,o.v?esc(o.v):'velg variabel','ln'+(o.v?'':' bad'))+txt(CX,y0+27,o.t==='SET'?'SET (sett)':o.t==='RST'?'RESET (nullstill)':vKind(o.v),'lk')+`</g>`+
      `<line class="lw" x1="${CX+9}" y1="${y0}" x2="${RX}" y2="${y0}"/>`}
    g+=`<line class="lrail${pw?' on':''}" x1="${X0}" y1="0" x2="${X0}" y2="${H}"/><line class="lrail${pw?' on':''}" x1="${RX}" y1="0" x2="${RX}" y2="${H}"/>`;
    h+=`<div class="rung"><svg class="lsv" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${g}</svg>${lock?'':`<span class="rctl"><button data-rm="up" data-lr="${ri}" aria-label="Flytt linje ${ri+1} opp"${ri?'':' disabled'}>↑</button><button data-rm="down" data-lr="${ri}" aria-label="Flytt linje ${ri+1} ned"${ri<prog.length-1?'':' disabled'}>↓</button><button data-rm="del" data-lr="${ri}" aria-label="Slett linje ${ri+1}">✕</button></span>`}</div>`});
  h+=`</div>`;
  if(state.plSel&&!lock&&prog[state.plSel.r]){const rg=prog[state.plSel.r];
    if(state.plSel.o){const o=rg.o;h+=`<div class="lbar"><b>Spole på linje ${state.plSel.r+1}</b><label>Instruksjon <select data-lot="1"><option value="OUT"${o.t==='OUT'?' selected':''}>( ) OUT – spole</option><option value="SET"${o.t==='SET'?' selected':''}>(S) SET – sett og hold</option><option value="RST"${o.t==='RST'?' selected':''}>(R) RESET – nullstill</option><option value="TON"${o.t==='TON'?' selected':''}>TON – forsinket på (timer)</option>${TK().plc.an?`<option value="MOV"${o.t==='MOV'?' selected':''}>MOVE – skriv et tall</option><option value="MUL"${o.t==='MUL'?' selected':''}>MUL – gang en verdi med et tall</option>`:''}${TK().plc.pid?`<option value="PID"${o.t==='PID'?' selected':''}>PID – regulator</option>`:''}</select></label>`+(o.t==='MUL'?`<label>Fra <select data-ls="1">${vOpts(o.s,'src')}</select></label>`:'')+
      (o.t==='PID'?`<label>PV (måling) <select data-lpp="pv">${vOpts(o.pv,'src')}</select></label><label>SP (settpunkt) <select data-lpp="sp">${vOpts(o.sp,'src')}</select></label>`:'')+
      `<label>${o.t==='PID'?'Til (pådrag)':o.t==='MOV'||o.t==='MUL'?'Til':'Variabel'} <select data-lv="1">${vOpts(o.v,o.t==='TON'?'TON':o.t==='MOV'||o.t==='MUL'||o.t==='PID'?'MOV':'coil')}</select></label>`+(o.t==='PID'?`<label>Kp <input type="number" data-lpk="kp" min="0" max="50" step="0.1" value="${+o.kp||0}" style="width:80px"></label><label>Ti (s) <input type="number" data-lpk="ti" min="0" max="600" step="1" value="${+o.ti||0}" style="width:80px"></label><label>Td (s) <input type="number" data-lpk="td" min="0" max="30" step="0.1" value="${+o.td||0}" style="width:80px"></label>`:'')+(o.t==='TON'?`<label>Tid PT (s) <input type="number" data-lpt="1" min="0.1" max="60" step="0.1" value="${o.pt||3}"></label>`:'')+(o.t==='MOV'||o.t==='MUL'?`<label>${o.t==='MUL'?'Ganger med':'Tall'} <input type="number" data-lk="1" min="-400" max="8400" step="100" value="${+o.k||0}"></label>`:'')+`<button data-pa="sere" data-lr="${state.plSel.r}">+ kontakt i serie</button><button data-pa="close">Ferdig</button></div>`}
    else{const e=(rg.c[state.plSel.c]||[])[state.plSel.e],an=TK().plc.an;if(e)h+=`<div class="lbar"><b>${e.op?'Sammenligning':'Kontakt'} på linje ${state.plSel.r+1}</b><label>${e.op?'Verdi':'Variabel'} <select data-lv="1">${vOpts(e.v,e.op?'cmp':'contact')}</select></label>`+
      (e.op?`<label>Er <select data-lop="1">${[['<','&lt; mindre enn'],['<=','≤ mindre eller lik'],['>','&gt; større enn'],['>=','≥ større eller lik'],['=','= lik']].map(([v,t])=>`<option value="${v}"${e.op===v?' selected':''}>${t}</option>`).join('')}</select></label><label>Tall <input type="number" data-lk="1" min="-400" max="8400" step="100" value="${+e.k||0}"></label>`:'')+
      `<span class="seg"><button data-lt="0" aria-pressed="${!e.n&&!e.op}">┤ ├ sluttekontakt (NO)</button><button data-lt="1" aria-pressed="${!!e.n&&!e.op}">┤/├ brytekontakt (NC)</button>${an?`<button data-lt="2" aria-pressed="${!!e.op}">Sammenlign</button>`:''}</span>`+
      `<button data-pa="ser">+ kontakt i serie etter</button><button data-pa="par" data-lr="${state.plSel.r}" data-lcol="${state.plSel.c}">+ kontakt i parallell</button><button data-pa="del">Slett kontakt</button><button data-pa="close">Ferdig</button></div>`}}
  h+=`<details class="iol"${progLock()?'':' open'}><summary>I/O-liste og variabler</summary><table class="akp"><thead><tr><th>Adresse</th><th>Variabel</th><th>Beskrivelse</th><th>Nå</th></tr></thead><tbody>`+
    IOV().map(([a,v,t])=>{if(a[0]==='A'){const n=anVal(v,p),eng=a.startsWith('AI')?(TK().plc.aiEng||(x=>nf(Math.round(x/80)/10)+' bar'))(n):nf(Math.round((4+16*n/8000)*10)/10)+' mA';return `<tr><td class="k">${ioLab(a)}</td><td><b>${v}</b></td><td>${esc(t)}</td><td>${pw?`<b>${n}</b><br><small>${eng}</small>`:'–'}</td></tr>`}
      const x=a[0]==='I'?!!(S.inp&&S.inp[a]):!!S.m[v];return `<tr><td class="k">${ioLab(a)}</td><td><b>${v}</b></td><td>${esc(t)}</td><td>${pw?(x?'<b style="color:var(--ok)">1</b>':'0'):'–'}</td></tr>`}).join('')+
    HVV().map(([v,ty,t])=>`<tr><td class="k">HMI</td><td><b>${v}</b></td><td>${esc(t)}</td><td>${pw?(ty==='b'?(S.m[v]?'<b style="color:var(--ok)">1</b>':'0'):`<b>${S.a[v]||0}</b>`):'–'}</td></tr>`).join('')+
    IVV().map(([v,t])=>`<tr><td class="k">Intern (tall)</td><td><b>${v}</b></td><td>${esc(t)}</td><td>${pw?`<b>${S.a[v]||0}</b>`:'–'}</td></tr>`).join('')+
    MEMV().map(([v,t])=>`<tr><td class="k">${v.startsWith('T_')?'Timer':'Intern'}</td><td><b>${v}</b></td><td>${esc(t)}</td><td>${pw?(v.startsWith('T_')?(S.t[v]&&S.t[v].q?'<b style="color:var(--ok)">ferdig</b>':S.t[v]&&S.t[v].en?fmtT(S.t[v].acc)+' s':'0'):(S.m[v]?'<b style="color:var(--ok)">1</b>':'0')):'–'}</td></tr>`).join('')+
    `</tbody></table><p class="plcsub" style="margin:6px 0 0">Navnestandard: <b>I_</b> innganger, <b>Q_</b> utganger, <b>AI_</b> og <b>AO_</b> analoge innganger og utganger, <b>HMI_</b> variabler fra HMI-en, <b>SP_</b> skalerte settpunkter, <b>M_</b> interne variabler og <b>T_</b> timere. Inngangene er 1 når de får +24 V.</p></details>`;
  const scl=[...box.querySelectorAll('.ladwrap')].map(e=>e.scrollLeft);box.innerHTML=h;box.querySelectorAll('.ladwrap').forEach((e,i)=>{if(scl[i])e.scrollLeft=scl[i]})}
function plEdit(fn){if(state.testing||progLock())return;fn(PROG());state.plClr=0;save();simLive();render();drawPlc(1)}

function plAct(b){if(!b||b.disabled||state.testing)return;
  if(b.dataset.le!==undefined){state.plSel={r:+b.dataset.lr,c:+b.dataset.lcol,e:+b.dataset.le};drawPlc(1);return}
  if(b.dataset.lo){state.plSel={r:+b.dataset.lr,o:1};drawPlc(1);return}
  if(b.dataset.lt!==undefined){plEdit(pr=>{const e=pr[state.plSel.r].c[state.plSel.c][state.plSel.e],t=+b.dataset.lt;if(t===2){if(!e.op){e.op='<';e.k=0;e.n=0;e.v=''}}else{if(e.op){delete e.op;delete e.k;e.v=''}e.n=t}});return}
  const rm=b.dataset.rm;if(rm){const i=+b.dataset.lr;plEdit(pr=>{if(rm==='del')pr.splice(i,1);else{const j=rm==='up'?i-1:i+1;[pr[i],pr[j]]=[pr[j],pr[i]]}state.plSel=null});return}
  const a=b.dataset.pa;if(!a)return;
  if(a==='close'){state.plSel=null;drawPlc(1);return}
  if(a==='clr'){if(!state.plClr){state.plClr=1;drawPlc(1);return}plEdit(pr=>{pr.splice(0);state.plSel=null});return}
  if(a==='add'){plEdit(pr=>{pr.push({c:[[{v:'',n:0}]],o:{t:'OUT',v:''}});state.plSel={r:pr.length-1,c:0,e:0}});return}
  if(a==='par'){const r=+b.dataset.lr,c=+b.dataset.lcol;plEdit(pr=>{pr[r].c[c].push({v:'',n:0});state.plSel={r,c,e:pr[r].c[c].length-1}});return}
  if(a==='sere'){const r=+b.dataset.lr;plEdit(pr=>{pr[r].c.push([{v:'',n:0}]);state.plSel={r,c:pr[r].c.length-1,e:0}});return}
  if(a==='ser'&&state.plSel){const{r,c}=state.plSel;plEdit(pr=>{pr[r].c.splice(c+1,0,[{v:'',n:0}]);state.plSel={r,c:c+1,e:0}});return}
  if(a==='del'&&state.plSel){const{r,c,e:ei}=state.plSel;plEdit(pr=>{const rg=pr[r];rg.c[c].splice(ei,1);if(!rg.c[c].length)rg.c.splice(c,1);if(!rg.c.length)rg.c.push([{v:'',n:0}]);state.plSel=null});return}}
$('plcEd').addEventListener('click',e=>plAct(e.target.closest('button,[data-hit]')));
$('plcEd').addEventListener('keydown',e=>{const g=e.target.closest&&e.target.closest('[data-hit]');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();plAct(g)}});
$('plcEd').addEventListener('change',e=>{const t=e.target;if(!state.plSel||state.testing||progLock())return;
  if(t.dataset.lv){plEdit(pr=>{const rg=pr[state.plSel.r];if(state.plSel.o)rg.o.v=t.value;else rg.c[state.plSel.c][state.plSel.e].v=t.value});return}
  if(t.dataset.lot){plEdit(pr=>{const o=pr[state.plSel.r].o;const was=o.t;o.t=t.value;const an_=x=>x==='MOV'||x==='MUL'||x==='PID';if((o.t==='TON')!==(was==='TON')||an_(o.t)!==an_(was))o.v='';if(o.t==='TON'&&!o.pt)o.pt=3;if(o.t==='PID'){if(o.kp===undefined)o.kp=1;if(o.ti===undefined)o.ti=0;if(o.td===undefined)o.td=0}if(o.t==='MOV'&&o.k===undefined)o.k=0});return}
  if(t.dataset.ls){plEdit(pr=>{pr[state.plSel.r].o.s=t.value});return}
  if(t.dataset.lpp){plEdit(pr=>{pr[state.plSel.r].o[t.dataset.lpp]=t.value});return}
  if(t.dataset.lpk){const k=t.dataset.lpk,mx={kp:50,ti:600,td:30}[k],x=Math.max(0,Math.min(mx,Math.round((+t.value||0)*10)/10));plEdit(pr=>{pr[state.plSel.r].o[k]=x});return}
  if(t.dataset.lop){plEdit(pr=>{pr[state.plSel.r].c[state.plSel.c][state.plSel.e].op=t.value});return}
  if(t.dataset.lk){const k=Math.round(Math.max(-400,Math.min(8400,+t.value||0)));plEdit(pr=>{const rg=pr[state.plSel.r];if(state.plSel.o)rg.o.k=k;else rg.c[state.plSel.c][state.plSel.e].k=k});return}
  if(t.dataset.lpt){plEdit(pr=>{pr[state.plSel.r].o.pt=Math.max(0.1,Math.min(60,Math.round((+t.value||0)*10)/10))});return}});
