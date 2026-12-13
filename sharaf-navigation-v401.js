/* Sharaf v401 — scoped navigation recovery; retain canonical history and section identity. */
(()=>{'use strict';
 const main=document.querySelector('main');
 if(!main||window.__sharafNavigationV401)return;
 window.__sharafNavigationV401=true;
 const baseNavigate=typeof window.showSharafPanel==='function'?window.showSharafPanel:null;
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
 function navigate(target){
  if(!target||typeof baseNavigate!=='function')return false;
  const panel=main.querySelector(':scope > .panel#'+CSS.escape(target));
  if(!panel)return false;
  closeMenu();
  return baseNavigate(target);
 }
 document.addEventListener('click',event=>{
  const menuAction=event.target.closest?.('[data-nav-menu]');
  if(menuAction){event.preventDefault();event.stopImmediatePropagation();openMenu();return}
  const trigger=event.target.closest?.('[data-tab]');
  if(!trigger)return;
  const target=trigger.dataset.tab;
  if(target==='more'&&trigger.closest('.bottom-nav')){
   event.preventDefault();event.stopImmediatePropagation();openMenu();return;
  }
  const panel=main.querySelector(':scope > .panel#'+CSS.escape(target||''));
  if(!panel)return;
  event.preventDefault();event.stopImmediatePropagation();navigate(target);
 },true);
 window.SharafNavigationV401={navigate,openMenu,closeMenu};
})();