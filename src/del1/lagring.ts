// @ts-nocheck
// Lagring i nettleseren og lagrede spill
import { noteSave } from '../felles/angre';
import './nivaer'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from './state';
import { DEF, H, KEY, OLDKEY, START, W } from './komponenter';
import { LV } from './nivaer';

// ---------- Lagring ----------
export function freshL(){return{comps:[],wires:[],n:{},seq:0,attempts:0,done:false,hint:false}}
state.G={credits:START,cur:0,L:[]};let legacy=false;
try{const s=JSON.parse(localStorage.getItem(KEY));
  if(s&&s.L){state.G=s;legacy=true}
  else{const o=JSON.parse(localStorage.getItem(OLDKEY));if(o&&o.L)legacy=true,state.G={credits:o.credits,cur:(o.cur||0)+1,L:[Object.assign(freshL(),{done:true,tut:99})].concat(o.L)}}
}catch(e){}
export const dev=()=>{try{return localStorage.getItem('sparkwright-dev')==='1'}catch(e){return false}};
export const L=()=>LV[state.G.cur],S=()=>state.G.L[state.G.cur]||(state.G.L[state.G.cur]=freshL());
export const open=i=>LV[i].fault?(dev()||[1,2,3,4,5].some(j=>state.G.L[j]&&state.G.L[j].done)):!!LV[i].sandbox||(dev()&&!!LV[i].steps)||!!LV[i].steps&&(i===0||!!(state.G.L[i-1]&&state.G.L[i-1].done));
export const save=()=>{if(!state.slotId)return;try{state.G.updated=Date.now();localStorage.setItem(SK(state.slotId),JSON.stringify(state.G));const m=state.slots.find(x=>x.id===state.slotId);
  if(m){m.v=5;m.updated=state.G.updated;m.credits=state.G.credits;m.cur=state.G.cur;m.done=state.G.L.filter((l,i)=>l&&l.done&&LV[i]&&!LV[i].sandbox&&!LV[i].intro).length}localStorage.setItem(IDX,JSON.stringify(state.slots))}catch(e){}noteSave()};
// Referansebetegnelse med bindestrek først: laveste ledige nummer, motorvern starter på -F2.
export function spot(d){const B=comps().map(c=>{const e=DEF[c.type];return[c.x-8,c.y-(DEF[c.type].mot?24:8),c.x+e.w+8,c.y+e.h+8]});
  const free=(x,y)=>!B.some(r=>x<r[2]&&x+d.w>r[0]&&y<r[3]&&y+d.h>r[1]);
  for(let x=20;x<=W-d.w;x+=10)if(free(x,H-14-d.h))return{x,y:H-14-d.h};
  for(let y=H-30-d.h;y>=10;y-=10)for(let x=20;x<=W-d.w;x+=10)if(free(x,y))return{x,y};
  return{x:20,y:H-14-d.h}}
export function freeName(t,list){const d=DEF[t];let n=d.start??1;while(list.some(c=>c.name==='-'+d.pre+n)||(d.skip||[]).includes(n))n++;return '-'+d.pre+n}
// ---------- Lagrede spill ----------
export const IDX='riggbygger-saves',SK=id=>'riggbygger-save-'+id;
export const rd=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
state.slots=rd(IDX)||[];state.slotId=null;
// Fritt verksted flyttet fra plass 7 til 8 da nivå 3–5 kom inn.
state.slots.forEach(m=>{if(m.v>=5)return;const g=rd(SK(m.id));if(g&&(g.ver||0)<5){g.L=g.L||[];if(g.L.length>7&&g.L[7]){g.L[8]=g.L[7];g.L[7]=null}if(g.cur===7)g.cur=8;g.ver=5;try{localStorage.setItem(SK(m.id),JSON.stringify(g))}catch(e){}}if(m.cur===7)m.cur=8;m.v=5});
try{if(state.slots.length)localStorage.setItem(IDX,JSON.stringify(state.slots))}catch(e){}
export function normalize(){state.G.L=state.G.L||[];
  if((state.G.ver||0)<5){if(state.G.L.length>7&&state.G.L[7]){state.G.L[8]=state.G.L[7];state.G.L[7]=null}if(state.G.cur===7)state.G.cur=8;state.G.ver=5}
state.G.L.forEach(l=>{if(l&&l.comps&&l.comps.some(c=>!/^-/.test(c.name)||(c.type==='psu'&&/^-G/.test(c.name)))){const done=[];l.comps.forEach(c=>{c.name=freeName(c.type,done);done.push(c)})}});
state.G.L.forEach(l=>{if(!l||!l.comps||!l.wires)return;const gone=new Set(l.comps.filter(c=>c.type==='q1x').flatMap(c=>[c.uid+':13',c.uid+':14']));l.wires=l.wires.filter(w=>!gone.has(w.a)&&!gone.has(w.b))});
  if(!LV[state.G.cur]||!open(state.G.cur))state.G.cur=0}
normalize();
if(!state.slots.length&&legacy){try{const id='s'+Date.now().toString(36);state.slots=[{id,name:'Mitt spill',updated:Date.now()}];state.slotId=id;save();state.slotId=null}catch(e){}}
export const isFixed=uid=>L().fixed.some(f=>f.uid===uid);
export const comps=()=>L().fixed.map(f=>Object.assign({},f,(S().pos||{})[f.uid])).concat(S().comps),wires=()=>(L().fw||[]).concat(S().wires);
state.color='db';state.hoverW=null;state.selW=null;state.selC=null;state.wiring=null;state.drag=null;state.testing=false;
export const TDLY=3000,freshLive=()=>({press:{},E:new Set(),r:null,trip:false,T:{},TD:new Set()});
state.live=freshLive();
