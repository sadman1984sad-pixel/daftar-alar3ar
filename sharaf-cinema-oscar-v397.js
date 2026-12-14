/* Sharaf Cinema v397 — activate the catalogue only when the Cinema panel is opened. */
(()=> {
 'use strict';
 const panel=document.getElementById('cinema');
 if(!panel)return;
 let requested=false;
 const loadOnOpen=()=>{
  if(requested||!panel.classList.contains('active'))return;
  if(typeof window.cinemaLoadFeatured!=='function')return;
  requested=true;
  const status=document.getElementById('cinemaStatus');
  if(status)status.textContent='جارٍ تجهيز مكتبة سينما شرف…';
  Promise.resolve(window.cinemaLoadFeatured()).catch(()=>{
   requested=false;
   if(status)status.textContent='تعذر تحميل المكتبة الآن. اضغط «بحث» بعد ترك خانة البحث فارغة لإعادة المحاولة.';
  });
 };
 const observer=new MutationObserver(loadOnOpen);
 observer.observe(panel,{attributes:true,attributeFilter:['class']});
 document.addEventListener('DOMContentLoaded',loadOnOpen,{once:true});
 loadOnOpen();
})();
