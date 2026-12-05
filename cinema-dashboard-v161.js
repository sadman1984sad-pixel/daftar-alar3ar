/* Sharaf Cinema v161 — dashboard layout; keeps the existing verified catalogue/player */
(() => {
 'use strict';
 const $=(s,r=document)=>r.querySelector(s);
 function init(){
  const panel=$('#cinema'); if(!panel||panel.dataset.shc161==='ready') return false;
  const nav=$('.sh-cinema-tabs',panel), hero=$('.cinema-hero',panel), discovery=$('.cinema-discovery-card',panel);
  if(!nav||!hero||!discovery) return false;
  panel.dataset.shc161='ready';
  const home=document.createElement('section');home.className='shc-home';home.setAttribute('aria-label','الرئيسية السينمائية');
  home.innerHTML='<div class="shc-brandline"><strong>SHARAF <span>CINEMA</span></strong><small>اكتشف · تابع · شاهد</small></div><div class="shc-categories" aria-label="تصنيفات السينما"><button class="active" data-shc-genre="">الرئيسية</button><button data-shc-genre="Action">أكشن</button><button data-shc-genre="Drama">دراما</button><button data-shc-genre="Comedy">كوميديا</button><button data-shc-genre="Science-Fiction">خيال علمي</button><button data-shc-genre="Animation">أنيميشن</button><button data-shc-genre="Documentary">وثائقي</button></div><section class="shc-feature"><div class="shc-feature-copy"><small>وجهتك للأفلام والمسلسلات</small><h2>ليلتك تبدأ من هنا</h2><p>اكتشف الأعمال السينمائية، تابع ما بدأت مشاهدته، وابحث في مكتبة شرف.</p><div class="shc-feature-actions"><button type="button" data-shc-scroll="library">استكشف المكتبة</button><button type="button" class="secondary" data-shc-live>القنوات المباشرة</button></div></div></section><section class="shc-section"><div class="shc-section-head"><h3>تابع المشاهدة</h3><span>استكمال</span></div><div class="shc-continue" id="shcContinue"></div></section><section class="shc-section" id="shcLibrary"><div class="shc-section-head"><h3>رائج اليوم · مكتبة شرف</h3><span>عرض الأعمال</span></div><div class="shc-search" id="shcSearch"></div><div class="shc-filters" id="shcFilters"></div><div id="shcResults"></div></section><section class="shc-section"><div class="shc-section-head"><h3>البث التلفزيوني</h3><span>SHARAF LIVE</span></div><div class="shc-tv-shortcut"><div><strong>القنوات المباشرة</strong><small>دليل القنوات والمشغل الداخلي للمصادر التي تسمح بالتضمين</small></div><button type="button" data-shc-live>فتح القنوات</button></div></section></section>';
  hero.insertAdjacentElement('afterend',home);
  const types=$('#cinemaTypeFilters',discovery), search=$('.cinema-search-row',discovery), genre=$('.cinema-filter-row',discovery), status=$('#cinemaStatus',discovery), results=$('#cinemaResults',discovery), details=$('#cinemaDetails',discovery), cont=$('#cinemaContinue',discovery), player=$('.cinema-player',discovery);
  const searchWrap=$('#shcSearch',home), filtersWrap=$('#shcFilters',home), resultsWrap=$('#shcResults',home), continueWrap=$('#shcContinue',home);
  if(search) searchWrap.append(search);
  if(types) filtersWrap.append(types);
  if(genre) filtersWrap.append(genre);
  if(status) resultsWrap.append(status);
  if(results) resultsWrap.append(results);
  if(details) resultsWrap.append(details);
  if(cont) continueWrap.append(cont);
  if(player) home.append(player);
  discovery.hidden=true;
  const poster=$('#cinemaResults .cinema-card-poster');
  if(poster&&poster.getAttribute('src')) $('.shc-feature',home).style.backgroundImage='linear-gradient(0deg,#05070cf2 0%,#070b1480 48%,#0a0e1805 100%),url("'+poster.getAttribute('src').replace(/["\\]/g,'')+'")';
  home.querySelectorAll('[data-shc-genre]').forEach(b=>b.addEventListener('click',()=>{
   home.querySelectorAll('[data-shc-genre]').forEach(x=>x.classList.toggle('active',x===b));
   const old=panel.querySelector('[data-cinema-pick="'+b.dataset.shcGenre+'"]');
   if(old) old.click(); else if(!b.dataset.shcGenre) $('#cinemaSearchBtn')?.click();
  }));
  home.querySelectorAll('[data-shc-scroll="library"]').forEach(b=>b.addEventListener('click',()=>$('#shcLibrary',home).scrollIntoView({behavior:'smooth'})));
  home.querySelectorAll('[data-shc-live]').forEach(b=>b.addEventListener('click',()=>nav.querySelector('[data-sharaf-cinema-tab="live"]')?.click()));
  const existingContinue=cont;
  if(existingContinue&&!existingContinue.hidden) continueWrap.append(existingContinue);
  const observer=new MutationObserver(()=>{
   const img=$('#cinemaResults .cinema-card-poster');
   if(img&&img.getAttribute('src')&&!$('.shc-feature',home).style.backgroundImage) $('.shc-feature',home).style.backgroundImage='linear-gradient(0deg,#05070cf2 0%,#070b1480 48%,#0a0e1805 100%),url("'+img.getAttribute('src').replace(/["\\]/g,'')+'")';
  });
  if(results) observer.observe(results,{childList:true,subtree:true});
  return true;
 }
 function boot(){if(init())return;let tries=0;const timer=setInterval(()=>{tries++;if(init()||tries>30)clearInterval(timer)},250);}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
