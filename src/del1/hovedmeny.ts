// @ts-nocheck
// Hovedmeny og oppstart
import './feilsoking'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from './state';
import { $, H, START, W } from './komponenter';
import { LV } from './nivaer';
import { IDX, L, SK, normalize, rd, save } from './lagring';
import { esc } from './tegning';
import { status } from './butikk';
import { applyView } from './zoom';
import { applyLevel, loop } from './meny';

// ---------- Hovedmeny ----------
const fmt=t=>{const d=new Date(t),z=n=>String(n).padStart(2,'0');return `${d.getDate()}.${d.getMonth()+1}.${d.getFullYear()} kl. ${z(d.getHours())}:${z(d.getMinutes())}`};
function drawMenu(){const list=state.slots.slice().sort((a,b)=>(b.updated||0)-(a.updated||0));
  $('saves').innerHTML=list.length?list.map(x=>{const lv=LV[x.cur||0]||LV[0],where=lv.intro?'Introduksjon':lv.sandbox?'Fritt verksted':lv.fault?'Feilsøking':`Nivå ${x.cur}: ${lv.title}`;
    return `<li><div class="sinfo"><b>${esc(x.name)}</b>${x.id===state.slotId?'<span class="now">åpent nå</span>':''}<small>${where} · ${x.done||0} ${(x.done||0)===1?'nivå':'nivåer'} fullført · ${x.credits??START} credits</small><small>Sist spilt ${fmt(x.updated||Date.now())}</small></div>
      <button class="main" data-load="${x.id}">${x.id===state.slotId?'Fortsett':'Spill'}</button><button data-del="${x.id}">Slett</button></li>`}).join(''):'<li class="empty">Ingen lagrede spill ennå. Start et nytt spill over.</li>';
  $('menuClose').hidden=!state.slotId;$('newName').value='';$('newName').placeholder=`For eksempel kallenavnet ditt (ellers «Spill ${state.slots.length+1}»)`}
export function showMenu(){drawMenu();['shopBox','lvBox','hintBox'].forEach(id=>$(id).hidden=true);$('menuBox').hidden=false;setTimeout(()=>{const b=document.querySelector('#saves [data-load]');(b||$('newName')).focus()})}
function hideMenu(){$('menuBox').hidden=true}
function startGame(){if(window.ANL&&window.ANL.isOpen())window.ANL.close();normalize();applyLevel();state.view={x:0,y:0,w:W,h:H};applyView();hideMenu();
  const m=state.slots.find(x=>x.id===state.slotId);$('lvlName').textContent=(m?m.name+' · ':'')+L().head}
$('newForm').addEventListener('submit',e=>{e.preventDefault();const name=$('newName').value.trim()||`Spill ${state.slots.length+1}`;
  const id='s'+Date.now().toString(36);state.G={credits:START,cur:0,L:[],ver:5};state.slotId=id;state.slots.push({id,name,updated:Date.now(),credits:START,cur:0,done:0});save();startGame();status(`Nytt spill «${name}» er startet. Følg veilederen til høyre.`)});
$('saves').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.load){const id=b.dataset.load;if(id===state.slotId){hideMenu();return}const g=rd(SK(id));if(!g){status('Fant ikke spillet.');return}state.G=g;state.slotId=id;startGame();status(`Du fortsetter «${state.slots.find(x=>x.id===id).name}».`)}
  else if(b.dataset.del){if(!b.dataset.armed){b.dataset.armed=1;b.textContent='Trykk igjen for å slette';b.classList.add('main');setTimeout(()=>{if(b.isConnected){delete b.dataset.armed;b.textContent='Slett';b.classList.remove('main')}},4000);return}
    const id=b.dataset.del;try{localStorage.removeItem(SK(id))}catch(e){}state.slots=state.slots.filter(x=>x.id!==id);try{localStorage.setItem(IDX,JSON.stringify(state.slots))}catch(e){}if(id===state.slotId){state.slotId=null;state.G={credits:START,cur:0,L:[]};applyLevel()}drawMenu()}});
$('openMenu').onclick=showMenu;$('menuClose').onclick=hideMenu;
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('menuBox').hidden&&state.slotId)hideMenu()});
applyLevel();applyView();requestAnimationFrame(loop);showMenu();
