/* Sharaf Cinema v165 — worldwide movie & series discovery, metadata and legal provider search.
   Metadata: Wikidata. Posters: Wikimedia Commons. Legal availability: provider search pages.
   This catalogue never labels metadata records as playable videos. */
(()=>{'use strict';
if(window.__SHARAF_GLOBAL_CINEMA_V165__)return;window.__SHARAF_GLOBAL_CINEMA_V165__=true;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CACHE_KEY='sharaf_global_cinema_v165_cache',CACHE_TTL=24*60*60*1000;
let kind='movie',items=[],busy=false,shownCount=48;
const countryPatterns=[
 ['مصر',/Egypt|مصر/i],['الهند',/India|الهند/i],['كوريا',/South Korea|Korea|كوريا/i],
 ['اليابان',/Japan|اليابان/i],['تركيا',/Turkey|Türkiye|تركيا/i],['فرنسا',/France|فرنسا/i],
 ['الولايات المتحدة',/United States|USA|أمريكا/i],['الصين',/China|الصين/i],
 ['بريطانيا',/United Kingdom|UK|Britain|المملكة المتحدة/i],['ألمانيا',/Germany|ألمانيا/i]
];
function ui(){
 const cinema=$('cinema'),results=$('cinemaResults');if(!cinema||!results||$('sharafGlobalCinemaCatalog'))return false;
 const section=document.createElement('section');section.id='sharafGlobalCinemaCatalog';section.className='shgc-panel';
 section.innerHTML=
 '<div class="shgc-head"><div><span class="shgc-kicker">SHARAF WORLD CINEMA</span><h3>المكتبة السينمائية العالمية</h3><p>اكتشف أفلاماً ومسلسلات من دول العالم، مع بيانات وصور وروابط لمصادر المشاهدة القانونية</p></div><span class="shgc-live">تحديث دوري</span></div>'+
 '<div class="shgc-controls"><div class="shgc-kind" role="group" aria-label="نوع المحتوى"><button type="button" data-shgc-kind="movie" class="active">الأفلام</button><button type="button" data-shgc-kind="series">المسلسلات</button></div>'+
 '<div class="shgc-search"><input id="shgcQuery" type="search" placeholder="ابحث باسم الفيلم أو المسلسل..." autocomplete="off"><button type="button" id="shgcSearch">بحث</button></div>'+
 '<div class="shgc-filters"><select id="shgcCountry" aria-label="الدولة"><option value="">كل دول العالم</option>'+countryPatterns.map(x=>'<option value="'+esc(x[0])+'">'+esc(x[0])+'</option>').join('')+'</select><select id="shgcYear" aria-label="سنة الإنتاج"><option value="">كل السنوات</option>'+Array.from({length:2027-1890},(_,i)=>2026-i).map(y=>'<option value="'+y+'">'+y+'</option>').join('')+'</select><button type="button" id="shgcLatest" class="shgc-secondary">أحدث الإضافات</button></div></div>'+
 '<p id="shgcStatus" class="shgc-status" role="status" aria-live="polite">جارٍ تحميل أحدث الأعمال الموثقة في قاعدة البيانات العالمية…</p>'+
 '<div id="shgcGrid" class="shgc-grid"></div><button type="button" id="shgcMore" class="shgc-more" hidden>عرض المزيد</button>'+
 '<div class="shgc-foot"><strong>أين تشاهد؟</strong><p>بيانات الفيلم لا تعني أن الفيديو متاح للتشغيل. افتح روابط المنصات الرسمية للتحقق من التوفر والاشتراك في بلدك. الأفلام المجانية تظهر في المكتبة المرخّصة أدناه فقط بعد التحقق من حقوقها وملفاتها.</p><div class="shgc-sources"><a href="https://www.wikidata.org/" target="_blank" rel="noopener noreferrer">بيانات Wikidata</a><a href="https://commons.wikimedia.org/" target="_blank" rel="noopener noreferrer">صور Wikimedia</a><a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">JustWatch</a></div></div>';
 results.insertAdjacentElement('afterend',section);
 $('shgcSearch').addEventListener('click',()=>load(true));
 $('shgcQuery').addEventListener('keydown',e=>{if(e.key==='Enter')load(true)});
 $('shgcLatest').addEventListener('click',()=>{$('shgcQuery').value='';$('shgcCountry').value='';$('shgcYear').value='';load(true)});
 $('shgcCountry').addEventListener('change',()=>{shownCount=48;render()});
 $('shgcYear').addEventListener('change',()=>{shownCount=48;render()});
 $('shgcMore').addEventListener('click',()=>{shownCount+=48;render()});
 section.querySelectorAll('[data-shgc-kind]').forEach(b=>b.addEventListener('click',()=>{kind=b.dataset.shgcKind;section.querySelectorAll('[data-shgc-kind]').forEach(x=>x.classList.toggle('active',x===b));load(true)}));
 $('shgcGrid').addEventListener('click',e=>{const b=e.target.closest('[data-shgc-links]');if(!b)return;const item=items[Number(b.dataset.shgcLinks)];if(!item)return;const q=encodeURIComponent(item.title);const links=[
  ['JustWatch','https://www.justwatch.com/us/search?q='+q],
  ['Netflix','https://www.netflix.com/search?q='+q],
  ['Prime Video','https://www.primevideo.com/search/ref=atv_nb_sr?phrase='+q],
  ['YouTube الرسمي','https://www.youtube.com/results?search_query='+q+'+official+movie']
 ];const host=$('shgcDetail');if(host)host.remove();const detail=document.createElement('div');detail.id='shgcDetail';detail.className='shgc-detail';detail.innerHTML='<strong>'+esc(item.title)+'</strong><p>هذه روابط بحث لدى المنصات الرسمية؛ تحقق من توفر العمل في بلدك ومن شروط الاشتراك.</p><div>'+links.map(x=>'<a href="'+x[1]+'" target="_blank" rel="noopener noreferrer">'+x[0]+' ↗</a>').join('')+'<a href="https://www.archive.org/details/movies?query='+q+'" target="_blank" rel="noopener noreferrer">Internet Archive ↗</a><a href="'+esc(item.url)+'" target="_blank" rel="noopener noreferrer">بيانات الفيلم ↗</a></div>';section.querySelector('.shgc-foot').before(detail);detail.scrollIntoView({behavior:'smooth',block:'nearest'});});
 return true;
}
function yearOf(v){const m=String(v||'').match(/^(\d{4})/);return m?Number(m[1]):0}
function sparql(query){
 const type=kind==='movie'?'Q11424':'Q5398426';
 const q=query.trim();
 const filter=q?'FILTER(CONTAINS(LCASE(STR(?filmLabel)),LCASE("'+q.replace(/["\\]/g,' ')+'")))':'';
 return 'SELECT ?film ?filmLabel ?date (SAMPLE(?poster) AS ?poster) (SAMPLE(?countryLabel) AS ?countryLabel) (SAMPLE(?genreLabel) AS ?genreLabel) (SAMPLE(?directorLabel) AS ?directorLabel) WHERE { ?film wdt:P31 wd:'+type+'; wdt:P577 ?date. OPTIONAL {?film wdt:P18 ?poster.} OPTIONAL {?film wdt:P495 ?country.} OPTIONAL {?film wdt:P136 ?genre.} OPTIONAL {?film wdt:P57 ?director.} SERVICE wikibase:label { bd:serviceParam wikibase:language "ar,en,fr,tr,hi,ko,ja,zh,ru". } '+filter+' } GROUP BY ?film ?filmLabel ?date ORDER BY DESC(?date) LIMIT 160';
}
function mergeRows(rows){
 const map=new Map();
 for(const r of rows){const id=r.film?.value;if(!id)continue;let x=map.get(id);if(!x){x={id,url:id,title:r.filmLabel?.value||'عمل سينمائي',date:r.date?.value||'',poster:r.poster?.value||'',countries:[],genres:[],directors:[]};map.set(id,x)}
 if(!x.poster&&r.poster?.value)x.poster=r.poster.value;
 for(const [key,val] of [['countries',r.countryLabel?.value],['genres',r.genreLabel?.value],['directors',r.directorLabel?.value]])if(val&&!x[key].includes(val))x[key].push(val);
 if(r.date?.value&&(!x.date||r.date.value<x.date))x.date=r.date.value;
 }
 return [...map.values()].sort((a,b)=>String(b.date).localeCompare(String(a.date)));
}
async function fetchRows(query){
 const endpoint='https://query.wikidata.org/sparql?query='+encodeURIComponent(sparql(query))+'&format=json';
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),22000);
 try{const res=await fetch(endpoint,{headers:{Accept:'application/sparql-results+json'},cache:'no-store',signal:controller.signal});if(!res.ok)throw Error('HTTP '+res.status);const data=await res.json();return mergeRows(data.results?.bindings||[])}finally{clearTimeout(timer)}
}
function posterUrl(file){if(!file)return '';const name=file.split('/').pop();return 'https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(name)+'?width=420'}
function filtered(){
 const country=$('shgcCountry')?.value||'',year=Number($('shgcYear')?.value||0);
 return items.filter(x=>(!year||yearOf(x.date)===year)&&(!country||countryPatterns.find(p=>p[0]===country)?.[1].test(x.countries.join(' '))));
}
function render(){
 const grid=$('shgcGrid');if(!grid)return;const list=filtered();
 if(!list.length){grid.innerHTML='<div class="shgc-empty">لا توجد نتائج مطابقة ضمن البيانات المتاحة. جرّب دولة أو سنة أخرى، أو غيّر عبارة البحث.</div>';const more=$('shgcMore');if(more)more.hidden=true;return}
 grid.innerHTML=list.slice(0,shownCount).map(x=>{const i=items.indexOf(x),poster=posterUrl(x.poster),year=yearOf(x.date)||'السنة غير متاحة';return '<article class="shgc-card">'+(poster?'<img loading="lazy" src="'+esc(poster)+'" alt="'+esc(x.title)+'" onerror="this.remove()">':'<div class="shgc-no-poster">🎬</div>')+'<div class="shgc-card-body"><h4>'+esc(x.title)+'</h4><p>'+year+' · '+esc(x.countries.slice(0,2).join('، ')||'دولي')+'</p>'+(x.genres.length?'<small>'+esc(x.genres.slice(0,2).join(' · '))+'</small>':'')+(x.directors.length?'<small>إخراج: '+esc(x.directors.slice(0,2).join('، '))+'</small>':'')+'<button type="button" data-shgc-links="'+i+'">خيارات المشاهدة القانونية</button></div></article>'}).join('');const more=$('shgcMore');if(more){more.hidden=list.length<=shownCount;more.textContent='عرض المزيد · '+Math.max(0,list.length-shownCount)+' عمل إضافي';}
}
async function load(force){
 if(busy)return;const status=$('shgcStatus');if(!status)return;busy=true;
 const query=$('shgcQuery')?.value.trim()||'',cacheKey=CACHE_KEY+'_'+kind+'_'+query.toLocaleLowerCase();
 try{
  const cached=localStorage.getItem(cacheKey);if(cached){const obj=JSON.parse(cached);if(Array.isArray(obj.items)){items=obj.items;render();if(Date.now()-obj.at<CACHE_TTL&&!force){status.textContent='عُرضت بيانات محفوظة من قاعدة Wikidata · آخر تحديث '+new Date(obj.at).toLocaleString('ar');busy=false;return;}}}
 }catch{}
 status.textContent=query?'جارٍ البحث في قاعدة بيانات الأفلام العالمية…':'جارٍ تحديث أحدث الأعمال المسجلة عالمياً…';
 try{
  const fresh=await fetchRows(query);if(!fresh.length){if(!items.length)status.textContent='لم تصل نتائج من قاعدة البيانات. تحقق من الاتصال وحاول مجدداً.';else status.textContent='لم تظهر نتائج جديدة؛ نعرض آخر بيانات محفوظة.';return}
  items=fresh;shownCount=48;try{localStorage.setItem(cacheKey,JSON.stringify({at:Date.now(),items}))}catch{}
  render();status.textContent='تم تحميل '+items.length+' عملاً من قاعدة بيانات Wikidata. البيانات تعريفية وليست روابط فيديو مباشر.';
 }catch(error){status.textContent=items.length?'تعذر التحديث الآن؛ نعرض البيانات المحفوظة.':'تعذر الاتصال بقاعدة البيانات العالمية. أعد المحاولة عند توفر الإنترنت.';console.warn('Sharaf global cinema catalogue:',error)}
 finally{busy=false}
}
function mount(){if(!ui())return false;load(false);return true}
let attempts=0;const timer=setInterval(()=>{if(mount()||++attempts>50)clearInterval(timer)},200);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();