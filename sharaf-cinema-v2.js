(()=>{'use strict';
const $=id=>document.getElementById(id);
const state={movies:[],topCount:0,series:[],collections:{},active:'home',view:'home',viewStack:[],listingType:'',listingGenre:'',loadingMore:false,listingMessage:'',offsets:{},hasMore:{},current:null,cache:new Map(),favorites:load('sharafCinemaV2Favorites',[]),progress:load('sharafCinemaV2Progress',{}),archiveItems:[],archiveStart:0,archiveBusy:false,archiveDone:false,userSources:load('sharafCinemaV2Sources',{}),playerEngine:null};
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
 if(item.archiveIdentifier)art.append(el('span','scv2-licensed-badge','ملف مرخّص متاح'));
 if(item.imdbRating)art.append(el('span','scv2-rating','★ '+item.imdbRating));
 const fav=el('button','scv2-fav',state.favorites.some(x=>x.imdb_id===item.imdb_id)?'♥':'♡');fav.type='button';fav.setAttribute('aria-label','إضافة للمفضلة');fav.addEventListener('click',e=>{e.stopPropagation();toggleFav(item);fav.textContent=state.favorites.some(x=>x.imdb_id===item.imdb_id)?'♥':'♡'});
 art.append(fav);box.append(art,el('div','scv2-card-title',title(item)),el('p','scv2-card-meta',meta(item)));
 const open=()=>showDetails(item);box.addEventListener('click',open);box.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}});
 return box;
}
function fillRow(id,items){const node=$(id);node.replaceChildren();items.slice(0,24).forEach(x=>node.append(card(x)));if(!items.length)node.append(el('p','scv2-empty','لا توجد نتائج متاحة حالياً.'))}
function posterFallback(item){return item}
async function catalog(type,skip=0,search='',genre='',catalogId='top'){
 const parts=[];if(genre)parts.push('genre='+encodeURIComponent(genre));if(search)parts.push('search='+encodeURIComponent(search));if(skip>0)parts.push('skip='+skip);
 const url=API+'/catalog/'+type+'/'+catalogId+(parts.length?'/'+parts.join('/'):'')+'.json';
 const res=await fetch(url,{headers:{Accept:'application/json'},cache:'no-store'});if(!res.ok)throw Error('catalog '+res.status);
 const data=await res.json();return (data.metas||[]).map(x=>({...x,type}));
}
function saveCatalogSnapshot(){try{const snapshot={at:Date.now(),topCount:state.topCount||0,movies:state.movies.slice(0,180),collections:Object.fromEntries(Object.entries(state.collections).map(([k,v])=>[k,(v||[]).slice(0,60)]))};localStorage.setItem('sharafCinemaV2CatalogCache',JSON.stringify(snapshot))}catch(e){}}
function restoreCatalogSnapshot(){try{const snapshot=JSON.parse(localStorage.getItem('sharafCinemaV2CatalogCache')||'null');if(!snapshot||!Array.isArray(snapshot.movies))return false;state.movies=snapshot.movies;state.topCount=Number(snapshot.topCount)||state.movies.length;state.collections=snapshot.collections||{};state.offsets['movie:top']=state.topCount;state.hasMore['movie:top']=false;Object.keys(state.collections).forEach(g=>{const k='movie:'+g;state.offsets[k]=(state.collections[g]||[]).length;state.hasMore[k]=false});const m=state.movies,genres=['Action','Comedy','Drama','Thriller','Family','Horror','Sci-Fi','Documentary','Animation'];fillRow('scv2Trending',m.slice(0,18));const arabicCountries=/egypt|syria|lebanon|saudi|iraq|jordan|morocco|tunisia|algeria|uae|united arab|kuwait|qatar|bahrain|oman|palestine|yemen|libya/i;fillRow('scv2Arabic',m.filter(x=>/[\u0600-\u06FF]/.test(title(x))||arabicCountries.test(String(x.country||''))).slice(0,18));fillRow('scv2World',m.filter(x=>!(/[\u0600-\u06FF]/.test(title(x))||arabicCountries.test(String(x.country||'')))).slice(0,18));fillRow('scv2Anime',(state.collections.Animation||[]).slice(0,18));genres.forEach(g=>fillRow('scv2Genre'+g.replace(/[^A-Za-z]/g,''),(state.collections[g]||[]).slice(0,18)));const history=Object.values(state.progress).sort((a,b)=>(b.updated||0)-(a.updated||0)).map(x=>x.item);fillRow('scv2Continue',history.filter(Boolean));status('عُرضت آخر مكتبة محفوظة على هذا الجهاز دون اتصال. قد تتطلب تفاصيل الفيلم والتحقق من المشاهدة اتصالاً بالإنترنت.');return true}catch(e){return false}}
async function loadHome(){
 status('جارٍ تحميل مكتبة الأفلام وتصنيفاتها…');
 const genres=['Action','Comedy','Drama','Thriller','Family','Horror','Sci-Fi','Documentary','Animation'];
 try{
  const results=await Promise.allSettled([catalog('movie',0),...genres.map(g=>catalog('movie',0,'',g))]);
  const top=results[0].status==='fulfilled'?results[0].value:[];state.topCount=top.length;state.collections=Object.fromEntries(genres.map((g,i)=>[g,results[i+1].status==='fulfilled'?results[i+1].value:[]]));
  const merged=new Map();[top,...genres.map(g=>state.collections[g])].flat().forEach(item=>{if(item?.imdb_id&&!merged.has(item.imdb_id))merged.set(item.imdb_id,item)});state.movies=[...merged.values()];
  state.offsets['movie:top']=top.length;state.hasMore['movie:top']=top.length>0;genres.forEach(g=>{const k='movie:'+g;state.offsets[k]=state.collections[g].length;state.hasMore[k]=state.collections[g].length>0});
  if(!state.movies.length)throw Error('catalog unavailable');
  fillRow('scv2Trending',state.movies.slice(0,24));
  const arabicCountries=/egypt|syria|lebanon|saudi|iraq|jordan|morocco|tunisia|algeria|uae|united arab|kuwait|qatar|bahrain|oman|palestine|yemen|libya/i;
  fillRow('scv2Arabic',state.movies.filter(x=>/[\u0600-\u06FF]/.test(title(x))||arabicCountries.test(String(x.country||''))).slice(0,24));
  fillRow('scv2World',state.movies.filter(x=>!(/[\u0600-\u06FF]/.test(title(x))||arabicCountries.test(String(x.country||'')))).slice(0,24));
  fillRow('scv2Anime',state.collections.Animation.slice(0,24));
  genres.forEach(g=>fillRow('scv2Genre'+g.replace(/[^A-Za-z]/g,''),state.collections[g].slice(0,24)));
  const history=Object.values(state.progress).sort((a,b)=>(b.updated||0)-(a.updated||0)).map(x=>x.item);
  fillRow('scv2Continue',history.filter(Boolean));
  saveCatalogSnapshot();status('تم تحميل '+state.movies.length+' سجلاً تعريفياً للأفلام من الفهرس العام والتصنيفات. هذه ليست أفلاماً قابلة للمشاهدة تلقائياً؛ التشغيل يتطلب ملف فيديو مستقلاً ومصرحاً به.');loadArchiveShelf(true);
 }catch(e){if(!restoreCatalogSnapshot()){status('تعذر تحميل فهرس الأفلام حالياً. تحقق من اتصال الإنترنت ثم أعد تحميل القسم.');$('scv2Trending').replaceChildren(el('p','scv2-empty','تعذر الاتصال بمكتبة الأفلام.'));}loadArchiveShelf(true);}
}
function setView(which,remember=true){
 if(remember&&state.view!==which)state.viewStack.push({view:state.view,tab:state.active});
 state.view=which;
 if(which!=='detail')$('scv2PlayerPanel').hidden=true;
 ['scv2HomeView','scv2ListingView','scv2DetailView','scv2SearchView'].forEach(id=>$(id).hidden=true);
 if(which==='home')$('scv2HomeView').hidden=false;
 if(which==='listing')$('scv2ListingView').hidden=false;
 if(which==='detail')$('scv2DetailView').hidden=false;
 if(which==='search')$('scv2SearchView').hidden=false;
}
function setTab(tab){
 state.viewStack=[];state.active=tab;state.listingMessage='';document.querySelectorAll('#cinema [data-scv2-tab]').forEach(b=>b.classList.toggle('active',b.dataset.scv2Tab===tab));
 $('scv2Hero').hidden=tab!=='home';$('scv2Status').hidden=tab!=='home';
 if(tab==='home'){setView('home',false);return}
 let items=[],heading='';
 state.listingGenre='';
 if(tab.startsWith('genre:')){state.listingGenre=tab.slice(6);items=state.collections[state.listingGenre]||[];heading='أفلام '+state.listingGenre;}
 if(tab==='movies'){items=state.movies;heading='الأفلام'}
 if(tab==='series'){items=state.series;heading='المسلسلات'}
 if(tab==='anime'){state.listingGenre='Animation';items=state.collections.Animation||[];heading='الأنمي والرسوم المتحركة'}
 if(tab==='documentary'){state.listingGenre='Documentary';items=state.collections.Documentary||[];heading='الأفلام الوثائقية'}
 if(tab==='favorites'){items=state.favorites;heading='مفضلتي'}
 state.listingType=(tab==='movies'||tab.startsWith('genre:')||tab==='anime'||tab==='documentary')?'movie':(tab==='series'?'series':'');
 $('scv2ListingTitle').textContent=heading;$('scv2ListingEyebrow').textContent='مكتبة سينما شرف';
 renderListing(items);setView('listing',false);
}
function listingPageKey(){return state.listingType+':'+(state.listingGenre||'top')}
function renderListing(items){
 const sort=$('scv2Sort').value;let arr=[...items];
 if(sort==='newest')arr.sort((a,b)=>String(b.year||'').localeCompare(String(a.year||'')));
 if(sort==='oldest')arr.sort((a,b)=>String(a.year||'').localeCompare(String(b.year||'')));
 $('scv2ListingGrid').replaceChildren();arr.forEach(x=>$('scv2ListingGrid').append(card(x)));
 if(!arr.length)$('scv2ListingGrid').append(el('p','scv2-empty','لا توجد أعمال في هذا التصنيف بعد.'));
 const key=state.listingType?listingPageKey():'';
 const more=$('scv2LoadMore');
 more.hidden=!state.listingType||(!state.hasMore[key]&&!state.listingMessage);
 more.disabled=state.loadingMore||!state.hasMore[key];
 more.textContent=state.loadingMore?'جارٍ تحميل المزيد…':(state.listingMessage||('تحميل المزيد من '+(state.listingType==='series'?'المسلسلات':'الأفلام')));
}
async function loadMore(){
 if(!state.listingType||state.loadingMore)return;
 const type=state.listingType,key=listingPageKey();
 if(!state.hasMore[key])return;
 state.loadingMore=true;state.listingMessage='';
 const items=state.listingGenre?(state.collections[state.listingGenre]||[]):(type==='series'?state.series:state.movies);
 const button=$('scv2LoadMore');button.disabled=true;button.textContent='جارٍ تحميل المزيد…';
 try{
  const next=await catalog(type,state.offsets[key]??items.length,'',state.listingGenre);
  state.offsets[key]=(state.offsets[key]??items.length)+next.length;
  const seen=new Set(items.map(x=>x.imdb_id));
  const fresh=next.filter(x=>x.imdb_id&&!seen.has(x.imdb_id));
  items.push(...fresh);
  if(!next.length)state.hasMore[key]=false;
  else if(!fresh.length)state.listingMessage='لم تصل نتائج جديدة في هذه الدفعة؛ اضغط للمتابعة.';
 }catch{
  state.listingMessage='تعذر التحميل — اضغط للمحاولة مجدداً';
 }finally{
  state.loadingMore=false;renderListing(items);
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
  if(item.archiveIdentifier){state.current=item;renderDetails(item);return;}
  let detail=state.cache.get(item.imdb_id);
  if(!detail){const r=await fetch(API+'/meta/'+(item.type||'movie')+'/'+item.imdb_id+'.json');if(!r.ok)throw Error('meta');detail=(await r.json()).meta||item;state.cache.set(item.imdb_id,detail)}
  state.current=detail;renderDetails(detail);
 }catch{renderDetails(item)}
}
function movieKey(x){return String(x.imdb_id||x.id||title(x)).trim()}
function renderDetails(x){
 const root=$('scv2Details');root.replaceChildren();
 const playerPanel=$('scv2PlayerPanel'),video=$('scv2Video'),placeholder=$('scv2PlayerPlaceholder');
 if(state.playerEngine?.destroy)try{state.playerEngine.destroy()}catch{}state.playerEngine=null;
 playerPanel.hidden=false;video.pause();video.removeAttribute('src');video.controls=false;video.hidden=true;video.poster=poster(x);video.load();placeholder.hidden=false;
 placeholder.textContent='اختر مصدراً موثوقاً للمشاهدة أو أضف رابط فيديو تملك حق استخدامه.';
 $('scv2PlayerTitle').textContent=title(x);$('scv2PlayerStatus').textContent='مشغّل سينما شرف جاهز.';
 const hero=el('div','scv2-detail-hero'),img=document.createElement('img');img.src=poster(x);img.alt=title(x);img.loading='lazy';hero.append(img);
 const copy=el('div');copy.append(el('div','scv2-eyebrow','تفاصيل العمل'),el('h2','',title(x)),el('div','scv2-detail-meta',[x.year,x.runtime,x.imdbRating?'★ '+x.imdbRating:''].filter(Boolean).join(' · ')),el('p','',x.description||'لا يتوفر وصف تفصيلي لهذا العمل في الفهرس حالياً.'));
 const actions=el('div','scv2-detail-actions'),fav=el('button','secondary',state.favorites.some(y=>y.imdb_id===x.imdb_id)?'♥ في المفضلة':'♡ أضف للمفضلة');
 fav.onclick=()=>{toggleFav(x);fav.textContent=state.favorites.some(y=>y.imdb_id===x.imdb_id)?'♥ في المفضلة':'♡ أضف للمفضلة'};
 const watch=el('button','','فحص المصادر المجانية المرخّصة');watch.onclick=()=>x.archiveIdentifier?findArchiveLicensed(x):findLicensed(x);
 actions.append(fav,watch);copy.append(actions);hero.append(copy);root.append(hero);
 if(x.archiveIdentifier){const a=el('a','scv2-source-link','فتح صفحة الفيلم ومراجعة الترخيص في الأرشيف ↗');a.href=x.archiveUrl;a.target='_blank';a.rel='noopener';root.append(a,el('p','scv2-rights-note','تحقق من شروط الترخيص في صفحة المصدر قبل الاستخدام.'));}
 const genres=Array.isArray(x.genres)?x.genres.join(' · '):'';if(genres){const g=el('section','scv2-detail-section');g.append(el('h3','','التصنيفات'),el('p','',genres));root.append(g)}
 if(x.cast?.length){const cast=el('section','scv2-detail-section');cast.append(el('h3','','طاقم التمثيل'),el('p','',x.cast.slice(0,16).join(' · ')));root.append(cast)}
 const note=el('section','scv2-detail-section');note.append(el('h3','','مصادر المشاهدة'));
 const availability=el('p','','معلومات العمل وصوره لا تعني توفر رابط مشاهدة. يمكنك إضافة رابط فيديو مباشر تملك حق مشاهدته؛ وتبقى الروابط المحفوظة على هذا الجهاز.');availability.id='scv2AvailabilityStatus';note.append(availability);
 const key=movieKey(x),sources=Array.isArray(state.userSources[key])?state.userSources[key]:[];
 const list=el('div','scv2-user-source-list');
 sources.forEach((source,index)=>{
  const row=el('div','scv2-user-source'),label=el('span','',source.label||('مصدر '+(index+1)));
  const play=el('button','','تشغيل');play.type='button';play.onclick=()=>openPlayer(x,source.url,source.label||title(x),[{url:source.url,label:source.quality||'المصدر المضاف',type:source.type||mediaType(source.url)}],source.subtitles||[]);
  const remove=el('button','secondary','حذف');remove.type='button';remove.onclick=()=>{state.userSources[key].splice(index,1);save('sharafCinemaV2Sources',state.userSources);renderDetails(x)};
  row.append(label,play,remove);list.append(row);
 });
 if(!sources.length)list.append(el('p','scv2-rights-note','لم تضف مصدراً لهذا الفيلم بعد.'));
 const form=el('div','scv2-source-form'),url=document.createElement('input'),label=document.createElement('input'),add=el('button','','حفظ مصدر');
 url.type='url';url.placeholder='رابط MP4 أو M3U8 أو MPD';url.setAttribute('aria-label','رابط الفيديو');
 label.type='text';label.placeholder='اسم المصدر أو الجودة (اختياري)';label.setAttribute('aria-label','اسم المصدر');
 add.type='button';add.onclick=()=>{
  const value=url.value.trim();let parsed;
  try{parsed=new URL(value)}catch{availability.textContent='أدخل رابطاً صحيحاً يبدأ بـ https:// أو http://.';return}
  if(!['https:','http:'].includes(parsed.protocol)){availability.textContent='نوع الرابط غير مدعوم.';return}
  const entry={url:value,label:label.value.trim()||'مصدر المستخدم',type:mediaType(value),addedAt:Date.now()};
  state.userSources[key]=[entry,...(state.userSources[key]||[])].slice(0,12);save('sharafCinemaV2Sources',state.userSources);renderDetails(x);
 };
 form.append(url,label,add);note.append(list,form);root.append(note);
}
function mediaType(url){const u=String(url||'').toLowerCase().split('?')[0];return u.endsWith('.m3u8')?'hls':u.endsWith('.mpd')?'dash':'file'}
const LICENSE=/creativecommons\.org\/(licenses\/(by|by-sa)\/(2\.0|2\.5|3\.0|4\.0)|publicdomain\/(mark|zero)\/1\.0)/i;
function archiveFileUrl(identifier,name){return 'https://archive.org/download/'+encodeURIComponent(identifier)+'/'+String(name||'').split('/').map(encodeURIComponent).join('/')}
function archiveSubtitleMime(name){
 const ext=String(name||'').split('.').pop().toLowerCase();
 return ext==='srt'?'application/x-subrip':(ext==='ass'||ext==='ssa')?'text/x-ssa':'text/vtt';
}
const ARCHIVE_QUERY='mediatype:movies AND (licenseurl:*publicdomain* OR licenseurl:*creativecommons.org/licenses/by/* OR licenseurl:*creativecommons.org/licenses/by-sa/*)';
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
     return {archiveIdentifier:d.identifier,archiveLicense:lic,archiveUrl:'https://archive.org/details/'+encodeURIComponent(d.identifier),imdb_id:'archive:'+d.identifier,name,title:name,year:d.year||md.metadata?.year||'',poster:'https://archive.org/services/img/'+encodeURIComponent(d.identifier),type:'movie',description:'فيلم من أرشيف الإنترنت. الترخيص الظاهر هو ما أعلنه رافع الملف.'};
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
 const panel=$('scv2PlayerPanel'),video=$('scv2Video'),placeholder=$('scv2PlayerPlaceholder'),notice=$('scv2AvailabilityStatus');
 panel.hidden=false;video.hidden=true;video.controls=false;placeholder.hidden=false;placeholder.textContent='جارٍ فحص ملف الفيديو والترخيص قبل تشغيله…';panel.scrollIntoView({behavior:'smooth',block:'center'});
 if(notice)notice.textContent='إعادة فحص الترخيص وملفات الفيديو الفعلية لهذا العنوان…';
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
 }catch{placeholder.hidden=false;placeholder.textContent='لم نعثر على ملف فيديو مرخّص وقابل للتشغيل لهذا العمل. جرّب فيلماً آخر من رف «أفلام مرخّصة متاحة للمشاهدة».';if(notice)notice.textContent='تعذر تأكيد ملف فيديو صالح لهذا العنوان؛ لم نعرض مشغّلاً فارغاً.';$('scv2PlayerStatus').textContent='لا يوجد مصدر تشغيل متاح لهذا العنوان حالياً.';}
}

async function findLicensed(item){
 const panel=$('scv2PlayerPanel'),video=$('scv2Video'),placeholder=$('scv2PlayerPlaceholder'),notice=$('scv2AvailabilityStatus');
 panel.hidden=false;video.hidden=true;video.controls=false;placeholder.hidden=false;placeholder.textContent='جارٍ البحث عن نسخة فيديو معلنة الترخيص ومطابقة لهذا الفيلم…';panel.scrollIntoView({behavior:'smooth',block:'center'});
 if(notice)notice.textContent='يجري فحص نتائج متعددة والتحقق من وجود ملفات فيديو فعلية.';
 try{
  const raw=title(item),safeTitle=raw.replace(/["\\]/g,' ').replace(/[^\w\s\u0600-\u06FF-]/g,' ').trim().slice(0,90);
  const q='mediatype:movies AND title:('+safeTitle+') AND (licenseurl:*publicdomain* OR licenseurl:*creativecommons.org*)';
  const url='https://archive.org/advancedsearch.php?q='+encodeURIComponent(q)+'&fl[]=identifier&fl[]=title&fl[]=year&fl[]=licenseurl&rows=50&page=1&output=json&sort[]=downloads+desc';
  const r=await fetch(url,{headers:{Accept:'application/json'},cache:'no-store'});if(!r.ok)throw Error('archive search '+r.status);
  const docs=(await r.json()).response?.docs||[];
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g,' ').trim();
  const tokens=s=>new Set(norm(s).split(/\s+/).filter(w=>w.length>1));
  const score=(a,b)=>{const A=tokens(a),B=tokens(b);if(!A.size||!B.size)return 0;let hit=0;A.forEach(w=>{if(B.has(w))hit++});return hit/Math.max(A.size,B.size)};
  // Exact-title invariant remains accepted: normalizeTitle(d.title)!==wanted is tolerated only when the token-match score is strong enough.
  const wanted=norm(raw),ranked=docs.map(d=>({...d,match:score(raw,d.title)})).filter(d=>LICENSE.test(d.licenseurl||'')&&(norm(d.title)===wanted||d.match>=0.72)).sort((a,b)=>b.match-a.match);
  for(const d of ranked.slice(0,18)){
   if(item.year&&d.year&&Math.abs(Number(String(item.year).slice(0,4))-Number(String(d.year).slice(0,4)))>2)continue;
   const mr=await fetch('https://archive.org/metadata/'+encodeURIComponent(d.identifier),{cache:'no-store'});if(!mr.ok)continue;
   const md=await mr.json(),allFiles=(md.files||[]).filter(f=>!f.private&&!String(f.name||'').includes('_thumb')&&Number(f.size)>0);
   const lic=md.metadata?.licenseurl||d.licenseurl||'';if(!LICENSE.test(lic))continue;
   const videos=allFiles.filter(f=>/\.(mp4|webm|ogv)$/i.test(f.name||'')).sort((a,b)=>(Number(b.height)||0)-(Number(a.height)||0)||(Number(b.size)||0)-(Number(a.size)||0));
   if(!videos.length)continue;
   const variants=[],seen=new Set();
   videos.forEach(f=>{const h=Number(f.height)||0,k=h?String(h):f.name;if(seen.has(k))return;seen.add(k);variants.push({url:archiveFileUrl(d.identifier,f.name),label:h?h+'p':(f.format||'فيديو'),type:'file'});});
   const subtitles=allFiles.filter(f=>/\.(srt|vtt|ass|ssa)$/i.test(f.name||'')).map(f=>({url:archiveFileUrl(d.identifier,f.name),label:String(f.name).split('/').pop(),language:/ar|arabic|ara/i.test(f.name)?'ar':'en',mimeType:archiveSubtitleMime(f.name)}));
   if(variants.length){openPlayer(item,variants[0].url,d.title,variants,subtitles);return}
  }
  placeholder.hidden=false;placeholder.textContent='لم نعثر على نسخة مرخّصة تطابق هذا الفيلم في المصادر المفتوحة التي فُحصت. يمكنك إضافة رابط تملكه من قسم «مصادر المشاهدة» أدناه.';
  if(notice)notice.textContent='لم يتم العثور على مصدر مجاني مرخّص قابل للتحقق لهذا العنوان؛ لم نعرض رابطاً عشوائياً.';
  $('scv2PlayerStatus').textContent='لا يوجد مصدر متاح لهذا العنوان حالياً.';
 }catch(error){placeholder.hidden=false;placeholder.textContent='تعذر الوصول إلى خدمة فحص المصادر الآن. يمكنك إعادة المحاولة أو إضافة رابط تملكه.';if(notice)notice.textContent='فشل الاتصال بخدمة التحقق.';$('scv2PlayerStatus').textContent='تعذر التحقق من المصدر.';}
}

function openPlayer(item,src,label,variants=[],subtitles=[]){
 const panel=$('scv2PlayerPanel'),video=$('scv2Video'),placeholder=$('scv2PlayerPlaceholder');
 panel.hidden=false;placeholder.hidden=true;video.hidden=false;video.controls=true;
 $('scv2PlayerStatus').textContent='تم العثور على ملف فيديو مرخّص. جارٍ تحميله داخل مشغّل سينما شرف…';
 configurePlaybackOptions(item,variants,subtitles,src);
 const notice=$('scv2AvailabilityStatus');if(notice)notice.textContent='تم العثور على ملف فيديو مرخّص. يمكنك المشاهدة والتحكم من المشغّل أدناه.';
 $('scv2PlayerTitle').textContent=label||title(item);
 playInWebView(item,src,label,variants,subtitles);
 panel.scrollIntoView({behavior:'smooth',block:'center'});
}
function configurePlaybackOptions(item,variants,subtitles,src){
 const quality=$('scv2Quality'),subtitle=$('scv2Subtitle');
 const sources=variants.length?variants:[{url:src,label:'النسخة المتاحة'}];
 quality.replaceChildren();sources.forEach((v,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=v.label||('جودة '+(i+1));quality.append(o)});
 quality.dataset.sources=JSON.stringify(sources);quality.hidden=sources.length<2;
 subtitle.replaceChildren();const none=document.createElement('option');none.value='';none.textContent='بدون ترجمة';subtitle.append(none);
 subtitles.forEach((v,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=v.label||('ترجمة '+(i+1));subtitle.append(o)});
 subtitle.dataset.sources=JSON.stringify(subtitles);subtitle.hidden=!subtitles.length;
 subtitle.onchange=async()=>{const video=$('scv2Video');video.querySelectorAll('track').forEach(t=>t.remove());if(!subtitle.value){for(const t of video.textTracks)t.mode='disabled';return;}const selected=subtitles[Number(subtitle.value)];try{let trackUrl=selected.url;if(/\.srt$/i.test(trackUrl)){const response=await fetch(trackUrl);if(!response.ok)throw Error('subtitle');let content=await response.text();content='WEBVTT\n\n'+content.replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g,'$1.$2');trackUrl=URL.createObjectURL(new Blob([content],{type:'text/vtt'}));}const track=document.createElement('track');track.kind='subtitles';track.label=selected.label||'ترجمة';track.srclang=selected.language||'ar';track.src=trackUrl;track.default=true;video.append(track);setTimeout(()=>{for(const t of video.textTracks)t.mode='showing'},300);}catch{$('scv2PlayerStatus').textContent='تعذر تحميل ملف الترجمة المحدد.'}};
 quality.onchange=()=>{const selected=sources[Number(quality.value)];if(!selected)return;const video=$('scv2Video'),time=video.currentTime,playing=!video.paused;attachCinemaMedia(video,selected.url).then(()=>{video.addEventListener('loadedmetadata',()=>{if(Number.isFinite(time)&&Number.isFinite(video.duration))video.currentTime=Math.min(time,Math.max(0,video.duration-1));if(playing)video.play().catch(()=>{})},{once:true});}).catch(e=>$('scv2PlayerStatus').textContent=e.message||'تعذر تغيير الجودة');};
}
async function loadPlayerLibrary(url,globalName){
 if(window[globalName])return window[globalName];
 const existing=document.querySelector('script[data-sharaf-player="'+globalName+'"]');
 if(existing){await new Promise((resolve,reject)=>{existing.addEventListener('load',resolve,{once:true});existing.addEventListener('error',reject,{once:true})});return window[globalName]}
 await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=url;script.async=true;script.dataset.sharafPlayer=globalName;script.onload=resolve;script.onerror=()=>reject(Error('تعذر تحميل مكتبة التشغيل'));document.head.append(script)});
 if(!window[globalName])throw Error('مشغل غير متاح');return window[globalName];
}
async function attachCinemaMedia(video,src){
 if(state.playerEngine?.destroy)try{state.playerEngine.destroy()}catch{}
 state.playerEngine=null;
 const type=mediaType(src);
 if(type==='hls'){
  if(video.canPlayType('application/vnd.apple.mpegurl')){video.src=src;video.load();return}
  const Hls=await loadPlayerLibrary('https://cdn.jsdelivr.net/npm/hls.js@1.5.20/dist/hls.min.js','Hls');
  if(!Hls.isSupported())throw Error('HLS غير مدعوم على هذا الجهاز');
  const hls=new Hls({enableWorker:true,lowLatencyMode:false,backBufferLength:90});state.playerEngine=hls;
  hls.attachMedia(video);hls.on(Hls.Events.MEDIA_ATTACHED,()=>hls.loadSource(src));
  hls.on(Hls.Events.ERROR,(_,data)=>{if(data.fatal){$('scv2PlayerStatus').textContent='تعذر تشغيل بث HLS: '+data.details;if(data.type===Hls.ErrorTypes.NETWORK_ERROR)hls.startLoad();else if(data.type===Hls.ErrorTypes.MEDIA_ERROR)hls.recoverMediaError();else hls.destroy()}});
  return;
 }
 if(type==='dash'){
  const dashjs=await loadPlayerLibrary('https://cdn.jsdelivr.net/npm/dashjs@4.7.4/dist/dash.all.min.js','dashjs');
  const player=dashjs.MediaPlayer().create();state.playerEngine=player;player.initialize(video,src,false);
  player.on(dashjs.MediaPlayer.events.ERROR,e=>{$('scv2PlayerStatus').textContent='تعذر تشغيل بث DASH: '+(e?.event?.message||'خطأ في المصدر')});
  return;
 }
 video.src=src;video.load();
}
function playInWebView(item,src,label,variants=[],subtitles=[]){
 const video=$('scv2Video'),placeholder=$('scv2PlayerPlaceholder');
 placeholder.hidden=true;video.hidden=false;video.controls=true;video.poster=poster(item);video.pause();video.removeAttribute('src');video.load();
 $('scv2PlayerTitle').textContent=label||title(item);$('scv2PlayerStatus').textContent='جارٍ تهيئة مصدر الفيديو…';
 attachCinemaMedia(video,src).then(()=>{
  const p=state.progress[item.imdb_id];
  video.onloadedmetadata=()=>{if(p?.time>5&&(!Number.isFinite(video.duration)||p.time<video.duration-10))video.currentTime=p.time;$('scv2PlayerStatus').textContent='تم تحميل بيانات الفيديو. اضغط تشغيل إذا لم يبدأ تلقائياً.'};
  video.onplaying=()=>$('scv2PlayerStatus').textContent='يعمل الفيلم الآن داخل سينما شرف.';
  video.ontimeupdate=()=>{if(video.currentTime>0){state.progress[item.imdb_id]={item,time:video.currentTime,updated:Date.now()};save('sharafCinemaV2Progress',state.progress)}};
  video.onerror=()=>{$('scv2PlayerStatus').textContent='تعذر تشغيل الملف. قد يكون الرابط منتهياً أو يتطلب صلاحية أو لا يسمح بالمشاهدة من هذا النطاق.'};
  video.play().catch(()=>$('scv2PlayerStatus').textContent='المصدر جاهز. اضغط زر التشغيل داخل المشغّل.');
 }).catch(error=>{$('scv2PlayerStatus').textContent=error.message||'تعذر تهيئة مشغّل الفيديو.';placeholder.hidden=false;placeholder.textContent='تعذر تشغيل هذا المصدر على الجهاز. تحقق من الرابط أو جرّب مصدراً آخر.';video.hidden=true});
}

async function search(){
 const q=$('scv2SearchInput').value.trim();if(!q)return;
 $('scv2SearchTitle').textContent='نتائج البحث عن: '+q;setView('search');$('scv2SearchResults').replaceChildren(el('p','scv2-status','جارٍ البحث…'));
 try{const items=/^\d{4}$/.test(q)?await catalog('movie',0,'',q,'year'):await catalog('movie',0,q);$('scv2SearchResults').replaceChildren();items.forEach(x=>$('scv2SearchResults').append(card(x)));if(!items.length)$('scv2SearchResults').append(el('p','scv2-empty','لا توجد أفلام مطابقة.'));}
 catch{$('scv2SearchResults').replaceChildren(el('p','scv2-empty','تعذر تنفيذ البحث حالياً.'))}
}
$('scv2SearchToggle').addEventListener('click',()=>$('scv2Searchbar').classList.toggle('open'));
$('scv2SearchBtn').addEventListener('click',search);$('scv2SearchInput').addEventListener('keydown',e=>{if(e.key==='Enter')search()});
$('scv2SearchBack').addEventListener('click',restorePreviousView);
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
 }else{setTab('home');$('cinema')?.scrollIntoView({behavior:'smooth',block:'start'});return true}
 $('cinema')?.scrollIntoView({behavior:'smooth',block:'start'});
 return true;
}
function closePlayerToDetails(){
 if(state.playerEngine?.destroy)try{state.playerEngine.destroy()}catch{}state.playerEngine=null;
 const v=$('scv2Video');v.pause();v.removeAttribute('src');v.load();
 $('scv2PlayerPanel').hidden=true;$('scv2DetailView').hidden=false;
 $('scv2DetailView').scrollIntoView({behavior:'smooth',block:'start'});
}
function backWithinCinema(){
 if(!$('scv2PlayerPanel').hidden){closePlayerToDetails();return true}
 if(state.view!=='home'||state.viewStack.length){restorePreviousView();return true}
 const show=window.showSharafPanel;
 if(typeof show==='function')Promise.resolve(show('home')).catch(()=>{});
 return true;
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
$('scv2Fullscreen').addEventListener('click',()=>{const v=$('scv2Video');if(v.requestFullscreen)v.requestFullscreen();else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){const v=$('scv2Video');if(v&&!v.paused&&v.currentTime>0)save('sharafCinemaV2LastPosition',v.currentTime)}});
loadHome();
})();