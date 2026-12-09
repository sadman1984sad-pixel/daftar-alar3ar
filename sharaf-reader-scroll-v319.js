/* Sharaf v319 — repair scrolling for dynamically-created long-form readers. */
(()=>{'use strict';
if(window.__sharafReaderScrollV319)return;window.__sharafReaderScrollV319=true;
const setViewport=()=>{const h=window.visualViewport?.height||window.innerHeight;if(h>0)document.documentElement.style.setProperty('--sharaf-visible-height',Math.round(h)+'px');};
setViewport();window.addEventListener('resize',setViewport,{passive:true});window.visualViewport?.addEventListener('resize',setViewport,{passive:true});
const selector='#sv301Reader,#sv302Reader,[role="dialog"][aria-modal="true"],.modal-overlay,.reader-overlay,.result-overlay';
const contentSelector='.sv301-body,.sv302-window>main,#sv302Content,.modal-body,.dialog-body,.reader-body,.result-body,[data-scroll-content]';
function repair(overlay){
 if(!overlay||overlay.hidden||overlay.getAttribute('aria-hidden')==='true')return;
 const dialog=overlay.matches('#sv301Reader,#sv302Reader')?overlay.querySelector('.sv301-dialog,.sv302-window'):overlay.querySelector('[role="document"],.modal,.dialog,.reader,.window,.content-window')||overlay.firstElementChild;
 if(dialog){dialog.style.maxHeight='var(--sharaf-visible-height,100dvh)';dialog.style.minHeight='0';}
 const scope=dialog||overlay;
 scope.querySelectorAll(contentSelector+',main').forEach(el=>{
  if(el.tagName==='MAIN'||el.matches(contentSelector)){
   el.style.minHeight='0';el.style.flex='1 1 0%';el.style.height='auto';el.style.maxHeight='none';
   el.style.overflowY='auto';el.style.overflowX='hidden';el.style.webkitOverflowScrolling='touch';
   el.style.overscrollBehavior='contain';el.style.touchAction='pan-y';
  }
 });
}
const scan=()=>document.querySelectorAll(selector).forEach(repair);
new MutationObserver(records=>{records.forEach(r=>{if(r.type==='childList')r.addedNodes.forEach(n=>{if(n.nodeType===1){if(n.matches?.(selector))repair(n);n.querySelectorAll?.(selector).forEach(repair);}});else if(r.target.nodeType===1)repair(r.target);});scan();}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','aria-hidden','class']});
scan();window.addEventListener('orientationchange',()=>setTimeout(()=>{setViewport();scan();},150),{passive:true});
window.SharafReaderScroll={version:'v319',refresh:scan};
})();