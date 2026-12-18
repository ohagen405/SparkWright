// @ts-nocheck
// Ruting og tegning av anlegget
import './klemmeplan'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from './state';
import { COLORS, SH, SW, dOf, esc } from './basis';
import { nf } from './oppgaver/del3-dimensjonering';
import { ST, TK, dimT } from './lagring';
import { vDisp } from './frekvensomformer';
import { M, MODS, comps, tname, tpos, wires } from './simulering';
import { HMI_NAME } from './hmi';
import { PLH, based, movable, onBench } from './skap';

// ---------- Ruting (fra Sparkwright) ----------
function rp(pts,r=7){
  pts=pts.filter((p,i)=>!i||p[0]!==pts[i-1][0]||p[1]!==pts[i-1][1]);
  let d=`M${pts[0][0]} ${pts[0][1]}`;
  for(let i=1;i<pts.length-1;i++){const[x0,y0]=pts[i-1],[x,y]=pts[i],[x1,y1]=pts[i+1];
    const l1=Math.hypot(x-x0,y-y0),l2=Math.hypot(x1-x,y1-y),rr=Math.min(r,l1/2,l2/2);
    d+=`L${x+(x0-x)/l1*rr} ${y+(y0-y)/l1*rr}Q${x} ${y} ${x+(x1-x)/l2*rr} ${y+(y1-y)/l2*rr}`}
  const e=pts[pts.length-1];return d+`L${e[0]} ${e[1]}`;
}
const ov=(a1,a2,b1,b2)=>Math.max(Math.min(a1,a2),Math.min(b1,b2))<Math.min(Math.max(a1,a2),Math.max(b1,b2));
function boxes(m=4){return comps().map(c=>{const d=dOf(c);return{x1:c.x-4,y1:c.y-m,x2:c.x+d.w+4,y2:c.y+d.h+m}})}
const hFree=(y,a,b,B,O)=>!B.some(r=>y>r.y1&&y<r.y2&&ov(a,b,r.x1,r.x2))&&!(O&&O.h.some(s=>Math.abs(s.y-y)<6&&ov(a-4,b+4,s.a,s.b)));
const vFree=(x,a,b,B,O)=>!B.some(r=>x>r.x1&&x<r.x2&&ov(a,b,r.y1,r.y2))&&!(O&&O.v.some(s=>Math.abs(s.x-x)<6&&ov(a-4,b+4,s.a,s.b)));
function route(p,q,B,O,BL){
  const W=M().W,H=M().H;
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
export const RAILS=m=>{const md=MODS()[m],st=ST()[m];if(!based(m))return[];if(TK().build&&TK().build[m])return((st&&st.lay&&st.lay.rails)||[]);return(md.rails||[]).map(([y,x,w])=>({x,y,w}))};
export const DUCTSOF=m=>{const md=MODS()[m],st=ST()[m];if(!based(m))return[];if(TK().build&&TK().build[m])return((st&&st.lay&&st.lay.ducts)||[]).filter(d=>d.y+d.h<=(md.plateH||md.H));return md.ducts||[]};
function ductRoute(p,q,i,DU){const HZ=DU.filter(d=>d.w>d.h),VT=DU.filter(d=>d.h>=d.w);
  const ex=t=>{let best=null,bd=1e9;HZ.forEach(d=>{if(t.x<d.x+6||t.x>d.x+d.w-6)return;const dist=t.top?t.y-(d.y+d.h):d.y-t.y;if(dist<-2||dist>260)return;if(dist<bd){bd=dist;best=d}});return best};
  const a=ex(p),b=ex(q);if(!a||!b)return null;
  const ln=(d,k)=>{const n=Math.max(1,Math.floor((d.h-14)/5));return Math.round(d.y+d.h/2+((k%n)-(n-1)/2)*5)};
  const y1=ln(a,i),y2=ln(b,i+3);
  if(a===b){const xm=Math.round((p.x+q.x)/2);return[[p.x,p.y],[p.x,y1],[xm,y1],[xm,y1],[q.x,y1],[q.x,q.y]]}
  let v=null,vd=1e9;VT.forEach(d=>{const cx=d.x+d.w/2;if(d.y>Math.min(a.y,b.y)+2||d.y+d.h<Math.max(a.y+a.h,b.y+b.h)-2)return;const c=Math.abs(p.x-cx)+Math.abs(q.x-cx);if(c<vd){vd=c;v=d}});
  if(!v)return null;const n=Math.max(1,Math.floor((v.w-14)/5)),vx=Math.round(v.x+v.w/2+((i%n)-(n-1)/2)*5);
  return[[p.x,p.y],[p.x,y1],[vx,y1],[vx,y2],[q.x,y2],[q.x,q.y]]}
function wirePts(a,b,k=0){
  const p=tpos(a),q=tpos(b);if(!p||!q)return null;
  const off=16+7*(k%8),y1=p.y+(p.top?-off:off),y2=q.y+(q.top?-off:off),xc=Math.round((p.x+q.x)/2)+((k%9)-4)*7;
  return[[p.x,p.y],[p.x,y1],[xc,y1],[xc,y2],[q.x,y2],[q.x,q.y]];
}
function wirePath(a,b,k=0){const p=wirePts(a,b,k);return p?rp(p):''}
export let rcache={key:'',d:{},P:{}};
const manPts=w=>{const p=tpos(w.a),q=tpos(w.b);if(!p||!q||!w.r)return null;return[[p.x,p.y],[p.x,w.r.y1],[w.r.xc,w.r.y1],[w.r.xc,w.r.y2],[q.x,w.r.y2],[q.x,q.y]]};
export function routes(){
  const DU=DUCTSOF(state.view),key=TK().id+state.view+JSON.stringify(wires().map(w=>[w.id,w.a,w.b,w.r]))+comps().map(c=>c.x+','+c.y).join()+JSON.stringify(DU);
  if(rcache.key===key)return rcache.d;
  const B=boxes(),BL=boxes(17),O={h:[],v:[]},d={},P={},free={};
  wires().forEach(w=>{const pts=manPts(w);if(!pts)return;P[w.id]=pts;d[w.id]=rp(pts);O.h.push({y:w.r.y1,a:pts[0][0],b:w.r.xc},{y:w.r.y2,a:w.r.xc,b:pts[5][0]});O.v.push({x:w.r.xc,a:w.r.y1,b:w.r.y2})});
  if(DU.length)wires().forEach(w=>{if(P[w.id])free[w.id]=1});
  wires().forEach((w,i)=>{if(P[w.id])return;const p=tpos(w.a),q=tpos(w.b);if(!p||!q)return;let pts=DU.length?ductRoute(p,q,i,DU):null;if(!pts&&DU.length)free[w.id]=1;if(!pts)pts=route(p,q,B,O,BL)||wirePts(w.a,w.b,i);if(pts){P[w.id]=pts;d[w.id]=rp(pts)}});
  rcache={key,d,P,free};return d;
}
export function handles(){if(!state.selW)return'';const pts=rcache.P&&rcache.P[state.selW];if(!pts)return'';
  const h=(x,y,k,c)=>`<rect x="${x-10}" y="${y-10}" width="20" height="20" rx="5" fill="#fff" stroke="#f26b1d" stroke-width="3" data-h="${k}" style="cursor:${c}"/>`;
  if(pts.length===2)return h((pts[0][0]+pts[1][0])/2,(pts[0][1]+pts[1][1])/2,'xc','ew-resize');
  return h((pts[1][0]+pts[2][0])/2,pts[1][1],'y1','ns-resize')+h(pts[2][0],(pts[2][1]+pts[3][1])/2,'xc','ew-resize')+h((pts[3][0]+pts[4][0])/2,pts[3][1],'y2','ns-resize')}
export function grabHandle(k,w){if(!w.r){const pts=rcache.P[w.id],p=tpos(w.a),q=tpos(w.b);
    w.r=pts.length===2?{y1:p.y+(p.top?-14:14),y2:q.y+(q.top?-14:14),xc:p.x}:{y1:pts[1][1],xc:pts[2][0],y2:pts[3][1]}}
  state.wdrag={k,w}}
state.wdrag=null;

// ---------- Tegning ----------
export const T=(x,y,t,cls='t3',extra='')=>`<text x="${x}" y="${y}" class="${cls}" ${extra}>${t}</text>`;
function stripBody(c,d){let s=`<rect x="-14" y="8" width="10" height="${SH-16}" rx="2" fill="#5d656e"/><rect x="${d.w+4}" y="8" width="10" height="${SH-16}" rx="2" fill="#5d656e"/>`;
    c.labels.forEach((l,i)=>{const x=i*SW,pe=(c.pe||[]).includes(l);
      s+=`<rect x="${x+1}" y="0" width="${SW-2}" height="${SH}" rx="3" fill="${pe?'#2e9e44':'#b9bec4'}" stroke="#4a525c" stroke-width="1.5"/>`+(pe?`<rect x="${x+1}" y="0" width="${SW-2}" height="${SH}" rx="3" fill="url(#agg)"/>`:'')+
      `<rect x="${x+5}" y="${SH/2-16}" width="${SW-10}" height="32" rx="2" fill="#fff" stroke="#8d939a"/>`+T(x+SW/2,SH/2+6,esc(l),'tl','text-anchor="middle" fill="#161b21"')+
      `<rect x="${x+SW/2-9}" y="26" width="18" height="10" rx="2" fill="#6a737e"/><rect x="${x+SW/2-9}" y="${SH-36}" width="18" height="10" rx="2" fill="#6a737e"/>`});return s}
export function body(c){
  const d=dOf(c),r=state.live.r;
  const cpk=c.type==='vfd'?'U1':c.type==='q1x'&&dimT()?'F2':'';
  let s=`<g transform="translate(${c.x} ${c.y})" data-hk="${c.type}"${cpk?` data-cp="${cpk}" style="cursor:pointer"`:''}>`;
  const frame=(fill,stroke='#3b434d')=>`<rect width="${d.w}" height="${d.h}" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
  if(c.type==='feed')s+=stripBody(c,d)+T(-24,SH/2-4,'-X1','t1','text-anchor="end"')+T(-24,SH/2+16,'innmating','t4','text-anchor="end" fill="#4a525c"');
  else if(c.type==='fuse3'){const f=dimT()?ST().F1:(ST().F1||{a:10,ch:'C'});
    s+=f?frame(state.live.blown?'#fbe3e3':'#f4f5f7')+T(60,54,'-F1','t1','text-anchor="middle"')+`<rect x="20" y="64" width="80" height="16" rx="3" fill="${state.live.blown?'#d32f2f':'#3b434d'}"/>`+T(60,98,state.live.blown?'LØST UT':`${f.ch}${f.a} 3-pol`,'t3','text-anchor="middle"')
      :`<rect width="${d.w}" height="${d.h}" rx="8" fill="none" stroke="#6a737e" stroke-width="2" stroke-dasharray="8 6"/>`+T(60,58,'-F1','t1','text-anchor="middle"')+T(60,80,'tom plass','t4','text-anchor="middle"')+T(60,96,'kjøp i butikken','t4','text-anchor="middle"')}
  else if(c.type==='fuse')s+=frame('#f4f5f7')+T(45,54,'-F3','t1','text-anchor="middle"')+`<rect x="30" y="64" width="30" height="16" rx="3" fill="#3b434d"/>`+T(45,98,'C6','t3','text-anchor="middle"');
  else if(c.type==='psu'){const on=r&&r.psu;s+=frame('#8f979f','#5d656e')+T(12,50,'-T1','t1','fill="#fff"')+T(12,70,'24 V DC','t3','fill="#fff"')+`<circle cx="120" cy="44" r="6" fill="${on?'#3ddc6f':'#4a5058'}" stroke="#222"/>`}
  else if(c.type==='q1x'){const t=state.live.trip;s+=frame(t?'#fbe3e3':'#f4f5f7')+T(12,56,'-F2','t1')+T(62,56,'motorvern','t3')+`<rect x="12" y="74" width="76" height="32" rx="4" fill="${t?'#d32f2f':'#1f9d55'}"/>`+T(50,95,t?'LØST UT':'INNE','t3','fill="#fff" text-anchor="middle"')+
    T(100,90,`95–96 NC: ${t?'åpen':'lukket'}`,'t4')+T(100,106,`97–98 NO: ${t?'lukket':'åpen'}`,'t4')+(dimT()?T(12,134,`Innstilt: ${ST().F2?nf(ST().F2)+' A':'ikke innstilt'} – trykk`,'t3'):'')}
  else if(c.type==='k1'){const on=r&&r.E.has(c.uid);
    s+=frame('#f4f5f7')+T(12,54,esc(c.name),'t1')+T(62,54,'kontaktor','t3')+`<rect x="12" y="66" width="146" height="40" rx="5" fill="${on?'#ffe1cc':'#e3e7ec'}" stroke="#6a737e"/><rect x="${on?22:44}" y="76" width="${on?126:82}" height="20" rx="3" fill="${on?'#f26b1d':'#9aa2ab'}"/>`+T(85,128,on?'trukket':'ikke trukket','t3','text-anchor="middle"')}
  else if(c.type==='pebar')s+=`<rect y="18" width="${d.w}" height="26" rx="4" fill="#2e9e44" stroke="#1d5f2b" stroke-width="2"/><rect y="18" width="${d.w}" height="26" rx="4" fill="url(#agg)"/>`+T(0,d.h+20,'PE-skinne (jordskinne)','t3');
  else if(c.type==='strip'){s+=stripBody(c,d);if(!c.cont)s+=T(-24,SH/2+8,esc(c.name),'t1','text-anchor="end"')}
  else if(c.type==='plc'){const p=(r&&r.plc)||{inp:{},out:{}},on=p.pow;
    s+=frame('#2b3036','#111')+`<rect x="10" y="40" width="${d.w-20}" height="220" rx="6" fill="#3a4048"/>`+T(24,72,'-K1','t1','fill="#fff"')+T(80,72,'PLS · Omron NX1P2-9B24DT1','t2','fill="#dfe5eb"')+
      T(24,94,'24 V DC · 14 innganger · 10 PNP-utganger 0,3 A','t4','fill="#cfd6dd"')+
      `<circle cx="470" cy="66" r="7" fill="${on?'#3ddc6f':'#4a5058'}"/>`+T(482,71,'POWER','t4','fill="#cfd6dd"')+`<circle cx="550" cy="66" r="7" fill="${on?'#3ddc6f':'#4a5058'}"/>`+T(562,71,'RUN','t4','fill="#cfd6dd"')+
      T(24,128,'IN','t3','fill="#cfd6dd"')+Array.from({length:14},(_,i)=>{const x=140+i*34,k='I'+String(i).padStart(2,'0');return `<rect x="${x-8}" y="114" width="16" height="12" rx="2" fill="${p.inp[k]?'#ffd23f':'#55595f'}"/>`+T(x,144,String(i).padStart(2,'0'),'t4','text-anchor="middle" fill="#cfd6dd"')}).join('')+
      T(24,218,'OUT','t3','fill="#cfd6dd"')+Array.from({length:10},(_,i)=>{const x=236+i*40,k='Q'+String(i).padStart(2,'0');return `<rect x="${x-8}" y="204" width="16" height="12" rx="2" fill="${p.out[k]?'#ff9f43':'#55595f'}"/>`+T(x,198,String(i).padStart(2,'0'),'t4','text-anchor="middle" fill="#cfd6dd"')}).join('')+
      T(24,248,'Inngangsblokk øverst: + − COM 00–13 · utgangsblokk nederst: + − C0(+V) 0V0 00–09','t4','fill="#9aa2ab"')}
  else if(c.type.startsWith('pb')){
    const es=c.type.startsWith('pbEstop'),lamp=c.type==='pbGreen'||c.type==='pbYellow'||c.type==='pbRed',col=c.type==='pbYellow'?['#ffd23f','#6b5f2e']:c.type==='pbRed'?['#ff4d4d','#5a2424']:['#3ddc6f','#2a5a3a'],on=lamp?r&&r.lamps[c.uid]:es?state.live.es:state.live.press[c.uid];
    const ring=lamp?(on?col[0]:col[1]):es?'#ffd23f':c.type==='pbStop'?'#d32f2f':'#1f9d55',what=lamp?(c.type==='pbYellow'?' feillampe':c.type==='pbRed'?' stopplampe':' driftslampe'):es?' nødstopp':c.type==='pbStop'?' stopp':' start';
    s+=`<circle cx="75" cy="98" r="56" fill="#2b3036" stroke="#16191d" stroke-width="2"/><circle cx="75" cy="98" r="42" fill="${ring}" opacity="${lamp&&on?1:.55}"/><circle cx="75" cy="98" r="28" fill="#3a3f46"/>`+
      (lamp&&on?`<circle cx="75" cy="98" r="62" fill="${col[0]}" opacity=".25"/>`:'')+
      `<rect x="10" y="150" width="130" height="94" rx="6" fill="#f4f5f7" stroke="#3b434d" stroke-width="2"/>`+
      T(75,176,esc(c.name)+what,'t2','text-anchor="middle" style="font-weight:800"')+T(75,196,lamp?'lampeholder 24 V':c.type==='pbEstop2'?'2 × NC, låsende':es?'brytekontakt NC, låsende':c.type==='pbStop'?'brytekontakt NC':'sluttekontakt NO','t4','text-anchor="middle"')+
      T(75,218,lamp?'X1 – X2':c.type==='pbEstop2'?'11–12 · 21–22':es||c.type==='pbStop'?'11 – 12':'13 – 14','tl','text-anchor="middle"')+(es?`<circle cx="75" cy="98" r="${on?22:26}" fill="${on?'#8e1c1c':'#d32f2f'}" stroke="#111" stroke-width="2"/>`:'')+
      (lamp?'':`<rect x="58" y="${on?228:224}" width="34" height="8" rx="2" fill="${on?'#f26b1d':'#9aa2ab'}"/>`)}
  else if(c.type==='tbu'||c.type==='tbl'){
    s+=`<rect width="${d.w}" height="${d.h}" rx="10" fill="#e8e2d6" stroke="#8a7f6a" stroke-width="2"/>`;
    d.terms.filter(x=>!x[0].endsWith('.k')).forEach(([t,x])=>s+=`<circle cx="${x}" cy="60" r="20" fill="#c9a24a" stroke="#7a5f20" stroke-width="2"/><circle cx="${x}" cy="60" r="7" fill="#7a5f20"/>`+T(x+28,66,t,'t1'));
  }
  else if(c.type==='pes')s+=`<rect width="${d.w}" height="${d.h}" rx="10" fill="#2e9e44" stroke="#1d5f2b" stroke-width="2"/><rect width="${d.w}" height="${d.h}" rx="10" fill="url(#agg)" opacity=".5"/><circle cx="50" cy="60" r="20" fill="#c9a24a" stroke="#7a5f20" stroke-width="2"/>`+T(50,112,'PE','t1','text-anchor="middle" fill="#fff"');
  else if(c.type==='vfd'){const scr=ST().screw!=='out';
    s+=frame('#3a4552','#1f262e')+`<rect x="10" y="40" width="${d.w-20}" height="250" rx="6" fill="#2b333d"/>`+T(24,76,'-U1','t1','fill="#fff"')+T(84,76,'Beijer BFI-E3','t2','fill="#dfe5eb"')+T(24,100,'frekvensomformer 3 × 230 V','t4','fill="#cfd6dd"')+
      `<rect x="180" y="114" width="180" height="56" rx="5" fill="#0d1a12" stroke="#000"/><text id="a-vsdisp" x="350" y="153" text-anchor="end" class="vseg">${esc(vDisp())}</text>`+
      ['◆','▲','▼'].map((k,i)=>`<rect x="${190+i*58}" y="184" width="48" height="30" rx="5" fill="#4a5562"/>`+T(214+i*58,205,k,'t3','text-anchor="middle" fill="#fff"')).join('')+`<rect x="190" y="222" width="78" height="30" rx="5" fill="#1f9d55"/>`+T(229,243,'Start','t4','text-anchor="middle" fill="#fff"')+`<rect x="276" y="222" width="78" height="30" rx="5" fill="#c62828"/>`+T(315,243,'Stopp','t4','text-anchor="middle" fill="#fff"')+
      `<g data-emc="1" style="cursor:pointer"><rect x="22" y="130" width="140" height="84" rx="8" fill="#d9dde2" stroke="${scr?'#f26b1d':'#1d2126'}" stroke-width="3"/>`+(scr?`<circle cx="50" cy="172" r="15" fill="#c9a24a" stroke="#7a5f20" stroke-width="2"/><path d="M41 172h18" stroke="#7a5f20" stroke-width="3"/>`:`<circle cx="50" cy="172" r="10" fill="#1d2126"/>`)+T(74,166,'EMC','t2')+T(74,186,scr?'skrue i':'fjernet','t4')+T(74,202,'trykk','t4','fill="#4a525c"')+`</g>`+
      T(24,280,'nett inn L1 L2 L3 øverst · motor U V W nederst','t4','fill="#cfd6dd"')+T(190,312,'styreklemmer','t4','fill="#cfd6dd"')}
  else if(c.type==='hmi'){const h=(r&&r.hmi)||{};s=s.replace('data-hk="hmi"','data-hk="hmi" data-cp="HMI" style="cursor:pointer"');
    s+=frame('#2b3036','#111')+`<rect x="14" y="30" width="${d.w-28}" height="150" rx="4" fill="${h.pow?'#0f2a3f':'#1d2126'}"/>`+T(26,58,'-A3 HMI','t1','fill="#fff"')+T(26,82,HMI_NAME,'t4','fill="#cfd6dd"')+
      (h.pow?T(26,124,h.ok?'Forbindelse med PLS-en':'Ingen forbindelse','t3',`fill="${h.ok?'#59ff8a':'#ff8a65'}"`)+T(26,148,`IP ${esc((ST().ip||{}).ip||'–')}`,'t4','fill="#cfd6dd"'):T(26,124,'Ingen spenning','t3','fill="#9aa2ab"'))+
      T(26,206,'+24 V  0 V · Ethernet (trykk for IP)','t4','fill="#cfd6dd"')}
  else if(c.type==='nxpf'||c.type==='nxad'||c.type==='nxda'){const an=(r&&r.an)||{},M={nxpf:['NX-PF0630','I/O-forsyning','IOV +24 V','IOG 0 V',an.pf],nxad:['NX-AD2204','analog inn','4–20 mA','0–8000',an.ad>=0&&!an.adErr],nxda:['NX-DA2203','analog ut','4–20 mA','0–8000',an.daOn]}[c.type];
    const W2=d.w/2;s+=frame('#e9ecef','#3b434d')+`<rect x="6" y="40" width="${d.w-12}" height="220" rx="4" fill="#d5d9de"/>`+T(W2,66,esc(c.name),'t4','text-anchor="middle"')+T(W2,92,M[0].slice(3),'t4','text-anchor="middle"')+T(W2,112,M[1].split(' ')[0],'t4','text-anchor="middle" fill="#4a525c"')+T(W2,128,M[1].split(' ')[1]||'','t4','text-anchor="middle" fill="#4a525c"')+
      `<circle cx="${W2}" cy="152" r="7" fill="${M[4]?'#3ddc6f':'#4a5058'}"/>`+T(W2,184,M[2],'t4','text-anchor="middle"')+T(W2,200,M[3],'t4','text-anchor="middle"')+
      (c.type==='nxad'&&an.adErr==='open'&&r&&r.plc&&r.plc.pow?T(W2,230,'BRUDD','t4','text-anchor="middle" fill="#d32f2f"'):'')}
  else if(c.type==='netm')s+=frame('#e6f0fa','#3b5f86')+T(14,34,'-A2','t1')+T(66,34,'nettverksmodul','t3')+T(14,58,'signaler og Ethernet','t4','fill="#4a525c"')+[0,1,2,3].map(i=>`<rect x="${20+i*48}" y="80" width="36" height="32" rx="3" fill="#2b333d"/><rect x="${28+i*48}" y="88" width="20" height="14" fill="#9aa2ab"/><circle cx="${50+i*48}" cy="122" r="4" fill="${i<2?'#3ddc6f':'#ffd23f'}"/>`).join('');
  else if(c.type==='swm'){const on=state.live.sw;s+=`<circle cx="75" cy="98" r="56" fill="#2b3036" stroke="#16191d" stroke-width="2"/><rect x="67" y="52" width="16" height="92" rx="6" fill="#d32f2f" transform="rotate(${on?45:-45} 75 98)"/>`+
      `<rect x="10" y="150" width="130" height="94" rx="6" fill="#f4f5f7" stroke="#3b434d" stroke-width="2"/>`+T(75,176,'-S5 drift','t2','text-anchor="middle" style="font-weight:800"')+T(75,196,'bryter, holder','t4','text-anchor="middle"')+T(75,218,'13 – 14','tl','text-anchor="middle"')}
  else if(c.type==='pot'){const ang=(-135+270*(state.live.pot??.6))*Math.PI/180;s+=`<circle cx="75" cy="98" r="56" fill="#2b3036" stroke="#16191d" stroke-width="2"/><circle cx="75" cy="98" r="36" fill="#1d2126"/><line x1="75" y1="98" x2="${(75+30*Math.sin(ang)).toFixed(1)}" y2="${(98-30*Math.cos(ang)).toFixed(1)}" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`+
      `<rect x="10" y="150" width="130" height="94" rx="6" fill="#f4f5f7" stroke="#3b434d" stroke-width="2"/>`+T(75,176,'-R1 potmeter','t2','text-anchor="middle" style="font-weight:800"')+T(75,196,'10 kΩ, fart','t4','text-anchor="middle"')+T(75,218,'1 – 2 – 3','tl','text-anchor="middle"')}
  else if(c.type==='cend'){const H=M().H;
    s+=`<rect x="${d.w/2-50}" y="${d.h-6}" width="100" height="${H-c.y-d.h+10}" fill="#3a3f46"/><rect width="${d.w}" height="${d.h}" rx="8" fill="#5d656e" stroke="#3a3f46" stroke-width="2"/>`+T(d.w/2,d.h+40,'-W1 motorkabel 4G1,5 fra styreskapet','t2','text-anchor="middle" fill="#fff"');
  }
  return s+'</g>';
}
export function terms(c){
  const d=dOf(c);let s='';
  d.terms.forEach(([t,x,y])=>{const key=c.uid+':'+t,ax=c.x+x,ay=c.y+y,out=t.endsWith('.u'),act=state.wiring&&state.wiring.from===key;
    if(out){s+=`<circle cx="${ax}" cy="${ay}" r="7" fill="#8d939a" stroke="#1d2126" stroke-width="2" data-out="${key}"/>`;return}
    s+=`<circle cx="${ax}" cy="${ay}" r="9" fill="${act?'#f26b1d':'#d9dde2'}" stroke="#1d2126" stroke-width="2" data-t="${key}" style="cursor:crosshair"/>`;
    if(c.type==='strip'||c.type==='pebar'||c.type==='feed')return;
    const dark=(c.type==='psu'&&y>0)||c.type==='cend'||c.type==='vfd'||c.type==='plc'||c.type==='hmi';
    s+=`<text x="${ax}" y="${y===0?ay+26:ay-16}" text-anchor="middle" class="tl" fill="${dark?'#fff':'#1d2126'}" pointer-events="none">${esc(c.type==='tbl'||c.type==='tbu'||c.type==='pes'?'':tname(t))}</text>`});
  return s;
}
export function cables(){
  const H=PLH(M());let s='';
  comps().filter(c=>c.cable&&!(movable(state.view,c.uid)&&onBench(M(),c))).forEach(c=>{const n=c.labels.length,cx=c.x+n*SW/2,yb=c.y+SH,ys=H-70,cw=14+n*7;
    c.labels.forEach((l,i)=>{const x=c.x+SW/2+i*SW,xe=cx-((n-1)*7)/2+i*7,col=c.cable.cols?COLORS[c.cable.cols[i]][1]:'#222';
      const d=`M${x} ${yb}V${yb+22}L${xe} ${ys-8}V${ys}`;
      s+=`<path d="${d}" fill="none" stroke="#ccccc5" stroke-width="9" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="5" stroke-linejoin="round"/>`;
      if(c.cable.cols&&c.cable.cols[i]==='gg')s+=`<path d="${d}" fill="none" stroke="#f2d21b" stroke-width="5" stroke-dasharray="10 10" stroke-linejoin="round"/>`;
      if(c.cable.num)s+=`<rect x="${x-9}" y="${yb+4}" width="18" height="16" rx="3" fill="#fff" stroke="#222"/>`+T(x,yb+17,l,'t4','text-anchor="middle"')});
    s+=`<rect x="${cx-cw/2}" y="${ys}" width="${cw}" height="${H-ys+4}" fill="#3a3f46"/><rect x="${cx-cw/2-10}" y="${ys-4}" width="${cw+20}" height="16" rx="3" fill="#5d656e"/>`+
      T(cx,H-26,`${c.cable.name} til ${c.cable.to}`,'t3','fill="#1d2126" text-anchor="middle" style="paint-order:stroke;stroke:#ccccc5;stroke-width:6px"');
  });
  return s;
}
export const STY=`<style>.vseg{font:700 30px ui-monospace,Menlo,Consolas,monospace;fill:#59ff8a;letter-spacing:2px}.t1{font:800 20px Barlow,sans-serif}.t2{font:600 16px Barlow,sans-serif}.t3{font:600 14px Barlow,sans-serif}.t4{font:700 12px Barlow,sans-serif}.tl{font:700 14px Barlow,sans-serif}.big{font:800 40px Barlow,sans-serif}.o2{font:700 19px Barlow,sans-serif}.o3{font:700 17px Barlow,sans-serif}</style><defs><pattern id="agg" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="20" fill="#f2d21b"/></pattern></defs>`;
state.lSel=null;
export function railsSvg(m){const B=TK().build&&TK().build[m];return RAILS(m).map((r,i)=>{const sel=B&&state.lSel&&state.lSel.k==='r'&&state.lSel.i===i;
  return `<g${B?` data-li="r:${i}" style="cursor:grab"`:''}><rect x="${r.x}" y="${r.y}" width="${r.w}" height="44" fill="#d6dade" stroke="${sel?'#f26b1d':'#9aa1a9'}" stroke-width="${sel?4:1.5}"/><rect x="${r.x}" y="${r.y+8}" width="${r.w}" height="28" fill="#e4e7ea"/>`+
    Array.from({length:Math.floor(r.w/50)},(_,k)=>`<rect x="${r.x+14+k*50}" y="${r.y+17}" width="22" height="10" rx="4" fill="#b9bfc6"/>`).join('')+`</g>`}).join('')}
export function ductsSvg(m){if(!based(m))return '';const B=TK().build&&TK().build[m],all=B?((ST()[m].lay||{}).ducts||[]):DUCTSOF(m);return all.map((d,i)=>{const hz=d.w>d.h,sel=B&&state.lSel&&state.lSel.k==='d'&&state.lSel.i===i;let f='';
  if(hz)for(let x=d.x+6;x<d.x+d.w-10;x+=16)f+=`<rect x="${x}" y="${d.y}" width="9" height="9" fill="#9fa7af"/><rect x="${x}" y="${d.y+d.h-9}" width="9" height="9" fill="#9fa7af"/>`;
  else for(let y=d.y+6;y<d.y+d.h-10;y+=16)f+=`<rect x="${d.x}" y="${y}" width="9" height="9" fill="#9fa7af"/><rect x="${d.x+d.w-9}" y="${y}" width="9" height="9" fill="#9fa7af"/>`;
  return `<g${B?` data-li="d:${i}" style="cursor:grab"`:' pointer-events="none"'}><rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" fill="#c3c9cf" opacity="${B?.95:.62}" stroke="${sel?'#f26b1d':'#8d949c'}" stroke-width="${sel?4:2}"/>${f}</g>`}).join('')}
