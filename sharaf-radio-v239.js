/* Sharaf Radio v239 — directory search and verified playback for named Quran reciters. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const root=$('sharafRadioRoot');if(!root)return;
const API=['https://all.api.radio-browser.info','https://de1.api.radio-browser.info','https://nl1.api.radio-browser.info','https://at1.api.radio-browser.info','https://fr1.api.radio-browser.info'];
const categories=[
 {id:'all',name:'كل المحطات',icon:'🌍',tag:''},
 {id:'favorites',name:'المفضلة',icon:'⭐',tag:''},
 {id:'arabic',name:'إذاعات عربية',icon:'🌙',tag:'arabic'},
 {id:'news',name:'أخبار',icon:'📰',tag:'news'},
 {id:'talk',name:'حوارات وبرامج',icon:'🎙️',tag:'talk'},
 {id:'religion',name:'ديني وروحاني',icon:'🕌',tag:'religion'},
 {id:'quran',name:'القرآن الكريم',icon:'📖',tag:'quran'},
 {id:'music',name:'موسيقى ومنوعات',icon:'🎵',tag:'music'},
 {id:'pop',name:'بوب',icon:'🎤',tag:'pop'},
 {id:'classical',name:'كلاسيكية',icon:'🎻',tag:'classical'},
 {id:'jazz',name:'جاز وبلوز',icon:'🎷',tag:'jazz'},
 {id:'rock',name:'روك وميتال',icon:'🎸',tag:'rock'},
 {id:'electronic',name:'إلكترونية ورقص',icon:'🎧',tag:'electronic'},
 {id:'oldies',name:'طرب وأغاني قديمة',icon:'📻',tag:'oldies'},
 {id:'folk',name:'تراث وفلكلور',icon:'🪕',tag:'folk'},
 {id:'sports',name:'رياضة',icon:'⚽',tag:'sports'},
 {id:'culture',name:'ثقافة ومعرفة',icon:'📚',tag:'culture'},
 {id:'education',name:'تعليم ولغات',icon:'🎓',tag:'education'},
 {id:'children',name:'أطفال وقصص',icon:'🧸',tag:'children'},
 {id:'ambient',name:'هادئة واسترخاء',icon:'🌿',tag:'ambient'},
 {id:'dance',name:'رقص وحفلات',icon:'💃',tag:'dance'},
 {id:'community',name:'مجتمعية ومحلية',icon:'🏘️',tag:'community'},
 {id:'country',name:'كانتري',icon:'🤠',tag:'country'},
 {id:'reggae',name:'ريغي',icon:'🌴',tag:'reggae'},
 {id:'soundtracks',name:'موسيقى تصويرية',icon:'🎬',tag:'soundtrack'},
 {id:'podcast',name:'بودكاست',icon:'🎙️',tag:'podcast'},
 {id:'blues',name:'بلوز',icon:'🎸',tag:'blues'},
 {id:'metal',name:'ميتال',icon:'🤘',tag:'metal'},
 {id:'alternative',name:'بديل وإندي',icon:'🎧',tag:'alternative'},
 {id:'latin',name:'لاتيني',icon:'💃',tag:'latin'},
 {id:'house',name:'هاوس',icon:'🎛️',tag:'house'},
 {id:'trance',name:'ترانس',icon:'✨',tag:'trance'},
 {id:'techno',name:'تكنو',icon:'🔊',tag:'techno'},
 {id:'gospel',name:'ترانيم',icon:'🎼',tag:'gospel'},
 {id:'comedy',name:'كوميديا وترفيه',icon:'😂',tag:'comedy'},
 {id:'weather',name:'طقس ومرور',icon:'🌦️',tag:'weather'},
 {id:'soul',name:'سول وفانك',icon:'🎹',tag:'soul'},
 {id:'ska',name:'سكا',icon:'🎺',tag:'ska'},
 {id:'world',name:'موسيقى عالمية',icon:'🌐',tag:'world'}
];
const state={mode:'internet',category:'all',country:'',language:'',query:'',sort:'votes',offset:0,limit:40,stations:[],playing:null,audio:null,busy:false,cache:new Map(),favorites:readFavs(),lastError:''};
function readFavs(){try{return JSON.parse(localStorage.getItem('sharaf_radio_favorites_v1')||'[]')}catch(e){return[]}}
function saveFavs(){try{localStorage.setItem('sharaf_radio_favorites_v1',JSON.stringify(state.favorites))}catch(e){}}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function endpoint(path){return API[Math.floor(Math.random()*API.length)]+path}
async function request(path){
 let last;const servers=[...API].sort(()=>Math.random()-.5);
 for(const base of servers){
  try{
   const c=new AbortController(),t=setTimeout(()=>c.abort(),8000);
   let r;try{r=await fetch(base+path,{signal:c.signal,headers:{Accept:'application/json'},cache:'no-store',mode:'cors'})}finally{clearTimeout(t)}
   if(!r.ok)throw Error('HTTP '+r.status);
   const data=await r.json();if(!Array.isArray(data)&&typeof data!=='object')throw Error('صيغة استجابة غير متوقعة');
   return data;
  }catch(e){last=e}
 }
 throw last||Error('تعذر الاتصال بجميع مرايا دليل المحطات');
}
function selectedCategory(){return categories.find(x=>x.id===state.category)||categories[0]}
function buildPath(){
 const p=new URLSearchParams();p.set('hidebroken','true');p.set('limit',String(state.limit));p.set('offset',String(state.offset));p.set('order',state.sort);p.set('reverse','true');
 if(state.category==='arabic'&&!state.language)p.set('language','arabic');else if(state.category!=='all'&&state.category!=='favorites'){const c=selectedCategory();if(c.tag)p.set('tag',c.tag)}
 if(state.country)p.set('countrycode',state.country);
 if(state.language)p.set('language',state.language);
 if(state.query.trim())p.set('name',state.query.trim());
 return '/json/stations/search?'+p.toString();
}
function renderCategories(){
 const groups=[
  {name:'🌐 التصفح العام',ids:['all','favorites','arabic']},
  {name:'📰 الأخبار والبرامج',ids:['news','talk','podcast','weather','community']},
  {name:'🕌 الدين والمعرفة',ids:['religion','quran','culture','education','gospel']},
  {name:'🎵 الموسيقى والفنون',ids:['music','pop','classical','jazz','rock','electronic','oldies','folk','dance','country','reggae','soundtracks','blues','metal','alternative','latin','house','trance','techno','soul','ska','world','ambient']},
  {name:'⚽ الرياضة والترفيه',ids:['sports','children','comedy']}
 ];
 $('radioCategories').innerHTML=groups.map(g=>'<section class="sr-category-group"><h4>'+g.name+'</h4><div class="sr-category-group-items">'+g.ids.map(id=>categories.find(c=>c.id===id)).filter(Boolean).map(c=>'<button type="button" class="sr-category'+(state.category===c.id?' active':'')+'" data-radio-category="'+c.id+'"><span>'+c.icon+'</span>'+esc(c.name)+'</button>').join('')+'</div></section>').join('');
}
function renderQuickLanguages(){
 const items=[['arabic','العربية','🌙'],['english','English','🌍'],['french','Français','🇫🇷']];
 $('radioLanguageQuick').innerHTML=items.map(([v,n,ic])=>'<button type="button" data-radio-language="'+v+'" class="'+(state.language===v?'active':'')+'">'+ic+' '+n+'</button>').join('');
}
function renderStations(){
 const list=$('radioStationList');
 if(state.category==='favorites'){
  const fav=state.favorites;
  if(!fav.length){list.innerHTML='<div class="sr-empty">لم تضف محطات إلى المفضلة بعد.</div>';return}
  list.innerHTML=fav.map((s,i)=>stationCard(s,i)).join('');return;
 }
 if(!state.stations.length){list.innerHTML='<div class="sr-empty">لا توجد نتائج بعد. اختر تصنيفاً أو اضغط تحديث المحطات.</div>';return}
 list.innerHTML=state.stations.map((s,i)=>stationCard(s,i)).join('');
}
function stationCard(s,i){
 const uuid=s.stationuuid||s.url_resolved||s.url||s.name;
 const fav=state.favorites.some(x=>(x.stationuuid||x.url_resolved||x.url||x.name)===uuid);
 const active=state.playing&&(state.playing.stationuuid||state.playing.url_resolved||state.playing.url||state.playing.name)===uuid;
 const logo=s.favicon&&/^https?:/i.test(s.favicon)?'<img loading="lazy" src="'+esc(s.favicon)+'" alt="">':'<span>📻</span>';
 const meta=[s.country,s.language,s.codec,s.bitrate?(s.bitrate+' kbps'):''].filter(Boolean).join(' · ')||'إذاعة عبر الإنترنت';
 return '<article class="sr-station'+(active?' is-playing':'')+'"><div class="sr-station-logo">'+logo+'</div><div class="sr-station-info"><strong>'+esc(s.name||'محطة إذاعية')+'</strong><small>'+esc(meta)+'</small><small class="sr-tags">'+esc((s.tags||'').split(',').slice(0,4).join(' · '))+'</small><div class="sr-station-actions"><button type="button" class="sr-play" data-radio-play="'+i+'" aria-label="'+(active?'إيقاف مؤقت':'تشغيل')+'">'+(active?'❚❚':'▶')+' <span>'+(active?'يعمل الآن':'تشغيل الآن')+'</span></button><button type="button" class="sr-detail" data-radio-details="'+i+'" aria-label="تفاصيل البث">▥</button><button type="button" class="sr-share" data-radio-share="'+i+'" aria-label="مشاركة المحطة">↗</button></div></div><button type="button" class="sr-fav'+(fav?' active':'')+'" data-radio-fav="'+i+'" aria-label="المفضلة">'+(fav?'★':'☆')+'</button></article>';
}
async function loadStations(reset=true){
 if(state.busy)return;state.busy=true;if(reset)state.offset=0;
 $('radioStatus').textContent='جارٍ الاتصال بمرايا دليل الإذاعات العالمية…';
 $('radioRefresh').disabled=true;
 try{
  if(state.category==='favorites'){renderStations();$('radioStatus').textContent='محطاتك المفضلة محفوظة على هذا الجهاز.';$('radioLoadMore').hidden=true;return}
  const key=buildPath(),cached=state.cache.get(key);
  let rows=cached;
  if(!rows){rows=await request(key);state.cache.set(key,rows);if(state.cache.size>18)state.cache.delete(state.cache.keys().next().value)}
  state.stations=Array.isArray(rows)?(reset?rows:state.stations.concat(rows)):[];
  if(!state.stations.length&&state.category==='all'&&!state.country&&!state.language&&!state.query){
   const fallback=await request('/json/stations/topvote/40?hidebroken=true');
   if(Array.isArray(fallback)&&fallback.length)state.stations=fallback;
  }
  $('radioLoadMore').hidden=state.stations.length<state.offset+state.limit;
  renderStations();
  $('radioStatus').textContent=state.stations.length+' محطة متاحة من دليل الإذاعات العالمي · اختر محطة لبدء الاستماع.';
  if(!state.stations.length)$('radioStatus').textContent='لم يعثر الدليل على محطات مطابقة لهذه الفلاتر. أزل بعض الفلاتر أو اختر «كل المحطات».';
 }catch(e){
  state.lastError=String(e&&e.message||e);
  $('radioStatus').textContent='تعذر الاتصال بمرايا دليل الإذاعات. تحقق من الإنترنت أو جرّب التحديث؛ قد يكون الدليل متوقفاً مؤقتاً.';
  $('radioStationList').innerHTML='<div class="sr-error"><strong>لم نتمكن من تحميل المحطات الآن</strong><p>جرّب إعادة المحاولة. إذا استمر الخطأ فقد يكون اتصال الشبكة أو مزود الدليل يحجب الطلب.</p><button type="button" class="sr-action" id="radioRetryInline">إعادة المحاولة</button><a href="https://www.radio-browser.info/" target="_blank" rel="noopener noreferrer">فتح دليل Radio Browser</a></div>';
  $('radioRetryInline')?.addEventListener('click',()=>{state.cache.clear();loadStations(true)});
 }finally{state.busy=false;$('radioRefresh').disabled=false}
}
function toggleFavorite(s){
 const id=s.stationuuid||s.url_resolved||s.url||s.name;
 const i=state.favorites.findIndex(x=>(x.stationuuid||x.url_resolved||x.url||x.name)===id);
 if(i>=0)state.favorites.splice(i,1);else state.favorites.unshift(s);
 saveFavs();if(state.category==='favorites')renderStations();else renderStations();
}
function stopAudio(){if(state.audio){state.audio.pause();state.audio.removeAttribute('src');state.audio.load();state.audio=null}state.playing=null;renderStations();$('radioNowPlaying').textContent='لا توجد محطة قيد التشغيل';$('radioStop').disabled=true}
async function playStation(s){
 if(state.playing&&(state.playing.stationuuid||state.playing.url_resolved||state.playing.url)===(s.stationuuid||s.url_resolved||s.url)){stopAudio();return}
 stopAudio();
 const url=s.url_resolved||s.url;if(!url){$('radioStatus').textContent='لا يتوفر رابط بث لهذه المحطة.';return}
 const a=new Audio();a.preload='none';a.volume=Number($('radioVolume')?.value??0.85);state.audio=a;state.playing=s;
 $('radioNowPlaying').textContent='جارٍ الاتصال: '+(s.name||'محطة إذاعية');$('radioStop').disabled=false;renderStations();
 a.src=url;
 a.addEventListener('playing',()=>{$('radioNowPlaying').textContent='يعمل الآن: '+(s.name||'محطة إذاعية')});
 a.addEventListener('error',()=>{$('radioNowPlaying').textContent='تعذر تشغيل '+(s.name||'المحطة')+'؛ قد يكون البث متوقفاً أو محجوباً في المتصفح أو منطقتك.';state.playing=null;$('radioStop').disabled=true;renderStations()},{once:true});
 try{await a.play()}catch(e){$('radioNowPlaying').textContent='لم يبدأ البث. جرّب محطة أخرى أو افتح موقع المحطة.';state.playing=null;$('radioStop').disabled=true;renderStations()}
}
function radioVoiceNorm(value){return String(value||'').toLowerCase().normalize('NFD').replace(/[\u064B-\u065F\u0670ـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^\p{L}\p{N}]+/gu,' ').replace(/\s+/g,' ').trim()}
async function sharafRadioVoicePlay(requestedName){
 const wanted=radioVoiceNorm(requestedName),found=new Map();
 const localStations=[...(state.stations||[]),...(state.favorites||[])];
 for(const station of localStations)found.set(station.stationuuid||station.url_resolved||station.url||station.name,station);
 async function search(term,tag){const p=new URLSearchParams({hidebroken:'true',limit:'100',order:'clickcount',reverse:'true'});if(term)p.set('name',term);if(tag)p.set('tag',tag);const path='/json/stations/search?'+p.toString();
  for(const base of API){const c=new AbortController(),timer=setTimeout(()=>c.abort(),4500);try{const response=await fetch(base+path,{signal:c.signal,headers:{Accept:'application/json'},cache:'no-store',mode:'cors'});if(!response.ok)continue;const rows=await response.json();if(Array.isArray(rows)&&rows.length){for(const s of rows)found.set(s.stationuuid||s.url_resolved||s.url||s.name,s);return}}catch(e){}finally{clearTimeout(timer)}}}
 function rank(s){const n=radioVoiceNorm([s.name,s.tags,s.country,s.language].filter(Boolean).join(' '));const arabicBasit=/عبد\\s*الباسط|الباسط/.test(n);const arabicSamad=/عبد\\s*الصمد|الصمد/.test(n);const latinBasit=/abdul ?basit|abdulbasit|abdel ?baset|abdelbasit|abdul ?baseet/.test(n);const latinSamad=/abdulsamad|abdussamad|abdus ?samad|abdul ?samad/.test(n);const isTarget=(arabicBasit&&arabicSamad)||(latinBasit&&latinSamad)||((arabicBasit||latinBasit)&&/quran|قران/.test(n));if(!isTarget)return 0;return 20+(arabicBasit&&arabicSamad?12:0)+(latinBasit&&latinSamad?10:0)+(/quran|قران/.test(n)?4:0)+(wanted&&n.includes(wanted)?3:0)}
 for(const [term,tag] of [['عبد الباسط عبد الصمد',''],['عبدالباسط',''],['Abdelbaset Abdelsamad',''],['Abdul Basit',''],['Abdussamad',''],['','quran']]){if([...found.values()].some(s=>rank(s)>0))break;await search(term,tag)}
 const matches=[...found.values()].map(station=>({station,score:rank(station)})).filter(x=>x.score>0&&(x.station.url_resolved||x.station.url)).sort((a,b)=>b.score-a.score);
 if(!matches.length){state.category='quran';state.query='';state.country='';state.language='';$('radioSearch').value='';$('radioCountry').value='';$('radioLanguage').value='';renderCategories();renderQuickLanguages();await loadStations(true);return 'بحثت في دليل راديو شرف بالعربية والإنجليزية ولم أجد محطة مسجلة باسم عبدالباسط عبدالصمد حالياً. عرضت محطات القرآن المتاحة، ولم أشغّل محطة أخرى بدلاً منها.'}
 const station=matches[0].station;state.category='all';state.query='';state.country='';state.language='';state.stations=[station,...[...found.values()].filter(s=>s!==station)];$('radioSearch').value='';$('radioCountry').value='';$('radioLanguage').value='';renderCategories();renderQuickLanguages();renderStations();$('radioStatus').textContent='تم العثور على '+(station.name||'إذاعة عبدالباسط عبدالصمد')+' في دليل المحطات. جارٍ بدء البث…';
 const stationKey=s=>s&&(s.stationuuid||s.url_resolved||s.url||s.name);
 if(state.playing&&stationKey(state.playing)===stationKey(station)&&state.audio){const currentAudio=state.audio;if(!currentAudio.paused&&currentAudio.readyState>=2)return 'إذاعة '+(station.name||'عبدالباسط عبدالصمد')+' تعمل بالفعل في راديو شرف.';try{await currentAudio.play()}catch(e){state.playing=null;state.audio=null}}
 if(!state.playing||stationKey(state.playing)!==stationKey(station))await playStation(station);
 const audio=state.audio;if(!audio||!state.playing)return 'عُثر على المحطة لكن تعذر بدء مشغل الصوت. اضغط تشغيل الآن على بطاقة المحطة للتحقق من رسالة المتصفح.';if(!audio.paused&&audio.readyState>=2)return 'بدأ تشغيل '+(station.name||'إذاعة عبدالباسط عبدالصمد')+' في راديو شرف.';
 const outcome=await new Promise(resolve=>{let done=false;const finish=x=>{if(done)return;done=true;resolve(x)};audio.addEventListener('playing',()=>finish('playing'),{once:true});audio.addEventListener('error',()=>finish('error'),{once:true});setTimeout(()=>finish('timeout'),6500)});
 if(outcome==='playing'||(!audio.paused&&audio.readyState>=2))return 'بدأ تشغيل '+(station.name||'إذاعة عبدالباسط عبدالصمد')+' في راديو شرف.';
 return 'وجدت محطة '+(station.name||'عبدالباسط عبدالصمد')+' لكن البث لم يبدأ. قد يكون رابط البث متوقفاً أو محجوباً؛ لم أؤكد تشغيلها.';
}
window.sharafRadioVoicePlay=sharafRadioVoicePlay;
async function loadMetadata(){
 try{
  const [countries,languages]=await Promise.all([request('/json/countries?order=stationcount&reverse=true&limit=250'),request('/json/languages?order=stationcount&reverse=true&limit=150')]);
  const arab=['DZ','BH','KM','DJ','EG','IQ','JO','KW','LB','LY','MR','MA','OM','PS','QA','SA','SO','SD','SY','TN','AE','YE'];
  const groups=[['🌙 الدول العربية',x=>arab.includes(String(x.iso_3166_1||'').toUpperCase())],['🌍 أوروبا',x=>['AL','AD','AT','BY','BE','BA','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IS','IE','IT','XK','LV','LI','LT','LU','MT','MD','MC','ME','NL','MK','NO','PL','PT','RO','RU','SM','RS','SK','SI','ES','SE','CH','TR','UA','GB','VA'].includes(String(x.iso_3166_1||'').toUpperCase())],['🌏 آسيا',x=>['AF','AM','AZ','BD','BT','BN','KH','CN','GE','HK','IN','ID','IR','IL','JP','KZ','KG','LA','MO','MY','MV','MN','MM','NP','KP','PK','PH','SG','KR','LK','TW','TJ','TH','TL','TM','UZ','VN'].includes(String(x.iso_3166_1||'').toUpperCase())],['🌍 أفريقيا',x=>['AO','BJ','BW','BF','BI','CV','CM','CF','TD','CD','CG','CI','GQ','ER','SZ','ET','GA','GM','GH','GN','GW','KE','LS','LR','MG','MW','ML','MU','MZ','NA','NE','NG','RW','ST','SN','SC','SL','ZA','SS','TZ','TG','UG','ZM','ZW'].includes(String(x.iso_3166_1||'').toUpperCase())],['🌎 الأمريكتان',x=>['AG','AR','BS','BB','BZ','BO','BR','CA','CL','CO','CR','CU','DM','DO','EC','SV','GD','GT','GY','HT','HN','JM','MX','NI','PA','PY','PE','KN','LC','VC','SR','TT','US','UY','VE'].includes(String(x.iso_3166_1||'').toUpperCase())],['🌊 أوقيانوسيا',x=>['AU','FJ','KI','MH','FM','NR','NZ','PW','PG','WS','SB','TO','TV','VU'].includes(String(x.iso_3166_1||'').toUpperCase())]];
  const valid=(countries||[]).filter(x=>x.iso_3166_1||x.name);
  const option=x=>'<option value="'+esc(x.iso_3166_1||'')+'">'+esc(x.name||x.iso_3166_1)+'</option>';
  $('radioCountry').innerHTML='<option value="">كل الدول والمناطق</option>'+groups.map(([label,test])=>{const rows=valid.filter(test);return rows.length?'<optgroup label="'+label+'">'+rows.map(option).join('')+'</optgroup>':''}).join('')+'<optgroup label="🌐 دول ومناطق أخرى">'+valid.filter(x=>!groups.some(([,test])=>test(x))).map(option).join('')+'</optgroup>';
  $('radioLanguage').innerHTML='<option value="">كل اللغات</option>'+(languages||[]).map(x=>'<option value="'+esc(x.name||'')+'">'+esc(x.name||'')+'</option>').join('');
 }catch(e){$('radioStatus').textContent='تعذر تحميل قوائم الدول واللغات؛ ما زال البحث العام متاحاً.'}
}
function setMode(mode){
 if(mode==='fm')stopAudio();
 state.mode=mode;$('radioInternetMode').classList.toggle('active',mode==='internet');$('radioFmMode').classList.toggle('active',mode==='fm');$('radioInternetPane').hidden=mode!=='internet';$('radioFmPane').hidden=mode!=='fm';
 if(mode==='internet'&&!state.stations.length)loadStations(true);
}
root.addEventListener('click',e=>{
 const mode=e.target.closest('[data-radio-mode]');if(mode){setMode(mode.dataset.radioMode);return}
 const cat=e.target.closest('[data-radio-category]');if(cat){state.category=cat.dataset.radioCategory;if(state.category==='arabic'){state.language='';$('radioLanguage').value=''}renderCategories();loadStations(true);return}
 const play=e.target.closest('[data-radio-play]');if(play){const s=state.category==='favorites'?state.favorites[Number(play.dataset.radioPlay)]:state.stations[Number(play.dataset.radioPlay)];if(s)playStation(s);return}
 const fav=e.target.closest('[data-radio-fav]');if(fav){const s=state.category==='favorites'?state.favorites[Number(fav.dataset.radioFav)]:state.stations[Number(fav.dataset.radioFav)];if(s)toggleFavorite(s);return}
 const share=e.target.closest('[data-radio-share]');if(share){const s=state.category==='favorites'?state.favorites[Number(share.dataset.radioShare)]:state.stations[Number(share.dataset.radioShare)];if(s){const url=s.homepage||s.url_resolved||s.url||location.href;const data={title:s.name||'راديو شرف',text:'استمع إلى '+(s.name||'هذه المحطة')+' عبر راديو شرف',url};if(navigator.share)navigator.share(data).catch(()=>{});else if(navigator.clipboard?.writeText)navigator.clipboard.writeText(url).then(()=>$('radioStatus').textContent='تم نسخ رابط المحطة للمشاركة.').catch(()=>{});else $('radioStatus').textContent='رابط البث: '+url}return}
 const details=e.target.closest('[data-radio-details]');if(details){const s=state.category==='favorites'?state.favorites[Number(details.dataset.radioDetails)]:state.stations[Number(details.dataset.radioDetails)];if(s)$('radioStatus').textContent='تفاصيل '+(s.name||'المحطة')+': '+[s.codec,s.bitrate?(s.bitrate+' kbps'):'',s.country,s.language].filter(Boolean).join(' · ');return}
});
$('radioRefresh').addEventListener('click',()=>{state.cache.clear();loadStations(true)});
$('radioLoadMore').addEventListener('click',()=>{state.offset+=state.limit;loadStations(false)});
$('radioSearch').addEventListener('keydown',e=>{if(e.key==='Enter'){state.query=e.target.value;state.category='all';renderCategories();loadStations(true)}});
$('radioSearchButton').addEventListener('click',()=>{state.query=$('radioSearch').value;state.category='all';renderCategories();loadStations(true)});
$('radioCountry').addEventListener('change',e=>{state.country=e.target.value;loadStations(true)});
$('radioLanguage').addEventListener('change',e=>{state.language=e.target.value.toLowerCase();renderQuickLanguages();loadStations(true)});
root.addEventListener('click',e=>{
 const lang=e.target.closest('[data-radio-language]');
 if(lang){state.language=lang.dataset.radioLanguage;state.category='all';$('radioLanguage').value=state.language;renderCategories();renderQuickLanguages();loadStations(true)}
});
$('radioSort').addEventListener('change',e=>{state.sort=e.target.value;loadStations(true)});
$('radioStop').addEventListener('click',stopAudio);
$('radioVolume').addEventListener('input',e=>{if(state.audio)state.audio.volume=Number(e.target.value)});
$('radioNext').addEventListener('click',()=>{const i=state.stations.findIndex(s=>s.stationuuid===state.playing?.stationuuid);const s=state.stations[(i+1+state.stations.length)%state.stations.length];if(s)playStation(s)});
document.querySelectorAll('[data-tab="radio"]').forEach(b=>b.addEventListener('click',()=>{if(!state.stations.length&&state.mode==='internet')loadStations(true)}));
renderCategories();renderQuickLanguages();renderStations();loadMetadata();
})();
