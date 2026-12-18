// @ts-nocheck
// Butikken: kjøp og salg av komponenter
import './tegning'; // kjøres etter denne, som i den gamle enkeltfilen
import { state } from './state';
import { $, COLORS, DEF } from './komponenter';
import { L, S, freeName, save, spot } from './lagring';
import { simLive } from './simulering';
import { tf } from './intro';
import { body, esc, render, terms } from './tegning';

// ---------- Butikk ----------
export const price=t=>L().sandbox||L().fault?0:DEF[t].price;
const CAT=[['Vern',['fuse3','q1x','fuse']],['Forsyning',['psu']],['Styring',['k1','timer']],['Betjening',['estop','start','stop','sw']],['Signal',['lampg','lampr','lamp']]];
function thumb(t){const d=DEF[t],c={uid:'_vis',type:t,x:0,y:0,name:freeName(t,S().comps),on:false};
  return `<svg viewBox="-12 -12 ${d.w+24} ${d.h+24}" role="img" aria-label="Bilde av ${esc(d.name.toLowerCase())}">${body(c)}${terms(c).replace(/data-t="[^"]*"/g,'').replace(/cursor:crosshair/g,'')}</svg>`}
export function drawShop(){const sb=L().sandbox,own=t=>S().comps.filter(c=>c.type===t).length;
  $('shop').innerHTML=CAT.map(([cat,ts])=>{ts=ts.filter(t=>L().shop.includes(t));if(!ts.length)return'';
    return `<h3 class="shopcat">${cat}</h3>`+ts.map(t=>{const d=DEF[t],nm=freeName(t,S().comps);
      return `<article class="prod"><div class="pic">${thumb(t)}</div><div><h3>${d.col?`<span class="lampkey" style="background:${d.col}"></span>`:''}${d.name}</h3><p>${d.desc}</p>
      <div class="chips" aria-label="Klemmer">${d.terms.map(x=>`<span>${esc(x[0])}</span>`).join('')}</div>
      <div class="buyrow"><span class="price">${sb?'gratis':d.price+' cr'}</span><button class="main" data-buy="${t}">Kjøp som ${nm}</button></div>
      ${own(t)?`<div class="owned">Du har ${own(t)} fra før på dette nivået.</div>`:''}</div></article>`}).join('')}).join('');
  render()}
$('shop').addEventListener('click',e=>{const t=e.target.dataset.buy;if(!t)return;const d=DEF[t],st=S(),pr=price(t);if(state.G.credits<pr)return;
  state.G.credits-=pr;const n=st.comps.length;
  st.comps.push({uid:'c'+(++st.seq),type:t,...spot(d),name:freeName(t,st.comps),on:false});
  $('shopMsg').textContent=`${st.comps[st.comps.length-1].name} (${d.name.toLowerCase()}) ligger nå i lageret.`;
  drawShop();
  status(pr?`${d.name} kjøpt for ${pr} credits. Dra den opp på platen.`:`${d.name} lagt i lageret. Dra den opp på platen.`);save();simLive();render()});
$('swatches').innerHTML=Object.entries(COLORS).map(([k,[n,h]])=>`<button class="sw" data-col="${k}" aria-label="${n}" title="${n}" aria-pressed="${k===state.color}" style="background:${k==='gg'?'repeating-linear-gradient(45deg,#2e9e44 0 6px,#f2d21b 6px 12px)':h}"></button>`).join('');
$('swatches').addEventListener('click',e=>{const k=e.target.dataset.col;if(!k)return;state.color=k;if(L().intro&&k==='db')tf().swatch=1;
  if(state.selW){const w=S().wires.find(w=>w.id===state.selW);if(w){w.c=k;save()}}
  [...$('swatches').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.col===k));render()});
export function status(t){$('status').textContent=t}
