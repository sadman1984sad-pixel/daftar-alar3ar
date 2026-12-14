/* Sharaf v401 — isolate every root section and keep invoice tools inside Prices only. */
(()=>{'use strict';
if(window.__sharafPanelIsolationV401)return;
window.__sharafPanelIsolationV401=true;
const main=document.querySelector('main');
const PRICE_PANEL='products';
if(!main)return;
const rootPanels=()=>Array.from(main.children||[]).filter(node=>node?.classList?.contains('panel'));
function currentPanel(panels){
 const nav=document.querySelector('.bottom-nav button[data-tab].active');
 if(nav&&panels.some(p=>p.id===nav.dataset.tab))return nav.dataset.tab;
 let saved='';try{saved=localStorage.getItem('sharaf_last_open_panel')||''}catch{}
 if(saved&&panels.some(p=>p.id===saved))return saved;
 return panels.find(p=>p.classList.contains('active')&&!p.hidden)?.id||'home';
}
function isolate(){
 const panels=rootPanels(),target=currentPanel(panels);
 panels.forEach(panel=>{
  const active=panel.id===target;
  panel.classList.toggle('active',active);
  panel.hidden=!active;
  panel.setAttribute('aria-hidden',String(!active));
  panel.style.setProperty('display',active?'block':'none','important');
  panel.style.setProperty('visibility',active?'visible':'hidden','important');
  panel.style.setProperty('opacity',active?'1':'0','important');
  panel.style.setProperty('position','relative','important');
 });
}
function moveInvoiceTools(){
 const prices=document.getElementById(PRICE_PANEL);
 if(!prices)return;
 const headings=[...document.querySelectorAll('h1,h2,h3,h4,[role="heading"]')];
 const matches=headings.filter(h=>/قارئ\s*الفواتير|الفواتير\s*والباركود|قراءة\s*الفاتورة/i.test(h.textContent||''));
 const cards=[];
 matches.forEach(h=>{
  const card=h.closest('.card,[class*="invoice"],[data-feature]')||h.parentElement;
  if(card&&card!==prices&&!cards.includes(card))cards.push(card);
 });
 if(!cards.length)return;
 const keeper=cards.find(card=>prices.contains(card))||cards[0];
 if(!prices.contains(keeper))prices.appendChild(keeper);
 keeper.dataset.sharafPricesOnly='1';
 cards.forEach(card=>{if(card!==keeper)card.remove()});
}
let queued=false;
function repair(){
 if(queued)return;
 queued=true;
 requestAnimationFrame(()=>{
  queued=false;
  moveInvoiceTools();
  isolate();
 });
}
document.addEventListener('click',event=>{
 const trigger=event.target?.closest?.('[data-tab]');
 if(trigger)repair();
},true);
window.addEventListener('popstate',repair);
const observer=new MutationObserver(repair);
observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden']});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',repair,{once:true});
repair();
window.SharafPanelIsolationV401={repair,isolate,moveInvoiceTools};
})();