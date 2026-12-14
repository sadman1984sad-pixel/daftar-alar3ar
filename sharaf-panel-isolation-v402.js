/* Sharaf v402 — isolate root sections without a self-triggering mutation loop. */
(()=>{'use strict';
if(window.__sharafPanelIsolationV402)return;
window.__sharafPanelIsolationV402=true;
const main=document.querySelector('main');
const PRICE_PANEL='products';
if(!main)return;
const rootPanels=()=>Array.from(main.children||[]).filter(node=>node?.classList?.contains('panel'));
function currentPanel(panels){
 const nav=document.querySelector('.bottom-nav button[data-tab].active');
 if(nav&&panels.some(p=>p.id===nav.dataset.tab))return nav.dataset.tab;
 const visible=panels.find(p=>p.classList.contains('active')&&!p.hidden&&p.getAttribute('aria-hidden')!=='true');
 if(visible)return visible.id;
 let saved='';try{saved=localStorage.getItem('sharaf_last_open_panel')||''}catch{}
 return saved&&panels.some(p=>p.id===saved)?saved:'home';
}
function setStyleIfNeeded(node,name,value){
 if(node.style.getPropertyValue(name)!==value)node.style.setProperty(name,value,'important');
}
function isolate(){
 const panels=rootPanels(),target=currentPanel(panels);
 panels.forEach(panel=>{
  const active=panel.id===target;
  if(panel.classList.contains('active')!==active)panel.classList.toggle('active',active);
  if(panel.hidden!==!active)panel.hidden=!active;
  const aria=String(!active);
  if(panel.getAttribute('aria-hidden')!==aria)panel.setAttribute('aria-hidden',aria);
  setStyleIfNeeded(panel,'display',active?'block':'none');
  setStyleIfNeeded(panel,'visibility',active?'visible':'hidden');
  setStyleIfNeeded(panel,'opacity',active?'1':'0');
  setStyleIfNeeded(panel,'position','relative');
 });
}
function moveInvoiceTools(){
 const prices=document.getElementById(PRICE_PANEL);if(!prices)return;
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
 cards.forEach(card=>{if(card!==keeper&&card.isConnected)card.remove()});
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
/* Observe inserted content only. Attribute writes made by isolate() must never
   schedule isolate() again; this was the source of the WebView update loop. */
const observer=new MutationObserver(records=>{
 if(records.some(record=>record.addedNodes.length||record.removedNodes.length))repair();
});
observer.observe(main,{childList:true,subtree:true});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',repair,{once:true});
repair();
window.SharafPanelIsolationV402={repair,isolate,moveInvoiceTools};
})();