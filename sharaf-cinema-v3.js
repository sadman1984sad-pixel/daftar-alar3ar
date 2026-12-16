(()=>{'use strict';
const ROOT=document.getElementById('cinema');if(!ROOT||ROOT.dataset.sharafCinemaV3==='1')return;ROOT.dataset.sharafCinemaV3='1';
const API='https://v3-cinemeta.strem.io',CATALOG='./cinema/catalog.json?v=2',STORE='sharafCinemaV4';
const $=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const state={all:[],free:[],view:'home',selected:null,tab:'home',genre:'الكل',year:'all',availability:'all',page:1,favorites:read('favorites',[]),progress:(()=>{const p=read('progress',[]);return Array.isArray(p)?p:Object.values(p||{})})()};
function read(k,d){try{return JSON.parse(localStorage.getItem(STORE+':'+k)||'null')??d}catch{return d}}
function save(k,v){try{localStorage.setItem(STORE+':'+k,JSON.stringify(v))}catch{}}
function name(x){return x?.name||x?.title||'فيلم'}
function itemId(x){return x?.imdb_id||x?.archiveIdentifier||x?.id||name(x)}
function safeUrl(s){try{const u=new URL(s);return u.protocol==='https:'?u.href:''}catch{return ''}}
function fallbackNode(title){const replacement=$('div','shc-poster shc-poster-fallback',title);replacement.setAttribute('role','img');replacement.setAttribute('aria-label',title);return replacement}
const translationPending=new Map();
function imageCandidates(x){
 const list=[];const add=value=>{const u=safeUrl(value);if(u&&!list.includes(u))list.push(u)};
 add(x?.poster);add(x?.background);
 const imdb=String(x?.imdb_id||'').trim();
 if(/^tt\d+$/i.test(imdb)){
  add('https://images.metahub.space/poster/medium/'+imdb+'/img');
  add('https://images.metahub.space/background/medium/'+imdb+'/img');
 }
 return list;
}
function bindPoster(img,x){
 const candidates=imageCandidates(x);let index=0;
 img.alt=name(x);img.loading='lazy';img.decoding='async';img.referrerPolicy='strict-origin-when-cross-origin';
 if(!candidates.length){img.replaceWith(fallbackNode(name(x)));return}
 img.onerror=()=>{index++;if(index<candidates.length){img.src=candidates[index];return}if(img.isConnected)img.replaceWith(fallbackNode(name(x)))};
 img.src=candidates[0];
}
function decodeTranslation(value){return String(value||'').replace(/&#39;|&#x27;/gi,"'").replace(/&quot;/gi,'"').replace(/&amp;/gi,'&').replace(/&lt;/gi,'<').replace(/&gt;/gi,'>')}
async function translateArabic(value){
 const raw=String(value||'').trim();if(!raw||/[\u0600-\u06FF]/.test(raw))return raw;
 const query=raw.length>440?raw.slice(0,440).replace(/\s+\S*$/,''):raw;
 const cached=read('arabic:'+query,null);if(cached)return cached;
 if(translationPending.has(query))return translationPending.get(query);
 const task=(async()=>{try{
  const endpoint='https://api.mymemory.translated.net/get?q='+encodeURIComponent(query)+'&langpair=en%7Car&mt=1';
  const response=await fetch(endpoint,{cache:'force-cache'});if(!response.ok)return null;
  const data=await response.json(),translated=decodeTranslation(data?.responseData?.translatedText).trim();
  if(Number(data?.responseStatus)!==200||!translated||translated.toLocaleLowerCase()===query.toLocaleLowerCase())return null;
  save('arabic:'+query,translated);return translated;
 }catch(error){console.warn('Sharaf Cinema Arabic translation unavailable',error);return null}})();
 translationPending.set(query,task);try{return await task}finally{translationPending.delete(query)}
}
function applyArabicText(node,originalNode,raw){
 const source=String(raw||'').trim();if(!source||/[\u0600-\u06FF]/.test(source))return;
 const cached=read('arabic:'+source,null);
 if(cached){node.textContent=cached;originalNode.textContent='الأصل: '+source;originalNode.hidden=false;return}
 translateArabic(source).then(translated=>{if(!translated||translated===source||!node.isConnected)return;node.textContent=translated;originalNode.textContent='الأصل: '+source;originalNode.hidden=false}).catch(()=>{});
}
const GENRE_AR={'Action':'أكشن','Adventure':'مغامرة','Animation':'رسوم متحركة','Biography':'سيرة ذاتية','Comedy':'كوميديا','Crime':'جريمة','Documentary':'وثائقي','Drama':'دراما','Family':'عائلي','Fantasy':'فانتازيا','History':'تاريخي','Horror':'رعب','Music':'موسيقي','Mystery':'غموض','Romance':'رومانسي','Sci-Fi':'خيال علمي','Science Fiction':'خيال علمي','Sport':'رياضي','Thriller':'إثارة','War':'حربي','Western':'ويسترن'};
function genreArabic(value){return GENRE_AR[value]||value}
function normalizeMetaTitle(value){return String(value||'').toLocaleLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/\b(18|19|20)\d{2}\b/g,' ').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ')}
function sameReleaseYear(a,b){const ya=Number(String(a||'').match(/\b(18|19|20)\d{2}\b/)?.[0]||0),yb=Number(String(b||'').match(/\b(18|19|20)\d{2}\b/)?.[0]||0);return !ya||!yb||Math.abs(ya-yb)<=1}
function card(x,translateTitle=false){
 const b=$('button','shc-card');b.type='button';b.setAttribute('aria-label','تفاصيل '+name(x));
 const img=$('img','shc-poster');b.append(img);bindPoster(img,x);
 const title=$('span','shc-card-title',name(x)),original=$('small','shc-card-original',name(x));original.hidden=true;
 b.append(title,original,$('small','shc-card-meta',[yearOf(x)||x.year,x.type==='series'?'مسلسل':'فيلم'].filter(Boolean).join(' · ')),$('small','shc-card-status',x.archiveVariants?.length?'رابط M3U متاح للتجربة':'لا يوجد بث ضمن M3U'));
 if(translateTitle)applyArabicText(title,original,name(x));
 b.onclick=()=>details(x);return b;
}
function section(root,kicker,title,items,translateTitles=false){
 const s=$('section','shc-section'),h=$('div','shc-section-head'),copy=$('div');
 copy.append($('small','',kicker),$('h2','',title));h.append(copy);s.append(h);
 const row=$('div','shc-row');(items||[]).slice(0,24).forEach(x=>row.append(card(x,translateTitles)));
 if(!row.children.length)row.append(empty('لا توجد عناوين في هذا القسم حالياً.'));
 s.append(row);root.append(s);
}
function empty(t){return $('div','shc-empty',t)}
function status(t){const n=ROOT.querySelector('#shcStatus');if(n)n.textContent=t}
function shell(){ROOT.innerHTML='';const app=$('div','shc-app');const top=$('header','shc-top'),brand=$('div','shc-brand'),mark=$('div','shc-brand-mark','▶'),bt=$('div'),b=$('b','','SHARAF CINEMA'),sm=$('small','','تجربة سينمائية مستقلة');bt.append(b,sm);brand.append(mark,bt);const back=$('button','shc-iconbtn','⌂');back.type='button';back.onclick=home;top.append(brand,back);const search=$('form','shc-search'),input=$('input');input.type='search';input.placeholder='ابحث عن اسم فيلم أو مسلسل…';input.setAttribute('aria-label','بحث');const submit=$('button','shc-btn primary','بحث');submit.type='submit';search.append(input,submit);search.onsubmit=e=>{e.preventDefault();searchCatalog(input.value.trim())};const hero=$('section','shc-hero'),hc=$('div','shc-hero-copy');hc.append($('small','shc-kicker','SHARAF CINEMA ORIGINAL EXPERIENCE'),$('h1','','اكتشف حكايتك القادمة'),$('p','','مكتبة سينمائية واسعة ببيانات موثوقة، وصفحات أفلام واضحة، ومصادر مشاهدة رسمية أو ملفات مجانية مرخّصة عند توفرها.'),$('button','shc-btn primary','استكشف المكتبة'));hc.lastChild.onclick=()=>showTab('movies');hero.append(hc);const tabs=$('nav','shc-tabs');[['home','الرئيسية'],['movies','أفلام M3U'],['series','مسلسلات M3U'],['recent','أفلام حديثة خارج M3U'],['favorites','مفضلتي']].forEach(([id,label])=>{const btn=$('button',id==='home'?'active':'',label);btn.type='button';btn.dataset.tab=id;btn.onclick=()=>showTab(id);tabs.append(btn)});const genreBar=$('nav','shc-genrebar');genreBar.id='shcGenreBar';const st=$('div','shc-status','جارٍ تحميل فهرس الأفلام…');st.id='shcStatus';const spotlight=$('section','shc-spotlight shc-hidden');spotlight.id='shcSpotlight';const main=$('main');main.id='shcMain';const player=$('section','shc-player shc-hidden');player.id='shcPlayer';player.append($('h2','','مشغّل سينما شرف'),$('p','shc-status','يدعم ملفات MP4 وWebM وOGG، وبث HLS وMPEG-DASH وMPEG-TS عند دعم المتصفح والجهاز.'),$('video',''));const playerStatus=$('p','shc-status','اختر فيلماً لبدء التشغيل.');playerStatus.id='shcPlayerStatus';const tools=$('div','shc-actions'),quality=$('select'),subtitle=$('select'),full=$('button','shc-btn','ملء الشاشة');quality.setAttribute('aria-label','مصدر التشغيل والجودة');subtitle.setAttribute('aria-label','الترجمة');quality.id='shcQuality';subtitle.id='shcSubtitle';tools.append(quality,subtitle,full);player.append(tools);player.append(playerStatus);const pv=player.querySelector('video');pv.controls=true;pv.playsInline=true;pv.preload='metadata';full.onclick=()=>{if(pv.requestFullscreen)pv.requestFullscreen();else if(pv.webkitEnterFullscreen)pv.webkitEnterFullscreen()};const footer=$('footer','shc-footer','بيانات الأفلام من Cinemeta. التشغيل المباشر يقتصر على الملفات المرخّصة المتاحة؛ وتُفتح خدمات البث التجارية عبر صفحاتها الرسمية.');app.append(top,search,hero,spotlight,player,tabs,genreBar,st,main,footer);ROOT.append(app);state.nodes={app,hero,spotlight,tabs,main,player,input,playerStatus,genreBar,quality:player.querySelector('#shcQuality'),subtitle:player.querySelector('#shcSubtitle')}}
async function load(){shell();try{const genres=['Action','Adventure','Comedy','Drama','Thriller','Romance','Animation','Documentary','Family','Horror'];const requests=[fetch(API+'/catalog/movie/top.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('movie catalog '+r.status);return r.json()}),fetch(API+'/catalog/series/top.json',{cache:'no-store'}).then(r=>r.ok?r.json():{metas:[]}).catch(()=>({metas:[]})),...genres.map(g=>fetch(API+'/catalog/movie/top/genre='+encodeURIComponent(g)+'.json',{cache:'no-store'}).then(r=>r.ok?r.json():{metas:[]}).catch(()=>({metas:[]}))),fetch(CATALOG,{cache:'no-store'}).then(r=>r.ok?r.json():{movies:[]}).catch(()=>({movies:[]})),fetch(new URL('cinema/m3u-catalog.json?release=20261216-3',document.baseURI).href,{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('M3U catalog HTTP '+r.status);return r.json()}).catch(e=>{console.error('Sharaf Cinema M3U catalogue failed',e);return {items:[],_loadError:e.message}})];const results=await Promise.all(requests);const m3u=results.pop();const free=results.pop();const unique=new Map();results.forEach(d=>(d.metas||[]).forEach(x=>{if(x.imdb_id)unique.set(x.imdb_id,x)}));state.all=[...unique.values()].filter(validMeta);const archive=[];const external=(m3u.items||[]).filter(x=>Array.isArray(x.variants)&&x.variants.some(v=>v.url&&v.evidence)).map(x=>({...x,id:x.id||x.title,archiveIdentifier:x.id||x.title,name:x.title,title:x.title,licenseVerified:true,playable:true,source:(x.sources||[]).join('، '),rightsEvidence:x.variants.map(v=>v.evidence).join(' · '),genres:Array.isArray(x.genres)&&x.genres.length?x.genres:['غير مصنف'],archiveVariants:x.variants.filter(v=>v.url&&v.evidence).map(v=>({url:v.url,label:v.sourceName+' · '+(v.verification||'ملف مباشر'),type:(v.url.split('?')[0].split('.').pop()||'MP4').toUpperCase(),size:0}))}));const m3uNameKey=new Set(external.map(x=>name(x).toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu,'')));state.all=state.all.filter(x=>{const y=Number(x.year)||0,key=name(x).toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');return y>=2020&&y<=2026&&!m3uNameKey.has(key)});const merged=new Map();[...archive,...external].forEach(x=>merged.set(x.id||x.archiveIdentifier,x));state.free=[...merged.values()];renderHome();status('تم تحميل '+state.all.length+' عنواناً معلوماتياً، و'+state.free.length+' عنواناً قابلاً للتشغيل من فهرس M3U العالمي'+(m3u._loadError?' — تعذر تحميل الفهرس: '+m3u._loadError:'' )+'.')}catch(e){status('تعذر تحميل بيانات الأفلام الآن. تحقق من الاتصال ثم أعد المحاولة.');state.nodes.main.replaceChildren(empty('لم نعرض عناوين وهمية. تعذر الوصول إلى فهرس الأفلام.'))}}
function validMeta(x){const t=name(x).toLowerCase();return !!(x.imdb_id&&safeUrl(x.poster))&&!/(nudist|porn|xxx|erotic|exploitation|grindhouse|double feature|video quality upgrade|gameplay|walkthrough|trailer|teaser|shorts|episode \d+)/i.test(t)}
function renderGenreButtons(){const bar=state.nodes.genreBar;bar.replaceChildren();const counts=new Map();for(const x of state.free)for(const g of (x.genres||['غير مصنف']))counts.set(g,(counts.get(g)||0)+1);[['الكل',state.free.length],...["أكشن","إثارة","رعب","مغامرة","جريمة","خيال علمي","غموض","دراما","كوميديا","رومانسية","عائلي","أطفال","رسوم متحركة","وثائقي","تاريخي","حربي","كلاسيكي"].map(g=>[g,counts.get(g)||0])].filter(([g,n])=>g==='الكل'||n>0).forEach(([g,n])=>{const b=$('button',state.genre===g?'active':'',g+' ('+n+')');b.type='button';b.onclick=()=>{state.genre=g;renderGenreButtons();renderGenreList(g)};bar.append(b)})}
function renderGenreList(g){
 state.tab='movies';state.genre=g;state.year='all';state.availability='all';state.page=1;
 state.nodes.hero.classList.add('shc-hidden');state.nodes.spotlight.replaceChildren();state.nodes.spotlight.classList.add('shc-hidden');
 renderCollection();
}
function renderHome(){state.nodes.spotlight.replaceChildren();state.nodes.spotlight.classList.add('shc-hidden');state.nodes.main.replaceChildren();const m=state.nodes.main;const intro=$('section','shc-section');intro.append($('h2','','مكتبة سينما شرف'),$('p','shc-status','اختر نوع المكتبة. أفلام M3U ومسلسلات M3U منفصلان، والأفلام الحديثة خارج قوائم M3U في تبويب مستقل.'));m.append(intro);section(m,'المكتبة الأولى','أفلام من ملفات M3U فقط',state.free.filter(x=>x.type!=='series').slice(0,10),true);section(m,'المكتبة الثانية','مسلسلات وحلقات من ملفات M3U فقط',state.free.filter(x=>x.type==='series').slice(0,10),true);section(m,'دليل منفصل','أفلام حديثة خارج قوائم M3U — معلومات فقط',state.all.slice(0,10),true);}
function yearOf(x){const y=Number(x?.year||String(name(x)).match(/\b(19\d{2}|20\d{2})\b/)?.[1]||0);return y>=1888&&y<=2026?y:0}
function yearGroup(x){const y=yearOf(x);if(!y)return 'unknown';if(y>=2020)return '2020-2026';if(y>=2010)return '2010-2019';if(y>=2000)return '2000-2009';return 'classic'}
function showTab(tab){state.tab=tab;state.genre='الكل';state.year='all';state.availability='all';state.page=1;state.view='list';state.nodes.spotlight.replaceChildren();state.nodes.spotlight.classList.add('shc-hidden');state.nodes.hero.classList.add('shc-hidden');state.nodes.player.classList.add('shc-hidden');state.nodes.tabs.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));renderCollection()}
function renderCollection(){const m=state.nodes.main;m.replaceChildren();state.nodes.genreBar.replaceChildren();const isRecent=state.tab==='recent',isSeries=state.tab==='series',isFavorites=state.tab==='favorites';let items=isRecent?[...state.all]:isFavorites?[...state.free,...state.all].filter((x,i,a)=>state.favorites.includes(itemId(x))&&a.findIndex(y=>itemId(y)===itemId(x))===i):state.free.filter(x=>isSeries?x.type==='series':x.type!=='series');const title=isRecent?'أفلام حديثة خارج قوائم M3U':isSeries?'مسلسلات M3U':isFavorites?'مفضلتي':'أفلام M3U';m.append($('h2','',title));m.append($('p','shc-status',isRecent?'دليل معلوماتي فقط: هذه الأفلام لا تظهر ضمن قوائم M3U ولا يتوفر لها بث داخل القسم حالياً.':isFavorites?'العناوين المحفوظة من مكتبات شرف.':'تعرض هذه المكتبة العناوين الموجودة فعلياً في ملفات M3U فقط. حالة «رابط متاح للتجربة» لا تعني ضمان التشغيل على كل جهاز.'));const controls=$('div','shc-library-filters');const year=$('select');year.setAttribute('aria-label','تصنيف الأعوام');[['all','كل الأعوام'],['2020-2026','2020–2026'],['2010-2019','2010–2019'],['2000-2009','2000–2009'],['classic','كلاسيكيات قبل 2000'],['unknown','السنة غير معروفة']].forEach(([v,l])=>{const o=$('option','',l);o.value=v;year.append(o)});year.value=state.year;year.onchange=()=>{state.year=year.value;state.page=1;renderCollection()};const availability=$('select');availability.setAttribute('aria-label','حالة مصدر البث');[['all','كل الحالات'],['available','لها رابط M3U'],['unavailable','لا يوجد رابط بث']].forEach(([v,l])=>{const o=$('option','',l);o.value=v;availability.append(o)});availability.value=state.availability;availability.onchange=()=>{state.availability=availability.value;state.page=1;renderCollection()};controls.append(year,availability);m.append(controls);const counts=new Map();items.forEach(x=>counts.set(yearGroup(x),(counts.get(yearGroup(x))||0)+1));const years=$('nav','shc-year-groups');[['2020-2026','2020–2026'],['2010-2019','2010–2019'],['2000-2009','2000–2009'],['classic','كلاسيكيات'],['unknown','سنة غير معروفة']].forEach(([v,l])=>{const b=$('button',state.year===v?'active':'',l+' ('+(counts.get(v)||0)+')');b.type='button';b.onclick=()=>{state.year=v;state.page=1;renderCollection()};years.append(b)});m.append(years);let shown=items.filter(x=>(state.year==='all'||yearGroup(x)===state.year)&&(state.genre==='الكل'||(x.genres||[]).includes(state.genre)));if(state.availability==='available')shown=shown.filter(x=>Array.isArray(x.archiveVariants)&&x.archiveVariants.length>0);if(state.availability==='unavailable')shown=shown.filter(x=>!Array.isArray(x.archiveVariants)||!x.archiveVariants.length);shown.sort((a,b)=>(yearOf(b)||0)-(yearOf(a)||0)||name(a).localeCompare(name(b)));const grid=$('div','shc-grid');const pages=Math.max(1,Math.ceil(shown.length/10));state.page=Math.min(state.page,pages);const first=(state.page-1)*10;shown.slice(first,first+10).forEach(x=>grid.append(card(x,true)));if(!grid.children.length)grid.append(empty(isRecent?'لا توجد أفلام حديثة إضافية في دليل المعلومات حالياً.':'لا توجد عناوين في هذا التصنيف حالياً.'));m.append(grid);const pager=$('nav','shc-library-pager');const prev=$('button','shc-btn','السابق'),next=$('button','shc-btn','التالي');prev.type=next.type='button';prev.disabled=state.page===1;next.disabled=state.page===pages;prev.onclick=()=>{state.page--;renderCollection();state.nodes.main.scrollIntoView({behavior:'smooth',block:'start'})};next.onclick=()=>{state.page++;renderCollection();state.nodes.main.scrollIntoView({behavior:'smooth',block:'start'})};pager.append(prev,$('span','shc-status','صفحة '+state.page+' من '+pages+' · '+shown.length+' عنواناً'),next);m.append(pager);if(isRecent){const hint=$('p','shc-status','هذه العناوين للبحث والتعرّف فقط. لن نضيف إليها روابط تشغيل من خارج قوائم M3U.');m.append(hint)}}

function home(){state.genre='الكل';state.year='all';state.availability='all';state.page=1;state.view='home';state.nodes.spotlight.replaceChildren();state.nodes.spotlight.classList.add('shc-hidden');state.nodes.hero.classList.remove('shc-hidden');state.nodes.player.classList.add('shc-hidden');state.nodes.tabs.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.tab==='home'));renderHome()}
async function searchCatalog(q){if(!q)return;status('جارٍ البحث…');state.nodes.hero.classList.remove('shc-hidden');state.nodes.spotlight.replaceChildren();state.nodes.spotlight.classList.add('shc-hidden');state.nodes.player.classList.add('shc-hidden');state.nodes.main.replaceChildren($('h2','','نتائج البحث: '+q));const needle=q.toLocaleLowerCase();const direct=state.free.filter(x=>name(x).toLocaleLowerCase().includes(needle)||String(x.group||'').toLocaleLowerCase().includes(needle)||(x.genres||[]).some(g=>g.toLocaleLowerCase().includes(needle)));const playableSection=$('section','shc-section');playableSection.append($('h3','','نتائج قابلة للتشغيل داخل شرف'));const directGrid=$('div','shc-grid');direct.forEach(x=>directGrid.append(card(x)));if(!direct.length)directGrid.append(empty('لا توجد مطابقة قابلة للتشغيل في المكتبة المرخّصة.'));playableSection.append(directGrid);state.nodes.main.append(playableSection);status('البحث هنا يقتصر على عناوين المكتبة الحالية. استخدم التبويبات لفصل أفلام M3U ومسلسلات M3U والأفلام الحديثة خارجها.');}
async function findCinemetaMetadata(x){
 const kind=x?.type==='series'?'series':'movie';
 if(x?.imdb_id){const r=await fetch(API+'/meta/'+kind+'/'+encodeURIComponent(x.imdb_id)+'.json',{cache:'force-cache'});if(!r.ok)return null;return (await r.json()).meta||null}
 const raw=String(x?.title||x?.name||'').replace(/\s*\((?:18|19|20)\d{2}\)\s*$/,'').trim();if(!raw)return null;
 const cacheKey='meta:'+kind+':'+normalizeMetaTitle(raw),cached=read(cacheKey,null);if(cached)return cached;
 const response=await fetch(API+'/catalog/'+kind+'/top/search='+encodeURIComponent(raw)+'.json',{cache:'force-cache'});if(!response.ok)return null;
 const catalog=await response.json(),metas=Array.isArray(catalog?.metas)?catalog.metas:[];
 const target=normalizeMetaTitle(raw),exact=metas.filter(m=>normalizeMetaTitle(m.name)===target&&sameReleaseYear(raw,m.year));
 let match=exact[0]||null;
 if(!match){
  const tokens=new Set(target.split(' ').filter(Boolean));
  const ranked=metas.map(m=>{const other=new Set(normalizeMetaTitle(m.name).split(' ').filter(Boolean)),overlap=[...tokens].filter(t=>other.has(t)).length,score=overlap/Math.max(1,new Set([...tokens,...other]).size);return {m,score}})
   .filter(v=>v.score>=0.88&&sameReleaseYear(raw,v.m.year)).sort((a,b)=>b.score-a.score);
  match=ranked[0]?.m||null;
 }
 if(!match?.imdb_id)return null;
 const detailResponse=await fetch(API+'/meta/'+kind+'/'+encodeURIComponent(match.imdb_id)+'.json',{cache:'force-cache'});
 if(!detailResponse.ok)return match;
 const detail=(await detailResponse.json()).meta||match;save(cacheKey,detail);return detail;
}
async function details(x){
 state.selected=x;state.view='detail';state.nodes.player.classList.add('shc-hidden');
 state.nodes.spotlight.replaceChildren($('div','shc-status','جارٍ تحميل معلومات الفيلم…'));
 state.nodes.spotlight.classList.remove('shc-hidden');state.nodes.spotlight.scrollIntoView({behavior:'smooth',block:'start'});
 try{
  const meta=await findCinemetaMetadata(x);
  if(meta){
   const enriched={...x,...meta,name:meta.name||x.name,title:meta.name||x.title,
    poster:x.poster||meta.poster,background:x.background||meta.background,
    description:meta.description||x.description,year:x.year||meta.year,
    runtime:meta.runtime||x.runtime,director:meta.director||x.director,
    cast:meta.cast||x.cast,genres:(x.genres&&x.genres.length)?x.genres:(meta.genres||[])};
   renderDetails(enriched);
  }else renderDetails(x);
 }catch(error){console.warn('Sharaf Cinema metadata lookup failed',error);renderDetails(x)}
}
function renderDetails(x){
 const m=state.nodes.spotlight;m.replaceChildren();
 const back=$('button','shc-btn','← العودة');back.onclick=()=>showTab(state.tab==='home'?'movies':state.tab);m.append(back);
 const detail=$('article','shc-detail'),img=$('img','shc-detail-poster');
 const body=$('div','shc-detail-copy'),title=$('h2','shc-detail-title',name(x));
 const originalTitle=$('small','shc-original-title',name(x));originalTitle.hidden=true;
 const descText=String(x.description||'').trim(),desc=$('p','shc-description',descText||'لم يتوفر ملخص موثوق لهذا العمل في مصدر البيانات حالياً.');
 const originalDesc=$('p','shc-description-original','');originalDesc.hidden=true;
 const meta=$('div','shc-meta'),kind=x.type==='series'?'مسلسل':'فيلم';
 const values=[yearOf(x)||x.year,x.runtime?('المدة: '+x.runtime):'',kind,x.imdbRating?('التقييم: ★ '+x.imdbRating):'',...(Array.isArray(x.genres)?x.genres.map(genreArabic).slice(0,5):[])].filter(Boolean);
 values.forEach(v=>meta.append($('span','shc-chip',String(v))));
 const key=itemId(x),actions=$('div','shc-actions'),fav=$('button','shc-btn',state.favorites.includes(key)?'♥ في المفضلة':'＋ أضف للمفضلة');
 fav.onclick=()=>{state.favorites=state.favorites.includes(key)?state.favorites.filter(v=>v!==key):[...state.favorites,key];save('favorites',state.favorites);fav.textContent=state.favorites.includes(key)?'♥ في المفضلة':'＋ أضف للمفضلة'};
 actions.append(fav);body.append($('small','shc-kicker','سينما شرف'),title,originalTitle,desc,originalDesc,meta);
 if(x.director){const directors=Array.isArray(x.director)?x.director.join('، '):String(x.director);body.append($('p','shc-person-line','إخراج: '+directors))}
 if(Array.isArray(x.cast)&&x.cast.length)body.append($('p','shc-person-line','بطولة: '+x.cast.slice(0,10).join('، ')));
 body.append(actions);detail.append(img,body);m.append(detail);bindPoster(img,x);
 if(/[A-Za-z]/.test(name(x)))applyArabicText(title,originalTitle,name(x));
 if(descText&&/[A-Za-z]/.test(descText)){originalDesc.textContent='الوصف الأصلي: '+descText;applyArabicText(desc,originalDesc,descText.slice(0,440))}
 if(x.licenseVerified&&x.playable&&Array.isArray(x.archiveVariants)&&x.archiveVariants.length>1)m.append($('p','shc-status','عثرنا على '+x.archiveVariants.length+' نسخ من قوائم M3U متعددة. يمكنك التبديل بينها من قائمة المصادر داخل المشغّل.'));
 if(x.licenseVerified&&x.playable&&Array.isArray(x.archiveVariants)&&x.archiveVariants.length){
  const btn=$('button','shc-btn primary','▶ تشغيل الفيلم داخل سينما شرف');btn.onclick=()=>play(x,0);m.append(btn);
  const sources=$('section','shc-source-list');sources.append($('h3','','مصادر التشغيل المتاحة ('+x.archiveVariants.length+')'));
  x.archiveVariants.forEach((v,i)=>{const item=$('div','shc-source-item'),label=$('span','',v.label||('مصدر '+(i+1))),tryBtn=$('button','shc-btn','جرّب هذا المصدر');tryBtn.type='button';tryBtn.onclick=()=>play(x,i);item.append(label,tryBtn);sources.append(item)});
  m.append(sources);
 }else m.append(empty('هذا العنوان متاح في دليل المعلومات فقط، ولا نملك له حالياً ملف تشغيل مباشر مرخّص داخل سينما شرف.'));
}
function playerMessage(message){if(state.nodes?.playerStatus)state.nodes.playerStatus.textContent=message}
const mediaLoaders={};
function loadMediaLibrary(name,url){if(window[name])return Promise.resolve(window[name]);if(mediaLoaders[name])return mediaLoaders[name];mediaLoaders[name]=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=url;s.onload=()=>resolve(window[name]);s.onerror=()=>{delete mediaLoaders[name];reject(Error('تعذر تحميل مكتبة تشغيل '+name))};document.head.append(s)});return mediaLoaders[name]}
async function play(x,preferredIndex=0){
 const v=state.nodes.player.querySelector('video'),variants=(x.archiveVariants||[]).filter(q=>safeUrl(q.url));
 if(!variants.length){playerMessage('لا توجد نسخة تشغيل متاحة لهذا العنوان.');return}
 v.pause();if(state.mediaEngine?.destroy)try{state.mediaEngine.destroy()}catch{}state.mediaEngine=null;
 v.removeAttribute('src');v.querySelectorAll('source,track').forEach(n=>n.remove());v.load();
 const q=state.nodes.quality;q.replaceChildren(...variants.map((item,i)=>{const o=$('option','',item.label||('مصدر '+(i+1)));o.value=String(i);return o}));q.value='0';
 let current=0,manual=false,attempted=new Set();
 const subtitles=state.nodes.subtitle;subtitles.replaceChildren($('option','','بدون ترجمة'));
 (x.archiveSubtitles||[]).filter(t=>safeUrl(t.url)).forEach((item,i)=>{const o=$('option','',item.label||('ترجمة '+(i+1)));o.value=String(i);subtitles.append(o)});
 subtitles.onchange=()=>{v.querySelectorAll('track').forEach(t=>t.remove());const item=(x.archiveSubtitles||[])[Number(subtitles.value)];if(item){const track=document.createElement('track');track.kind='subtitles';track.label=item.label||'ترجمة';track.srclang=item.language||'ar';track.src=item.url;track.default=true;v.append(track)}};
 const next=()=>{for(let i=current+1;i<variants.length;i++)if(!attempted.has(i)){q.value=String(i);attach(i,true);return}const code=v.error?.code;const why=({1:'أُلغي التحميل.',2:'انقطع الاتصال بالمصدر.',3:'تعذر فك ترميز الفيديو؛ قد لا يدعم جهازك هذا الترميز.',4:'الصيغة أو الحاوية غير مدعومة في هذا المتصفح.'})[code]||'تعذر تشغيل جميع النسخ المتاحة.';playerMessage(why+' جرّب مصدراً آخر أو مشغلاً خارجياً.')}
 async function attach(index,autoplay=true){
  const item=variants[index],url=item?.url;if(!item)return;current=index;attempted.add(index);manual=false;
  if(state.mediaEngine?.destroy)try{state.mediaEngine.destroy()}catch{}state.mediaEngine=null;
  v.pause();v.removeAttribute('src');v.querySelectorAll('source').forEach(n=>n.remove());v.load();
  const ext=(new URL(url)).pathname.toLowerCase().split('.').pop();playerMessage('جارٍ تجهيز المصدر '+(item.label||index+1)+' ('+ext.toUpperCase()+')…');
  try{
   if(ext==='m3u8'){
    if(v.canPlayType('application/vnd.apple.mpegurl'))v.src=url;
    else{const Hls=await loadMediaLibrary('Hls','https://cdn.jsdelivr.net/npm/hls.js@1.5.20/dist/hls.min.js');if(!Hls.isSupported())throw Error('HLS غير مدعوم على هذا الجهاز');const h=new Hls({enableWorker:true,lowLatencyMode:false,backBufferLength:90});state.mediaEngine=h;h.on(Hls.Events.ERROR,(_,d)=>{if(d.fatal){playerMessage('خطأ HLS: '+d.details+'؛ أجرب مصدراً آخر…');next()}});h.loadSource(url);h.attachMedia(v)}
   }else if(ext==='mpd'){
    const shaka=await loadMediaLibrary('shaka','https://cdnjs.cloudflare.com/ajax/libs/shaka-player/4.12.6/shaka-player.compiled.js');if(!shaka?.Player.isBrowserSupported())throw Error('MPEG-DASH غير مدعوم على هذا الجهاز');const p=new shaka.Player();state.mediaEngine=p;await p.attach(v);p.addEventListener('error',()=>{playerMessage('خطأ DASH؛ أجرب مصدراً آخر.');next()});await p.load(url);
   }else if(ext==='ts'){
    const mpegts=await loadMediaLibrary('mpegts','https://cdn.jsdelivr.net/npm/mpegts.js@1.7.3/dist/mpegts.min.js');if(!mpegts.isSupported())throw Error('MPEG-TS غير مدعوم في هذا المتصفح');const p=mpegts.createPlayer({type:'mpegts',isLive:false,url},{enableWorker:true,enableStashBuffer:true});state.mediaEngine=p;p.attachMediaElement(v);p.load();
   }else if(['mp4','m4v','webm','ogv','ogg','mov','mkv','avi','3gp','m4a'].includes(ext)){v.src=url}
   else throw Error('امتداد غير معروف: '+ext);
   if(autoplay)await v.play().catch(e=>{playerMessage(e?.name==='NotAllowedError'?'تم تجهيز المصدر. اضغط تشغيل داخل الفيديو.':'تعذر بدء التشغيل: '+e.message)});
  }catch(e){playerMessage(e.message+' أجرب النسخة التالية إن وجدت.');next()}
 }
 q.onchange=()=>{manual=true;attempted.clear();attach(Number(q.value),!v.paused)};
 v.onerror=()=>{if(!manual)next()};
 v.onloadedmetadata=()=>{const saved=state.progress.find(p=>p.id===x.archiveIdentifier);if(saved?.time>0&&Number.isFinite(v.duration)&&saved.time<v.duration)try{v.currentTime=saved.time}catch{}};
 v.oncanplay=()=>playerMessage('المصدر جاهز.');v.onplaying=()=>playerMessage('الفيديو يعمل الآن داخل سينما شرف.');v.onwaiting=()=>playerMessage('جارٍ تحميل بيانات الفيديو…');
 state.nodes.player.classList.remove('shc-hidden');state.nodes.player.classList.remove('shc-hidden');state.nodes.player.scrollIntoView({behavior:'smooth',block:'start'});await attach(Math.min(Math.max(0,preferredIndex),variants.length-1),true);
}
window.SharafCinemaPlayM3U=(x)=>{const url=safeUrl(x?.url);if(!url){status('رابط الفيلم غير صالح.');return}const path=new URL(url).pathname.toLowerCase();const ext=path.split('.').pop()||'mp4';const item={id:x.id||url,archiveIdentifier:x.id||url,name:x.title||'فيلم',title:x.title||'فيلم',type:'movie',archiveVariants:[{url,label:x.source||'مصدر M3U',type:ext.toUpperCase()}],archiveSubtitles:[]};play(item,0)};
load();
})();