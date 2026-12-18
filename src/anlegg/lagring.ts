// @ts-nocheck
// Lagring i spillet
import './oppgaver/del8-pid'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from './state';
import { $, HOST, cap, dOf } from './basis';
import { IZ, KH, KL, MOTORS, P3W, nf } from './oppgaver/del3-dimensjonering';
import { TL } from './oppgaver/del8-pid';
import { M, short, simLive } from './simulering';
import { render } from './kobling';

// ---------- Lagring i spillet ----------
export const P=()=>{const g=HOST.g(),k='P'+state.PART;if(!g[k])g[k]={cur:0,T:{},seen:{}};return g[k]};
export const TK=()=>TL()[P().cur]||TL()[0];
export const ST=()=>{const p=P(),t=TK();if(!p.T[t.id])p.T[t.id]={done:false,tries:0};const s=p.T[t.id];if(t.hmi&&!s.ip)s.ip=Object.assign({},t.hmi.ip0||{ip:'192.168.250.10',mask:'255.255.255.0',plc:'192.168.250.1'});Object.keys(t.mods).forEach(m=>{if(!s[m])s[m]={wires:[],seq:0}});if(t.vfd&&!s.F1){const f=t.vfd.fas;s.F1={a:f.a,ch:f.ch}}if(t.vfd&&!s.par){s.par=Object.assign({},t.vfd.init);s.slot='a';s.screw='in';
    if(t.pv){s.screw='out';if(!(t.emcN||[]).includes('w1')){s.W1=1.5;s.W1t='skj';s.emc=true}}
    if(t.vfd.free){const f=t.vfd.fas;s.F1={a:f.a,ch:f.ch};s.W1=f.w1;s.W1t='skj';s.emc=true;s.slot='b';s.screw='out';s.A={wires:t.fasit.A.map(([a,b,c,x],i)=>({id:'w'+(i+1),a,b,c,x})),seq:t.fasit.A.length}}}
  if(!t.dim&&!t.vfd&&state.PART>=4&&!t.asmOnly){if(!s.F1)s.F1={a:10,ch:'C'};if(!s.W1){s.W1=1.5;s.W1t='pvc'}}
  if(t.dim==='free'&&!s.init){s.init=1;s.A={wires:P3W.map(([a,b,c],i)=>({id:'w'+(i+1),a,b,c,x:1.5})),seq:P3W.length}}return s};
export const save=()=>HOST.save();
export const dimT=()=>!!TK().dim;
export const vfdT=()=>!!TK().vfd;
export const pvT=()=>!!TK().pv;
export const BUY=()=>dimT()||(state.PART>=4&&!TK().asmOnly);
export const MOT=()=>{const t=TK();return t.vfd?t.vfd.mot:t.dim==='free'?MOTORS[ST().mot??1]:t.dim};
export const wx=w=>w.x||(w.c==='db'?0.75:1.5);
export function dimFaults(){
  const st=ST(),m=MOT(),f=st.F1,Ia=m.In*m.ia,out=[],ws=st.A.wires,ph=ws.filter(w=>w.c!=='gg'),pe=ws.find(w=>w.c==='gg');
  if(!f)out.push({st:'buy',msg:'Du har ikke kjøpt sikring til motorkursen (-F1). Åpne «Butikk» øverst.'});
  if(!st.W1)out.push({st:'buy',msg:'Motorkabelen -W1 mangler. Kjøp den i «Butikk» og velg tverrsnitt.'});
  if(!st.F2)out.push({st:'buy',msg:'Motorvernet (-F2) er ikke innstilt. Trykk på -F2 i styreskapet og still det inn.'});
  if(out.length)return out;
  const minPh=Math.min(...ph.map(wx));
  if(pe&&wx(pe)<minPh)out.push({st:'design',msg:`Jordlederen er ${nf(wx(pe))} mm², men faselederne er ${nf(minPh)} mm². Jordlederen skal ha samme tverrsnitt som faselederne, ellers kan den bli for varm ved en jordfeil.`});
  if(f.ch==='D'&&Ia<KL.C*f.a)out.push({st:'design',msg:`D-karakteristikk er ikke nødvendig her. Startstrømmen (${nf(Ia)} A) er lavere enn der en C${f.a} løser ut (${KL.C*f.a} A). Bruk C når den holder: D krever mye høyere kortslutningsstrøm for å løse ut raskt.`});
  if(Ia>=KL[f.ch]*f.a)out.push({st:'start',where:'F1',msg:`Sikringen løste ut da pumpa startet. Startstrømmen er ${m.ia} × ${nf(m.In)} A = ${nf(Ia)} A. En ${f.ch}${f.a} løser ut momentant et sted mellom ${KL[f.ch]} og ${KH[f.ch]} × ${f.a} A, altså ${KL[f.ch]*f.a}–${KH[f.ch]*f.a} A. Velg en annen karakteristikk eller en større sikring.`});
  if(f.a<m.In)out.push({st:'run',where:'F1',msg:`Sikringen løste ut etter en stund i drift. Motoren trekker Ib = ${nf(m.In)} A, men sikringen er bare ${f.a} A. Regelen er Ib ≤ In.`});
  const thin=[...ph.map(w=>({x:wx(w),n:'ledningen '+short('A',w.a)+' – '+short('A',w.b),where:'A'})),{x:st.W1,n:'motorkabelen -W1',where:'W1'}].sort((a,b)=>IZ[a.x]-IZ[b.x])[0];
  if(IZ[thin.x]<m.In)out.push({st:'run',where:thin.where,msg:`${cap(thin.n)} brant i vanlig drift. ${nf(thin.x)} mm² tåler bare Iz = ${IZ[thin.x]} A, men motoren trekker ${nf(m.In)} A.`});
  if(st.F2<m.In)out.push({st:'run',where:'F2',msg:`Motorvernet løste ut i vanlig drift. Det er innstilt på ${nf(st.F2)} A, men motoren trekker ${nf(m.In)} A. Still motorvernet på merkestrømmen fra merkeskiltet.`});
  if(st.F2>m.In*1.1)out.push({st:'over',where:'M',msg:`Motoren brant! Ved overlast trekker den ${nf(m.In*1.3)} A, men motorvernet er innstilt på ${nf(st.F2)} A og løste ikke ut. Still motorvernet på motorens merkestrøm (${nf(m.In)} A).`});
  if(IZ[thin.x]<f.a)out.push({st:'cable',where:thin.where,msg:`${cap(thin.n)} er ikke beskyttet av sikringen. ${nf(thin.x)} mm² tåler Iz = ${IZ[thin.x]} A, men sikringen er ${f.a} A. Ved overlast eller feil i kursen kan strømmen bli større enn kabelen tåler uten at sikringen løser ut, og kabelen brenner. Regelen er In ≤ Iz.`});
  return out;
}
// Eksplosjon og lyd
let AC=null;export const audio=()=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}};
function bang(){if(!AC)return;try{const n=Math.floor(AC.sampleRate*.7),b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);
  const s=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=1100;g.gain.value=.7;s.buffer=b;s.connect(f).connect(g).connect(AC.destination);s.start()}catch(e){}}
const FXAT={F1:[330,330],A:[420,520],W1:[930,700],M:[1295,615],U1:[372,390],A2:[520,300],X2:[470,660]};
function fxPos(where){if(state.view!=='over'){const c=(M().comps||[]).find(c=>c.uid===where);if(c){const d=dOf(c),x=c.x+d.w/2,y=c.y+d.h/2;return[(x-state.vb.x)/state.vb.w*1650,(y-state.vb.y)/state.vb.h*1000]}}return FXAT[where]||FXAT.A}
function crackle(){if(!AC)return;try{const n=Math.floor(AC.sampleRate*.4),b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()<.05?1:.12)*(Math.random()*2-1)*Math.pow(1-i/n,1.4);
  const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();f.type='highpass';f.frequency.value=2200;g.gain.value=.55;s.buffer=b;s.connect(f).connect(g).connect(AC.destination);s.start()}catch(e){}}
export function spark(where){const[x,y]=fxPos(where),fx=$('fx');crackle();
  const bolt=a=>{let pts='0,0';for(let i=1;i<=6;i++)pts+=` ${(Math.cos(a)*i*15+(Math.random()-.5)*18).toFixed(0)},${(Math.sin(a)*i*15+(Math.random()-.5)*18).toFixed(0)}`;
    return `<polyline points="${pts}" fill="none" stroke="#8fd3ff" stroke-width="6" stroke-linejoin="round" opacity=".7"/><polyline points="${pts}" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>`};
  const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('transform',`translate(${x} ${y})`);g.setAttribute('class','spk');
  g.innerHTML=`<circle r="30" fill="#9fd8ff" opacity=".5"/><circle r="11" fill="#fff"/>`+[0,1,2,3,4,5].map(i=>bolt(i*Math.PI/3+Math.random()*.7)).join('')+`<text class="pang zap" y="-80" text-anchor="middle">GNIST!</text>`;
  fx.appendChild(g);setTimeout(()=>g.remove(),950)}
export function boom(where){const[x,y]=fxPos(where),fx=$('fx');bang();
  const spikes=Array.from({length:12},(_,i)=>{const a=i*Math.PI/6,r1=i%2?60:95;return `${Math.cos(a)*r1},${Math.sin(a)*r1}`}).join(' ');
  fx.innerHTML=`<g transform="translate(${x} ${y})"><g class="bx"><polygon points="${spikes}" fill="#ffb300"/><circle r="46" fill="#ff6a00"/><circle r="24" fill="#fff3b0"/></g>`+
    [0,1,2,3].map(i=>`<circle class="smk" style="animation-delay:${.15+i*.12}s" cx="${(i-1.5)*28}" cy="-10" r="26" fill="#4a4f56"/>`).join('')+
    `<text class="pang" y="-90" text-anchor="middle">PANG!</text></g>`;
  clearTimeout(boom.t);boom.t=setTimeout(()=>{fx.innerHTML=''},2600)}
export function fault(F){if(!F)return;if(F.where&&F.where!=='F2')boom(F.where);
  if(F.where==='F2')state.live.trip=true;else{state.live.blown=true;if(F.where==='W1')state.live.burnt=true;if(F.where==='M')state.live.mburnt=true}
  state.live.press={};state.live.E=new Set();simLive();render()}
