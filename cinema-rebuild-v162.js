/* Sharaf Cinema v163 — repair actual DOM integration and initialise catalogue */
(() => {
 'use strict';
 const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 function mount(){
  const panel=$('#cinema');
  if(!panel) return false;
  if(panel.dataset.shc163==='ready') return true;
  const hero=$('.cinema-hero',panel), discovery=$('.cinema-discovery-card',panel);
  const player=$('.cinema-player',panel), openLibrary=$('#cinemaOpenLibrary',panel), sourceNote=$('.cinema-source-note',panel);
  const results=$('#cinemaResults',panel);
  if(!discovery||!results) return false;
  panel.dataset.shc163='ready';
  const shell=document.createElement('div'); shell.className='shc163-shell';
  shell.innerHTML='<div class="shc163-brandbar"><div><b>SHARAF <em>CINEMA</em></b><small>سينما شرف · مكتبة ومشاهدة</small></div><span>🎬</span></div><nav class="shc163-nav" aria-label="التنقل في سينما شرف"><button type="button" class="active" data-shc163-tab="home">الرئيسية</button><button type="button" data-shc163-tab="movies">الأفلام</button><button type="button" data-shc163-tab="series">المسلسلات</button><button type="button" data-shc163-tab="people">الممثلون</button><button type="button" data-shc163-tab="favorites">مكتبتي</button><button type="button" data-shc163-tab="player">المشغّل</button><button type="button" data-shc163-tab="free">المشاهدة المجانية</button></nav><div class="shc163-home"></div><div class="shc163-library"></div><div class="shc163-player"></div><div class="shc163-free"></div><div class="shc163-sources"></div>';
  const anchor=hero||panel.firstElementChild; if(anchor)anchor.insertAdjacentElement('afterend',shell);else panel.prepend(shell);
  const home=$('.shc163-home',shell),library=$('.shc163-library',shell),playerBox=$('.shc163-player',shell),freeBox=$('.shc163-free',shell),sourcesBox=$('.shc163-sources',shell);
  if(hero)home.append(hero); library.append(discovery); if(player)playerBox.append(player); if(openLibrary)freeBox.append(openLibrary); if(sourceNote)sourcesBox.append(sourceNote);
  const tabs=$$('[data-shc163-tab]',shell);
  function showTab(tab){
   home.hidden=tab!=='home';
   library.hidden=!['home','movies','series','people','favorites'].includes(tab);
   playerBox.hidden=tab!=='player'; freeBox.hidden=tab!=='free'; sourcesBox.hidden=tab!=='free';
   tabs.forEach(b=>b.classList.toggle('active',b.dataset.shc163Tab===tab));
   const type={movies:'movie',series:'series',people:'person',favorites:'favorites'}[tab];
   if(type) $('[data-cinema-type="'+type+'"]',discovery)?.click();
   if(tab==='player')player?.scrollIntoView({behavior:'smooth',block:'start'});
   if(tab==='free')openLibrary?.scrollIntoView({behavior:'smooth',block:'start'});
  }
  tabs.forEach(b=>b.addEventListener('click',()=>showTab(b.dataset.shc163Tab)));
  const year=$('#cinemaYear',discovery),genre=$('#cinemaGenre',discovery),search=$('#cinemaSearch',discovery);
  if(year)year.value=''; if(genre)genre.value=''; if(search)search.value='';
  const filterRow=$('.cinema-filter-row',discovery);
  if(filterRow&&!$('#shc163ClearFilters',discovery)){
   const clear=document.createElement('button');clear.type='button';clear.id='shc163ClearFilters';clear.className='shc163-clear';clear.textContent='مسح الفلاتر وعرض كل الأعمال';filterRow.append(clear);
   clear.addEventListener('click',()=>{if(year)year.value='';if(genre)genre.value='';if(search)search.value='';$('[data-cinema-type="movie"]',discovery)?.click();if(typeof window.cinemaLoadFeatured==='function')window.cinemaLoadFeatured();});
  }
  $$('[data-cinema-pick]',panel).forEach(b=>b.addEventListener('click',()=>{
   if(year)year.value=''; if(genre)genre.value=b.dataset.cinemaPick==='Science-Fiction'?'science fiction':String(b.dataset.cinemaPick||'').toLowerCase(); if(search)search.value='';
   $('[data-cinema-type="movie"]',discovery)?.click(); if(typeof window.cinemaLoadFeatured==='function')window.cinemaLoadFeatured(); showTab('movies');
  }));
  showTab('home');
  // v162 never mounted: it required .sh-cinema-tabs and #cinemaLiveTV, neither exists in index.html.
  wait(450).then(()=>{if(year)year.value='';if(genre)genre.value='';if(search)search.value='';const movie=$('[data-cinema-type="movie"]',discovery);if(movie)movie.click();else if(typeof window.cinemaLoadFeatured==='function')window.cinemaLoadFeatured();});
  return true;
 }
 function boot(){let tries=0;const timer=setInterval(()=>{tries++;if(mount()||tries>=40)clearInterval(timer);},200);if(document.readyState!=='loading')mount();else document.addEventListener('DOMContentLoaded',mount,{once:true});}
 boot();
})();
