// @ts-nocheck
// Hurtigmenyen som åpnes med høyreklikk.
(()=>{const qm=document.getElementById('qm'),$=id=>document.getElementById(id);
// Knapper i .stash er skjult på skjermen, men skal vises i hurtigmenyen.
const vis=id=>{const e=$(id);return e&&!e.hidden&&!e.disabled&&(e.offsetParent!==null||(!!e.closest('.stash')&&e.closest('.stash').parentElement.offsetParent!==null))};
const busy=()=>[...document.querySelectorAll('.overlay')].some(o=>!o.hidden&&o.id!=='anl');
let keep=false,hk=null;
function build(){
  const A=!$('anl').hidden,p=A?'a-':'',out=[];
  if(hk)out.push(`<div class="qsec"><button class="qi" role="menuitem" data-qhelp="${hk}"><span>Hjelp: ${window.SWHELP.name(hk)}</span><small>F1</small></button></div>`);
  const sw=$(p+'swatches');
  if(sw&&vis(p+'colorChip')&&sw.children.length){
    out.push(`<div class="qsec"><h3>Ledningsfarge</h3><div class="qrow">${[...sw.querySelectorAll('[data-col]')].map((b,i)=>`<button class="sw" role="menuitemradio" data-qcol="${i}" title="${b.title}" aria-label="${b.title}" aria-pressed="${b.getAttribute('aria-pressed')}" style="${b.getAttribute('style')}"></button>`).join('')}</div></div>`)}
  if(A&&vis('a-xs')){const s=$('a-xs');
    out.push(`<div class="qsec"><h3>Tverrsnitt</h3><div class="qrow">${[...s.options].map(o=>`<button class="qx" role="menuitemradio" data-qxs="${o.value}" aria-pressed="${o.value===s.value}">${o.textContent}</button>`).join('')}</div></div>`)}
  const items=[];const it=(id,lab,sm)=>{if(vis(id))items.push(`<button class="qi" role="menuitem" data-qid="${id}"><span>${lab||$(id).textContent.trim()}</span>${sm?`<small>${sm}</small>`:''}</button>`)};
  it(p+'undo','Angre','Ctrl+Z');
  it(p+'delWire','Slett ledning','Delete');
  if(vis(p+'delWire'))it(p+'autoW','Autolegg ledningen');
  it('sell');
  if(A){it('a-shopBtn','Butikk');it('a-out','Ut til oversikten');it('a-resetMod');it('a-trip');it('a-testBtn','Kjør test');it('a-tasksBtn','Nivåer')}
  else{it('openShop','Butikk');it('test','Kjør test');it('hint');it('openLv','Nivåer')}
  if(!vis(p+'delWire'))it(p+'autoW','Autolegg alle');
  if(items.length)out.push(`<div class="qsec">${items.join('')}</div>`);
  const z=$(p+'zIn');
  if(z&&z.offsetParent!==null)out.push(`<div class="qsec"><h3>Zoom <small id="qmz" style="text-transform:none;font-weight:400">${$(p+'zPct').textContent}</small></h3><div class="qz"><button class="qx" data-qz="${p}zOut" aria-label="Zoom ut">−</button><button class="qx" data-qz="${p}zIn" aria-label="Zoom inn">+</button><button class="qx" data-qz="${p}zFit">Hele</button></div>
    ${vis(p+'wideBtn')?`<button class="qi" role="menuitemcheckbox" data-qid="${p}wideBtn"><span>Større plate</span><small>${$(p+'wideBtn').getAttribute('aria-pressed')==='true'?'på':'av'}</small></button>`:''}</div>`);
  qm.innerHTML=out.join('');qm._p=p;return out.length}
function place(x,y){qm.hidden=false;const r=qm.getBoundingClientRect(),W=innerWidth,H=innerHeight;
  qm.style.left=Math.max(8,Math.min(x,W-r.width-8))+'px';qm.style.top=Math.max(8,Math.min(y,H-r.height-8))+'px'}
function close(){qm.hidden=true}
function open(x,y){if(!build())return;place(x,y);const f=qm.querySelector('button');f&&f.focus({preventScroll:true})}
document.addEventListener('contextmenu',e=>{
  if(e.target.closest('input,textarea,select,#qm'))return;
  if(busy()||$('newScreen')&&!$('newScreen').hidden&&$('newScreen').offsetParent!==null)return;
  e.preventDefault();hk=window.SWHELP?window.SWHELP.key(e.target):null;
  setTimeout(()=>{let x=e.clientX,y=e.clientY;if(!x&&!y){const r=(document.activeElement||document.body).getBoundingClientRect();x=r.left+20;y=r.top+20}open(x,y)},0)});
qm.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const p=qm._p;
  if(b.dataset.qhelp){close();window.SWHELP.show(b.dataset.qhelp);return}
  if(b.dataset.qcol!==undefined){const o=$(p+'swatches').querySelectorAll('[data-col]')[+b.dataset.qcol];o&&o.click();close();return}
  if(b.dataset.qxs){const s=$('a-xs');s.value=b.dataset.qxs;s.dispatchEvent(new Event('change',{bubbles:true}));close();return}
  if(b.dataset.qz){$(b.dataset.qz).click();const z=$('qmz');if(z)z.textContent=$(p+'zPct').textContent;return}
  if(b.dataset.qid){const id=b.dataset.qid;close();$(id).click()}});
addEventListener('pointerdown',e=>{if(!qm.hidden&&!qm.contains(e.target))close()},true);
addEventListener('keydown',e=>{if(qm.hidden)return;
  if(e.key==='Escape'){close();e.stopPropagation();return}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'||e.key==='ArrowRight'||e.key==='ArrowLeft'){const bs=[...qm.querySelectorAll('button')],i=bs.indexOf(document.activeElement);
    const d=e.key==='ArrowDown'||e.key==='ArrowRight'?1:-1;bs[(i+d+bs.length)%bs.length].focus();e.preventDefault()}},true);
addEventListener('resize',close);addEventListener('blur',close);
})();
