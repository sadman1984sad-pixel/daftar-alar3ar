(()=>{'use strict';
const $=id=>document.getElementById(id);
const state={movies:[],series:[],active:'home',view:'home',viewStack:[],listingType:'',loadingMore:false,current:null,cache:new Map(),favorites:load('sharafCinemaV2Favorites',[]),progress:load('sharafCinemaV2Progress',{})};
const API='https://v3-cinemeta.strem.io';
const safe=(v)=>String(v||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function load(k,d){try{return JSON.parse(localStorage.getItem(k)||'null')??d}catch{return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
function status(t){$('scv2Status').textContent=t}
function poster(item){return item.poster||''}
function title(item){return item.name||item.title||'عمل سينمائي'}
function meta(item){return [item.year,item.type==='series'?'مسلسل':'فيلم'].filter(Boolean).join(' · ')}
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
function card(item){
 const box=el('article','scv2-card');box.tabIndex=0;
 const art=el('div','scv2-poster');
 const img=document.createElement('img');img.loading='lazy';img.alt=title(item);img.src=poster(item);img.onerror=()=>{img.remove();art.classList.add('scv2-no-poster');art.append(el('span','',title(item).slice(0,30)))};
 art.append(img);
 if(item.imdbRating)art.append(el('span','scv2-rating','★ '+item.imdbRating));
 const fav=el('button','scv2-fav',state.favorites.some(x=>x.imdb_id===item.imdb_id)?'♥':'♡');fav.type='button';fav.setAttribute('aria-label','إضافة للمفضلة');fav.addEventListener('click',e=>{e.stopPropagation();toggleFav(item);fav.textContent=state.favorites.some(x=>x.imdb_id===item.imdb_id)?'♥':'♡'});
 art.append(fav);box.append(art,el('div','scv2-card-title',title(item)),el('p','scv2-card-meta',meta(item)));
 const open=()=>showDetails(item);box.addEventListener('click',open);box.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}});
 return box;
}
function fillRow(id,items){const node=$(id);node.replaceChildren();items.slice(0,24).forEach(x=>node.append(card(x)));if(!items.length)node.append(el('p','scv2-empty','لا توجد نتائج متاحة حالياً.'))}
function posterFallback(item){return item}
async function catalog(type,skip=0,search=''){
 const url=search?API+'/catalog/'+type+'/top/search='+encodeURIComponent(search)+'.json':API+'/catalog/'+type+'/top/skip='+skip+'.json';
 const res=await fetch(url,{headers:{Accept:'application/json'},cache:'no-store'});if(!res.ok)throw Error('catalog '+res.status);
 const data=await res.json();return (data.metas||[]).map(x=>({...x,type}));
}

const ARCHIVE_QUERY='mediatype:movies AND (licenseurl:*publicdomain* OR licenseurl:*creativecommons.org/licenses/by/* OR licenseurl:*creativecommons.org/licenses/by-sa/*)';
state.archiveItems=[];state.archiveStart=0;state.archiveBusy=false;state.archiveDone=false;
async function loadArchiveShelf(reset=false){
 const host=$('scv2ArchiveShelf'),btn=$('scv2ArchiveMore'),msg=$('scv2ArchiveStatus');
 if(!host||state.archiveBusy||state.archiveDone)return;
 if(reset){state.archiveItems=[];state.archiveStart=0;state.archiveDone=false;host.replaceChildren();}
 state.archiveBusy=true;if(btn){btn.disabled=true;btn.textContent='جارٍ فحص الأفلام…';}
 if(msg)msg.textContent='يُفحص الترخيص المعلن ووجود ملف فيديو قبل عرض الفيلم.';
 try{
  const url='https://archive.org/advancedsearch.php?q='+encodeURIComponent(ARCHIVE_QUERY)+'&fl[]=identifier&fl[]=title&fl[]=year&fl[]=licenseurl&rows=36&start='+state.archiveStart+'&output=json&sort[]=downloads+desc';
  const r=await fetch(url,{cache:'no-store'});if(!r.ok)throw Error('search');
  const docs=(await r.json()).response?.docs||[];state.archiveStart+=docs.length;if(docs.length<36)state.archiveDone=true;
  const seen=new Set(state.archiveItems.map(x=>x.archiveIdentifier));
  const candidates=docs.filter(d=>d.identifier&&!seen.has(d.identifier)&&LICENSE.test(d.licenseurl||''));
  const good=[];
  for(let i=0;i<candidates.length;i+=5){
   const batch=await Promise.all(candidates.slice(i,i+5).map(async d=>{
    try{
     const mr=await fetch('https://archive.org/metadata/'+encodeURIComponent(d.identifier),{cache:'no-store'});if(!mr.ok)return null;
     const md=await mr.json(),lic=md.metadata?.licenseurl||d.licenseurl||'';
     if(!LICENSE.test(lic))return null;
     const files=(md.files||[]).filter(f=>!f.private&&Number(f.size)>0);
     if(!files.some(f=>/\.(mp4|webm|ogv)$/i.test(f.name||'')))return null;
     const name=md.metadata?.title||d.title||'فيلم مفتوح';
     return {archiveIdentifier:d.identifier,archiveLicense:lic,archiveUrl:'https://archive.org/details/'+encodeURIComponent(d.identifier),name,title:name,year:d.year||md.metadata?.year||'',poster:'https://archive.org/services/img/'+encodeURIComponent(d.identifier),type:'movie',description:'فيلم من أرشيف الإنترنت. الترخيص الظاهر هو ما أعلنه رافع الملف.'};
    }catch{return null}
   }));
   good.push(...batch.filter(Boolean));if(good.length>=12)break;
  }
  good.forEach(x=>{if(!seen.has(x.archiveIdentifier)){seen.add(x.archiveIdentifier);state.archiveItems.push(x);host.append(card(x));}});
  if(msg)msg.textContent=state.archiveItems.length?'تم فحص '+state.archiveItems.length+' أفلام والعثور على ملفات فيديو. راجع صفحة المصدر للتأكد من الحقوق.':'لم تجتز أفلام هذه الدفعة الفحص؛ حمّل دفعة أخرى.';
  if(!docs.length)state.archiveDone=true;
 }catch{if(msg)msg.textContent='تعذر الاتصال بأرشيف الأفلام. أعد المحاولة لاحقاً.';}
 finally{state.archiveBusy=false;if(btn){btn.disabled=state.archiveDone;btn.textContent=state.archiveDone?'انتهت النتائج':'تحميل المزيد من الأفلام';}}
}
async function findArchiveLicensed(item){
 const notice=$('scv2AvailabilityStatus');if(notice)notice.textContent='إعادة فحص الترخيص وملفات الفيديو…';
 try{
  const r=await fetch('https://archive.org/metadata/'+encodeURIComponent(item.archiveIdentifier),{cache:'no-store'});if(!r.ok)throw Error('metadata');
  const md=await r.json(),lic=md.metadata?.licenseurl||item.archiveLicense||'';
  if(!LICENSE.test(lic))throw Error('license');
  const files=(md.files||[]).filter(f=>!f.private&&Number(f.size)>0);
  const videos=files.filter(f=>/\.(mp4|webm|ogv)$/i.test(f.name||'')).sort((a,b)=>(Number(b.height)||0)-(Number(a.height)||0));
  if(!videos.length)throw Error('video');
  const variants=[],seen=new Set();
  videos.forEach(f=>{const h=Number(f.height)||0,k=h?String(h):f.name;if(seen.has(k))return;seen.add(k);variants.push({url:archiveFileUrl(item.archiveIdentifier,f.name),label:h?h+'p':(f.format||'فيديو')});});
  const subs=files.filter(f=>/\.vtt$/i.test(f.name||'')).map(f=>({url:archiveFileUrl(item.archiveIdentifier,f.name),label:f.name,language:/ar|ara/i.test(f.name)?'ar':'en',mimeType:'text/vtt'}));
  openPlayer(item,variants[0].url,item.name,variants,subs);
 }catch{if(notice)notice.textContent='هذا المصدر لم يجتز إعادة الفحص أو لا يحتوي على فيديو صالح.';}
}

async function loadHome(){
 status('جارٍ تحميل مكتبة الأفلام والمسلسلات…');
 try{
  const [m,s]=await Promise.all([catalog('movie',0),catalog('series',0)]);
  state.movies=m;state.series=s;
  fillRow('scv2Trending',m.slice(0,18));
  fillRow('scv2Arabic',m.filter(x=>/[\u0600-\u06FF]/.test(title(x))).slice(0,18));
  fillRow('scv2World',m.filter(x=>!/[\u0600-\u06FF]/.test(title(x))).slice(0,18));
  fillRow('scv2Anime',m.filter(x=>(x.genres||[]).some(g=>/animation|anime/i.test(g))).slice(0,18));
  const history=Object.values(state.progress).sort((a,b)=>(b.updated||0)-(a.updated||0)).map(x=>x.item);
  fillRow('scv2Continue',history.filter(Boolean));
  status('تم تحميل فهرس الأفلام. يجري أيضاً فحص رف الأفلام المفتوحة.');loadArchiveShelf(true);
 }catch(e){status('تعذر تحميل فهرس الأفلام حالياً. تحقق من اتصال الإنترنت ثم أعد تحميل القسم.');$('scv2Trending').replaceChildren(el('p','scv2-empty','تعذر الاتصال بمكتبة الأفلام.'));}
}
function setView(which,remember=true){
 if(remember&&state.view!==which)state.viewStack.push({view:state.view,tab:state.active});
 state.view=which;
 ['scv2HomeView','scv2ListingView','scv2DetailView','scv2SearchView'].forEach(id=>$(id).hidden=true);
 if(which==='home')$('scv2HomeView').hidden=false;
 if(which==='listing')$('scv2ListingView').hidden=false;
 if(which==='detail')$('scv2DetailView').hidden=false;
 if(which==='search')$('scv2SearchView').hidden=false;
}
function setTab(tab){
 state.viewStack=[];state.active=tab;document.querySelectorAll('#cinema [data-scv2-tab]').forEach(b=>b.classList.toggle('active',b.dataset.scv2Tab===tab));
 $('scv2Hero').hidden=tab!=='home';$('scv2Status').hidden=tab!=='home';
 if(tab==='home'){setView('home');return}
 let items=[],heading='';
 if(tab==='movies'){items=state.movies;heading='الأفلام'}
 if(tab==='series'){items=state.series;heading='المسلسلات'}
 if(tab==='anime'){items=state.movies.filter(x=>(x.genres||[]).some(g=>/animation|anime/i.test(g)));heading='الأنمي والرسوم المتحركة'}
 if(tab==='documentary'){items=state.movies.filter(x=>(x.genres||[]).some(g=>/documentary/i.test(g)));heading='الأفلام الوثائقية'}
 if(tab==='favorites'){items=state.favorites;heading='مفضلتي'}
 state.listingType=tab==='movies'?'movie':(tab==='series'?'series':'');
 $('scv2ListingTitle').textContent=heading;$('scv2ListingEyebrow').textContent='مكتبة سينما شرف';
 renderListing(items);setView('listing');
}
function renderListing(items){
 const sort=$('scv2Sort').value;let arr=[...items];
 if(sort==='newest')arr.sort((a,b)=>String(b.year||'').localeCompare(String(a.year||'')));
 if(sort==='oldest')arr.sort((a,b)=>String(a.year||'').localeCompare(String(b.year||'')));
 $('scv2ListingGrid').replaceChildren();arr.forEach(x=>$('scv2ListingGrid').append(card(x)));
 if(!arr.length)$('scv2ListingGrid').append(el('p','scv2-empty','لا توجد أعمال في هذا التصنيف بعد.'));
 $('scv2LoadMore').hidden=!state.listingType;
 $('scv2LoadMore').disabled=state.loadingMore;
 $('scv2LoadMore').textContent=state.loadingMore?'جارٍ تحميل المزيد…':'تحميل المزيد من الأفلام';
}
async function loadMore(){
 if(!state.listingType||state.loadingMore)return;
 state.loadingMore=true;
 const type=state.listingType,items=type==='series'?state.series:state.movies;
 const button=$('scv2LoadMore');button.disabled=true;button.textContent='جارٍ تحميل المزيد…';
 let result='more';
 try{
  const next=await catalog(type,items.length);
  const seen=new Set(items.map(x=>x.imdb_id));
  const fresh=next.filter(x=>x.imdb_id&&!seen.has(x.imdb_id));
  items.push(...fresh);
  if(!fresh.length)result='end';
  if(state.listingType===type&&state.view==='listing')renderListing(items);
 }catch{
  result='error';
 }finally{
  state.loadingMore=false;
  if(state.listingType===type&&state.view==='listing'){
   button.disabled=false;
   button.textContent=result==='end'?'لا توجد نتائج إضافية حالياً':result==='error'?'تعذر التحميل — حاول مجدداً':'تحميل المزيد من '+(type==='series'?'المسلسلات':'الأفلام');
  }
 }
}
function toggleFav(item){
 const i=state.favorites.findIndex(x=>x.imdb_id===item.imdb_id);
 if(i>=0)state.favorites.splice(i,1);else state.favorites.unshift(item);
 state.favorites=state.favorites.slice(0,500);save('sharafCinemaV2Favorites',state.favorites);
}
async function showDetails(item){
 state.current=item;setView('detail');$('scv2Details').replaceChildren(el('p','scv2-status','جارٍ تحميل تفاصيل العمل…'));
 try{
  if(item.archiveIdentifier){renderDetails(item);return;}
  let detail=state.cache.get(item.imdb_id);
  if(!detail){const r=await fetch(API+'/meta/'+(item.type||'movie')+'/'+item.imdb_id+'.json');if(!r.ok)throw Error('meta');detail=(await r.json()).meta||item;state.cache.set(item.imdb_id,detail)}
  state.current=detail;renderDetails(detail);
 }catch{renderDetails(item)}
}
function renderDetails(x){
 const root=$('scv2Details');root.replaceChildren();
 const hero=el('div','scv2-detail-hero');const img=document.createElement('img');img.src=poster(x);img.alt=title(x);img.loading='lazy';hero.append(img);
 const copy=el('div');copy.append(el('div','scv2-eyebrow','تفاصيل العمل'),el('h2','',title(x)),el('div','scv2-detail-meta',[x.year,x.runtime,x.imdbRating?'★ '+x.imdbRating:''].filter(Boolean).join(' · ')),el('p','',x.description||'لا يتوفر وصف تفصيلي لهذا العمل في الفهرس حالياً.'));
 const actions=el('div','scv2-detail-actions');const fav=el('button','secondary',state.favorites.some(y=>y.imdb_id===x.imdb_id)?'♥ في المفضلة':'♡ أضف للمفضلة');fav.onclick=()=>{toggleFav(x);fav.textContent=state.favorites.some(y=>y.imdb_id===x.imdb_id)?'♥ في المفضلة':'♡ أضف للمفضلة'};const watch=el('button','','التحقق من توفر المشاهدة');watch.onclick=()=>x.archiveIdentifier?findArchiveLicensed(x):findLicensed(x);actions.append(fav,watch);copy.append(actions);hero.append(copy);root.append(hero);
 const genres=Array.isArray(x.genres)?x.genres.join(' · '):'';if(genres){const g=el('section','scv2-detail-section');g.append(el('h3','','التصنيفات'),el('p','',genres));root.append(g)}
 if(x.cast?.length){const cast=el('section','scv2-detail-section');cast.append(el('h3','','طاقم التمثيل'),el('p','',x.cast.slice(0,12).join(' · ')));root.append(cast)}
 if(x.archiveIdentifier){const a=el('a','scv2-source-link','فتح صفحة الفيلم ومراجعة الترخيص في الأرشيف ↗');a.href=x.archiveUrl;a.target='_blank';a.rel='noopener';root.append(a,el('p','scv2-rights-note','بيانات الترخيص مصدرها الجهة الرافعـة وليست ضماناً قانونياً مستقلاً؛ راجع صفحة العمل وحقوقه.'));}
 const note=el('section','scv2-detail-section');note.append(el('h3','','المشاهدة'));const availability=el('p','','معلومات العمل وصوره لا تعني توفر رابط مشاهدة. تتحقق سينما شرف من وجود نسخة مرخصة قبل تفعيل التشغيل.');availability.id='scv2AvailabilityStatus';note.append(availability);root.append(note);
}
const LICENSE=/creativecommons\.org\/(licenses\/(by|by-sa)\/(2\.0|2\.5|3\.0|4\.0)|publicdomain\/(mark|zero)\/1\.0)/i;
function archiveFileUrl(identifier,name){return 'https://archive.org/download/'+encodeURIComponent(identifier)+'/'+String(name||'').split('/').map(encodeURIComponent).join('/')}
function archiveSubtitleMime(name){
 const ext=String(name||'').split('.').pop().toLowerCase();
 return ext==='srt'?'application/x-subrip':(ext==='ass'||ext==='ssa')?'text/x-ssa':'text/vtt';
}
async function findLicensed(item){
 const panel=$('scv2PlayerPanel');panel.hidden=true;const notice=$('scv2AvailabilityStatus');if(notice)notice.textContent='جارٍ التحقق من وجود نسخة مشاهدة مرخصة تطابق هذا العمل…';
 try{
  const q='mediatype:movies AND title:('+String(title(item)).replace(/[^\w\s\u0600-\u06FF-]/g,' ').trim().slice(0,90)+')';
  const url='https://archive.org/advancedsearch.php?q='+encodeURIComponent(q)+'&fl[]=identifier&fl[]=title&fl[]=year&fl[]=licenseurl&rows=12&page=1&output=json';
  const r=await fetch(url);if(!r.ok)throw Error('archive search');const docs=(await r.json()).response?.docs||[];
  const normalizeTitle=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g,' ').trim();
  const wanted=normalizeTitle(title(item));
  for(const d of docs){
   if(!LICENSE.test(d.licenseurl||''))continue;
   if(normalizeTitle(d.title)!==wanted)continue;
   if(item.year&&d.year&&Math.abs(Number(String(item.year).slice(0,4))-Number(String(d.year).slice(0,4)))>1)continue;
   const mr=await fetch('https://archive.org/metadata/'+encodeURIComponent(d.identifier));if(!mr.ok)continue;const md=await mr.json();
   const allFiles=(md.files||[]).filter(f=>!f.private&&!String(f.name||'').includes('_thumb'));
   const videos=allFiles.filter(f=>/\.(mp4|webm|ogv)$/i.test(f.name||'')&&(Number(f.size)||0)>0);
   if(!videos.length)continue;
   videos.sort((a,b)=>(Number(b.height)||0)-(Number(a.height)||0)||(Number(b.size)||0)-(Number(a.size)||0));
   const variants=[];const seenQuality=new Set();
   for(const f of videos){
    const height=Number(f.height)||0;const key=height?String(height):String(f.name);
    if(seenQuality.has(key))continue;seenQuality.add(key);
    variants.push({url:archiveFileUrl(d.identifier,f.name),label:height?height+'p':(f.format||'نسخة فيديو')});
   }
   const subtitles=allFiles.filter(f=>/\.(srt|vtt|ass|ssa)$/i.test(f.name||'')).map(f=>({
    url:archiveFileUrl(d.identifier,f.name),label:String(f.name).split('/').pop(),language:/ar|arabic|ara/i.test(f.name)?'ar':'en',mimeType:archiveSubtitleMime(f.name)
   }));
   if(!variants.length)continue;
   openPlayer(item,variants[0].url,d.title,variants,subtitles);return;
  }
  if(notice)notice.textContent='لم نعثر على ملف فيديو مرخص يطابق هذا العمل. بقيت معلومات الفيلم متاحة، لكن لا يوجد تشغيل متاح حالياً لهذا العنوان.';
 }catch{if(notice)notice.textContent='تعذر الاتصال بمصادر التحقق الآن. لم نفتح مشغّلاً فارغاً؛ أعد المحاولة لاحقاً.'}
}
function prepareWebSubtitles(subtitles){
 const video=$('scv2Video'),select=$('scv2Subtitle');
 video.querySelectorAll('track[data-scv2-track]').forEach(track=>track.remove());
 select.replaceChildren(new Option('بدون ترجمة',''));
 const playable=(subtitles||[]).filter(s=>s.url&&(/\.vtt(?:$|[?#])/i.test(s.url)||/text\/vtt/i.test(s.mimeType||'')));
 if(!playable.length){select.append(new Option('لا تتوفر ترجمة WebVTT لهذا المصدر',''));return;}
 playable.forEach((s,i)=>{
  const label=(s.language==='ar'?'العربية':s.language==='en'?'الإنجليزية':'ترجمة')+' — '+(s.label||('مسار '+(i+1)));
  select.append(new Option(label,String(i)));
  const track=document.createElement('track');
  track.dataset.scv2Track='1';track.kind='subtitles';track.src=s.url;
  track.srclang=s.language==='ar'?'ar':s.language==='en'?'en':'und';
  track.label=label;video.append(track);
 });
 select.value='';
}
function openPlayer(item,src,label,variants=[],subtitles=[]){
 prepareWebSubtitles(subtitles);
 const panel=$('scv2PlayerPanel');panel.hidden=false;$('scv2PlayerStatus').textContent='تم العثور على ملف مرخص؛ جارٍ تجهيز المشغّل…';
 const notice=$('scv2AvailabilityStatus');if(notice)notice.textContent='تم العثور على مصدر مرخص. إذا لم يبدأ التشغيل فسنظهر سبب الفشل بدلاً من شاشة فارغة.';
 const nativePlayer=window.Capacitor?.Plugins?.SharafCinemaNative;
 const saved=state.progress[item.imdb_id]?.time||0;
 $('scv2PlayerTitle').textContent=label||title(item);
 if(nativePlayer&&typeof nativePlayer.openPlayer==='function'){
  $('scv2PlayerStatus').textContent='جارٍ فتح مشغّل سينما شرف الأصلي…';
  nativePlayer.openPlayer({
   url:src,title:label||title(item),variants:JSON.stringify(variants),subtitles:JSON.stringify(subtitles),
   startPosition:Math.max(0,Math.round(saved*1000))
  }).then(()=>{$('scv2PlayerStatus').textContent='تم فتح المشغّل الأصلي. إذا لم يبدأ الفيلم، تحقق من صلاحية المصدر.'})
    .catch(()=>playInWebView(item,src,label));
  return;
 }
 playInWebView(item,src,label);
}
function playInWebView(item,src,label){
 const video=$('scv2Video');video.pause();video.src=src;video.load();$('scv2PlayerTitle').textContent=label||title(item);$('scv2PlayerStatus').textContent='تم العثور على ملف فيديو من مصدر مفتوح؛ اضغط تشغيل.';video.onloadedmetadata=()=>{const p=state.progress[item.imdb_id];if(p?.time>5&&p.time<video.duration-10)video.currentTime=p.time};video.ontimeupdate=()=>{if(video.duration>0){state.progress[item.imdb_id]={item,time:video.currentTime,updated:Date.now()};save('sharafCinemaV2Progress',state.progress)}};video.onerror=()=>$('scv2PlayerStatus').textContent='تعذر تشغيل الملف في هذا المتصفح.';video.play().catch(()=>{});$('scv2PlayerPanel').scrollIntoView({behavior:'smooth',block:'start'});
}
async function search(){
 const q=$('scv2SearchInput').value.trim();if(!q)return;
 $('scv2SearchTitle').textContent='نتائج البحث عن: '+q;setView('search');$('scv2SearchResults').replaceChildren(el('p','scv2-status','جارٍ البحث…'));
 try{const [m,s]=await Promise.all([catalog('movie',0,q),catalog('series',0,q)]);const items=[...m,...s];$('scv2SearchResults').replaceChildren();items.forEach(x=>$('scv2SearchResults').append(card(x)));if(!items.length)$('scv2SearchResults').append(el('p','scv2-empty','لا توجد نتائج مطابقة.'));}
 catch{$('scv2SearchResults').replaceChildren(el('p','scv2-empty','تعذر تنفيذ البحث حالياً.'))}
}
$('scv2SearchToggle').addEventListener('click',()=>$('scv2Searchbar').classList.toggle('open'));
$('scv2SearchBtn').addEventListener('click',search);$('scv2SearchInput').addEventListener('keydown',e=>{if(e.key==='Enter')search()});
$('scv2HeroExplore').addEventListener('click',()=>setTab('movies'));
document.querySelectorAll('#cinema [data-scv2-tab]').forEach(b=>b.addEventListener('click',()=>setTab(b.dataset.scv2Tab)));
$('scv2Sort').addEventListener('change',()=>{const items=state.active==='favorites'?state.favorites:state.active==='series'?state.series:state.active==='anime'?state.movies.filter(x=>(x.genres||[]).some(g=>/animation|anime/i.test(g))):state.movies;renderListing(items)});
$('scv2LoadMore').addEventListener('click',loadMore);$('scv2ArchiveMore')?.addEventListener('click',()=>loadArchiveShelf(false));
function restorePreviousView(){
 const previous=state.viewStack.pop();
 if(previous){
  state.active=previous.tab;
  document.querySelectorAll('#cinema [data-scv2-tab]').forEach(b=>b.classList.toggle('active',b.dataset.scv2Tab===state.active));
  $('scv2Hero').hidden=state.active!=='home';$('scv2Status').hidden=state.active!=='home';
  setView(previous.view,false);
 }else{setTab('home');return false}
 $('cinema')?.scrollIntoView({behavior:'smooth',block:'start'});
 return true;
}
function closePlayerToDetails(){
 const v=$('scv2Video');v.pause();v.removeAttribute('src');v.load();
 $('scv2PlayerPanel').hidden=true;$('scv2DetailView').hidden=false;
 $('scv2DetailView').scrollIntoView({behavior:'smooth',block:'start'});
}
function backWithinCinema(){
 if(!$('scv2PlayerPanel').hidden){closePlayerToDetails();return true}
 return restorePreviousView();
}
$('scv2Back').addEventListener('click',()=>{restorePreviousView();});
$('scv2ClosePlayer').addEventListener('click',closePlayerToDetails);
$('scv2PlayerLibrary').addEventListener('click',()=>{
 closePlayerToDetails();
 restorePreviousView();
});
const nativeApp=window.Capacitor?.Plugins?.App;
if(nativeApp&&typeof nativeApp.addListener==='function'){
 nativeApp.addListener('backButton',event=>{
  const cinemaActive=$('cinema')?.classList.contains('active');
  if(cinemaActive&&backWithinCinema())return;
  if(event?.canGoBack)window.history.back();
  else if(typeof nativeApp.exitApp==='function')nativeApp.exitApp();
 }).catch?.(()=>{});
}
window.addEventListener('popstate',()=>{
 if($('cinema')?.classList.contains('active'))backWithinCinema();
});
$('scv2Subtitle').addEventListener('change',()=>{
 const selected=$('scv2Subtitle').value;
 $('scv2Video').querySelectorAll('track[data-scv2-track]').forEach((track,index)=>{
  if(track.track)track.track.mode=selected!==''&&Number(selected)===index?'showing':'disabled';
 });
});
$('scv2Fullscreen').addEventListener('click',()=>{const v=$('scv2Video');if(v.requestFullscreen)v.requestFullscreen();else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){const v=$('scv2Video');if(v&&!v.paused&&v.currentTime>0)save('sharafCinemaV2LastPosition',v.currentTime)}});
loadHome();
})();