(()=>{'use strict';
const ROOT=document.getElementById('cinema');if(!ROOT||ROOT.dataset.sharafCinemaV3==='1')return;ROOT.dataset.sharafCinemaV3='1';
const API='https://v3-cinemeta.strem.io',STORE='sharafCinemaV4';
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
 const archiveId=value=>{try{const u=new URL(String(value||''));if(!/(^|\.)archive\.org$/i.test(u.hostname))return '';const parts=u.pathname.split('/').filter(Boolean);if(parts[0]==='download'&&parts[1])return parts[1];if(parts[0]==='services'&&parts[1]==='img'&&parts[2])return parts[2];if(parts[0]==='details'&&parts[1])return parts[1];return ''}catch{return ''}};
 // Prefer a poster explicitly supplied by the playlist; Archive thumbnails are often landscape previews.
 add(x?.poster);add(x?.posterFallback);
 const posterId=archiveId(x?.poster)||archiveId(x?.posterFallback)||archiveId(x?.background);
 const streamId=[...(Array.isArray(x?.archiveVariants)?x.archiveVariants:[]),...(Array.isArray(x?.variants)?x.variants:[]),...(Array.isArray(x?.sources)?x.sources:[])].map(v=>archiveId(v?.url)||archiveId(v?.src)||archiveId(v?.file)||archiveId(v?.link)).find(Boolean)||archiveId(x?.url)||archiveId(x?.src)||archiveId(x?.file)||archiveId(x?.link)||'';
 const id=posterId||streamId;
 if(id)add('https://archive.org/services/img/'+encodeURIComponent(id));
 if(id)add('https://archive.org/download/'+encodeURIComponent(id)+'/__ia_thumb.jpg');
 const title=String(x?.title||x?.name||'').toLowerCase();
 const portraitCrop=url=>add('https://images.weserv.nl/?url='+encodeURIComponent(url)+'&w=500&h=700&fit=cover&output=jpg');
 if(/\binfection\b/.test(title)&&/2004/.test(title)){add('https://image.tmdb.org/t/p/w500/zCMSiJQ0iigWKaizcHN6Qv0tGqz.jpg');add('https://www.dvdfr.com/images/dvd/covers/200x280/27552922588ac4d43b5d87e2a33ebde3/38652/old-infection.0.jpg')}
 if(/the dead creeper/.test(title)){add('https://invisiblenetwork.tv/thumbs/ia/ShadowFilmsTheDeadCreeper.jpg');add('https://archive.org/services/img/ShadowFilmsTheDeadCreeper');add('https://archive.org/download/ShadowFilmsTheDeadCreeper/__ia_thumb.jpg');portraitCrop('https://archive.org/services/img/ShadowFilmsTheDeadCreeper')}
 if(/film grozy dla dzieci/.test(title)){add('https://www.nowehoryzonty.pl/pliki/grafiki/program10/SZCZECHURA/MORDERCZY_KIELEK_KONTRA_GIGA_KOTEK/pdvd_002.bmp.jpg');portraitCrop('https://archive.org/services/img/film-grozy-dla-dzieci-horror-film-for-kids')}
 const imdb=String(x?.imdb_id||'').trim();
 if(/^tt\d+$/i.test(imdb)){add('https://images.metahub.space/poster/medium/'+imdb+'/img');add('https://images.metahub.space/background/medium/'+imdb+'/img')}
 add(x?.background);
 return list;
}
function suitablePoster(img){
 const w=Number(img?.naturalWidth)||0,h=Number(img?.naturalHeight)||0;
 const ratio=w>0?h/w:0;
 // Archive.org artwork may be square or moderately landscape; the poster frame crops it.
 return w>=120&&h>=120&&ratio>=0.7&&ratio<=2.2;
}
function bindPoster(img,x,placeholder=null){
 const candidates=imageCandidates(x);let nextIndex=0,metaLookupTried=false,timer=null,finalFallback=false;const imageAttempts=[];
 img.alt=name(x);img.loading='eager';img.decoding='async';img.referrerPolicy='no-referrer';
 const clearTimer=()=>{if(timer){clearTimeout(timer);timer=null}};
 const fallback=()=>{clearTimer();finalFallback=true;if(placeholder){placeholder.dataset.imageAttempts=JSON.stringify(imageAttempts);placeholder.hidden=false}if(img.parentNode)img.remove()};
 const tryMetadataArtwork=()=>{
  clearTimer();
  if(finalFallback)return;
  if(metaLookupTried||!(x?.title||x?.name))return fallback();
  metaLookupTried=true;
  const lookupTimer=setTimeout(fallback,7000);
  findCinemetaMetadata(x).then(meta=>{
   clearTimeout(lookupTimer);
   if(finalFallback)return;
   const choices=[safeUrl(meta?.poster),safeUrl(meta?.logo),safeUrl(meta?.background)].filter(Boolean);
   for(const choice of choices)if(!candidates.includes(choice))candidates.push(choice);
   if(nextIndex<candidates.length)tryCandidate();else fallback();
  }).catch(()=>{clearTimeout(lookupTimer);fallback()});
 };
 const tryCandidate=()=>{
  clearTimer();
  if(finalFallback)return;
  if(nextIndex>=candidates.length){tryMetadataArtwork();return}
  const candidate=candidates[nextIndex++];
  img.onload=()=>{clearTimer();if(finalFallback)return;imageAttempts.push({url:candidate,width:img.naturalWidth,height:img.naturalHeight,ratio:img.naturalWidth?Number((img.naturalHeight/img.naturalWidth).toFixed(3)):0});if(suitablePoster(img)){if(placeholder)placeholder.remove()}else tryCandidate()};
  img.onerror=()=>{imageAttempts.push({url:candidate,error:true});if(!finalFallback)tryCandidate()};
  img.src=candidate;
  timer=setTimeout(()=>{if(!finalFallback&&(!img.complete||!suitablePoster(img)))tryCandidate()},5000);
 };
 if(candidates.length)tryCandidate();else tryMetadataArtwork();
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
function playbackRank(item){const format=({MP4:0,M4V:1,WEBM:2,OGV:3,OGG:4,MOV:5,MKV:6,AVI:7,'3GP':8,HLS:9,DASH:10,TS:11})[item.type]??12;return (item.sampleVerified?0:20)+format}
function normalizeMetaTitle(value){return String(value||'').toLocaleLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/\b(18|19|20)\d{2}\b/g,' ').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ')}
function sameReleaseYear(a,b){const ya=Number(String(a||'').match(/\b(18|19|20)\d{2}\b/)?.[0]||0),yb=Number(String(b||'').match(/\b(18|19|20)\d{2}\b/)?.[0]||0);return !ya||!yb||Math.abs(ya-yb)<=1}
function card(x,translateTitle=false){
 const b=$('article','shc-card');b.setAttribute('aria-label','تفاصيل '+name(x));b.dataset.movieTitle=name(x);
 const frame=$('div','shc-poster-frame'),placeholder=fallbackNode(name(x));placeholder.classList.add('shc-poster-placeholder');const img=$('img','shc-poster');frame.append(placeholder,img);bindPoster(img,x,placeholder);
 if(Array.isArray(x.archiveVariants)&&x.archiveVariants.length){
  const playButton=$('button','shc-card-play-overlay','▶ تشغيل داخل سينما شرف');playButton.type='button';playButton.setAttribute('aria-label','تشغيل '+name(x));playButton.onclick=()=>play(x,0);frame.append(playButton);
 }
 b.append(frame);
 const title=$('span','shc-card-title',name(x)),original=$('small','shc-card-original',name(x));original.hidden=true;
 b.append(title,original,$('small','shc-card-meta',[yearOf(x)||x.year,x.type==='series'?'مسلسل':'فيلم'].filter(Boolean).join(' · ')),$('small','shc-card-status',x.archiveVariants?.length?'رابط M3U متاح للتجربة':'لا يوجد بث ضمن M3U'));
 if(translateTitle)applyArabicText(title,original,name(x));
 const playAction=$('button','shc-btn shc-card-play-action',Array.isArray(x.archiveVariants)&&x.archiveVariants.length?'▶ تشغيل الفيلم':'مصدر التشغيل غير متاح');playAction.type='button';playAction.disabled=!(Array.isArray(x.archiveVariants)&&x.archiveVariants.length);playAction.setAttribute('aria-label',playAction.disabled?'لا يوجد رابط تشغيل متاح لـ '+name(x):'تشغيل '+name(x));if(!playAction.disabled)playAction.onclick=()=>play(x,0);b.append(playAction);const detailButton=$('button','shc-btn shc-card-details','التفاصيل');detailButton.type='button';detailButton.setAttribute('aria-label','تفاصيل '+name(x));detailButton.onclick=()=>details(x);b.append(detailButton);
 return b;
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
function shell(){ROOT.innerHTML='';const app=$('div','shc-app');const top=$('header','shc-top'),brand=$('div','shc-brand'),mark=$('div','shc-brand-mark','▶'),bt=$('div'),b=$('b','','SHARAF CINEMA'),sm=$('small','','تجربة سينمائية مستقلة');bt.append(b,sm);brand.append(mark,bt);const back=$('button','shc-iconbtn','⌂');back.type='button';back.onclick=home;top.append(brand,back);const search=$('form','shc-search'),input=$('input');input.type='search';input.placeholder='ابحث عن اسم فيلم أو مسلسل…';input.setAttribute('aria-label','بحث');const submit=$('button','shc-btn primary','بحث');submit.type='submit';search.append(input,submit);search.onsubmit=e=>{e.preventDefault();searchCatalog(input.value.trim())};const hero=$('section','shc-hero'),hc=$('div','shc-hero-copy');hc.append($('small','shc-kicker','SHARAF CINEMA ORIGINAL EXPERIENCE'),$('h1','','اكتشف حكايتك القادمة'),$('p','','مكتبة سينمائية واسعة ببيانات موثوقة، وصفحات أفلام واضحة، ومصادر مشاهدة رسمية أو ملفات مجانية مرخّصة عند توفرها.'),$('button','shc-btn primary','استكشف المكتبة'));hc.lastChild.onclick=()=>showTab('movies');hero.append(hc);const tabs=$('nav','shc-tabs');[['home','الرئيسية'],['movies','أفلام M3U'],['series','مسلسلات M3U'],['favorites','مفضلتي']].forEach(([id,label])=>{const btn=$('button',id==='home'?'active':'',label);btn.type='button';btn.dataset.tab=id;btn.onclick=()=>showTab(id);tabs.append(btn)});const genreBar=$('nav','shc-genrebar');genreBar.id='shcGenreBar';const st=$('div','shc-status','جارٍ تحميل فهرس الأفلام…');st.id='shcStatus';const spotlight=$('section','shc-spotlight shc-hidden');spotlight.id='shcSpotlight';const main=$('main');main.id='shcMain';const player=$('section','shc-player shc-hidden');player.id='shcPlayer';player.append($('h2','','مشغّل سينما شرف'),$('p','shc-status','يدعم ملفات MP4 وWebM وOGG، وبث HLS وMPEG-DASH وMPEG-TS عند دعم المتصفح والجهاز.'),$('video',''));const playerStatus=$('p','shc-status','اختر فيلماً لبدء التشغيل.');playerStatus.id='shcPlayerStatus';const tools=$('div','shc-actions'),quality=$('select'),subtitle=$('select'),full=$('button','shc-btn','ملء الشاشة');quality.setAttribute('aria-label','مصدر التشغيل والجودة');subtitle.setAttribute('aria-label','الترجمة');quality.id='shcQuality';subtitle.id='shcSubtitle';tools.append(quality,subtitle,full);player.append(tools);const extra=$('details','shc-extra-controls'),extraTitle=$('summary','','إعدادات المشغّل'),grid=$('div','shc-control-grid'),speed=$('select'),fit=$('select'),mute=$('button','shc-btn','كتم الصوت'),pip=$('button','shc-btn','نافذة عائمة'),mirror=$('button','shc-btn','عكس الصورة'),snapshot=$('button','shc-btn','لقطة شاشة');speed.id='shcPlaybackRate';speed.setAttribute('aria-label','سرعة التشغيل');[['0.5','0.5×'],['0.75','0.75×'],['1','عادي 1×'],['1.25','1.25×'],['1.5','1.5×'],['2','2×']].forEach(([v,l])=>{const o=$('option','',l);o.value=v;speed.append(o)});speed.value='1';fit.id='shcVideoFit';fit.setAttribute('aria-label','حجم الصورة');[['contain','ملاءمة الشاشة'],['cover','ملء الإطار']].forEach(([v,l])=>{const o=$('option','',l);o.value=v;fit.append(o)});const addRange=(id,label,min,max,step,value)=>{const wrap=$('label','shc-control-label');wrap.append(document.createTextNode(label));const control=$('input');control.type='range';control.id=id;control.min=String(min);control.max=String(max);control.step=String(step);control.value=String(value);wrap.append(control);grid.append(wrap);return control};const volume=addRange('shcVolume','مستوى الصوت',0,1,.05,1),brightness=addRange('shcBrightness','سطوع الصورة',50,150,5,100);grid.append(speed,fit,mute,pip,mirror,snapshot);extra.append(extraTitle,grid);player.append(extra,playerStatus);const pv=player.querySelector('video');pv.controls=true;pv.playsInline=true;pv.preload='auto';pv.volume=1;pv.playbackRate=1;speed.onchange=()=>{pv.playbackRate=Number(speed.value)||1};fit.onchange=()=>{pv.style.objectFit=fit.value};volume.oninput=()=>{pv.volume=Number(volume.value);if(pv.volume>0)pv.muted=false;mute.textContent=pv.muted?'إلغاء كتم الصوت':'كتم الصوت'};brightness.oninput=()=>{pv.style.filter='brightness('+(Number(brightness.value)/100)+')'};mute.onclick=()=>{pv.muted=!pv.muted;if(!pv.muted&&pv.volume===0)pv.volume=Number(volume.value)||.7;mute.textContent=pv.muted?'إلغاء كتم الصوت':'كتم الصوت'};pip.onclick=async()=>{try{if(document.pictureInPictureElement)await document.exitPictureInPicture();else if(document.pictureInPictureEnabled&&pv.requestPictureInPicture)await pv.requestPictureInPicture();else playerMessage('النافذة العائمة غير مدعومة في هذا المتصفح.')}catch(e){playerMessage('تعذر فتح النافذة العائمة: '+e.message)}};mirror.onclick=()=>{pv.style.transform=pv.style.transform?'':'scaleX(-1)';mirror.textContent=pv.style.transform?'إلغاء عكس الصورة':'عكس الصورة'};snapshot.onclick=()=>{try{if(!pv.videoWidth||!pv.videoHeight)throw Error('الفيديو لم يبدأ بعد');const canvas=document.createElement('canvas');canvas.width=pv.videoWidth;canvas.height=pv.videoHeight;canvas.getContext('2d').drawImage(pv,0,0);const a=document.createElement('a');a.download='sharaf-cinema-snapshot.png';a.href=canvas.toDataURL('image/png');a.click();playerMessage('تم تجهيز لقطة الشاشة.')}catch(e){playerMessage('تعذر التقاط الصورة لهذا المصدر؛ قد يمنع المصدر حفظ إطار الفيديو.')}};full.onclick=()=>{if(pv.requestFullscreen)pv.requestFullscreen();else if(pv.webkitEnterFullscreen)pv.webkitEnterFullscreen()};const footer=$('footer','shc-footer','بيانات الأفلام من Cinemeta. التشغيل المباشر يقتصر على الملفات المرخّصة المتاحة؛ وتُفتح خدمات البث التجارية عبر صفحاتها الرسمية.');app.append(top,search,hero,tabs,genreBar,st,spotlight,player,main,footer);ROOT.append(app);state.nodes={app,hero,spotlight,tabs,main,player,input,playerStatus,genreBar,quality:player.querySelector('#shcQuality'),subtitle:player.querySelector('#shcSubtitle')}}
async function load(){shell();try{const url=new URL('cinema/m3u-catalog.json?release=20261216-4',document.baseURI).href;const response=await fetch(url,{cache:'no-store'});if(!response.ok)throw Error('M3U catalog HTTP '+response.status);const m3u=await response.json();const playable=(m3u.items||[]).filter(x=>Array.isArray(x.variants)&&x.variants.some(v=>v.url&&v.evidence)).map(x=>({...x,id:x.id||x.title,archiveIdentifier:x.id||x.title,name:x.title,title:x.title,licenseVerified:true,playable:true,source:(x.sources||[]).join('، '),rightsEvidence:x.variants.map(v=>v.evidence).join(' · '),genres:Array.isArray(x.genres)&&x.genres.length?x.genres:['غير مصنف'],archiveVariants:x.variants.filter(v=>v.url&&v.evidence).map(v=>{
    const ext=(new URL(v.url)).pathname.toLowerCase().split('.').pop()||'mp4';
    const format=({mp4:'MP4',m4v:'MP4',webm:'WebM',ogv:'OGV',ogg:'OGG',mov:'MOV',mkv:'MKV',avi:'AVI','3gp':'3GP',m3u8:'HLS',mpd:'DASH',ts:'TS'})[ext]||'فيديو';
    const source=String(v.sourceName||'مصدر M3U').replace(/^Nexonic\s*·\s*VOD genre\s*(.+)$/i,(_,g)=>'Nexonic · '+(GENRE_AR[Object.keys(GENRE_AR).find(k=>k.toLowerCase()===g.toLowerCase())]||g)).replace(/^Nexonic\s*·\s*VOD decade\s*(.+)$/i,(_,decade)=>'Nexonic · عقد '+decade).replace(/^Nexonic\s*·\s*VOD Movies$/i,'Nexonic · أفلام').replace(/^Nexonic\s*·\s*VOD Series$/i,'Nexonic · مسلسلات').replace(/^OnlineM3U\s*·\s*Public domain movies$/i,'OnlineM3U · أفلام عامة').replace(/^OnlineM3U\s*·\s*Public domain series$/i,'OnlineM3U · مسلسلات عامة').replace(/^Legal Free IPTV\s*·\s*Movies$/i,'Legal Free IPTV · أفلام').replace(/^Legal Free IPTV\s*·\s*Series$/i,'Legal Free IPTV · مسلسلات');
    return {url:v.url,label:source+' · '+format,type:format,size:0,verification:v.verification||'',sampleVerified:!!v.sampleVerified||/HTTP range or static manifest/i.test(v.verification||''),sourceId:v.sourceId||'',sourceName:v.sourceName||'',license:v.license||'',author:v.author||'',evidence:v.evidence||''};
  }).sort((a,b)=>playbackRank(a)-playbackRank(b))}));state.all=[];state.free=[...new Map(playable.map(x=>[x.id,x])).values()];renderGenreButtons();renderHome();const movieCount=Number(m3u.counts?.movies)||state.free.filter(x=>x.type!=='series').length;const seriesCount=Number(m3u.counts?.series)||state.free.filter(x=>x.type==='series').length;status('تم تحميل مكتبة M3U فقط: '+movieCount+' فيلماً و'+seriesCount+' مسلسلاً. يتم جلب معلومات الفيلم عند اختياره.')}catch(e){status('تعذر تحميل فهرس M3U. تحقق من الاتصال ثم أعد المحاولة.');state.nodes.main.replaceChildren(empty('لم نعرض أفلاماً من خارج قوائم M3U. تعذر الوصول إلى فهرس القوائم حالياً.'));console.error('Sharaf Cinema M3U catalogue failed',e)}}
function validMeta(x){const t=name(x).toLowerCase();return !!(x.imdb_id&&safeUrl(x.poster))&&!/(nudist|porn|xxx|erotic|exploitation|grindhouse|double feature|video quality upgrade|gameplay|walkthrough|trailer|teaser|shorts|episode \d+)/i.test(t)}
function renderGenreButtons(){const bar=state.nodes.genreBar;bar.replaceChildren();const counts=new Map();for(const x of state.free)for(const g of (x.genres||['غير مصنف']))counts.set(g,(counts.get(g)||0)+1);[['الكل',state.free.length],...["أكشن","إثارة","رعب","مغامرة","جريمة","خيال علمي","غموض","دراما","كوميديا","رومانسية","عائلي","أطفال","رسوم متحركة","وثائقي","تاريخي","حربي","كلاسيكي"].map(g=>[g,counts.get(g)||0])].filter(([g,n])=>g==='الكل'||n>0).forEach(([g,n])=>{const b=$('button',state.genre===g?'active':'',g+' ('+n+')');b.type='button';b.onclick=()=>{state.genre=g;renderGenreButtons();renderGenreList(g)};bar.append(b)})}
function renderGenreList(g){
 state.tab='movies';state.genre=g;state.year='all';state.availability='all';state.page=1;
 state.nodes.hero.classList.add('shc-hidden');state.nodes.spotlight.replaceChildren();state.nodes.spotlight.classList.add('shc-hidden');
 state.nodes.tabs.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.tab==='movies'));
 renderCollection();
}
function renderHome(){state.nodes.spotlight.replaceChildren();state.nodes.spotlight.classList.add('shc-hidden');state.nodes.main.replaceChildren();const m=state.nodes.main;const intro=$('section','shc-section');intro.append($('h2','','مكتبة سينما شرف'),$('p','shc-status','جميع العناوين المعروضة مأخوذة من قوائم M3U فقط. تصفح الأفلام والمسلسلات كلٌّ في قسمه.'));m.append(intro);section(m,'المكتبة الأولى','أفلام من ملفات M3U فقط',state.free.filter(x=>x.type!=='series').slice(0,10),true);section(m,'المكتبة الثانية','مسلسلات من ملفات M3U فقط',state.free.filter(x=>x.type==='series').slice(0,10),true);}
function yearOf(x){const y=Number(x?.year||String(name(x)).match(/\b(19\d{2}|20\d{2})\b/)?.[1]||0);return y>=1888&&y<=2026?y:0}
function yearGroup(x){const y=yearOf(x);if(!y)return 'unknown';if(y>=2020)return '2020-2026';if(y>=2010)return '2010-2019';if(y>=2000)return '2000-2009';return 'classic'}
function showTab(tab){if(tab==='home'){home();return}state.tab=tab;state.genre='الكل';state.year='all';state.availability='all';state.page=1;state.view='list';state.nodes.spotlight.replaceChildren();state.nodes.spotlight.classList.add('shc-hidden');state.nodes.hero.classList.add('shc-hidden');state.nodes.player.classList.add('shc-hidden');state.nodes.tabs.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));renderGenreButtons();renderCollection()}
function renderCollection(){const m=state.nodes.main;m.replaceChildren();const isSeries=state.tab==='series',isFavorites=state.tab==='favorites';let items=isFavorites?state.free.filter(x=>state.favorites.includes(itemId(x))):state.free.filter(x=>isSeries?x.type==='series':x.type!=='series');const title=isSeries?'مسلسلات M3U':isFavorites?'مفضلتي':'أفلام M3U';m.append($('h2','',title));m.append($('p','shc-status',isFavorites?'العناوين المحفوظة من مكتبة M3U.':'هذه المكتبة تعرض العناوين الموجودة فعلياً في قوائم M3U فقط.'));const controls=$('div','shc-library-filters');const year=$('select');year.setAttribute('aria-label','تصنيف الأعوام');[['all','كل الأعوام'],['2020-2026','2020–2026'],['2010-2019','2010–2019'],['2000-2009','2000–2009'],['classic','كلاسيكيات قبل 2000'],['unknown','السنة غير معروفة']].forEach(([v,l])=>{const o=$('option','',l);o.value=v;year.append(o)});year.value=state.year;year.onchange=()=>{state.year=year.value;state.page=1;renderCollection()};const availability=$('select');availability.setAttribute('aria-label','حالة مصدر البث');[['all','كل الحالات'],['available','لها رابط M3U'],['unavailable','لا يوجد رابط بث']].forEach(([v,l])=>{const o=$('option','',l);o.value=v;availability.append(o)});availability.value=state.availability;availability.onchange=()=>{state.availability=availability.value;state.page=1;renderCollection()};controls.append(year,availability);m.append(controls);const counts=new Map();items.forEach(x=>counts.set(yearGroup(x),(counts.get(yearGroup(x))||0)+1));const years=$('nav','shc-year-groups');[['2020-2026','2020–2026'],['2010-2019','2010–2019'],['2000-2009','2000–2009'],['classic','كلاسيكيات'],['unknown','سنة غير معروفة']].forEach(([v,l])=>{const b=$('button',state.year===v?'active':'',l+' ('+(counts.get(v)||0)+')');b.type='button';b.onclick=()=>{state.year=v;state.page=1;renderCollection()};years.append(b)});m.append(years);let shown=items.filter(x=>(state.year==='all'||yearGroup(x)===state.year)&&(state.genre==='الكل'||(x.genres||[]).includes(state.genre)));if(state.availability==='available')shown=shown.filter(x=>Array.isArray(x.archiveVariants)&&x.archiveVariants.length>0);if(state.availability==='unavailable')shown=shown.filter(x=>!Array.isArray(x.archiveVariants)||!x.archiveVariants.length);shown.sort((a,b)=>(yearOf(b)||0)-(yearOf(a)||0)||name(a).localeCompare(name(b)));const grid=$('div','shc-grid');const pages=Math.max(1,Math.ceil(shown.length/10));state.page=Math.min(state.page,pages);const first=(state.page-1)*10;shown.slice(first,first+10).forEach(x=>grid.append(card(x,true)));if(!grid.children.length)grid.append(empty('لا توجد عناوين في هذا التصنيف ضمن قوائم M3U.'));m.append(grid);const pager=$('nav','shc-library-pager');const prev=$('button','shc-btn','السابق'),next=$('button','shc-btn','التالي');prev.type=next.type='button';prev.disabled=state.page===1;next.disabled=state.page===pages;prev.onclick=()=>{state.page--;renderCollection();state.nodes.main.scrollIntoView({behavior:'smooth',block:'start'})};next.onclick=()=>{state.page++;renderCollection();state.nodes.main.scrollIntoView({behavior:'smooth',block:'start'})};pager.append(prev,$('span','shc-status','صفحة '+state.page+' من '+pages+' · '+shown.length+' عنواناً'),next);m.append(pager)}

function home(){state.tab='home';state.genre='الكل';state.year='all';state.availability='all';state.page=1;state.view='home';state.nodes.spotlight.replaceChildren();state.nodes.spotlight.classList.add('shc-hidden');state.nodes.hero.classList.remove('shc-hidden');state.nodes.player.classList.add('shc-hidden');state.nodes.tabs.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.tab==='home'));renderHome()}
async function searchCatalog(q){if(!q)return;status('جارٍ البحث…');state.nodes.hero.classList.remove('shc-hidden');state.nodes.spotlight.replaceChildren();state.nodes.spotlight.classList.add('shc-hidden');state.nodes.player.classList.add('shc-hidden');state.nodes.main.replaceChildren($('h2','','نتائج البحث: '+q));const needle=q.toLocaleLowerCase();const direct=state.free.filter(x=>name(x).toLocaleLowerCase().includes(needle)||String(x.group||'').toLocaleLowerCase().includes(needle)||(x.genres||[]).some(g=>g.toLocaleLowerCase().includes(needle)));const playableSection=$('section','shc-section');playableSection.append($('h3','','نتائج قابلة للتشغيل داخل شرف'));const directGrid=$('div','shc-grid');direct.forEach(x=>directGrid.append(card(x,true)));if(!direct.length)directGrid.append(empty('لا توجد مطابقة قابلة للتشغيل في المكتبة المرخّصة.'));playableSection.append(directGrid);state.nodes.main.append(playableSection);status('البحث يقتصر على الأفلام والمسلسلات الموجودة في قوائم M3U فقط.');}
async function findCinemetaMetadata(x){
 const kind=x?.type==='series'?'series':'movie';
 if(x?.imdb_id){const r=await fetch(API+'/meta/'+kind+'/'+encodeURIComponent(x.imdb_id)+'.json',{cache:'force-cache'});if(!r.ok)return null;return (await r.json()).meta||null}
 const sourceTitle=String(x?.title||x?.name||'').trim();
 const raw=sourceTitle.replace(/\s*[\[(](?:18|19|20)\d{2}[\])]\s*$/,'').trim();if(!raw)return null;
 const requestedYear=sourceTitle.match(/\b(?:18|19|20)\d{2}\b/)?.[0]||'any';
 const cacheKey='meta:'+kind+':'+normalizeMetaTitle(raw)+':'+requestedYear,cached=read(cacheKey,null);if(cached)return cached;
 const response=await fetch(API+'/catalog/'+kind+'/top/search='+encodeURIComponent(raw)+'.json',{cache:'force-cache'});if(!response.ok)return null;
 const catalog=await response.json(),metas=Array.isArray(catalog?.metas)?catalog.metas:[];
 const target=normalizeMetaTitle(raw),exact=metas.filter(m=>normalizeMetaTitle(m.name)===target&&sameReleaseYear(sourceTitle,m.year));
 let match=exact[0]||null;
 if(!match){
  const tokens=new Set(target.split(' ').filter(Boolean));
  const ranked=metas.map(m=>{const other=new Set(normalizeMetaTitle(m.name).split(' ').filter(Boolean)),overlap=[...tokens].filter(t=>other.has(t)).length,score=overlap/Math.max(1,new Set([...tokens,...other]).size);return {m,score}})
   .filter(v=>v.score>=0.88&&sameReleaseYear(sourceTitle,v.m.year)).sort((a,b)=>b.score-a.score);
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
    poster:x.poster||meta.poster,posterFallback:meta.poster&&meta.poster!==x.poster?meta.poster:'',background:x.background||meta.background,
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
  x.archiveVariants.forEach((v,i)=>{const item=$('div','shc-source-item'),info=$('div','shc-source-info'),label=$('span','',v.label||('مصدر '+(i+1))),tryBtn=$('button','shc-btn','جرّب هذا المصدر');info.append(label);const credit=[v.author,v.license].filter(Boolean).join(' · ');if(credit)info.append($('small','shc-source-credit',credit));if(v.evidence&&safeUrl(v.evidence)){const link=$('a','shc-source-credit-link','تفاصيل المصدر والترخيص');link.href=v.evidence;link.target='_blank';link.rel='noopener noreferrer';info.append(link)}tryBtn.type='button';tryBtn.onclick=()=>play(x,i);item.append(info,tryBtn);sources.append(item)});
  m.append(sources);
 }else m.append(empty('هذا العنوان متاح في دليل المعلومات فقط، ولا نملك له حالياً ملف تشغيل مباشر مرخّص داخل سينما شرف.'));
}
function playerMessage(message){if(state.nodes?.playerStatus)state.nodes.playerStatus.textContent=message}
const mediaLoaders={};
function loadMediaLibrary(name,url){if(window[name])return Promise.resolve(window[name]);if(mediaLoaders[name])return mediaLoaders[name];mediaLoaders[name]=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=url;s.onload=()=>resolve(window[name]);s.onerror=()=>{delete mediaLoaders[name];reject(Error('تعذر تحميل مكتبة تشغيل '+name))};document.head.append(s)});return mediaLoaders[name]}
async function play(x,preferredIndex=0){
 const v=state.nodes.player.querySelector('video'),variants=(x.archiveVariants||[]).filter(q=>safeUrl(q.url));
 if(!variants.length){playerMessage('لا توجد نسخة تشغيل متاحة لهذا العنوان.');return}
 if(typeof state.cancelPlayback==='function')try{state.cancelPlayback()}catch{}
 const session=state.playbackSession=(Number(state.playbackSession)||0)+1,isSession=()=>state.playbackSession===session;
 v.onerror=null;v.onloadedmetadata=null;v.onplay=null;v.oncanplay=null;v.onplaying=null;v.ontimeupdate=null;v.onwaiting=null;v.onstalled=null;
 v.pause();if(state.mediaEngine?.destroy)try{state.mediaEngine.destroy()}catch{}state.mediaEngine=null;
 v.removeAttribute('src');v.querySelectorAll('source,track').forEach(n=>n.remove());v.load();
 const q=state.nodes.quality;q.replaceChildren(...variants.map((item,i)=>{const o=$('option','',item.label||('مصدر '+(i+1)));o.value=String(i);return o}));q.value=String(Math.min(Math.max(0,preferredIndex),variants.length-1));
 let current=Math.min(Math.max(0,preferredIndex),variants.length-1),manual=false,attempted=new Set(),attemptToken=0,startTimer=null,progressTimer=null,zeroTimer=null,activeSourceMatches=()=>true;
 const clearTimers=()=>{if(startTimer){clearTimeout(startTimer);startTimer=null}if(progressTimer){clearTimeout(progressTimer);progressTimer=null}if(zeroTimer){clearTimeout(zeroTimer);zeroTimer=null}};
 const isCurrent=token=>isSession()&&token===attemptToken;
 const isActiveAttempt=token=>isCurrent(token)&&activeSourceMatches();
 state.cancelPlayback=clearTimers;
 const armZeroStart=token=>{
  if(zeroTimer){clearTimeout(zeroTimer);zeroTimer=null}
  if(!isActiveAttempt(token)||manual||v.paused||v.currentTime>=.5)return;
  zeroTimer=setTimeout(()=>{
   zeroTimer=null;
   if(!isActiveAttempt(token)||manual||v.paused||v.currentTime>=.5)return;
   playerMessage('لم يبدأ الفيديو من هذا المصدر؛ أنتقل تلقائياً إلى مصدر بديل…');
   next();
  },8500);
 };
 const armProgressWatch=token=>{
  if(progressTimer)clearTimeout(progressTimer);
  if(!isActiveAttempt(token)||manual||v.paused)return;
  const before=v.currentTime;
  progressTimer=setTimeout(()=>{
   progressTimer=null;
   if(!isActiveAttempt(token)||manual||v.paused)return;
   if(v.currentTime<=before+.12){playerMessage('توقف وصول بيانات الفيديو من هذا المصدر؛ أنتقل إلى نسخة أخرى…');next()}
   else armProgressWatch(token);
  },12000);
 };
 const subtitles=state.nodes.subtitle;subtitles.replaceChildren($('option','','بدون ترجمة'));
 (x.archiveSubtitles||[]).filter(t=>safeUrl(t.url)).forEach((item,i)=>{const o=$('option','',item.label||('ترجمة '+(i+1)));o.value=String(i);subtitles.append(o)});
 subtitles.onchange=()=>{if(!isSession())return;v.querySelectorAll('track').forEach(t=>t.remove());const item=(x.archiveSubtitles||[])[Number(subtitles.value)];if(item){const track=document.createElement('track');track.kind='subtitles';track.label=item.label||'ترجمة';track.srclang=item.language||'ar';track.src=item.url;track.default=true;v.append(track)}};
 const next=()=>{if(!isSession())return;clearTimers();for(let offset=1;offset<=variants.length;offset++){const i=(current+offset)%variants.length;if(!attempted.has(i)){q.value=String(i);attach(i,true);return}}const code=v.error?.code;const why=({1:'أُلغي التحميل.',2:'انقطع الاتصال بالمصدر.',3:'تعذر فك ترميز الفيديو؛ قد لا يدعم جهازك هذا الترميز.',4:'الصيغة أو الحاوية غير مدعومة على جهازك.'})[code]||'لم تصل بيانات قابلة للتشغيل من المصادر المتاحة.';playerMessage(why+' — جُرّبت '+attempted.size+' نسخة ولم يبدأ الفيديو.')};
 async function attach(index,autoplay=true){
  if(!isSession())return;
  const item=variants[index],url=item?.url;if(!item)return;clearTimers();current=index;attempted.add(index);manual=false;const token=++attemptToken;q.value=String(index);
  if(state.mediaEngine?.destroy)try{state.mediaEngine.destroy()}catch{}state.mediaEngine=null;
  v.pause();v.removeAttribute('src');v.querySelectorAll('source').forEach(n=>n.remove());v.load();
  const ext=(new URL(url)).pathname.toLowerCase().split('.').pop(),expectedSource=safeUrl(url),directMedia=!['m3u8','mpd','ts'].includes(ext);
  activeSourceMatches=()=>!directMedia||!!expectedSource&&safeUrl(v.currentSrc)===expectedSource;
  v.onerror=()=>{if(!isActiveAttempt(token))return;if(!manual&&attempted.size<variants.length)next();else if(!manual)playerMessage('تعذر تشغيل الفيلم من جميع النسخ المتاحة. جرّب مصدراً آخر لاحقاً.')};
  v.onloadedmetadata=()=>{if(!isActiveAttempt(token))return;const saved=state.progress.find(p=>p.id===x.archiveIdentifier);if(saved?.time>0&&Number.isFinite(v.duration)&&saved.time<v.duration)try{v.currentTime=saved.time}catch{}};
  v.onplay=()=>{if(isActiveAttempt(token))armZeroStart(token)};
  v.oncanplay=()=>{if(!isActiveAttempt(token)||!v.paused)return;if(startTimer){clearTimeout(startTimer);startTimer=null}playerMessage('وصلت بيانات الفيديو. اضغط تشغيل إذا لم يبدأ تلقائياً.')};
  v.onplaying=()=>{if(!isActiveAttempt(token))return;if(startTimer){clearTimeout(startTimer);startTimer=null}if(zeroTimer){clearTimeout(zeroTimer);zeroTimer=null}playerMessage('الفيديو يعمل الآن داخل سينما شرف.');armProgressWatch(token)};
  v.ontimeupdate=()=>{if(!isActiveAttempt(token))return;if(!v.paused){if(v.currentTime>=.5&&zeroTimer){clearTimeout(zeroTimer);zeroTimer=null}armProgressWatch(token)}};
  v.onwaiting=()=>{if(!isActiveAttempt(token))return;playerMessage('توقف تدفق الفيديو مؤقتاً؛ أراقب وصول البيانات…');if(v.currentTime>.5)armProgressWatch(token);else armZeroStart(token)};
  v.onstalled=()=>{if(!isActiveAttempt(token))return;playerMessage('المصدر متوقف عن إرسال البيانات. سأجرب مصدراً بديلاً إن لم يبدأ قريباً…');armZeroStart(token)};
  playerMessage('جارٍ تجهيز المصدر '+(item.label||index+1)+' ('+ext.toUpperCase()+')…');
  startTimer=setTimeout(()=>{if(isActiveAttempt(token)&&!manual&&!v.paused&&v.currentTime<.25){playerMessage('بقي المصدر عند 0:00 ولم يرسل بيانات الفيديو؛ أجرب المصدر البديل…');next()}},12000);
  try{
   if(ext==='m3u8'){
    if(v.canPlayType('application/vnd.apple.mpegurl'))v.src=url;
    else{const Hls=await loadMediaLibrary('Hls','https://cdn.jsdelivr.net/npm/hls.js@1.5.20/dist/hls.min.js');if(!isCurrent(token))return;if(!Hls.isSupported())throw Error('HLS غير مدعوم على هذا الجهاز');const h=new Hls({enableWorker:true,lowLatencyMode:false,backBufferLength:90});state.mediaEngine=h;h.on(Hls.Events.ERROR,(_,d)=>{if(d.fatal&&isCurrent(token)){playerMessage('خطأ HLS: '+d.details+'؛ أجرب مصدراً آخر…');next()}});h.loadSource(url);h.attachMedia(v)}
   }else if(ext==='mpd'){
    const shaka=await loadMediaLibrary('shaka','https://cdnjs.cloudflare.com/ajax/libs/shaka-player/4.12.6/shaka-player.compiled.js');if(!isCurrent(token))return;if(!shaka?.Player.isBrowserSupported())throw Error('MPEG-DASH غير مدعوم على هذا الجهاز');const p=new shaka.Player();state.mediaEngine=p;await p.attach(v);p.addEventListener('error',()=>{if(isCurrent(token)){playerMessage('خطأ DASH؛ أجرب مصدراً آخر.');next()}});await p.load(url);
   }else if(ext==='ts'){
    const mpegts=await loadMediaLibrary('mpegts','https://cdn.jsdelivr.net/npm/mpegts.js@1.7.3/dist/mpegts.min.js');if(!isCurrent(token))return;if(!mpegts.isSupported())throw Error('MPEG-TS غير مدعوم في هذا المتصفح');const p=mpegts.createPlayer({type:'mpegts',isLive:false,url},{enableWorker:true,enableStashBuffer:true});state.mediaEngine=p;p.attachMediaElement(v);p.load();
   }else if(['mp4','m4v','webm','ogv','ogg','mov','mkv','avi','3gp','m4a'].includes(ext)){v.src=url}
   else throw Error('امتداد غير معروف: '+ext);
   if(autoplay)await v.play().catch(e=>{if(!isCurrent(token))return;if(e?.name==='NotAllowedError'){playerMessage('المصدر جاهز. اضغط زر التشغيل داخل الفيديو.');return}playerMessage('تعذر بدء هذا المصدر: '+e.message+'؛ أجرب النسخة التالية…');next()});
  }catch(e){if(isCurrent(token)){playerMessage(e.message+' أجرب النسخة التالية…');next()}}
 }
 q.onchange=()=>{if(!isSession())return;manual=true;attempted.clear();attach(Number(q.value),!v.paused)};
 state.nodes.player.classList.remove('shc-hidden');state.nodes.player.scrollIntoView({behavior:'smooth',block:'start'});await attach(current,true);
}window.SharafCinemaPlayM3U=(x)=>{const url=safeUrl(x?.url);if(!url){status('رابط الفيلم غير صالح.');return}const path=new URL(url).pathname.toLowerCase();const ext=path.split('.').pop()||'mp4';const item={id:x.id||url,archiveIdentifier:x.id||url,name:x.title||'فيلم',title:x.title||'فيلم',type:'movie',archiveVariants:[{url,label:x.source||'مصدر M3U',type:ext.toUpperCase()}],archiveSubtitles:[]};play(item,0)};
load();
})();