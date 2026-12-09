/* Sharaf v321 — reliable long-reader scrolling and post-result navigation. */
(()=>{'use strict';
if(window.__sharafDebtSearchFixV321)return;window.__sharafDebtSearchFixV321=true;
const visibleHeight=()=>Math.max(240,Math.round(window.visualViewport?.height||window.innerHeight||600));
const setViewport=()=>document.documentElement.style.setProperty('--sharaf-visible-height',visibleHeight()+'px');
function repair(root){
 if(!root||root.hidden||root.getAttribute('aria-hidden')==='true')return;
 let dialog=root.matches?.('[role="dialog"],[role="alertdialog"]')?root:
   root.querySelector?.('.sr307-window,.sv302-window,.sv301-dialog,[role="dialog"],[role="alertdialog"],.modal,.dialog,.reader,.window,.content-window')||root;
 dialog.style.minHeight='0';
 dialog.style.maxHeight='var(--sharaf-visible-height,100dvh)';
 const content=dialog.querySelector?.(':scope > main, main, [data-scroll-content], .sv302-body, .sr307-body, .modal-body, .dialog-body, .reader-body, .result-body');
 if(content){
  dialog.style.display='flex';dialog.style.flexDirection='column';dialog.style.overflow='hidden';
  content.style.minHeight='0';content.style.flex='1 1 0%';content.style.height='0';
  content.style.maxHeight='none';content.style.overflowY='auto';content.style.overflowX='hidden';
  content.style.webkitOverflowScrolling='touch';content.style.overscrollBehaviorY='contain';content.style.touchAction='pan-y';
 }else if(dialog.matches?.('[role="alertdialog"]')||dialog.id==='sharafDebtAddConfirm'||dialog.id==='sharafDebtVoiceConfirm'){
  dialog.style.overflowY='auto';dialog.style.webkitOverflowScrolling='touch';dialog.style.touchAction='pan-y';
 }
}
const roots='#sharafResearchV307,#sv302Reader,#sv301Reader,#sv302Reader,#sharafDebtAddConfirm,#sharafDebtVoiceConfirm,[role="dialog"][aria-modal="true"],[role="alertdialog"][aria-modal="true"],.modal-overlay,.reader-overlay,.result-overlay';
function scan(){document.querySelectorAll(roots).forEach(repair);}
setViewport();scan();
window.addEventListener('resize',()=>{setViewport();scan();},{passive:true});
window.visualViewport?.addEventListener('resize',()=>{setViewport();scan();},{passive:true});
window.addEventListener('orientationchange',()=>setTimeout(()=>{setViewport();scan();},160),{passive:true});
new MutationObserver(records=>{for(const r of records){if(r.type==='childList')r.addedNodes.forEach(n=>{if(n.nodeType===1){if(n.matches?.(roots))repair(n);n.querySelectorAll?.(roots).forEach(repair);}});else if(r.target.nodeType===1)repair(r.target);}scan();})
 .observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','aria-hidden','class']});
function hideQuickResult(){
 ['sv274QuickResult'].forEach(id=>{const el=document.getElementById(id);if(!el)return;const text=el.textContent;setTimeout(()=>{if(el.textContent===text){el.hidden=true;el.style.display='none';}},4800);});
}
const oldHandle=window.SharafUnifiedAssistant?.handle;
if(typeof oldHandle==='function'){
 window.SharafUnifiedAssistant={...window.SharafUnifiedAssistant,async handle(q,ctx){
  const before=document.querySelector('main>.panel.active')?.id||'';
  const result=await oldHandle.call(this,q,ctx);
  const after=document.querySelector('main>.panel.active')?.id||'';
  if(result&&after&&after!==before){
   const panel=document.getElementById(after);
   requestAnimationFrame(()=>{panel?.scrollIntoView({behavior:'smooth',block:'start'});scan();});
  }
  if(result)hideQuickResult();
  return result;
 }};
}
window.SharafReaderScrollV321={version:'v321',refresh:scan};
})();