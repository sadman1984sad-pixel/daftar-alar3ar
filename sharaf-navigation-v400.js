/* Sharaf v400 — resilient in-app navigation recovery. */
(()=>{'use strict';
 const main=document.querySelector('main');
 if(!main||window.__sharafNavigationV400)return;
 window.__sharafNavigationV400=true;
 let sequence=0;
 const $=id=>document.getElementById(id);
 function closeMenu(){
  const menu=$('sideMenu'),backdrop=$('sideMenuBackdrop'),toggle=$('sideMenuToggle');
  if(menu){menu.classList.remove('open');menu.setAttribute('aria-hidden','true')}
  if(backdrop)backdrop.hidden=true;
  if(toggle)toggle.setAttribute('aria-expanded','false');
  document.body.classList.remove('menu-open');
 }
 function openMenu(){
  const menu=$('sideMenu'),backdrop=$('sideMenuBackdrop'),toggle=$('sideMenuToggle');
  if(!menu)return false;
  if(backdrop)backdrop.hidden=false;
  menu.classList.add('open');menu.setAttribute('aria-hidden','false');
  if(toggle)toggle.setAttribute('aria-expanded','true');
  document.body.classList.add('menu-open');
  return true;
 }
 function getPanels(){
  // Use direct children instead of :scope: older Android WebViews have had
  // inconsistent :scope support on Element.querySelectorAll.
  // Only the root section panels belong to the main navigation. Nested
  // panels are internal content and must not be hidden by the global switch.
  return Array.from(main.children||[]).filter(element=>element&&element.classList&&element.classList.contains('panel'));
 }
 function display(target){
  const panels=getPanels();
  const panel=panels.find(x=>x.id===target);
  if(!panel)return false;
  panels.forEach(x=>{
   const active=x===panel;
   x.hidden=!active;x.classList.toggle('active',active);x.setAttribute('aria-hidden',String(!active));
   // Force the selected panel's visibility inline so legacy stylesheet rules,
   // nested panel selectors, or WebView cascade differences cannot keep it hidden.
   if(x.style&&typeof x.style.setProperty==='function')x.style.setProperty('display',active?'block':'none','important');
  });
  document.querySelectorAll('.bottom-nav button[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===target));
  try{localStorage.setItem('sharaf_last_open_panel',target)}catch{}
  closeMenu();
  if(target==='news'&&typeof window.refreshNews==='function')window.refreshNews();
  if(target==='matches'&&typeof window.refreshMatches==='function')window.refreshMatches();
  if(target==='wisdom')window.dispatchEvent(new Event('sharaf:calendar-enter'));
  window.scrollTo({top:0,behavior:'auto'});
  return true;
 }
 async function navigate(target){
  const request=++sequence;if(!target)return false;
  try{if(typeof window.sharafLoadSectionAssets==='function'&&(target==='radio'||target==='television'||target==='sharafworld'))await window.sharafLoadSectionAssets(target)}
  catch(error){console.error('[Sharaf navigation] section assets failed',error)}
  if(request!==sequence)return false;
  if(!display(target)){console.warn('[Sharaf navigation] missing panel:',target);return false}
  return true;
 }
 document.addEventListener('click',event=>{
  const menuAction=event.target.closest?.('[data-nav-menu]');
  if(menuAction){event.preventDefault();event.stopImmediatePropagation();openMenu();return}
  const origin=event.target&&event.target.nodeType===1?event.target:event.target?.parentElement;
  const trigger=origin?.closest?.('[data-tab]');
  if(!trigger)return;
  const target=trigger.dataset.tab;
  // Do not hijack nested tabs or unrelated data-tab controls.
  if(!target||!getPanels().some(panel=>panel.id===target))return;
  event.preventDefault();event.stopImmediatePropagation();navigate(target);
 },true);
 window.showSharafPanel=navigate;
 window.SharafNavigationV400={navigate,display,openMenu,closeMenu,getPanels};
})();