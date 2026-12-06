/* Sharaf Cinema navigation v170 — TV has its own independent section */
(() => {
'use strict';
function switchCinemaTab(tab){
const cinema=document.getElementById('cinema');if(!cinema)return;
const discovery=cinema.querySelector('.cinema-discovery-card');
const oldPlayer=cinema.querySelector('.cinema-player');
const archive=document.getElementById('sharafArchiveCinema171');
const sources=document.getElementById('sharafCinemaSources170');
if(discovery)discovery.hidden=tab==='sources';
if(oldPlayer)oldPlayer.hidden=tab==='sources';
if(archive)archive.hidden=tab==='sources';
if(sources)sources.hidden=tab!=='sources';
cinema.querySelectorAll('[data-sharaf-cinema-tab]').forEach(b=>b.classList.toggle('active',b.dataset.sharafCinemaTab===tab));
(tab==='sources'?sources:discovery)?.scrollIntoView({behavior:'smooth',block:'start'});
}
function mount(){
const cinema=document.getElementById('cinema');if(!cinema||cinema.querySelector('.sh-cinema-tabs'))return;
const hero=cinema.querySelector('.cinema-hero')||cinema.firstElementChild;if(!hero)return;
const nav=document.createElement('nav');nav.className='sh-cinema-tabs';nav.setAttribute('aria-label','أقسام سينما شرف');
nav.innerHTML='<button type="button" data-sharaf-cinema-tab="home" class="active">الرئيسية</button><button type="button" data-sharaf-cinema-tab="movies">🎬 الأفلام</button><button type="button" data-sharaf-cinema-tab="series">📺 المسلسلات</button><button type="button" data-sharaf-cinema-tab="sources">🌐 مصادر المشاهدة</button>';
hero.insertAdjacentElement('afterend',nav);
const sources=document.createElement('section');sources.id='sharafCinemaSources170';sources.className='sh-tv-sources';sources.hidden=true;
sources.innerHTML='<div class="sh-tv-heading"><div><span>WATCH LEGALLY</span><h2>مصادر الأفلام والمشاهدة</h2><p>دليل للمصادر السينمائية المفتوحة والجهات الرسمية؛ يختلف توفر العناوين حسب البلد.</p></div></div><div class="sh-tv-source-grid"><a href="https://archive.org/details/movies" target="_blank" rel="noopener noreferrer"><b>Internet Archive</b><small>أفلام ومحتوى أرشيفي مفتوح</small></a><a href="https://commons.wikimedia.org/wiki/Category:Films" target="_blank" rel="noopener noreferrer"><b>Wikimedia Commons</b><small>ملفات فيديو بتراخيص مفتوحة</small></a><a href="https://www.loc.gov/film-and-videos/" target="_blank" rel="noopener noreferrer"><b>Library of Congress</b><small>أرشيف أفلام ومقاطع</small></a><a href="https://www.youtube.com/" target="_blank" rel="noopener noreferrer"><b>YouTube</b><small>القنوات والناشرون الرسميون</small></a><a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer"><b>JustWatch</b><small>اعرف أين يتوفر الفيلم قانونياً</small></a><a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer"><b>TMDB</b><small>بيانات الأعمال والملصقات</small></a></div><p class="sh-tv-legal-note">بعض الخدمات تشترط تطبيقها أو اشتراكاً أو تمنع التضمين. سينما شرف لا تتجاوز قيود حقوق البث أو الحماية الرقمية.</p>';
nav.insertAdjacentElement('afterend',sources);
nav.querySelectorAll('[data-sharaf-cinema-tab]').forEach(b=>b.addEventListener('click',()=>{
const tab=b.dataset.sharafCinemaTab;
if(tab==='movies'||tab==='series'){cinema.querySelector('[data-cinema-type="'+(tab==='movies'?'movie':'series')+'"]')?.click();switchCinemaTab('home');}
else switchCinemaTab(tab);
}));
}
function safeMount(){try{mount();}catch(e){console.error('Sharaf Cinema navigation error',e);}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{safeMount();setTimeout(safeMount,500);},{once:true});
else{safeMount();setTimeout(safeMount,500);}
window.addEventListener('pageshow',safeMount);
})();
