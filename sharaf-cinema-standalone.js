(()=>{'use strict';
const API='https://v3-cinemeta.strem.io',STORE='sharafCinemaStandalone';
const GENRE_AR={Action:'أكشن',Adventure:'مغامرة',Animation:'رسوم متحركة',Biography:'سيرة ذاتية',Comedy:'كوميديا',Crime:'جريمة',Documentary:'وثائقي',Drama:'دراما',Family:'عائلي',Fantasy:'فانتازيا',History:'تاريخي',Horror:'رعب',Music:'موسيقي',Mystery:'غموض',Romance:'رومانسية','Sci-Fi':'خيال علمي','Science Fiction':'خيال علمي',Sport:'رياضي',Thriller:'إثارة',War:'حربي',Western:'ويسترن'};
const genreLabel=value=>GENRE_AR[value]||value;
const $=s=>document.querySelector(s),grid=$('#sc-grid'),status=$('#sc-status'),detail=$('#sc-detail');
const state={all:[],playable:new Map(),kind:'movie',genre:'',query:'',busy:false,favorites:readFav()};
function readFav(){try{return JSON.parse(localStorage.getItem(STORE+':favorites')||'[]')}catch{return []}}
function saveFav(){try{localStorage.setItem(STORE+':favorites',JSON.stringify(state.favorites))}catch{}}
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
function safeImage(x){const u=x?.poster||x?.background||'';try{return new URL(u).protocol==='https:'?u:''}catch{return ''}}
function label(x){return x.name||x.title||'عنوان غير معروف'}
function titleKey(s){return String(s||'').normalize('NFKC').toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()}
function setStatus(t){status.textContent=t}
function candidateFor(x){return state.playable.get(x.imdb_id)||state.playable.get(titleKey(label(x)))||null}
function isPlayable(x){const c=candidateFor(x);return !!c&&c.rightsVerified===true&&c.transportVerified===true&&c.playbackVerified===true}
function isCandidate(x){const c=candidateFor(x);return !!c&&c.rightsVerified===true&&c.transportVerified===true&&typeof c.streamUrl==='string'}
function makeCard(x){const b=el('button','sc-card');b.type='button';b.setAttribute('aria-label','تفاصيل '+label(x));const img=el('img','sc-poster');img.loading='lazy';img.alt='ملصق '+label(x);let src=safeImage(x);if(!src&&x.archiveIdentifier)src='https://archive.org/services/img/'+encodeURIComponent(x.archiveIdentifier);if(src){img.src=src;img.onerror=()=>{img.replaceWith(el('div','sc-poster sc-poster-fallback','SC'))}}else img.replaceWith(el('div','sc-poster sc-poster-fallback','SC'));const title=el('b','',label(x));const meta=el('small','',[x.year,(x.genres||[]).slice(0,2).join(' · ')].filter(Boolean).join(' · ')||'تفاصيل إضافية عند فتح البطاقة');const flag=el('small','sc-info-flag',isPlayable(x)?'▶ اجتاز اختبار التشغيل':isCandidate(x)?'◉ رابط متاح للتجربة':'معلومات الفيلم');b.append(img,title,meta,flag);b.addEventListener('click',()=>loadDetails(x));return b}
function filtered(){const q=state.query.toLocaleLowerCase();return state.all.filter(x=>(state.kind==='all'||state.kind==='favorites'?true:x.type===state.kind)&&(state.kind!=='favorites'||state.favorites.includes(x.imdb_id))&&(!state.genre||(x.genres||[]).some(g=>g===state.genre))&&(!q||label(x).toLocaleLowerCase().includes(q)))}
function render(){grid.replaceChildren();const items=filtered();items.slice(0,90).forEach(x=>grid.append(makeCard(x)));const playableCount=items.filter(isPlayable).length;const candidateCount=items.filter(isCandidate).length;const seriesCount=state.all.filter(x=>x.type==='series').length;setStatus(items.length+' عنواناً في العرض · '+candidateCount+' رابط M3U قابل للتجربة · '+playableCount+' اجتاز فحص Chromium · '+seriesCount+' مسلسلاً.');if(!items.length)grid.append(el('div','sc-empty','لا توجد نتائج مطابقة. جرّب اسماً آخر أو غيّر التصنيف.'))}
let activeHls=null;
let hlsLoader=null;
function loadHls(){
 if(window.Hls)return Promise.resolve(window.Hls);
 if(hlsLoader)return hlsLoader;
 hlsLoader=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src='https://cdn.jsdelivr.net/npm/hls.js@1.5.20/dist/hls.min.js';script.async=true;
  script.onload=()=>window.Hls?resolve(window.Hls):reject(Error('تعذر تهيئة محرك HLS'));
  script.onerror=()=>reject(Error('تعذر تحميل محرك HLS'));document.head.append(script);
 });
 return hlsLoader;
}
async function playMovie(x){
 const video=$('#sc-video'),frame=$('#sc-embed'),note=$('#sc-player-status'),info=$('#sc-source-info');
 const prior=$('#sc-archive-fallback');if(prior)prior.remove();
 if(!x||x.rightsVerified!==true||x.transportVerified!==true){note.textContent='لا يتوفر لهذا العنوان رابط مباشر تم التحقق من حقوقه وصحته.';return}
 if(!x.streamUrl||!x.streamUrl.startsWith('https://')){note.textContent='رابط المصدر غير آمن أو غير صالح.';return}
 if(activeHls){try{activeHls.destroy()}catch{}activeHls=null}
 video.pause();video.onerror=null;video.removeAttribute('src');video.load();frame.hidden=true;frame.removeAttribute('src');
 info.hidden=false;info.textContent='المصدر: '+(x.sourceName||'مصدر موثق')+' · الحقوق: '+(x.licenseName||'تم التحقق منها');
 note.textContent='جارٍ تجهيز '+label(x);
 let fallbackUsed=false;
 const useArchiveFallback=()=>{
  if(fallbackUsed||!x.archiveIdentifier)return;fallbackUsed=true;video.pause();video.hidden=true;video.removeAttribute('src');
  frame.hidden=true;frame.removeAttribute('src');const link=el('a','sc-action-btn','فتح الفيلم على Internet Archive ↗');
  link.id='sc-archive-fallback';link.href='https://archive.org/details/'+encodeURIComponent(x.archiveIdentifier);
  link.target='_blank';link.rel='noopener noreferrer';$('#sc-player').append(link);note.textContent='لم يعمل الملف داخل مشغّل الهاتف؛ يمكنك فتح صفحة المصدر الأصلية.';
 };
 const fail=e=>{if(activeHls){try{activeHls.destroy()}catch{}activeHls=null}if(x.archiveIdentifier)useArchiveFallback();else note.textContent='تعذر تشغيل هذا المصدر على الجهاز: '+(e?.message||'خطأ في الوسائط')+'. جرّب نسخة أخرى.'};
 video.onerror=()=>fail(video.error);video.hidden=false;
 const ext=new URL(x.streamUrl).pathname.toLowerCase().split('.').pop();
 try{
  if(ext==='m3u8'){
   if(video.canPlayType('application/vnd.apple.mpegurl')){video.src=x.streamUrl;video.load()}
   else{
    const Hls=await loadHls();if(!Hls.isSupported())throw Error('الجهاز لا يدعم HLS.js');
    const h=new Hls({enableWorker:false,lowLatencyMode:false,backBufferLength:60,capLevelToPlayerSize:true});activeHls=h;
    h.on(Hls.Events.ERROR,(_,data)=>{if(data.fatal)fail(Error('HLS '+data.details))});
    h.on(Hls.Events.MANIFEST_PARSED,()=>{if(activeHls===h)video.play().catch(()=>{note.textContent='تم تجهيز البث؛ اضغط زر التشغيل داخل الفيديو.'})});
    h.loadSource(x.streamUrl);h.attachMedia(video);
   }
  }else{video.src=x.streamUrl;video.load();video.play().catch(()=>{note.textContent='اضغط زر التشغيل داخل الفيديو.'})}
 }catch(e){fail(e);return}
 $('#sc-player').scrollIntoView({behavior:'smooth',block:'start'});
 let advanced=false;const timer=setTimeout(()=>{if(!advanced&&video.currentTime<0.5){if(x.archiveIdentifier)useArchiveFallback();else note.textContent='لم يبدأ وصول الفيديو بعد. قد يكون المصدر محجوباً أو متوقفاً على جهازك.'}},16000);
 const onProgress=()=>{if(video.currentTime>=0.5){advanced=true;clearTimeout(timer);note.textContent='الفيديو يعمل داخل مشغّل سينما شرف.'}};
 video.addEventListener('timeupdate',onProgress);video.addEventListener('playing',()=>{note.textContent='بدأ تشغيل '+label(x)},{once:true});
}
function showDetails(x){detail.replaceChildren();detail.hidden=false;const head=el('div','sc-detail-head');const image=el('img','sc-detail-poster');image.alt='ملصق '+label(x);const src=safeImage(x);if(src){image.src=src;image.onerror=()=>image.replaceWith(el('div','sc-detail-poster sc-poster-fallback','SC'))}else image.replaceWith(el('div','sc-detail-poster sc-poster-fallback','SC'));const body=el('div','sc-detail-copy');body.append(el('span','sc-eyebrow',x.type==='series'?'مسلسل':'فيلم'),el('h3','',label(x)),el('p','sc-detail-description',x.description||'لا يتوفر وصف لهذا العمل حالياً.'));const chips=el('div','sc-detail-chips');[x.year,x.runtime,x.country,x.ageRating,...(x.genres||[]).map(genreLabel)].filter(Boolean).forEach(v=>chips.append(el('span','sc-chip',String(v))));body.append(chips);const cast=(x.cast||[]).slice(0,12);if(x.director?.length)body.append(el('p','sc-credit','إخراج: '+x.director.join('، ')));if(cast.length)body.append(el('p','sc-credit','التمثيل: '+cast.join('، ')));const candidate=candidateFor(x);const playable=isPlayable(x);const note=el('p','sc-rights-note',playable?'حالة المشاهدة: اجتاز فحص الحقوق والتشغيل في Chromium.':candidate?'حالة المشاهدة: رابط من قائمة M3U اجتاز فحص الحقوق وصحة الملف، لكنه لم يخضع لاختبار تشغيل مسبق؛ جرّبه على جهازك.':'حالة المشاهدة: معلومات الفيلم فقط؛ لا يتوفر رابط من قوائم M3U الحالية.');const actions=el('div','sc-detail-actions');const fav=el('button','sc-action-btn',state.favorites.includes(x.imdb_id)?'♥ إزالة من المفضلة':'♡ أضف للمفضلة');fav.type='button';fav.onclick=()=>{state.favorites=state.favorites.includes(x.imdb_id)?state.favorites.filter(v=>v!==x.imdb_id):[...state.favorites,x.imdb_id];saveFav();fav.textContent=state.favorites.includes(x.imdb_id)?'♥ إزالة من المفضلة':'♡ أضف للمفضلة'};const close=el('button','sc-action-btn secondary','إغلاق التفاصيل');close.type='button';close.onclick=()=>{detail.hidden=true};if(candidate){const play=el('button','sc-action-btn',playable?'▶ شاهد الآن':'▷ جرّب تشغيل الرابط');play.type='button';play.onclick=()=>playMovie(candidate);actions.append(play)}actions.append(fav,close);body.append(note,actions);head.append(image,body);detail.append(head);detail.scrollIntoView({behavior:'smooth',block:'start'})}
async function loadDetails(x){setStatus('جارٍ تحميل التفاصيل…');try{const type=x.type==='series'?'series':'movie';const r=await fetch(API+'/meta/'+type+'/'+encodeURIComponent(x.imdb_id)+'.json',{headers:{accept:'application/json'}});if(!r.ok)throw Error('HTTP '+r.status);const d=await r.json();showDetails(d.meta||x)}catch{showDetails(x);setStatus('تعذر تحميل التفاصيل الإضافية؛ نعرض البيانات الأساسية المتاحة.')}}
async function fetchTop(type){const r=await fetch(API+'/catalog/'+type+'/top.json',{headers:{accept:'application/json'}});if(!r.ok)throw Error(type+' catalog HTTP '+r.status);return r.json()}
function refreshGenres(){const sel=$('#sc-genre'),keep=state.genre;const genres=[...new Set(state.all.flatMap(x=>x.genres||[]).filter(Boolean))].sort();sel.replaceChildren(new Option('كل الأنواع',''));genres.forEach(g=>sel.add(new Option(g,g)));sel.value=genres.includes(keep)?keep:'';state.genre=sel.value}
async function loadPlayable(){
 try{
  const [candidateResponse,proofResponse]=await Promise.all([
   fetch('./cinema/standalone-candidates.json',{cache:'no-store'}),
   fetch('./cinema/standalone-playable.json',{cache:'no-store'}).catch(()=>null)
  ]);
  if(!candidateResponse.ok)throw Error('HTTP '+candidateResponse.status);
  const data=await candidateResponse.json(),proof=proofResponse?.ok?await proofResponse.json():{items:[]};
  const verified=new Map((proof.items||[]).filter(x=>x.playbackVerified===true).map(x=>[x.streamUrl,x]));
  for(const x of (data.items||[])){
   if(x.rightsVerified!==true||x.transportVerified!==true||typeof x.streamUrl!=='string'||!x.streamUrl.startsWith('https://'))continue;
   const item={...x,...(verified.get(x.streamUrl)||{}),playbackVerified:!!verified.get(x.streamUrl)},key=titleKey(item.title);
   const previous=state.playable.get(key);if(!previous||(!previous.playbackVerified&&item.playbackVerified))state.playable.set(key,item);
   if(item.imdb_id){const byId=state.playable.get(item.imdb_id);if(!byId||(!byId.playbackVerified&&item.playbackVerified))state.playable.set(item.imdb_id,item)}
   const existing=state.all.find(m=>titleKey(label(m))===key);
   const genres=[...(Array.isArray(item.genres)?item.genres:[]),...(item.group?[item.group]:[])].filter(Boolean);
   if(existing){existing.genres=[...new Set([...(existing.genres||[]),...genres])];if(!existing.poster&&item.poster)existing.poster=item.poster;if(item.archiveIdentifier)existing.archiveIdentifier=item.archiveIdentifier}
   else state.all.push({imdb_id:item.imdb_id||'m3u-'+key,title:item.title,name:item.title,type:item.kind==='series'?'series':'movie',year:item.year||'',genres:[...new Set(genres.length?genres:['M3U'])],poster:item.poster||archivePoster(item.streamUrl),archiveIdentifier:item.archiveIdentifier||'',description:'عنصر مستورد من '+(item.sourceName||'قائمة محتوى')+'. حالة الحقوق وصحة الملف منفصلة عن اختبار التشغيل الفعلي.',sourcePage:item.sourcePage||''});
  }
 }catch(e){console.warn('M3U candidate catalogue unavailable',e)}
}
function archivePoster(url){try{const u=new URL(url);if(u.hostname==='archive.org'){const id=u.pathname.split('/')[2];if(id)return 'https://archive.org/services/img/'+encodeURIComponent(id)}}catch{}return ''}
async function loadM3USources(){const status=$('#sc-m3u-status'),list=$('#sc-m3u-list');status.textContent='جارٍ قراءة حالة مصادر M3U ونتيجة آخر فحص تشغيل…';list.replaceChildren(el('li','','جارٍ قراءة سجل المصادر…'));try{const r=await fetch('./cinema/m3u-sources.json',{cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);const d=await r.json();status.textContent=d.statusText||'قوائم M3U مسجلة للتحديث الدوري.';try{const cr=await fetch('./cinema/standalone-candidates.json',{cache:'no-store'});if(cr.ok){const cd=await cr.json();const stats=cd.feedStats||[];status.textContent='آخر تحديث للقوائم: '+new Date(cd.generatedAt).toLocaleString('ar')+' · '+(cd.items||[]).length+' رابطاً مرشحاً من قوائم M3U. '+stats.map(x=>x.feed+': '+x.accepted+'/'+x.parsed+' (HTTP '+(x.status||'خطأ')+')').join(' | ')}}catch{}list.replaceChildren();(d.sources||[]).forEach(s=>{const li=el('li','');const a=el('a','',s.name);a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';li.append(a,el('small','',s.note||''));list.append(li)});try{const q=await fetch('./cinema/standalone-playback-report.json',{cache:'no-store'});if(q.ok){const report=await q.json();status.textContent='آخر فحص: '+new Date(report.generatedAt).toLocaleString('ar')+' · اجتاز التشغيل '+report.passed+' من '+report.tested+' رابطاً · الأفلام والحلقات المعتمدة: '+(state.playable.size)+' · التحديث الآلي اليومي مُعدّ بعد تفعيل سير العمل على الفرع الرئيسي.'}}catch{}}catch{status.textContent='تعذر جلب سجل المصادر أو تقرير الفحص حالياً. لا نعرض روابط غير مختبرة على أنها تعمل.';list.replaceChildren()}}
async function load(){if(state.busy)return;state.busy=true;setStatus('جارٍ الاتصال بفهرس الأفلام والمسلسلات…');grid.replaceChildren(el('div','sc-loading','جارٍ تحميل المكتبة…'));try{const [m,s]=await Promise.all([fetchTop('movie'),fetchTop('series')]);const map=new Map();[...(m.metas||[]).map(x=>({...x,type:'movie',genres:(x.genres||[]).map(genreLabel)})),...(s.metas||[]).map(x=>({...x,type:'series',genres:(x.genres||[]).map(genreLabel)}))].filter(x=>x.imdb_id&&label(x)).forEach(x=>map.set(x.imdb_id,x));state.all=[...map.values()];await loadPlayable();refreshGenres();render();}catch(e){grid.replaceChildren();const msg=el('div','sc-empty','لم نتمكن من الوصول إلى فهرس الأفلام الآن. تحقق من الاتصال ثم أعد المحاولة.');const retry=el('button','sc-action-btn','إعادة المحاولة');retry.onclick=load;msg.append(retry);grid.append(msg);setStatus('تعذر تحميل الفهرس.')}finally{state.busy=false}}
async function search(){const q=$('#sc-query').value.trim();state.query=q;if(!q){render();return}setStatus('جارٍ البحث عن «'+q+'»…');try{const r=await fetch(API+'/catalog/movie/top/search='+encodeURIComponent(q)+'.json',{headers:{accept:'application/json'}});if(!r.ok)throw Error('HTTP '+r.status);const d=await r.json();const results=(d.metas||[]).filter(x=>x.imdb_id).map(x=>({...x,type:'movie',genres:(x.genres||[]).map(genreLabel)}));const existing=new Map(state.all.map(x=>[x.imdb_id,x]));results.forEach(x=>existing.set(x.imdb_id,x));state.all=[...existing.values()];state.kind='all';document.querySelectorAll('[data-kind]').forEach(b=>b.classList.toggle('active',b.dataset.kind==='all'));render();}catch{render();setStatus('تعذر البحث المباشر؛ نعرض المطابقات الموجودة في الفهرس المحلي.')}}
$('#sc-video').addEventListener('error',()=>{$('#sc-player-status').textContent='تعذر تحميل هذا المصدر على جهازك أو أن الرابط لم يعد متاحاً. جرّب فيلماً آخر.';});
$('#sc-video').addEventListener('playing',()=>{$('#sc-player-status').textContent='الفيلم يعمل الآن.'});
$('#sc-video').addEventListener('waiting',()=>{$('#sc-player-status').textContent='جارٍ تحميل الفيديو…'});
$('#sc-search').addEventListener('submit',e=>{e.preventDefault();search()});
$('#sc-query').addEventListener('input',()=>{state.query=$('#sc-query').value.trim();render()});
document.querySelectorAll('[data-kind]').forEach(b=>b.addEventListener('click',()=>{state.kind=b.dataset.kind;document.querySelectorAll('[data-kind]').forEach(x=>x.classList.toggle('active',x===b));render()}));
$('#sc-genre').addEventListener('change',e=>{state.genre=e.target.value;render()});
load();
loadM3USources();
})();