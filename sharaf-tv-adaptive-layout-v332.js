/* Sharaf TV v333 — make the retained global catalogue unmistakable. */
(()=>{'use strict';
const root=document.getElementById('sharafTelevisionMount');
if(!root||root.dataset.adaptiveTv333==='1')return;
root.dataset.adaptiveTv333='1';
const labelLibrary=()=>{
 const tab=root.querySelector('.stv2-tabs [data-tab="world"]');
 if(tab){if(tab.textContent.trim()!=='القنوات')tab.textContent='القنوات';tab.setAttribute('aria-label','فتح القنوات العالمية');tab.title='تصفح القنوات العالمية حسب الدولة واللغة والتصنيف';}
 const sat=root.querySelector('.stv2-sat-grid [data-satellite="world"]');
 if(sat){const strong=sat.querySelector('strong');if(strong&&strong.textContent.trim()!=='عالمي')strong.textContent='عالمي';}
};
labelLibrary();
const observer=new MutationObserver(labelLibrary);
observer.observe(root,{childList:true,subtree:true});
window.addEventListener('orientationchange',()=>{requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));});
})();
