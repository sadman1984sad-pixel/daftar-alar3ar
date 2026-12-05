/* Sharaf Cinema v162 — full rebuild: real catalogue discovery + official live streams */
(() => {
 'use strict';
 const $=(s,r=document)=>r.querySelector(s);
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function setupLayout(){
  const panel=$('#cinema');if(!panel||panel.dataset.shc162==='ready')return false;
  const oldHero=$('.cinema-hero',panel),nav=$('.sh-cinema-tabs',panel),discovery=$('.cinema-discovery-card',panel),player=$('.cinema-player',panel),tv=$('#cinemaLiveTV',panel),sources=$('#cinemaTVSources',panel);
  if(!nav||!discovery||!tv)return false;
  panel.dataset.shc162='ready';
  const shell=document.createElement('div');shell.className='shc162-shell';
  shell.innerHTML='<div class="shc162-top"><div class="shc162-brand">SHARAF <em>CINEMA</em></div><div class="shc162-tag">سينما شرف · اكتشف وتابع وشاهد</div></div><section class="shc162-hero"><div class="shc162-hero-copy"><small>مكتبة شرف للأعمال المجانية</small><h2>ليلتك السينمائية تبدأ من هنا</h2><p>أفلام مرخّصة، كلاسيكيات، وثائقيات، وقنوات رسمية مجانية. لا نعرض زر مشاهدة قبل التحقق من ملف الفيديو.</p><div class="shc162-actions"><button type="button" data-shc162-go="movies">استكشف الأفلام</button><button type="button" class="secondary" data-shc162-go="live">القنوات المباشرة</button></div></div></section><div class="shc162-cats"><button class="active" data-shc162-genre="">الرئيسية</button><button data-shc162-genre="action">أكشن</button><button data-shc162-genre="drama">دراما</button><button data-shc162-genre="comedy">كوميديا</button><button data-shc162-genre="science fiction">خيال علمي</button><button data-shc162-genre="animation">أنيميشن</button><button data-shc162-genre="documentary">وثائقي</button><button data-shc162-genre="classic">كلاسيكيات</button></div><div class="shc162-section-head"><h3>واجهة سينما شرف</h3><span>اكتشف الأعمال</span></div><div id="shc162-nav"></div><div class="shc162-section-head"><h3>مكتبة الأفلام والمسلسلات</h3><span>بحث وتصنيف</span></div><div id="shc162-library"></div><div id="shc162-player"></div><div id="shc162-live"></div><div id="shc162-sources"></div>';
  const anchor=oldHero||panel.firstElementChild;anchor.insertAdjacentElement('afterend',shell);
  $('#shc162-nav',shell).append(nav);$('#shc162-library',shell).append(discovery);
  if(player)$('#shc162-player',shell).append(player);
  $('#shc162-live',shell).append(tv);if(sources)$('#shc162-sources',shell).append(sources);
  if(oldHero)oldHero.hidden=true;
  const homeOnly=[...shell.querySelectorAll('.shc162-hero,.shc162-cats')];
  const navButtons=[...nav.querySelectorAll('[data-sharaf-cinema-tab]')];
  function tabView(tab){
   const live=tab==='live',src=tab==='sources';
   homeOnly.forEach(x=>x.hidden=live||src);
   discovery.hidden=live||src;
   if(player)player.hidden=live||src;
   tv.hidden=!live;if(sources)sources.hidden=!src;
   navButtons.forEach(b=>b.classList.toggle('active',b.dataset.sharafCinemaTab===tab));
  }
  navButtons.forEach(b=>b.addEventListener('click',()=>tabView(b.dataset.sharafCinemaTab)));
  shell.querySelectorAll('[data-shc162-go]').forEach(b=>b.addEventListener('click',()=>{const t=b.dataset.shc162Go;if(t==='live'){nav.querySelector('[data-sharaf-cinema-tab="live"]')?.click();}else{$('[data-cinema-type="movie"]',discovery)?.click();$('#shc162-library',shell).scrollIntoView({behavior:'smooth'});}}));
  shell.querySelectorAll('[data-shc162-genre]').forEach(b=>b.addEventListener('click',()=>{
   shell.querySelectorAll('[data-shc162-genre]').forEach(x=>x.classList.toggle('active',x===b));
   const value=b.dataset.shc162Genre||'';
   const genre=$('#cinemaGenre',discovery);
   if(value==='classic'){$('#cinemaYear',discovery).value='classic';genre.value='';}
   else{$('#cinemaYear',discovery).value='';genre.value=value;}
   $('[data-cinema-type="movie"]',discovery)?.click();$('#cinemaSearch',discovery).value='';
   if(typeof window.cinemaLoadFeatured==='function')window.cinemaLoadFeatured();
   $('#shc162-library',shell).scrollIntoView({behavior:'smooth'});
  }));
  tabView('home');
  return true;
 }
 const CACHE_KEY='sharafCinemaArchiveCacheV162';
 let archiveCache=null,archiveCacheAt=0;
 async function discoverArchive(query='',limit=72){
  const clean=String(query||'').trim().slice(0,70);
  if(!clean&&archiveCache&&Date.now()-archiveCacheAt<15*60*1000)return archiveCache.slice(0,limit);
  const expressions=[
   'mediatype:movies AND licenseurl:http*creativecommons.org/licenses/by/4.0*',
   'mediatype:movies AND licenseurl:http*creativecommons.org/licenses/by/3.0*',
   'mediatype:movies AND licenseurl:http*creativecommons.org/licenses/by-sa*',
   'mediatype:movies AND licenseurl:http*creativecommons.org/publicdomain*'
  ];
  const docsMap=new Map();
  await Promise.all(expressions.map(async q=>{
   const full=clean?q+' AND title:('+clean.replace(/[()"]/g,' ') +')':q;
   const url='https://archive.org/advancedsearch.php?q='+encodeURIComponent(full)+'&fl[]='+encodeURIComponent('identifier')+'&fl[]='+encodeURIComponent('title')+'&fl[]='+encodeURIComponent('year')+'&fl[]='+encodeURIComponent('licenseurl')+'&sort[]='+encodeURIComponent('downloads desc')+'&rows=100&page=1&output=json';
   const res=await fetch(url,{headers:{Accept:'application/json'},cache:'no-store'});if(!res.ok)throw new Error('Archive search '+res.status);
   const docs=(await res.json()).response?.docs||[];docs.forEach(d=>{if(d.identifier)docsMap.set(d.identifier,d);});
  }));
  const docs=[...docsMap.values()].slice(0,160),valid=[];
  for(let i=0;i<docs.length&&valid.length<limit;i+=8){
   const batch=await Promise.all(docs.slice(i,i+8).map(async d=>{
    try{
     const r=await fetch('https://archive.org/metadata/'+encodeURIComponent(d.identifier),{cache:'no-store'});if(!r.ok)return null;
     const meta=await r.json(),m=meta.metadata||{},lic=String(m.licenseurl||m.license_url||d.licenseurl||'');
     const allowed=/creativecommons\.org\/licenses\/(by|by-sa|by-nd)\/(2\.0|2\.5|3\.0|4\.0)|creativecommons\.org\/publicdomain\/(mark|zero)\/1\.0/i.test(lic);
     if(!allowed)return null;
     const files=Array.isArray(meta.files)?meta.files:[];
     const vids=files.filter(f=>/\.(mp4|webm)$/i.test(f.name||'')&&!f.private&&/mpeg4|h\.264|webm|vp8|vp9|video/i.test(String(f.format||'')+' '+String(f.name||'')));
     if(!vids.length)return null;
     const opts=vids.map(f=>{const h=Number(f.height)||Number((String(f.name).match(/(2160|1440|1080|720|480|360)p/i)||[])[1])||0;return{url:'https://archive.org/download/'+encodeURIComponent(d.identifier)+'/'+String(f.name).split('/').map(encodeURIComponent).join('/'),height:h,quality:h?(h+'p'):'MP4'};}).sort((a,b)=>b.height-a.height);
     const subjects=Array.isArray(m.subject)?m.subject:[m.subject||''];
     return{id:'ia162-'+d.identifier,title:m.title||d.title||d.identifier,year:String(m.year||d.year||'').slice(0,4),typeLabel:'فيلم مجاني مرخّص',country:m.country||'أرشيف مفتوح',genres:subjects.join(', '),description:'ملف فيديو مباشر متاح في Internet Archive، مع بيانات ترخيص مفتوح ونسخة تشغيل تم التحقق من وجودها.',image:'https://archive.org/services/img/'+encodeURIComponent(d.identifier),source:'Internet Archive',license:lic,watchPage:'https://archive.org/details/'+encodeURIComponent(d.identifier),playbackUrl:opts[0].url,playbackOptions:opts,subtitles:files.filter(f=>/\.(vtt|srt)$/i.test(f.name||'')).map(f=>({url:'https://archive.org/download/'+encodeURIComponent(d.identifier)+'/'+f.name.split('/').map(encodeURIComponent).join('/'),label:/(^|[._-])(ar|ara|arabic)([._-]|$)/i.test(f.name)?'العربية':'ترجمة متاحة',lang:/(^|[._-])(ar|ara|arabic)([._-]|$)/i.test(f.name)?'ar':'en'}))};
    }catch{return null;}
   }));
   valid.push(...batch.filter(Boolean));
  }
  const dedup=[];const seen=new Set();
  for(const x of valid){const k=x.title.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();if(!seen.has(k)){seen.add(k);dedup.push(x);}}
  if(!clean){archiveCache=dedup;archiveCacheAt=Date.now();try{sessionStorage.setItem(CACHE_KEY,JSON.stringify({at:archiveCacheAt,items:dedup}));}catch{}}
  return dedup.slice(0,limit);
 }
 function installArchiveDiscovery(){
  if(typeof window.cinemaFetchPlayableArchive!=='function')return;
  window.cinemaFetchPlayableArchive=discoverArchive;
  const oldLoad=window.cinemaLoadFeatured;
  if(typeof oldLoad==='function'){
   window.cinemaLoadFeatured=async function(){
    if(window.cinemaType!=='movie'&&typeof window.cinemaType!=='undefined')return oldLoad();
    const status=$('#cinemaStatus'),starter=window.CINEMA_SHARAF_FEATURED||[];
    if(status)status.textContent='جارٍ البحث عن أفلام مجانية مرخّصة والتحقق من ملفات الفيديو…';
    try{
     const archive=await discoverArchive('',72);
     const all=[...starter,...archive],seen=new Set(),items=all.filter(x=>{const k=(x.title||'').toLowerCase();if(seen.has(k))return false;seen.add(k);return true;});
     if(typeof window.renderCinema==='function')window.renderCinema(items);
     if(status)status.textContent='تم العثور على '+items.length+' عملاً قابلاً للفحص. التشغيل متاح فقط للملفات المباشرة التي اجتازت التحقق؛ قد تختلف النتائج حسب توفر الأرشيف والاتصال.';
    }catch(e){
     if(status)status.textContent='تعذر الاتصال بمكتبة Internet Archive الآن. الأعمال الخمسة الأساسية فقط متاحة حالياً؛ أعد المحاولة عند استقرار الاتصال.';
    }
   };
   window.setTimeout(()=>window.cinemaLoadFeatured(),900);
  }
 }
 function boot(){
  if(!setupLayout())return false;
  installArchiveDiscovery();
  const search=$('#cinemaSearch'),searchBtn=$('#cinemaSearchBtn'),status=$('#cinemaStatus');
  if(searchBtn&&!searchBtn.dataset.shc162){searchBtn.dataset.shc162='1';searchBtn.addEventListener('click',async()=>{
   const q=search?.value.trim();if(!q)return;
   if(window.cinemaType!=='movie')return;
   if(status)status.textContent='جارٍ البحث عن '+q+' في أرشيف الأفلام المرخّصة…';
   try{const items=await discoverArchive(q,48);if(typeof window.renderCinema==='function')window.renderCinema(items);if(status)status.textContent=items.length+' نتيجة لها ملفات فيديو وترخيص مفتوح.';}
   catch(e){if(status)status.textContent='تعذر إكمال البحث الآن؛ تحقق من الاتصال وحاول لاحقاً.';}
  });}
  return true;
 }
 let tries=0;const timer=setInterval(()=>{tries++;if(boot()||tries>35)clearInterval(timer);},250);
 if(document.readyState!=='loading')boot();else document.addEventListener('DOMContentLoaded',boot,{once:true});
})();
