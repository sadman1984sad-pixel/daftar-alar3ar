/* Sharaf v320 — universal scroll repair for long information views and section pages. */
(()=>{'use strict';
if(window.__sharafGlobalReaderV320)return;window.__sharafGlobalReaderV320=true;
const rootSel='#sharafResearchV307,#sv301Reader,#sv302Reader,[role="dialog"][aria-modal="true"],.modal-overlay,.reader-overlay,.result-overlay,[data-reader-overlay]';
const contentSel='#sr307Body,.sv301-body,.sv302-window>main,#sv302Content,.modal-body,.dialog-body,.reader-body,.result-body,[data-scroll-content],main';
const setHeight=()=>{const h=window.visualViewport?.height||window.innerHeight;if(h>0)document.documentElement.style.setProperty('--sharaf-reader-height',Math.round(h)+'px');};
function repair(overlay){
 if(!overlay||!overlay.isConnected||overlay.hidden||overlay.getAttribute('aria-hidden')==='true')return;
 const dialog=overlay.matches('[role="dialog"]')?overlay:overlay.querySelector('[role="dialog"],.sr307-window,.sv301-dialog,.sv302-window,.modal,.dialog,.reader,.window,.content-window');
 if(!dialog)return;
 dialog.classList.add('sharaf-scroll-dialog');
 const content=dialog.querySelector(contentSel);
 if(content)content.classList.add('sharaf-scroll-content');
 document.body.classList.add('sharaf-reader-open');
}
function scan(){document.querySelectorAll(rootSel).forEach(repair);const active=[...document.querySelectorAll(rootSel)].some(el=>!el.closest('[hidden],[aria-hidden="true"]')&&getComputedStyle(el).display!=='none');if(!active)document.body.classList.remove('sharaf-reader-open');}
setHeight();window.addEventListener('resize',()=>{setHeight();scan();},{passive:true});window.visualViewport?.addEventListener('resize',()=>{setHeight();scan();},{passive:true});
const observer=new MutationObserver(records=>{for(const r of records){if(r.type==='childList'){for(const n of r.addedNodes){if(n.nodeType===1){if(n.matches?.(rootSel))repair(n);n.querySelectorAll?.(rootSel).forEach(repair);}}}else if(r.target.nodeType===1)repair(r.target);}scan();});
observer.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','aria-hidden','class']});
document.addEventListener('click',e=>{if(e.target.closest('[data-x],[data-close],.close-modal,[aria-label="إغلاق"]'))setTimeout(scan,0);});
window.addEventListener('orientationchange',()=>setTimeout(()=>{setHeight();scan();},180),{passive:true});
scan();window.SharafGlobalReaderScroll={version:'v320',refresh:scan};
})();