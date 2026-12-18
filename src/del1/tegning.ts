// @ts-nocheck
// Tegning av platen, komponentene og ledningene
import './intro'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from './state';
import { $, COLORS, DEF, H, STORE, W, svg } from './komponenter';
import { TDLY, comps, isFixed, wires } from './lagring';
import { tut, tutRings } from './intro';
import { price } from './butikk';
import { p2btn } from './diplom';

// ---------- Tegning ----------
export const tpos=key=>{const[u,t]=key.split(':'),c=comps().find(c=>c.uid===u);if(!c)return null;const d=DEF[c.type],tt=d.terms.find(x=>x[0]===t);if(!tt)return null;return{x:c.x+tt[1],y:c.y+tt[2],top:tt[2]===0}};
// Ledningene legges med rette vinkler, og hver ledning får sitt eget spor (k),
// slik at to ledninger aldri ligger oppå hverandre på samme strekning.
function rp(pts,r=7){
  pts=pts.filter((p,i)=>!i||p[0]!==pts[i-1][0]||p[1]!==pts[i-1][1]);
  let d=`M${pts[0][0]} ${pts[0][1]}`;
  for(let i=1;i<pts.length-1;i++){const[x0,y0]=pts[i-1],[x,y]=pts[i],[x1,y1]=pts[i+1];
    const l1=Math.hypot(x-x0,y-y0),l2=Math.hypot(x1-x,y1-y),rr=Math.min(r,l1/2,l2/2);
    d+=`L${x+(x0-x)/l1*rr} ${y+(y0-y)/l1*rr}Q${x} ${y} ${x+(x1-x)/l2*rr} ${y+(y1-y)/l2*rr}`}
  const e=pts[pts.length-1];return d+`L${e[0]} ${e[1]}`;
}
// Enkel ruter: ledningen går rett ut fra klemmen, så vannrett, loddrett og vannrett inn.
// Den leter etter spor som ikke krysser komponenter og ikke ligger oppå andre ledninger.
const ov=(a1,a2,b1,b2)=>Math.max(Math.min(a1,a2),Math.min(b1,b2))<Math.min(Math.max(a1,a2),Math.max(b1,b2));
function boxes(m=4){return comps().map(c=>{const d=DEF[c.type];return{x1:c.x-4,y1:(DEF[c.type].mot?c.y-8:c.y)-m,x2:c.x+d.w+4,y2:c.y+d.h+m}})}
const hFree=(y,a,b,B,O)=>!B.some(r=>y>r.y1&&y<r.y2&&ov(a,b,r.x1,r.x2))&&!(O&&O.h.some(s=>Math.abs(s.y-y)<6&&ov(a-4,b+4,s.a,s.b)));
const vFree=(x,a,b,B,O)=>!B.some(r=>x>r.x1&&x<r.x2&&ov(a,b,r.y1,r.y2))&&!(O&&O.v.some(s=>Math.abs(s.x-x)<6&&ov(a-4,b+4,s.a,s.b)));
function route(p,q,B,O,BL){
  if(Math.abs(p.x-q.x)<1&&((!p.top&&q.top&&q.y>p.y)||(p.top&&!q.top&&q.y<p.y))&&vFree(p.x,p.y+(p.top?-5:5),q.y+(q.top?-5:5),B,O)){O.v.push({x:p.x,a:p.y,b:q.y});return[[p.x,p.y],[q.x,q.y]]}
  const d1=p.top?-1:1,d2=q.top?-1:1,mid=Math.round((p.x+q.x)/2),xs=[q.x,p.x];
  for(let n=0;n<90;n++)xs.push(mid+(n%2?1:-1)*Math.ceil(n/2)*7);
  const lane=(t,d,xc)=>{for(let k=0;k<24;k++){const y=t.y+d*(14+7*k);if(y<4||y>H-4)return null;
      if(vFree(t.x,t.y+d*5,y,B,null)&&hFree(y,t.x,xc,BL,O))return y}return null};
  for(const xc of xs){if(xc<4||xc>W-4)continue;
    const y1=lane(p,d1,xc);if(y1===null)continue;
    const y2=lane(q,d2,xc);if(y2===null)continue;
    if(!vFree(xc,y1,y2,B,O))continue;
    O.h.push({y:y1,a:p.x,b:xc},{y:y2,a:xc,b:q.x});O.v.push({x:xc,a:y1,b:y2});
    return[[p.x,p.y],[p.x,y1],[xc,y1],[xc,y2],[q.x,y2],[q.x,q.y]];
  }
  return null;
}
let rcache={key:'',d:{},P:{}};
const manPts=w=>{const p=tpos(w.a),q=tpos(w.b);if(!p||!q||!w.r)return null;return[[p.x,p.y],[p.x,w.r.y1],[w.r.xc,w.r.y1],[w.r.xc,w.r.y2],[q.x,w.r.y2],[q.x,q.y]]};
function routes(){
  const key=JSON.stringify(comps().map(c=>[c.uid,c.x,c.y]))+JSON.stringify(wires().map(w=>[w.id,w.a,w.b,w.r]));
  if(state.drag)return Object.fromEntries(wires().map(w=>{const m=manPts(w);return[w.id,m?rp(m):wirePath(w.a,w.b,parseInt(w.id.slice(1))||0)]}));
  if(rcache.key===key)return rcache.d;
  const B=boxes(),BL=boxes(17),O={h:[],v:[]},d={},P={};
  wires().forEach(w=>{const pts=manPts(w);if(!pts)return;P[w.id]=pts;d[w.id]=rp(pts);O.h.push({y:w.r.y1,a:pts[0][0],b:w.r.xc},{y:w.r.y2,a:w.r.xc,b:pts[5][0]});O.v.push({x:w.r.xc,a:w.r.y1,b:w.r.y2})});
  wires().forEach((w,i)=>{if(P[w.id])return;const p=tpos(w.a),q=tpos(w.b);if(!p||!q)return;const pts=route(p,q,B,O,BL)||wirePts(w.a,w.b,parseInt(w.id.slice(1))||0);if(pts){P[w.id]=pts;d[w.id]=rp(pts)}});
  rcache={key,d,P};return d;
}
function handles(){if(!state.selW)return'';const pts=rcache.P&&rcache.P[state.selW];if(!pts)return'';
  const h=(x,y,k,c)=>`<rect x="${x-10}" y="${y-10}" width="20" height="20" rx="5" fill="#fff" stroke="#f26b1d" stroke-width="3" data-h="${k}" style="cursor:${c}"/>`;
  if(pts.length===2)return h((pts[0][0]+pts[1][0])/2,(pts[0][1]+pts[1][1])/2,'xc','ew-resize');
  return h((pts[1][0]+pts[2][0])/2,pts[1][1],'y1','ns-resize')+h(pts[2][0],(pts[2][1]+pts[3][1])/2,'xc','ew-resize')+h((pts[3][0]+pts[4][0])/2,pts[3][1],'y2','ns-resize')}
export function grabHandle(k,w){if(!w.r){const pts=rcache.P[w.id],p=tpos(w.a),q=tpos(w.b);
    w.r=pts.length===2?{y1:p.y+(p.top?-14:14),y2:q.y+(q.top?-14:14),xc:p.x}:{y1:pts[1][1],xc:pts[2][0],y2:pts[3][1]}}
  state.wdrag={k,w}}
state.wdrag=null;
function wirePts(a,b,k=0){
  const p=tpos(a),q=tpos(b);if(!p||!q)return null;
  if(Math.abs(p.x-q.x)<1&&((!p.top&&q.top&&q.y>p.y)||(p.top&&!q.top&&q.y<p.y)))return[[p.x,p.y],[q.x,q.y]];
  const off=16+7*(k%8),y1=p.y+(p.top?-off:off),y2=q.y+(q.top?-off:off);
  const xc=Math.round((p.x+q.x)/2)+((k%9)-4)*7;
  return[[p.x,p.y],[p.x,y1],[xc,y1],[xc,y2],[q.x,y2],[q.x,q.y]];
}
function wirePath(a,b,k=0){const p=wirePts(a,b,k);return p?rp(p):''}
export const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
export function body(c){
  const d=DEF[c.type],r=state.live.r||{E:new Set(),lamps:{}},sel=state.selC===c.uid;
  let s=`<g transform="translate(${c.x} ${c.y})" data-c="${c.uid}" data-hk="${c.type}" style="cursor:move">`;
  const frame=(fill,stroke='#3b434d')=>`<rect width="${d.w}" height="${d.h}" rx="8" fill="${fill}" stroke="${sel?'#f26b1d':stroke}" stroke-width="${sel?4:2}"/>`;
  if(c.type==='net'){s+=frame('#e9ecef')+`<text x="12" y="34" class="t1">Innmating</text><text x="12" y="56" class="t2">3 × 230 V IT + PE</text>`}
  else if(c.type==='q1'){s+=frame('#f4f5f7')+`<rect x="40" y="52" width="40" height="22" rx="3" fill="#3b434d"/><text x="60" y="68" class="t2" fill="#fff" text-anchor="middle">I/O</text><text x="12" y="100" class="t1">-F2</text><text x="12" y="120" class="t3">motorvern</text>`}
  else if(c.type==='q1x'){const t=state.live.trip;
    s+=frame(t?'#fbe3e3':'#f4f5f7')+`<text x="12" y="56" class="t1">${esc(c.name)}</text><text x="62" y="56" class="t3">motorvern</text>`+
    `<rect x="12" y="72" width="80" height="32" rx="4" fill="${t?'#d32f2f':'#1f9d55'}"/><text x="52" y="93" class="t3" fill="#fff" text-anchor="middle">${t?'LØST UT':'INNE'}</text>`+
    `<rect x="100" y="72" width="78" height="32" rx="4" fill="#3b434d" stroke="#111" data-press="${c.uid}" style="cursor:pointer"/><text x="139" y="93" class="t3" fill="#fff" text-anchor="middle" pointer-events="none">${t?'Slå inn':'Overlast'}</text>`+
    [['95–96 NC',!t],['97–98 NO',t]].map(([n,cl],i)=>`<text x="12" y="${122+i*14}" style="font:600 12px Barlow,sans-serif" fill="#3b434d">${n}:</text><text x="80" y="${122+i*14}" style="font:700 12px Barlow,sans-serif" fill="${cl?'#1f9d55':'#8e1c1c'}">${cl?'lukket':'åpen'}</text>`).join('')}
  else if(c.type==='psu'){const on=r.psuOn&&r.psuOn[c.uid];s+=frame('#8f979f','#5d656e')+`<text x="12" y="50" class="t1" fill="#fff">${esc(c.name)}</text><text x="12" y="70" class="t3" fill="#fff">24 V DC</text><circle cx="120" cy="44" r="6" fill="${on?'#3ddc6f':'#4a5058'}" stroke="#222"/>`}
  else if(c.type==='fuse3'){s+=frame('#f4f5f7')+`<text x="60" y="54" class="t1" text-anchor="middle">${esc(c.name)}</text><rect x="20" y="64" width="80" height="16" rx="3" fill="#3b434d"/><text x="60" y="98" class="t3" text-anchor="middle">C10 3-pol</text>`}
  else if(c.type==='fuse'){s+=frame('#f4f5f7')+`<text x="45" y="54" class="t1" text-anchor="middle">${esc(c.name)}</text><rect x="30" y="64" width="30" height="16" rx="3" fill="#3b434d"/><text x="45" y="98" class="t3" text-anchor="middle">C6</text>`}
  else if(d.mot){
    const on=r.run,cx=Math.round(d.w/2),six=c.type==='motor6';
    s+=`<rect x="0" y="28" width="${d.w}" height="${d.h-28}" rx="10" fill="#4d6a86" stroke="#2f4255" stroke-width="2"/>`+
    `<rect x="${six?6:10}" y="-4" width="${six?d.w-12:170}" height="30" rx="5" fill="#dfe3e8" stroke="#3b434d"/>`+
    `<circle cx="${cx}" cy="112" r="56" fill="#2f4255"/><g id="fan" data-cx="${cx}" transform="translate(${cx} 112)">${[0,1,2,3,4].map(i=>`<path d="M0 0 C 10 -20 30 -40 6 -50 L 0 -10 Z" fill="#cfe0ef" transform="rotate(${i*72})"/>`).join('')}<circle r="9" fill="#9fb4c8"/></g>`+
    `<path d="M${cx+55} 70 A 70 70 0 0 1 ${cx+70} 112" fill="none" stroke="#f2d21b" stroke-width="4"/><path d="M${cx+63} 108 l7 10 l6 -12 z" fill="#f2d21b"/>`+
    (six?`<text x="12" y="52" class="t3" fill="#d0d8e0">Δ 230 V</text><text x="12" y="70" class="t3" fill="#d0d8e0">Y 400 V</text>`:'')+
    `<text x="12" y="178" class="t1" fill="#fff">-M1 pumpe</text><text x="${d.w-10}" y="178" class="t3" fill="${on?'#9ff0b8':'#d0d8e0'}" text-anchor="end">${on?(r.dir>0?(six?(r.mode==='Y'?'går i stjerne':'går i trekant'):'går'):'går FEIL VEI'):'står'}</text>`;
  }
  else if(c.type==='k1'){
    const on=r.E.has(c.uid);
    s+=frame('#f4f5f7')+`<text x="12" y="54" class="t1">${esc(c.name)}</text><text x="62" y="54" class="t3">kontaktor</text>`+
    `<rect x="12" y="66" width="146" height="40" rx="5" fill="${on?'#ffe1cc':'#e3e7ec'}" stroke="#6a737e"/>`+
    `<rect x="${on?22:44}" y="76" width="${on?126:82}" height="20" rx="3" fill="${on?'#f26b1d':'#9aa2ab'}"/>`+
    `<text x="85" y="128" class="t3" text-anchor="middle">${on?'trukket':'ikke trukket'}</text>`;
  }
  else if(c.type==='timer'){
    const on=r.E.has(c.uid),dn=on&&state.live.TD&&state.live.TD.has(c.uid),t0=state.live.T&&state.live.T[c.uid],p=dn?1:on&&t0?Math.min(1,(performance.now()-t0)/TDLY):0;
    s+=frame('#f4f5f7')+`<text x="12" y="48" class="t1">${esc(c.name)}</text><text x="12" y="66" class="t3">tidsrelé 3 s</text>`+
    `<rect x="12" y="76" width="116" height="12" rx="4" fill="#e3e7ec" stroke="#6a737e"/><rect id="tp-${c.uid}" x="12" y="76" width="${Math.round(116*p)}" height="12" rx="4" fill="#f26b1d"/>`+
    [['15–16',!dn],['15–18',dn]].map(([n,cl],i)=>`<text x="12" y="${106+i*14}" style="font:600 12px Barlow,sans-serif" fill="#3b434d">${n}:</text><text x="58" y="${106+i*14}" style="font:700 12px Barlow,sans-serif" fill="${cl?'#1f9d55':'#8e1c1c'}">${cl?'lukket':'åpen'}</text>`).join('');
  }
  else if(c.type==='estop'){const p=!!c.on||!!state.live.press[c.uid];
    s+=frame('#3a3f46','#23272c')+`<rect x="10" y="28" width="60" height="60" rx="6" fill="#ffd23f" stroke="#111"/><circle cx="40" cy="58" r="${p?19:23}" fill="${p?'#8e1c1c':'#d32f2f'}" stroke="#111" stroke-width="2" data-press="${c.uid}" style="cursor:pointer"/>`+
    `<text x="40" y="104" class="t3" fill="#fff" text-anchor="middle">${esc(c.name)}</text><text x="40" y="120" class="t3" fill="${c.on?'#ffd23f':'#cfd5dc'}" text-anchor="middle">${c.on?'LÅST':'NØDSTOPP'}</text>`;
  }
  else if(c.type==='start'||c.type==='stop'||c.type==='sw'){
    const p=c.type==='sw'?!!c.on:!!state.live.press[c.uid],col=c.type==='stop'?['#d32f2f','#8e1c1c']:c.type==='start'?['#1f9d55','#136437']:['#5d6a78','#39424d'];
    s+=frame('#3a3f46','#23272c')+`<circle cx="40" cy="62" r="${p?18:20}" fill="${p?col[1]:col[0]}" stroke="#111" data-press="${c.uid}" style="cursor:pointer"/>`+
    `<text x="40" y="102" class="t3" fill="#fff" text-anchor="middle">${esc(c.name)}</text><text x="40" y="118" class="t3" fill="#cfd5dc" text-anchor="middle">${c.type==='stop'?'STOPP':c.type==='start'?'START':(c.on?'PÅ':'AV')}</text>`;
  }
  else if(d.col){
    const on=r.lamps[c.uid];
    s+=frame('#3a3f46','#23272c')+`<circle cx="40" cy="62" r="20" fill="${on?d.col:d.dim}" stroke="#111"/>${on?`<circle cx="40" cy="62" r="28" fill="${d.col}" opacity=".25"/>`:''}<text x="40" y="102" class="t3" fill="#fff" text-anchor="middle">${esc(c.name)}</text><text x="40" y="118" class="t3" fill="#cfd5dc" text-anchor="middle">${c.type==='lampg'?'grønn':'gul'}</text>`;
  }
  return s+'</g>';
}
export function terms(c){
  const d=DEF[c.type];let s='';
  d.terms.forEach(([t,x,y])=>{const key=c.uid+':'+t,ax=c.x+x,ay=c.y+y,act=state.wiring&&state.wiring.from===key;
    const fill=(['start','stop','sw','estop'].includes(c.type)||d.col||(c.type==='psu'&&y>0))?'#ffffff':'#1d2126';
    s+=`<circle cx="${ax}" cy="${ay}" r="9" fill="${act?'#f26b1d':'#d9dde2'}" stroke="#1d2126" stroke-width="2" data-t="${key}" style="cursor:crosshair"/>`+
    (`<text x="${ax}" y="${y===0?ay+(d.mot?-14:26):ay-16}" text-anchor="middle" class="tl" fill="${fill}" pointer-events="none">${esc(t)}</text>`)});
  return s;
}
export function render(){
  tut();const r=state.live.r;
  let s=`<style>.t1{font:800 20px Barlow,sans-serif}.t2{font:600 16px Barlow,sans-serif}.t3{font:600 14px Barlow,sans-serif}.tl{font:700 14px Barlow,sans-serif}</style>`;
  s+=`<rect x="0" y="0" width="${W}" height="${H}" fill="#ccccc5"/>`;
  for(let x=20;x<W;x+=40)for(let y=20;y<STORE-10;y+=40)s+=`<circle cx="${x}" cy="${y}" r="1.6" fill="#b2b8bf"/>`;
  s+=`<rect x="10" y="${STORE}" width="${W-20}" height="${H-STORE-10}" rx="10" fill="#b6bcc3" stroke="#9aa1a9" stroke-dasharray="6 6"/><text x="24" y="${STORE+22}" class="t3" fill="#4a525c">Lager – dra komponentene opp på platen</text>`;
  comps().forEach(c=>s+=body(c));
  const RT=routes(),ws=wires().map(w=>({w,d:RT[w.id]})).filter(x=>x.d);
  const fw=[state.selW,state.hoverW].find(id=>id&&ws.some(x=>x.w.id===id))||null;
  ws.sort((a,b)=>(a.w.id===fw)-(b.w.id===fw));
  ws.forEach(({w,d})=>{const on=w.id===fw,dim=fw&&!on?' opacity=".3"':'';
    s+=`<g${dim}>`;
    if(on)s+=`<path d="${d}" fill="none" stroke="#f26b1d" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/>`;
    else s+=`<path d="${d}" fill="none" stroke="#ccccc5" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`;
    s+=`<path d="${d}" fill="none" stroke="${COLORS[w.c][1]}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
    if(w.c==='wh')s+=`<path d="${d}" fill="none" stroke="#9aa1a9" stroke-width="1" stroke-linejoin="round"/>`;
    if(w.c==='gg')s+=`<path d="${d}" fill="none" stroke="#f2d21b" stroke-width="5" stroke-dasharray="10 10" stroke-linejoin="round"/>`;
    s+=`</g>`});
  ws.forEach(({w,d})=>s+=`<path d="${d}" fill="none" stroke="transparent" stroke-width="14" data-w="${w.id}" style="cursor:pointer"/>`);
  comps().forEach(c=>s+=terms(c));
  s+=handles();
  tutRings().forEach(k=>{const p=tpos(k);if(p)s+=`<circle class="ring" cx="${p.x}" cy="${p.y}" r="16" fill="none" stroke="#f26b1d" stroke-width="4" pointer-events="none"/>`});
  s+=`<path id="rubber" pointer-events="none" fill="none" stroke="${COLORS[state.color][1]}" stroke-width="4" stroke-dasharray="6 5" d=""/>`;
  const al=$('alarm');
  if(r&&r.shorts.length){al.hidden=false;al.className='alarm short';al.textContent='KORTSLUTNING – sikringen har løst ut'}
  else if(r&&r.earth.length){al.hidden=false;al.className='alarm earth';al.textContent=`JORDFEIL på ${r.earth.join(', ')} – vernet løser ikke ut`}
  else al.hidden=true;
  svg.innerHTML=s;
  $('credits').textContent=state.G.credits+' credits';
  $('delWire').disabled=!state.selW;$('autoW').textContent=state.selW?'Autolegg ledningen':'Autolegg alle';$('sell').disabled=!state.selC||isFixed(state.selC);
  [...document.querySelectorAll('#shop button')].forEach(b=>b.disabled=state.G.credits<price(b.dataset.buy)||state.testing);
  if(typeof p2btn==='function')p2btn();
}
