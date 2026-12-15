(()=>{'use strict';
const $=id=>document.getElementById(id),API='https://v3-cinemeta.strem.io';
const state={view:'home',stack:[],tab:'home',movies:[],genres:{},current:null,favorites:read('sharafCinemaV3Favorites',[]),progress:read('sharafCinemaV3Progress',{}),sources:[],archiveMovies:[],archivePage:1,catalogCache:null};
const GENRES=['Action','Adventure','Comedy','Crime','Documentary','Drama','Family','Fantasy','Horror','Mystery','Romance','Sci-Fi','Thriller','Animation'];
function read(k,d){try{return JSON.parse(localStorage.getItem(k)||'null')??d}catch{return d}}function write(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
function name(x){return x?.name||x?.title||'فيلم'}
function posterCandidates(x){
 const urls=[],add=u=>{if(typeof u==='string'&&/^https:\/\//i.test(u)&&!urls.includes(u))urls.push(u)};
 if(x?.archiveIdentifier){const id=encodeURIComponent(x.archiveIdentifier);add('https://archive.org/download/'+id+'/__ia_thumb.jpg');add('https://archive.org/services/img/'+id)}
 add(x?.poster);add(x?.background);
 if(x?.imdb_id)add('https://images.metahub.space/poster/medium/'+encodeURIComponent(x.imdb_id)+'/img');
 return urls;
}
function poster(x){return posterCandidates(x)[0]||''}
function posterFallback(img,x){
 const title=String(name(x)).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#123f70"/><stop offset="1" stop-color="#080d18"/></linearGradient></defs><rect width="600" height="900" fill="url(#g)"/><circle cx="300" cy="330" r="155" fill="none" stroke="#55d9f4" stroke-opacity=".35" stroke-width="3"/><path d="M225 265h150v110H225z M245 245l25-35h60l25 35" fill="none" stroke="#9beaff" stroke-width="12" stroke-linejoin="round"/><text x="300" y="680" fill="#fff" font-family="Arial,sans-serif" font-size="35" font-weight="700" text-anchor="middle">${title}</text><text x="300" y="745" fill="#9beaff" font-family="Arial,sans-serif" font-size="20" letter-spacing="7" text-anchor="middle">SHARAF CINEMA</text></svg>';
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);img.classList.add('scv2-poster-generated');
}
function setPosterImage(img,x,onFail){
 const urls=posterCandidates(x);let index=0,settled=false;
 img.referrerPolicy='no-referrer';img.decoding='async';img.loading='eager';
 const next=()=>{if(settled)return;index++;if(index<urls.length){img.src=urls[index];return}settled=true;posterFallback(img,x);onFail?.()};
 img.onerror=next;
 img.onload=()=>{if(img.naturalWidth<24||img.naturalHeight<24)next();else{settled=true;img.classList.remove('scv2-poster-generated')}};
 if(urls.length)img.src=urls[0];else next();
}
function el(t,c,s){const n=document.createElement(t);if(c)n.className=c;if(s!==undefined)n.textContent=s;return n}
function status(s){$('scv2Status').textContent=s}function key(x){return x.imdb_id||x.id||name(x)}function isFav(x){return state.favorites.some(y=>key(y)===key(x))}
function card(x){const b=el('button','scv2-card');b.type='button';b.setAttribute('aria-label','مشاهدة '+name(x));const im=document.createElement('img');im.className='scv2-poster';im.alt=name(x);im.decoding='async';b.append(im);setPosterImage(im,x,()=>{im.remove();b.classList.add('scv2-card-fallback');if(!b.querySelector('.scv2-card-fallback-title'))b.append(el('span','scv2-card-fallback-title',name(x)))});if(x.imdbRating)b.append(el('span','scv2-rating','★ '+x.imdbRating));b.append(el('span','scv2-card-fav',isFav(x)?'♥':'♡'),el('span','scv2-card-name',name(x)),el('small','scv2-card-year',x.year||''));b.onclick=()=>details(x);return b}
function fill(id,items){const n=$(id);if(!n)return;n.replaceChildren();(items||[]).forEach(x=>n.append(card(x)));if(!items?.length)n.append(el('p','scv2-empty','لا توجد نتائج متاحة حالياً.'))}
async function requestJSON(url,options={},timeout=12000){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout);try{const r=await fetch(url,{...options,signal:controller.signal,cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);return await r.json()}finally{clearTimeout(timer)}}
async function catalog(genre='',skip=0,search=''){let p='/catalog/movie/top';if(genre)p+='/genre='+encodeURIComponent(genre);if(search)p+='/search='+encodeURIComponent(search);if(skip)p+='/skip='+skip;return(await requestJSON(API+p+'.json',{headers:{Accept:'application/json'}},12000)).metas||[]}

const IA_LICENSE=/creativecommons\.org\/(licenses\/(by|by-sa)\/(2\.0|2\.5|3\.0|4\.0)|publicdomain\/(mark|zero)\/1\.0)/i;
function iaFileURL(id,file){return 'https://archive.org/download/'+encodeURIComponent(id)+'/'+String(file).split('/').map(encodeURIComponent).join('/')}
function iaDurationSeconds(value){
 if(value==null||value==='')return 0;
 if(typeof value==='number')return value;
 const raw=String(value).trim();
 if(/^\d+(?:\.\d+)?$/.test(raw))return Number(raw);
 const parts=raw.split(':').map(Number);
 if(parts.some(n=>!Number.isFinite(n)))return 0;
 return parts.reduce((total,n)=>total*60+n,0);
}
function iaIsFeatureFilm(metadata,files,license){
 const mediatype=Array.isArray(metadata.mediatype)?metadata.mediatype:[metadata.mediatype||''];
 if(!mediatype.some(x=>String(x).toLowerCase()==='movies'))return false;
 if(!IA_LICENSE.test(license||''))return false;
 const title=String(metadata.title||'').toLowerCase();
 if(/\b(episode|episodio|gameplay|walkthrough|tournament|match|stream|highlights|trailer|teaser|clip|shorts|news|broadcast|conference|lecture|tutorial|review|reaction|podcast|radio|sermon|worship|concert|music video|nudist|naked|grindhouse|exploitation|erotic|pornographic|porn|xxx|sexploitation|double feature|public domain movies)\b/i.test(title))return false;
 const candidates=files.filter(f=>!f.private&&Number(f.size)>=20000000&&/\.(mp4|webm|ogv)$/i.test(f.name||''));
 return candidates.some(f=>iaDurationSeconds(f.length||metadata.runtime||metadata.duration)>=2100);
}
async function iaStreamReachable(url){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);
 try{const r=await fetch(url,{headers:{Range:'bytes=0-1023'},signal:controller.signal,cache:'no-store'});return r.ok||r.status===206}catch{return false}finally{clearTimeout(timer)}
}
async function iaRecord(doc){
 const id=doc.identifier;if(!id)return null;
 let md;try{md=await requestJSON('https://archive.org/metadata/'+encodeURIComponent(id),{},10000)}catch{return null}
 const m=md.metadata||{},lic=m.licenseurl||doc.licenseurl||'',files=md.files||[];
 if(!iaIsFeatureFilm(m,files,lic))return null;
 const playable=files.filter(f=>!f.private&&Number(f.size)>=20000000&&iaDurationSeconds(f.length||m.runtime||m.duration)>=2100&&/\.(mp4|webm|ogv)$/i.test(f.name||''));
 if(!playable.length)return null;
 const variants=[],seen=new Set();
 playable.sort((a,b)=>(Number(b.height)||0)-(Number(a.height)||0)).forEach(f=>{
  const h=Number(f.height)||0,label=h?h+'p':(f.format||'فيديو');
  if(!seen.has(label)){seen.add(label);variants.push({url:iaFileURL(id,f.name),label})}
 });
 if(!variants.length)return null;
 const reachable=[];for(const v of variants){if(await iaStreamReachable(v.url))reachable.push(v)}if(!reachable.length)return null;
 return {id:'ia:'+id,archiveIdentifier:id,name:m.title||doc.title||id,title:m.title||doc.title||id,
  poster:'https://archive.org/services/img/'+encodeURIComponent(id),year:String(m.year||m.date||doc.year||'').slice(0,4),country:Array.isArray(m.country)?m.country.join(', '):String(m.country||''),runtime:playable[0].length||m.runtime||m.duration||'',
  description:String(m.description||'فيلم طويل من مجموعة Feature Films، بترخيص مفتوح وملف فيديو كامل تم التحقق منه.').replace(/<[^>]*>/g,' ').slice(0,900),
  genres:Array.isArray(m.subject)?m.subject.slice(0,4):String(m.subject||'').split(';').slice(0,4),
  archiveIdentifier:id,licenseurl:lic,archiveVariants:reachable,
  archiveSubtitles:files.filter(f=>!f.private&&/\.vtt$/i.test(f.name||'')).map(f=>({url:iaFileURL(id,f.name),label:f.name,language:/ar|ara/i.test(f.name)?'ar':'en'}))
 };
}
async function archiveCatalog(search='',page=1){
 try{
  if(!state.catalogCache){
   const data=await requestJSON('./cinema/catalog.json?v=1',{headers:{Accept:'application/json'}},15000);
   if(data.schema===1&&Array.isArray(data.movies))state.catalogCache=data.movies;
  }
  const q=String(search||'').trim().toLocaleLowerCase();
  const matches=(state.catalogCache||[]).filter(x=>!q||[name(x),x.description||'',...(x.genres||[])].join(' ').toLocaleLowerCase().includes(q));
  const size=100,from=(Math.max(1,page)-1)*size;
  return matches.slice(from,from+size);
 }catch(e){
  const suffix=search?' AND title:"'+search.replace(/["\\]/g,' ').trim().slice(0,70)+'"':'';
  const queries=['collection:feature_films AND mediatype:movies','collection:prelinger AND mediatype:movies','collection:moviesandfilms AND mediatype:movies'];
  const batches=await Promise.all(queries.map(async base=>{
   const u='https://archive.org/advancedsearch.php?q='+encodeURIComponent(base+suffix+' AND licenseurl:*creativecommons.org*')+'&fl[]=identifier&fl[]=title&fl[]=year&fl[]=licenseurl&fl[]=downloads&rows=100&page='+page+'&output=json&sort[]=downloads+desc';
   return requestJSON(u,{headers:{Accept:'application/json'}},15000);
  }));
  const docs=[...new Map(batches.flatMap(data=>data.response?.docs||[]).filter(d=>d.identifier).map(d=>[d.identifier,d])).values()];
  const records=[];let cursor=0;const workers=[];
  for(let w=0;w<6;w++)workers.push((async()=>{while(cursor<docs.length){const d=docs[cursor++];try{const item=await iaRecord(d);if(item)records.push(item)}catch(e){}}})());
  await Promise.all(workers);return records;
 }
}
function ensureFreeCinemaRow(){
 const nav=document.querySelector('#cinema .scv2-tabs');
 if(nav&&!nav.querySelector('[data-scv2-tab="free"]')){const b=el('button','','أفلام مجانية مرخصة');b.type='button';b.dataset.scv2Tab='free';nav.append(b);b.onclick=()=>listing('free')}
 const home=$('scv2HomeView');
 if(home&&!$('scv2ArchiveFree')){const sec=el('section','scv2-row-section');sec.id='scv2ArchiveFree';const h=el('div','scv2-row-heading');const copy=el('div');copy.append(el('small','','من أرشيف مفتوح المصدر'),el('h2','','أفلام مجانية مرخصة قابلة للتشغيل'));const all=el('button','','عرض المكتبة ←');all.type='button';all.onclick=()=>listing('free');h.append(copy,all);sec.append(h,el('div','scv2-poster-row'));sec.querySelector('.scv2-poster-row').id='scv2ArchivePosters';home.insertBefore(sec,$('scv2Continue')?.parentElement||home.lastElementChild)}
}

async function loadHome(){
 status('نفحص الأفلام ومصادر التشغيل الفعلية…');
 ensureFreeCinemaRow();
 state.genres={};state.archiveMovies=[];state.archivePage=1;
 GENRES.forEach(g=>{state.genres[g]=[];fill('scv2Genre'+g.replace(/[^A-Za-z]/g,''),[])});
 fill('scv2ArchivePosters',[]);
 fill('scv2Continue',Object.values(state.progress).filter(x=>x.item?.archiveIdentifier).sort((a,b)=>b.updated-a.updated).map(x=>x.item));
 try{
  state.archiveMovies=await archiveCatalog('',1);
  state.movies=state.archiveMovies;
  const ar=x=>/[\u0600-\u06FF]/.test(name(x))||/egypt|syria|lebanon|saudi|iraq|jordan|morocco|tunisia|palestine/i.test(String(x.country||''));
  fill('scv2Trending',state.movies);
  fill('scv2Arabic',state.movies.filter(ar));
  fill('scv2World',state.movies.filter(x=>!ar(x)));
  GENRES.forEach(g=>{
   const needle=g.toLowerCase().replace(/[^a-z]/g,'');
   const items=state.movies.filter(x=>(x.genres||[]).some(t=>String(t).toLowerCase().replace(/[^a-z]/g,'').includes(needle)));
   state.genres[g]=items;fill('scv2Genre'+g.replace(/[^A-Za-z]/g,''),items);
  });
  fill('scv2Anime',state.genres.Animation||[]);
  fill('scv2ArchivePosters',state.archiveMovies);
  if(!state.movies.length){
   status('لم نعثر الآن على أفلام طويلة مرخصة اجتازت فحص التشغيل. لن نعرض أفلاماً شكلية بلا مصدر؛ اضغط إعادة المحاولة لاحقاً.');
  }else{
   status('المكتبة تعرض '+state.movies.length+' أفلام طويلة مرخصة فقط، اجتازت فحص ملف الفيديو وإمكانية الوصول إليه.');
  }
 }catch(e){
  state.movies=[];state.archiveMovies=[];
  fill('scv2Trending',[]);fill('scv2Arabic',[]);fill('scv2World',[]);fill('scv2ArchivePosters',[]);
  status('تعذر التحقق من مكتبة الأفلام حالياً. لم نعرض عناوين غير مؤكدة التشغيل؛ تحقق من الاتصال ثم أعد المحاولة.');
 }
}
function push(v){state.stack.push(state.view);state.view=v;showView()}function showView(){['scv2HomeView','scv2ListingView','scv2DetailView','scv2SearchView'].forEach(id=>$(id).hidden=true);$(({home:'scv2HomeView',listing:'scv2ListingView',detail:'scv2DetailView',search:'scv2SearchView'})[state.view]).hidden=false;$('scv2Hero').hidden=state.view!=='home';$('scv2Status').hidden=state.view!=='home'}
function back(){if(!$('scv2ServerSheet').hidden){closeServers();return true}if(!$('scv2PlayerPanel').hidden){closePlayer();return true}if(state.stack.length){state.view=state.stack.pop();showView();return true}if(state.view!=='home'){state.view='home';showView();return true}if(typeof window.showSharafPanel==='function')Promise.resolve(window.showSharafPanel('home')).catch(()=>{});return true}
function listing(tab){state.tab=tab;state.stack=[];let items=[],heading='الأفلام';if(tab==='movies')items=state.movies;else if(tab==='free'){items=state.archiveMovies;heading='أفلام مجانية مرخصة قابلة للتشغيل'}else if(tab==='favorites'){items=state.favorites.filter(y=>state.archiveMovies.some(x=>key(x)===key(y)));heading='مفضلتي'}else if(tab==='anime'){items=state.genres.Animation||[];heading='الأنمي'}else if(tab==='documentary'){items=state.genres.Documentary||[];heading='الأفلام الوثائقية'}else if(tab.startsWith('genre:')){const g=tab.slice(6);items=state.genres[g]||[];heading='أفلام '+g}$('scv2ListingTitle').textContent=heading;$('scv2ListingGrid').replaceChildren();items.forEach(x=>$('scv2ListingGrid').append(card(x)));if(!items.length)$('scv2ListingGrid').append(el('p','scv2-empty','لا توجد أعمال في هذا التصنيف.'));push('listing');document.querySelectorAll('#cinema [data-scv2-tab]').forEach(b=>b.classList.toggle('active',b.dataset.scv2Tab===tab))}
async function details(x){
 push('detail');
 const sourceRecord=x;
 state.current=x;
 $('scv2Details').replaceChildren(el('p','scv2-loading','جارٍ تجهيز المشغل ومعلومات الفيلم…'));
 $('scv2PlayerPanel').hidden=false;
 $('scv2PlayerStatus').textContent='جارٍ فحص مصدر المشاهدة…';
 $('scv2PlayerPanel').scrollIntoView({behavior:'smooth',block:'start'});
 try{
  if(sourceRecord.imdb_id){
   const r=await fetch(API+'/meta/movie/'+sourceRecord.imdb_id+'.json',{cache:'no-store'});
   if(r.ok){
    const meta=(await r.json()).meta||{};
    x={...meta,...sourceRecord,
     name:sourceRecord.name||meta.name,title:sourceRecord.title||meta.name||meta.title,
     description:meta.description||sourceRecord.description,
     poster:sourceRecord.poster||meta.poster,
     archiveIdentifier:sourceRecord.archiveIdentifier,
     archiveVariants:sourceRecord.archiveVariants,
     archiveSubtitles:sourceRecord.archiveSubtitles,
     licenseurl:sourceRecord.licenseurl,
     year:sourceRecord.year||meta.year,
     runtime:sourceRecord.runtime||meta.runtime,
     country:sourceRecord.country||meta.country,
     genres:sourceRecord.genres?.length?sourceRecord.genres:meta.genres
    };
   }
  }
 }catch{}
 state.current=x;
 renderDetails(x);
 // Scroll after the detail layout has painted; scrolling before the async metadata/render pass can leave the player below the fold on mobile WebViews.
 // Do not call video.play() after asynchronous source checks: mobile browsers can interrupt it with pause(). The user starts playback from a source button, preserving the tap gesture.
 requestAnimationFrame(()=>requestAnimationFrame(()=>{const player=$('scv2PlayerPanel');if(player&&!player.hidden)focusCinemaPlayer();}));
 resolveSources(x,false);
}

const OFFICIAL_PROVIDERS=[
 {id:'plex',name:'Plex',url:'https://watch.plex.tv/',search:'https://watch.plex.tv/search?query=',mode:'free'},
 {id:'tubi',name:'Tubi',url:'https://tubitv.com/',search:'https://tubitv.com/search/'+ '',mode:'free'},
 {id:'pluto',name:'Pluto TV',url:'https://pluto.tv/',search:'https://pluto.tv/search/details/',mode:'free'},
 {id:'roku',name:'The Roku Channel',url:'https://therokuchannel.roku.com/',search:'https://therokuchannel.roku.com/search/',mode:'free'},
 {id:'crackle',name:'Crackle',url:'https://www.crackle.com/',mode:'free'},
 {id:'filmzie',name:'Filmzie',url:'https://filmzie.com/',mode:'free'},
 {id:'xumo',name:'Xumo Play',url:'https://play.xumo.com/',mode:'free'},
 {id:'sling',name:'Sling Freestream',url:'https://www.sling.com/freestream',mode:'free'},
 {id:'fawesome',name:'Fawesome',url:'https://fawesome.tv/',mode:'free'},
 {id:'filmrise',name:'FilmRise',url:'https://filmrise.com/',mode:'free'},
 {id:'fandango',name:'Fandango at Home Free',url:'https://www.vudu.com/',mode:'mixed'},
 {id:'youtube',name:'YouTube',url:'https://www.youtube.com/',search:'https://www.youtube.com/results?search_query=',mode:'mixed'},
 {id:'dailymotion',name:'Dailymotion',url:'https://www.dailymotion.com/',search:'https://www.dailymotion.com/search/',mode:'mixed'},
 {id:'wedotv',name:'wedotv',url:'https://www.wedotv.com/',mode:'free'},
 {id:'shahid',name:'Shahid',url:'https://shahid.mbc.net/',mode:'mixed'},
 {id:'starzplay',name:'STARZPLAY',url:'https://starzplay.com/',mode:'mixed'},
 {id:'rakuten',name:'Rakuten TV',url:'https://www.rakuten.tv/',mode:'mixed'},
 {id:'itvx',name:'ITVX',url:'https://www.itv.com/watch',mode:'free'},
 {id:'bbc',name:'BBC iPlayer',url:'https://www.bbc.co.uk/iplayer',mode:'free'},
 {id:'channel4',name:'Channel 4',url:'https://www.channel4.com/',mode:'free'},
 {id:'kanopy',name:'Kanopy',url:'https://www.kanopy.com/',mode:'library'},
 {id:'hoopla',name:'Hoopla',url:'https://www.hoopladigital.com/',mode:'library'},
 {id:'popcorn',name:'Popcorn · أفلام الملكية العامة',url:'https://www.popcorn.mov/',mode:'catalog'},
 {id:'prelinger',name:'Prelinger Archives',url:'https://archive.org/details/prelinger',mode:'catalog'},
 {id:'loc',name:'مكتبة الكونغرس · أفلام',url:'https://www.loc.gov/film-and-videos/',mode:'catalog'},
 {id:'nara',name:'الأرشيف الوطني الأمريكي',url:'https://www.archives.gov/research/motion-pictures',mode:'catalog'},
 {id:'europeana',name:'Europeana · التراث المرئي',url:'https://www.europeana.eu/',mode:'catalog'},
 {id:'openimages',name:'Open Images',url:'https://www.openbeelden.nl/',mode:'catalog'},
 {id:'wikimedia',name:'Wikimedia Commons · فيديو',url:'https://commons.wikimedia.org/wiki/Category:Videos',mode:'catalog'}
];
function providerSearchUrl(p,x){
 const q=encodeURIComponent(name(x));
 if(p.id==='plex')return p.search+q;
 if(p.id==='youtube')return p.search+q+' full movie';
 if(p.id==='dailymotion')return p.search+q+'%20full%20movie';
 if(p.id==='pluto')return p.url;
 if(p.id==='tubi')return p.url+'search';
 if(p.id==='roku')return p.url+'?q='+q;
 return p.url;
}
function openProviderInCinema(p,x){
 const url=providerSearchUrl(p,x),panel=$('scv2PlayerPanel'),video=$('scv2Video');
 closeServers();video.pause();video.hidden=true;video.style.setProperty('display','none','important');video.removeAttribute('src');video.load();
 $('scv2PlayerPlaceholder').hidden=true;
 let frame=$('scv2ProviderFrame');
 if(!frame){frame=document.createElement('div');frame.id='scv2ProviderFrame';frame.className='scv2-provider-frame';frame.style.cssText='display:flex;flex-direction:column;justify-content:center;gap:14px;min-height:180px;padding:22px;text-align:center;box-sizing:border-box';panel.insertBefore(frame,$('scv2PlayerStatus'))}
 frame.replaceChildren();
 const note=el('p','','هذه إحالة إلى المنصة الرسمية وليست بثاً مدمجاً. قد يتطلب العرض حساباً أو اشتراكاً، وقد لا تكون الخدمة متاحة في بلدك.');
 const link=el('a','scv2-provider-button','فتح '+p.name+' خارج سينما شرف ↗');link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.style.cssText='display:inline-block;text-decoration:none;text-align:center';
 frame.append(note,link);frame.hidden=false;
 $('scv2PlayerTitle').textContent=name(x)+' · '+p.name;
 $('scv2PlayerStatus').textContent='لم يتم تأكيد توفر هذا الفيلم على المنصة. افتح الخدمة الرسمية للتحقق من توفره في بلدك.';
 panel.hidden=false;panel.scrollIntoView({behavior:'smooth',block:'center'});
}

function renderDetails(x){
 const root=$('scv2Details');root.replaceChildren();
 const layout=el('article','scv2-detail-layout');
 const visual=el('div','scv2-detail-visual');
 const posterImg=document.createElement('img');posterImg.className='scv2-detail-poster';posterImg.alt=name(x);posterImg.decoding='async';visual.append(posterImg);setPosterImage(posterImg,x,()=>{posterImg.remove();visual.classList.add('scv2-poster-unavailable');if(!visual.querySelector('.scv2-poster-unavailable-label'))visual.append(el('span','scv2-poster-unavailable-label',name(x)))});
 const body=el('div','scv2-detail-content');
 body.append(el('div','scv2-detail-kicker','SHARAF CINEMA'));
 body.append(el('h1','scv2-detail-title',name(x)));
 if(x.originalTitle&&x.originalTitle!==name(x))body.append(el('div','scv2-original-title',x.originalTitle));
 if(x.description)body.append(el('p','scv2-detail-description',x.description));
 const tags=el('div','scv2-detail-tags');
 (x.genres||[]).slice(0,4).forEach(g=>tags.append(el('span','scv2-detail-tag',g)));
 if(x.certification)tags.append(el('span','scv2-detail-tag scv2-age-tag',x.certification));
 if(x.type==='series')tags.append(el('span','scv2-detail-tag','مسلسل'));
 body.append(tags);
 layout.append(body,visual);
 const meta=el('div','scv2-metadata-strip');
 const rawDuration=x.runtime||x.duration||'',duration=(()=>{const n=Number(rawDuration);if(Number.isFinite(n)&&n>0){const mins=Math.round(n/60);return mins>=60?Math.floor(mins/60)+' س '+(mins%60)+' د':mins+' دقيقة'}return rawDuration||'—'})(),country=x.country||'—',year=x.year||'—',rating=x.imdbRating||'—';
 [[duration,'◷','المدة'],[country,'◎','البلد'],[year,'▣','السنة'],[rating,'★','التقييم']].forEach((v,i)=>{const cell=el('div','scv2-meta-cell');cell.append(el('small','',v[2]),el('strong',i===3?'scv2-rating-gold':'',v[1]+' '+v[0]));meta.append(cell)});
 const actions=el('div','scv2-main-actions');
 const watch=el('button','scv2-main-watch','▶  مشاهدة');watch.type='button';watch.onclick=()=>resolveSources(x);
 const download=el('button','scv2-main-download','↓  تحميل');download.type='button';download.onclick=()=>{resolveSources(x);$('scv2ServerStatus').textContent='اختر نسخة من المصادر المرخصة، ثم استخدم زر التحميل بجانب الجودة.'};
 actions.append(watch,download);
 const toolbar=el('nav','scv2-film-toolbar');
 const info=el('button','','ⓘ  المعلومات');info.type='button';info.onclick=()=>document.getElementById('scv2FilmInfo')?.scrollIntoView({behavior:'smooth',block:'center'});
 const comments=el('button','','●  التعليقات');comments.type='button';comments.onclick=()=>{const p=$('scv2CommentsNotice');p.hidden=false;p.scrollIntoView({behavior:'smooth',block:'center'})};
 const add=el('button','',isFav(x)?'♥  في قائمتي':'＋  أضف لقائمتي');add.type='button';add.onclick=()=>{const i=state.favorites.findIndex(y=>key(y)===key(x));if(i>=0)state.favorites.splice(i,1);else state.favorites.unshift(x);write('sharafCinemaV3Favorites',state.favorites);add.textContent=isFav(x)?'♥  في قائمتي':'＋  أضف لقائمتي'};
 const media=el('button','','▣  الميديا');media.type='button';media.onclick=()=>resolveSources(x);
 
toolbar.append(info,comments,add,media);
 const watchSources=el('section','scv2-film-info');watchSources.id='scv2OfficialSources';
 watchSources.append(el('h2','','أين يمكن مشاهدة هذا الفيلم؟'),el('p','','منصات مجانية ورسمية ومكتبات رقمية. يعتمد التشغيل على بلدك وشروط كل منصة.'));
 const providerGrid=el('div','scv2-provider-grid');
 OFFICIAL_PROVIDERS.forEach(p=>{
  const b=el('button','scv2-provider-button',p.name+(p.mode==='free'?' · مجاني':p.mode==='catalog'?' · مكتبة مفتوحة':p.mode==='library'?' · مكتبة/اشتراك':''));b.type='button';
  b.onclick=()=>openProviderInCinema(p,x);providerGrid.append(b);
 });
 const jw=el('a','scv2-provider-justwatch','ابحث عن توفر الفيلم عبر JustWatch ↗');
 jw.href='https://www.justwatch.com/search?q='+encodeURIComponent(name(x));jw.target='_blank';jw.rel='noopener noreferrer';
 const providerDetails=el('details','scv2-provider-details');providerDetails.append(el('summary','','منصات المشاهدة الرسمية والخيارات الخارجية'),providerGrid,jw);watchSources.append(providerDetails);

 const votes=read('sharafCinemaV3Votes',{}),vote=votes[key(x)]||{like:0,dislike:0},votePanel=el('section','scv2-vote-panel');
 const voteHead=el('div','scv2-vote-head');voteHead.append(el('strong','','هل أعجبك الفيلم؟'));
 const voteButtons=el('div','scv2-vote-buttons');
 const like=el('button','','👍  '+vote.like),dislike=el('button','','👎  '+vote.dislike);
 like.onclick=()=>{vote.like++;votes[key(x)]=vote;write('sharafCinemaV3Votes',votes);like.textContent='👍  '+vote.like};
 dislike.onclick=()=>{vote.dislike++;votes[key(x)]=vote;write('sharafCinemaV3Votes',votes);dislike.textContent='👎  '+vote.dislike};
 voteButtons.append(like,dislike);voteHead.append(voteButtons);votePanel.append(voteHead);
 const sum=vote.like+vote.dislike,percent=sum?Math.round(vote.like/sum*100):0,bar=el('div','scv2-vote-bar'),positive=el('span','scv2-vote-positive'),negative=el('span','scv2-vote-negative');positive.style.width=percent+'%';negative.style.width=(100-percent)+'%';bar.append(positive,negative);votePanel.append(bar,el('small','scv2-vote-summary',percent+'% أعجبهم · '+sum+' تقييماً'));
 const infoPanel=el('section','scv2-film-info');infoPanel.id='scv2FilmInfo';infoPanel.append(el('h2','','القصة والمعلومات'),el('p','',x.description||'لا يتوفر ملخص لهذا الفيلم حالياً.'));
 if(x.cast?.length)infoPanel.append(el('h3','','طاقم التمثيل'),el('p','',x.cast.slice(0,16).join(' · ')));
 if(x.director)infoPanel.append(el('p','','الإخراج: '+x.director));
 const commentsPanel=el('section','scv2-comments-notice');commentsPanel.id='scv2CommentsNotice';commentsPanel.hidden=true;commentsPanel.textContent='قسم التعليقات قيد التجهيز.';
 root.append(layout,meta,actions,toolbar,watchSources,votePanel,infoPanel,commentsPanel);
}
const LICENSE=/creativecommons\.org\/(licenses\/(by|by-sa)\/(2\.0|2\.5|3\.0|4\.0)|publicdomain\/(mark|zero)\/1\.0)/i;
function fileURL(id,file){return 'https://archive.org/download/'+encodeURIComponent(id)+'/'+String(file).split('/').map(encodeURIComponent).join('/')}
async function resolveSources(x,autoPlay=false){
 if(!autoPlay)$('scv2ServerSheet').hidden=false;$('scv2ServerTitle').textContent='سيرفرات المشاهدة · '+name(x);
 $('scv2ServerList').replaceChildren(el('p','scv2-server-loading','نفحص المصادر المفتوحة المطابقة لهذا الفيلم…'));
 $('scv2ServerStatus').textContent='يُعرض فقط ملف فيديو اجتاز فحص الترخيص ووجود الملف.';$('scv2PlayerPanel').hidden=false;$('scv2PlayerTitle').textContent=name(x);$('scv2PlayerStatus').textContent='جارٍ التحقق من مصدر الفيلم…';
 state.sources=[];
 try{
  // Catalogue entries already contain licence-checked, Range-verified variants.
  // Reuse them directly instead of re-fetching IA metadata and rejecting a valid
  // catalogue item because a second metadata request is temporarily unavailable.
  if(x.archiveIdentifier&&Array.isArray(x.archiveVariants)&&x.archiveVariants.length){
   state.sources.push({name:name(x),license:x.licenseurl,variants:x.archiveVariants,subtitles:x.archiveSubtitles||[]});
  }else if(x.archiveIdentifier){
   const source=await iaRecord({identifier:x.archiveIdentifier,title:name(x),licenseurl:x.licenseurl,year:x.year});
   if(source)state.sources.push({name:source.name,license:source.licenseurl,variants:source.archiveVariants,subtitles:source.archiveSubtitles});
  }
  if(!x.archiveIdentifier){
   const q='mediatype:movies AND title:('+name(x).replace(/[^\w\s-]/g,' ').slice(0,70)+') AND (licenseurl:*publicdomain* OR licenseurl:*by/4.0* OR licenseurl:*by-sa/4.0* OR licenseurl:*by/3.0* OR licenseurl:*by-sa/3.0*)';
   const u='https://archive.org/advancedsearch.php?q='+encodeURIComponent(q)+'&fl[]=identifier&fl[]=title&fl[]=year&fl[]=licenseurl&rows=20&output=json&sort[]=downloads+desc';
   const data=await requestJSON(u,{headers:{Accept:'application/json'}},12000);
   const docs=data.response?.docs||[],norm=v=>String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
   const wanted=norm(name(x)),tokens=v=>new Set(norm(v).split(/\s+/).filter(t=>t.length>1));
   const score=v=>{const a=tokens(wanted),b=tokens(v);let n=0;a.forEach(t=>{if(b.has(t))n++});return n/Math.max(1,a.size)};
   const candidates=docs.filter(d=>IA_LICENSE.test(d.licenseurl||'')&&(norm(d.title)===wanted||score(d.title)>=.8)).sort((a,b)=>score(b.title)-score(a.title)).filter(d=>!x.year||!d.year||Math.abs(Number(String(x.year).slice(0,4))-Number(d.year))<=2).slice(0,5);
   for(let i=0;i<candidates.length;i+=2){
    const batch=await Promise.allSettled(candidates.slice(i,i+2).map(d=>iaRecord(d)));
    batch.forEach(r=>{if(r.status==='fulfilled'&&r.value)state.sources.push({name:r.value.name,license:r.value.licenseurl,variants:r.value.archiveVariants,subtitles:r.value.archiveSubtitles})});
    $('scv2ServerStatus').textContent='تم فحص '+Math.min(i+2,candidates.length)+' من '+candidates.length+' نتائج محتملة…';
   }
  }
  if(!autoPlay)renderServers(x);
 }catch(e){
  const box=el('div','scv2-server-empty');
  box.append(el('p','','تعذر الوصول إلى فهرس الأفلام المرخصة الآن. لم نعثر على مصدر مؤكد، لذلك لن نعرض رابطاً غير متحقق منه.'));
  const retry=el('button','scv2-server-retry','إعادة فحص المصادر');retry.type='button';retry.onclick=()=>resolveSources(x);box.append(retry);
  $('scv2ServerList').replaceChildren(box);
  $('scv2ServerStatus').textContent='توقف الفحص بأمان؛ يمكنك إعادة المحاولة عند تحسن الاتصال.';
 }
 if(autoPlay){
  if(state.sources.length&&state.sources[0].variants?.length)play(x,state.sources[0],state.sources[0].variants[0]);
  else{$('scv2PlayerPanel').hidden=false;$('scv2PlayerPlaceholder').hidden=false;$('scv2PlayerStatus').textContent='لم نعثر على مصدر مرخّص قابل للتشغيل لهذا الفيلم حالياً. لم نعرض رابطاً وهمياً.';$('scv2PlayerPanel').scrollIntoView({behavior:'smooth',block:'start'});}
 }
}
function renderServers(x){const list=$('scv2ServerList');list.replaceChildren();if(!state.sources.length){const box=el('div','scv2-server-empty');box.append(el('p','','لا يوجد حالياً ملف فيديو مطابق اجتاز فحص الترخيص لهذا الفيلم. بيانات الفيلم وملصقه لا تعني أن بثه متاح مجاناً.'));const retry=el('button','scv2-server-retry','إعادة فحص المصادر');retry.type='button';retry.onclick=()=>resolveSources(x);box.append(retry);list.append(box);$('scv2ServerStatus').textContent='لا توجد مصادر تشغيل مؤكدة لهذا العنوان.';return}state.sources.forEach((s,i)=>{const row=el('article','scv2-server-card'),head=el('div','scv2-server-head');head.append(el('strong','', 'السيرفر '+(i+1)+' · '+s.name),el('span','scv2-server-license','مرخّص'));row.append(head);s.variants.forEach(v=>{const group=el('div','scv2-server-variant'),b=el('button','scv2-quality-button','▶  '+v.label),d=el('button','scv2-download-button','↓ تحميل');b.onclick=()=>play(x,s,v);d.onclick=()=>{const a=document.createElement('a');a.href=v.url;a.download=(name(x).replace(/[^\w\u0600-\u06FF-]+/g,'_')||'film')+'.mp4';a.target='_blank';document.body.append(a);a.click();a.remove()};group.append(b,d);row.append(group)});list.append(row)});$('scv2ServerStatus').textContent='تم العثور على '+state.sources.length+' مصدر اجتاز فحص الترخيص ووجود ملف فيديو.'}
function closeServers(){$('scv2ServerSheet').hidden=true}
function focusCinemaPlayer(){const panel=$('scv2PlayerPanel');if(!panel)return;panel.hidden=false;panel.style.scrollMarginTop='14px';panel.scrollIntoView({behavior:'smooth',block:'start'});panel.setAttribute('tabindex','-1');try{panel.focus({preventScroll:true})}catch{}}
function play(x,s,v){closeServers();const panel=$('scv2PlayerPanel'),video=$('scv2Video');panel.hidden=false;$('scv2PlayerTitle').textContent=name(x);$('scv2PlayerPlaceholder').hidden=true;video.hidden=false;video.style.removeProperty('display');video.controls=true;video.poster=poster(x);video.pause();video.removeAttribute('src');video.load();video.src=v.url;video.load();$('scv2PlayerStatus').textContent='تم اختيار المصدر '+v.label+'؛ جارٍ تحميل الفيديو…';video.onloadedmetadata=()=>$('scv2PlayerStatus').textContent='تم تحميل بيانات الفيديو. اضغط تشغيل إذا لم يبدأ تلقائياً.';video.onplaying=()=>$('scv2PlayerStatus').textContent='تأكيد التشغيل: الفيلم يعمل الآن داخل سينما شرف.';video.onwaiting=()=>$('scv2PlayerStatus').textContent='الفيديو متوقف مؤقتاً بسبب تحميل البيانات…';video.onstalled=()=>$('scv2PlayerStatus').textContent='تأخر وصول بيانات الفيديو؛ ننتظر استجابة المصدر.';video.onerror=()=>{$('scv2PlayerStatus').textContent='فشل تشغيل المصدر (رمز '+(video.error?.code||'غير معروف')+'). جرّب جودة أو مصدراً آخر.'};video.ontimeupdate=()=>{if(video.currentTime>0){state.progress[key(x)]={item:x,time:video.currentTime,updated:Date.now()};write('sharafCinemaV3Progress',state.progress)}};const quality=$('scv2Quality');quality.replaceChildren();s.variants.forEach((q,i)=>quality.append(new Option(q.label,String(i))));quality.hidden=s.variants.length<2;quality.onchange=()=>{const t=video.currentTime,wasPlaying=!video.paused;video.pause();video.src=s.variants[Number(quality.value)].url;video.load();video.addEventListener('loadedmetadata',()=>{try{video.currentTime=t}catch{}if(wasPlaying)video.play().catch(()=>{$('scv2PlayerStatus').textContent='تم تغيير الجودة. اضغط تشغيل لاستكمال المشاهدة.'})},{once:true})};const sub=$('scv2PlayerSubtitle');sub.replaceChildren(new Option('بدون ترجمة',''));s.subtitles.forEach((q,i)=>sub.append(new Option(q.label,String(i))));sub.onchange=()=>{video.querySelectorAll('track').forEach(t=>t.remove());const q=s.subtitles[Number(sub.value)];if(q){const track=document.createElement('track');track.kind='subtitles';track.label=q.label;track.srclang=q.language;track.src=q.url;track.default=true;video.append(track)}};focusCinemaPlayer();video.play().catch(()=>$('scv2PlayerStatus').textContent='المصدر جاهز لكن المتصفح منع التشغيل التلقائي؛ اضغط زر التشغيل داخل الفيديو.')}
function closePlayer(){const v=$('scv2Video');v.pause();v.removeAttribute('src');v.load();v.hidden=false;v.style.removeProperty('display');const f=$('scv2ProviderFrame');if(f){f.src='about:blank';f.hidden=true}$('scv2PlayerPanel').hidden=true}
async function search(){
 const q=$('scv2SearchInput').value.trim();if(!q)return;
 push('search');$('scv2SearchTitle').textContent='نتائج الأفلام القابلة للتشغيل: '+q;
 $('scv2SearchResults').replaceChildren(el('p','scv2-loading','نبحث عن أفلام طويلة مرخصة ونتحقق من ملفات تشغيلها…'));
 try{
  const results=await archiveCatalog(q,1);
  $('scv2SearchResults').replaceChildren();
  results.filter(x=>x.archiveVariants?.length).forEach(x=>$('scv2SearchResults').append(card(x)));
  if(!results.length)$('scv2SearchResults').append(el('p','scv2-empty','لم نعثر على فيلم مطابق اجتاز فحص الترخيص وملف التشغيل. جرّب اسماً آخر.'));
 }catch{$('scv2SearchResults').replaceChildren(el('p','scv2-empty','تعذر التحقق من نتائج البحث حالياً.'))}
}
$('scv2SearchToggle').onclick=()=>$('scv2Searchbar').classList.toggle('open');$('scv2SearchBtn').onclick=search;$('scv2SearchInput').onkeydown=e=>{if(e.key==='Enter')search()};$('scv2HeroExplore').onclick=()=>listing('movies');document.querySelectorAll('#cinema [data-scv2-tab]').forEach(b=>b.onclick=()=>b.dataset.scv2Tab==='home'?(state.view='home',state.stack=[],showView()):listing(b.dataset.scv2Tab));
$('scv2LoadMore').onclick=async()=>{
 const b=$('scv2LoadMore');b.disabled=true;
 try{
  if(!['free','movies'].includes(state.tab)){b.hidden=true;return}
  const extra=await archiveCatalog('',++state.archivePage);
  const seen=new Set(state.archiveMovies.map(x=>x.archiveIdentifier));
  const fresh=extra.filter(x=>x.archiveIdentifier&&!seen.has(x.archiveIdentifier)&&x.archiveVariants?.length);
  state.archiveMovies.push(...fresh);state.movies=state.archiveMovies;
  $('scv2ListingGrid').replaceChildren();state.movies.forEach(x=>$('scv2ListingGrid').append(card(x)));
  if(!fresh.length)b.hidden=true;
 }catch{}finally{b.disabled=false}
};
$('scv2Back').onclick=back;$('scv2BackListing').onclick=back;$('scv2SearchBack').onclick=back;$('scv2ClosePlayer').onclick=closePlayer;$('scv2PlayerLibrary').onclick=()=>{closePlayer();back()};$('scv2ServerClose').onclick=closeServers;$('scv2ServerSheet').onclick=e=>{if(e.target===$('scv2ServerSheet'))closeServers()};$('scv2Fullscreen').onclick=()=>{const v=$('scv2Video');if(v.requestFullscreen)v.requestFullscreen();else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('scv2ServerSheet').hidden)closeServers();else if(!$('scv2PlayerPanel').hidden)closePlayer()}});if(window.Capacitor?.Plugins?.App?.addListener)window.Capacitor.Plugins.App.addListener('backButton',()=>{if($('cinema')?.classList.contains('active'))back()}).catch?.(()=>{});window.addEventListener('popstate',()=>{if($('cinema')?.classList.contains('active'))back()});loadHome();
})();