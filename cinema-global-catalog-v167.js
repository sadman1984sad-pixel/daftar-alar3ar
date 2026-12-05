/* Sharaf Cinema v167 — primary global discovery catalogue.
   Metadata discovery is separate from playable, rights-verified open films. */
(()=>{'use strict';
if(window.__SHARAF_GLOBAL_CINEMA_V167__)return;
window.__SHARAF_GLOBAL_CINEMA_V167__=true;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CACHE='sharaf_global_cinema_v167',TTL=24*60*60*1000;
let kind='movie',items=[],busy=false,shown=24,requestNo=0;
const countries=['مصر','الهند','كوريا','اليابان','تركيا','فرنسا','الولايات المتحدة','الصين','بريطانيا','ألمانيا','إيطاليا','إسبانيا','روسيا'];
const countryRx={
'مصر':/Egypt|مصر/i,'الهند':/India|الهند/i,'كوريا':/Korea|كوريا/i,'اليابان':/Japan|اليابان/i,
'تركيا':/Turkey|Türkiye|تركيا/i,'فرنسا':/France|فرنسا/i,'الولايات المتحدة':/United States|USA|أمريكا/i,
'الصين':/China|الصين/i,'بريطانيا':/United Kingdom|UK|Britain|المملكة المتحدة/i,'ألمانيا':/Germany|ألمانيا/i,
'إيطاليا':/Italy|إيطاليا/i,'إسبانيا':/Spain|إسبانيا/i,'روسيا':/Russia|روسيا/i
};
const genres=['أكشن','دراما','كوميديا','تشويق','خيال علمي','رومانسي','وثائقي','رسوم متحركة','مغامرة','تاريخي','رعب'];
const genreRx={
'أكشن':/action|أكشن/i,'دراما':/drama|دراما/i,'كوميديا':/comedy|كوميديا/i,'تشويق':/thriller|mystery|تشويق|غموض/i,
'خيال علمي':/science fiction|sci.?fi|خيال علمي/i,'رومانسي':/romance|romantic|رومانسي/i,'وثائقي':/documentary|وثائقي/i,
'رسوم متحركة':/animation|animated|رسوم متحركة/i,'مغامرة':/adventure|مغامرة/i,'تاريخي':/historical|history|تاريخي/i,'رعب':/horror|رعب/i
};
function mount(){
 const cinema=$('cinema'),player=cinema?.querySelector('.cinema-player'),legacy=cinema?.querySelector('.cinema-discovery-card');
 if(!cinema||!player||$('sharafGlobalCinemaCatalog'))return false;
 const panel=document.createElement('section');panel.id='sharafGlobalCinemaCatalog';panel.className='shgc-panel';
 panel.innerHTML=
 '<div class="shgc-head"><div><span class="shgc-kicker">SHARAF WORLD CINEMA</span><h3>المكتبة السينمائية العالمية</h3><p>اكتشف أفلاماً ومسلسلات من قاعدة بيانات عالمية، ثم انتقل إلى مصادر المشاهدة الرسمية</p></div><span class="shgc-live">اكتشاف عالمي</span></div>'+
 '<div class="shgc-controls"><div class="shgc-kind"><button type="button" data-kind="movie" class="active">🎬 الأفلام</button><button type="button" data-kind="series">📺 المسلسلات</button></div>'+
 '<div class="shgc-search"><input id="shgcQuery" type="search" placeholder="ابحث باسم الفيلم أو المسلسل…" autocomplete="off"><button id="shgcSearch" type="button">بحث</button></div>'+
 '<div class="shgc-filters"><select id="shgcCountry" aria-label="الدولة"><option value="">كل الدول</option>'+countries.map(x=>'<option>'+esc(x)+'</option>').join('')+'</select>'+
 '<select id="shgcYear" aria-label="السنة"><option value="">كل السنوات</option><option value="classic">قبل 1980</option>'+Array.from({length:2027-1980},(_,i)=>2026-i).map(y=>'<option value="'+y+'">'+y+'</option>').join('')+'</select>'+
 '<select id="shgcGenre" aria-label="التصنيف"><option value="">كل التصنيفات</option>'+genres.map(x=>'<option>'+esc(x)+'</option>').join('')+'</select></div></div>'+
 '<div class="shgc-status-wrap"><p id="shgcStatus" class="shgc-status" role="status" aria-live="polite">جارٍ تجهيز فهرس الأفلام…</p><button id="shgcRetry" type="button" class="shgc-retry" hidden>إعادة المحاولة</button></div>'+
 '<div id="shgcGrid" class="shgc-grid"></div><button type="button" id="shgcMore" class="shgc-more" hidden>عرض المزيد</button>'+
 '<div class="shgc-foot"><strong>مصادر المشاهدة وحقوق العرض</strong><p>هذه قاعدة بيانات تعريفية وليست مكتبة بث. زر المشاهدة يفتح نتائج البحث لدى منصات ومصادر رسمية؛ التوفر يختلف حسب البلد والاشتراك. التشغيل داخل شرف مخصص للملفات المفتوحة أو المرخصة التي يجري التحقق منها.</p><div class="shgc-sources"><a href="https://www.wikidata.org/" target="_blank" rel="noopener noreferrer">بيانات Wikidata</a><a href="https://commons.wikimedia.org/" target="_blank" rel="noopener noreferrer">صور Wikimedia</a><a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">JustWatch</a></div></div>';
 if(legacy){
  const oldSelectors=['.cinema-types','.cinema-search-row','.cinema-source-hub','.cinema-filter-row','#cinemaStatus','.cinema-continue','#cinemaResults','#cinemaDetails'];
  oldSelectors.forEach(sel=>legacy.querySelectorAll(sel).forEach(el=>{el.hidden=true;el.setAttribute('aria-hidden','true')}));
  legacy.querySelector('.cinema-redesign-categories')?.setAttribute('hidden','');
  player.before(panel);
 }else player.before(panel);
 $('shgcSearch').addEventListener('click',()=>load(true));
 $('shgcRetry').addEventListener('click',()=>load(true));
 $('shgcQuery').addEventListener('keydown',e=>{if(e.key==='Enter')load(true)});
 ['shgcCountry','shgcYear','shgcGenre'].forEach(id=>$(id).addEventListener('change',()=>{shown=24;load(true)}));
 $('shgcMore').addEventListener('click',()=>{shown+=24;render()});
 panel.querySelectorAll('[data-kind]').forEach(b=>b.addEventListener('click',()=>{kind=b.dataset.kind;panel.querySelectorAll('[data-kind]').forEach(x=>x.classList.toggle('active',x===b));load(true)}));
 $('shgcGrid').addEventListener('click',e=>{
  const b=e.target.closest('[data-watch]');if(!b)return;
  const item=items[Number(b.dataset.watch)];if(!item)return;
  const q=encodeURIComponent(item.title);
  const links=[
   ['JustWatch','https://www.justwatch.com/us/search?q='+q],
   ['Netflix','https://www.netflix.com/search?q='+q],
   ['Prime Video','https://www.primevideo.com/search/ref=atv_nb_sr?phrase='+q],
   ['YouTube الرسمي','https://www.youtube.com/results?search_query='+q+'+official+movie'],
   ['Internet Archive','https://archive.org/details/movies?query='+q]
  ];
  let detail=$('shgcDetail');if(detail)detail.remove();
  detail=document.createElement('div');detail.id='shgcDetail';detail.className='shgc-detail';
  detail.innerHTML='<strong>'+esc(item.title)+'</strong><p>اختر مصدراً للتحقق من المشاهدة القانونية وتوفر العمل في بلدك.</p><div>'+links.map(x=>'<a href="'+x[1]+'" target="_blank" rel="noopener noreferrer">'+x[0]+' ↗</a>').join('')+'<a href="'+esc(item.url)+'" target="_blank" rel="noopener noreferrer">بيانات العمل ↗</a></div>';
  panel.querySelector('.shgc-foot').before(detail);detail.scrollIntoView({behavior:'smooth',block:'nearest'});
 });
 load(false);return true;
}
function yearOf(v){const m=String(v||'').match(/^(\d{4})/);return m?Number(m[1]):0}
function sparql(q){
 const type=kind==='movie'?'Q11424':'Q5398426',term=q.trim().replace(/["\\]/g,' ').slice(0,90);
 const labelFilter=term?'FILTER(CONTAINS(LCASE(STR(?filmLabel)),LCASE("'+term+'")))':'';
 const year=$('shgcYear')?.value||'',country=$('shgcCountry')?.value||'',genre=$('shgcGenre')?.value||'';
 const yearFilter=year==='classic'?'FILTER(YEAR(?date)<1980)':(/^\d{4}$/.test(year)?'FILTER(YEAR(?date)='+year+')':'');
 const countryTerms={'مصر':'egypt|مصر','الهند':'india|الهند','كوريا':'korea|كوريا','اليابان':'japan|اليابان','تركيا':'turkey|türkiye|تركيا','فرنسا':'france|فرنسا','الولايات المتحدة':'united states|usa|أمريكا|الولايات المتحدة','الصين':'china|الصين','بريطانيا':'united kingdom|uk|britain|المملكة المتحدة','ألمانيا':'germany|ألمانيا','إيطاليا':'italy|إيطاليا','إسبانيا':'spain|إسبانيا','روسيا':'russia|روسيا'};
 const genreTerms={'أكشن':'action|أكشن','دراما':'drama|دراما','كوميديا':'comedy|كوميديا','تشويق':'thriller|mystery|تشويق|غموض','خيال علمي':'science fiction|sci.?fi|خيال علمي','رومانسي':'romance|romantic|رومانسي','وثائقي':'documentary|وثائقي','رسوم متحركة':'animation|animated|رسوم متحركة','مغامرة':'adventure|مغامرة','تاريخي':'historical|history|تاريخي','رعب':'horror|رعب'};
 const countryFilter=country?'FILTER(REGEX(LCASE(STR(?countryLabel)),"'+(countryTerms[country]||country)+'"))':'';
 const genreFilter=genre?'FILTER(REGEX(LCASE(STR(?genreLabel)),"'+(genreTerms[genre]||genre)+'"))':'';
 return 'SELECT ?film ?filmLabel (SAMPLE(?date) AS ?date) (SAMPLE(?poster) AS ?poster) (SAMPLE(?countryLabel) AS ?countryLabel) (SAMPLE(?genreLabel) AS ?genreLabel) WHERE { ?film wdt:P31 wd:'+type+'; wdt:P577 ?date. OPTIONAL {?film wdt:P18 ?poster.} OPTIONAL {?film wdt:P495 ?country.} OPTIONAL {?film wdt:P136 ?genre.} SERVICE wikibase:label { bd:serviceParam wikibase:language "ar,en,fr,tr,hi,ko,ja,zh,ru". } '+labelFilter+' '+yearFilter+' '+countryFilter+' '+genreFilter+' } GROUP BY ?film ?filmLabel ORDER BY DESC(?date) LIMIT 500';
}
async function fetchRows(q,signal){
 const endpoint='https://query.wikidata.org/sparql?query='+encodeURIComponent(sparql(q))+'&format=json';
 const res=await fetch(endpoint,{headers:{Accept:'application/sparql-results+json'},cache:'no-store',signal});
 if(!res.ok)throw Error('استجابة قاعدة البيانات '+res.status);
 const data=await res.json(),map=new Map();
 for(const r of (data.results?.bindings||[])){
  const uri=r.film?.value;if(!uri)continue;
  const x=map.get(uri)||{id:uri.split('/').pop(),url:uri,title:r.filmLabel?.value||'عمل سينمائي',date:r.date?.value||'',poster:r.poster?.value||'',countries:[],genres:[]};
  for(const [key,val] of [['countries',r.countryLabel?.value],['genres',r.genreLabel?.value]])if(val&&!x[key].includes(val))x[key].push(val);
  if(!x.poster&&r.poster?.value)x.poster=r.poster.value;
  if(!x.date||String(r.date?.value||'')>x.date)x.date=r.date.value;
  map.set(uri,x);
 }
 return [...map.values()].sort((a,b)=>String(b.date).localeCompare(String(a.date)));
}
function filtered(){
 const c=$('shgcCountry')?.value||'',g=$('shgcGenre')?.value||'',y=$('shgcYear')?.value||'';
 return items.filter(x=>(!c||countryRx[c]?.test(x.countries.join(' ')))&&(!g||genreRx[g]?.test(x.genres.join(' ')))&&(!y||(y==='classic'?yearOf(x.date)<1980:yearOf(x.date)===Number(y))));
}
function posterUrl(file){if(!file)return '';const name=String(file).split('/').pop();return 'https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(name)+'?width=480'}
function render(){
 const grid=$('shgcGrid');if(!grid)return;const list=filtered();
 if(!list.length){grid.innerHTML='<div class="shgc-empty">لا توجد نتائج مطابقة ضمن البيانات التي أعادتها قاعدة البيانات. غيّر السنة أو الدولة أو التصنيف، أو جرّب البحث بالعنوان الإنجليزي.</div>';$('shgcMore').hidden=true;return}
 grid.innerHTML=list.slice(0,shown).map(x=>{
  const i=items.indexOf(x),poster=posterUrl(x.poster),y=yearOf(x.date)||'السنة غير متاحة';
  return '<article class="shgc-card">'+(poster?'<img loading="lazy" src="'+esc(poster)+'" alt="ملصق '+esc(x.title)+'" onerror="this.replaceWith(Object.assign(document.createElement(\'div\'),{className:\'shgc-no-poster\',textContent:\'🎬\'}))">':'<div class="shgc-no-poster">🎬</div>')+
  '<div class="shgc-card-body"><h4>'+esc(x.title)+'</h4><p>'+y+' · '+esc(x.countries.slice(0,2).join('، ')||'دولي')+'</p><small>'+esc(x.genres.slice(0,2).join(' · ')||'تصنيف غير متاح')+'</small><button type="button" data-watch="'+i+'">أماكن المشاهدة القانونية</button></div></article>';
 }).join('');
 $('shgcMore').hidden=list.length<=shown;$('shgcMore').textContent='عرض المزيد · '+Math.max(0,list.length-shown)+' عمل';
}
async function load(force){
 if(busy)return;const status=$('shgcStatus');if(!status)return;
 busy=true;const seq=++requestNo,q=$('shgcQuery')?.value.trim()||'',key=CACHE+'_'+kind+'_'+q.toLocaleLowerCase()+'_'+($('shgcYear')?.value||'')+'_'+($('shgcCountry')?.value||'')+'_'+($('shgcGenre')?.value||'');
 $('shgcRetry').hidden=true;
 try{
  const raw=localStorage.getItem(key);if(raw){const saved=JSON.parse(raw);if(Array.isArray(saved.items)){items=saved.items;render();if(Date.now()-saved.at<TTL&&!force){status.textContent='عُرضت بيانات محفوظة من الفهرس العالمي · '+items.length+' عملاً · آخر تحديث '+new Date(saved.at).toLocaleString('ar');busy=false;return}}}
 }catch{}
 status.textContent=q?'جارٍ البحث في فهرس الأفلام العالمي…':'جارٍ تحديث أحدث الأعمال المسجلة عالمياً…';
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),18000);
 try{
  const fresh=await fetchRows(q,controller.signal);if(seq!==requestNo)return;
  if(!fresh.length){status.textContent=items.length?'لم تصل نتائج جديدة؛ نعرض البيانات المحفوظة.':'لم تُرجع قاعدة البيانات نتائج لهذا الطلب. جرّب عنواناً آخر.';$('shgcRetry').hidden=false;return}
  items=fresh;shown=24;try{localStorage.setItem(key,JSON.stringify({at:Date.now(),items}))}catch{}
  render();status.textContent='تم تحميل '+items.length+' عملاً من Wikidata. بيانات تعريفية وروابط مشاهدة رسمية، وليست ملفات بث مباشر.';
 }catch(err){
  if(seq!==requestNo)return;
  status.textContent=items.length?'تعذر تحديث الفهرس الآن؛ نعرض آخر بيانات محفوظة.':'تعذر الاتصال بالفهرس العالمي الآن. تحقق من الإنترنت ثم أعد المحاولة.';
  $('shgcRetry').hidden=false;console.warn('Sharaf Cinema catalogue:',err);
 }finally{clearTimeout(timer);busy=false}
}
let tries=0;const mountTimer=setInterval(()=>{if(mount()||++tries>60)clearInterval(mountTimer)},200);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});
else mount();
})();