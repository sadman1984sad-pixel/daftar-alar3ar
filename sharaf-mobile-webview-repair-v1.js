/* Sharaf WebView repairs: prefer a broadly supported map embed inside Android WebView. */
(()=>{'use strict';
function repairMapFrame(){
 const frame=document.getElementById('swMap');if(!frame)return;
 const apply=()=>{
  const src=frame.getAttribute('src')||'';
  if(!src||src.includes('maps.google.com/maps?'))return;
  const m=src.match(/marker=(-?[0-9.]+)(?:%2C|,)(-?[0-9.]+)/i);
  if(!m)return;
  const lat=Number(m[1]),lon=Number(m[2]);
  if(!Number.isFinite(lat)||!Number.isFinite(lon))return;
  frame.src='https://maps.google.com/maps?q='+encodeURIComponent(lat+','+lon)+'&z=5&output=embed';
 };
 if(frame.dataset.sharafMapRepair==='1'){apply();return}
 frame.dataset.sharafMapRepair='1';
 new MutationObserver(apply).observe(frame,{attributes:true,attributeFilter:['src']});
 apply();
}
function repairFooter(){
 const footer=document.querySelector('body>footer');if(!footer)return;
 footer.style.setProperty('position','static','important');
 footer.style.setProperty('inset','auto','important');
 footer.style.setProperty('transform','none','important');
 footer.style.setProperty('z-index','auto','important');
}
function loadMaterialsLedger(){
 const existing=document.getElementById('sharafMaterialsLedgerScript');
 if(existing)return;
 const script=document.createElement('script');
 script.id='sharafMaterialsLedgerScript';
 script.src='./sharaf-materials-fullscreen-v1.js?v=1';
 document.head.append(script);
}
function init(){repairMapFrame();repairFooter();loadMaterialsLedger()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
new MutationObserver(init).observe(document.documentElement,{childList:true,subtree:true});
window.SharafWebViewRepairs={version:1,repairMapFrame,repairFooter,loadMaterialsLedger};
})();