/* Sharaf TV v333 — make the retained global catalogue unmistakable. */
(()=>{'use strict';
const root=document.getElementById('sharafTelevisionMount');
if(!root||root.dataset.adaptiveTv333==='1')return;
root.dataset.adaptiveTv333='1';
const labelLibrary=()=>{
 const tab=root.querySelector('.stv2-tabs [data-tab="world"]');
 if(tab){if(tab.textContent.trim()!=='🌐 المكتبة العالمية')tab.textContent='🌐 المكتبة العالمية';tab.setAttribute('aria-label','فتح المكتبة العالمية للقنوات');tab.title='مكتبة القنوات العالمية حسب الدولة واللغة والتصنيف';}
 const sat=root.querySelector('.stv2-sat-grid [data-satellite="world"]');
 if(sat){const strong=sat.querySelector('strong');if(strong&&strong.textContent.trim()!=='الدليل العالمي للأقمار')strong.textContent='الدليل العالمي للأقمار';}
};
labelLibrary();
const observer=new MutationObserver(labelLibrary);
observer.observe(root,{childList:true,subtree:true});
window.addEventListener('orientationchange',()=>{requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));});
})();
