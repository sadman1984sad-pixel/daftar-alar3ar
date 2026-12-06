(()=>{'use strict';
const root=document.getElementById('sharafTelevisionMount');
if(!root||root.dataset.dramaliveV200==='1')return;
root.dataset.dramaliveV200='1';
const STORE='sharaf_tv_playlists_v200',FAV='sharaf_tv_favorites_v200',RECENT='sharaf_tv_recent_v200';
let playlists=read(STORE,[]),favorites=read(FAV,[]),recent=read(RECENT,[]),channels=[],activePlaylist='',activeGroup='الكل',currentChannel=null,hls=null,mpeg=null,activeTab='channels',activeSatellite='القنوات العالمية',playerLibPromise=null;
const $=id=>root.querySelector('#'+id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function read(k,d){try{return JSON.parse(localStorage.getItem(k)||'null')??d}catch{return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
function cleanUrl(raw){try{const u=new URL(String(raw||'').trim());return /^https?:$/.test(u.protocol)?u.href:''}catch{return ''}}
function id(){return 'pl-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7)}
function status(msg,bad){const n=$('stv2-status');if(n){n.textContent=msg;n.classList.toggle('is-error',!!bad)}}
function safeImage(url){const u=cleanUrl(url);return u?u:''}
function renderShell(){
root.innerHTML=[
'<div class="stv2-app">',
'<style>.stv2-sat-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.stv2-sat-grid button{min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:13px;border:1px solid #33465e;border-radius:18px;background:#17283d;color:#eef6ff}.stv2-sat-grid button.active{background:#66223a;border-color:#ef557b}.stv2-sat-grid button small{opacity:.7;font-size:11px;letter-spacing:1px}.stv2-empty{padding:18px;line-height:1.8}</style>',
'<header class="stv2-header"><div><span class="stv2-eyebrow">SHARAF TV · LIVE PLAYER</span><h2>تلفزيون شرف</h2><p>قنواتك ومصادرك في مشغل واحد</p></div><div class="stv2-header-mark">شرف<br><small>TV</small></div></header>',
'<nav class="stv2-tabs" aria-label="قوائم تلفزيون شرف"><button class="active" data-tab="channels">كل القنوات</button><button data-tab="favorites">المفضلة</button><button data-tab="recent">شوهدت مؤخراً</button></nav>',
'<section class="stv2-satellites"><div class="stv2-sat-title"><span>دليل الأقمار</span><small>اختر القمر لعرض القنوات المرتبطة به في مصدر القائمة</small></div><div class="stv2-sat-grid">'+[['نايل سات','NILESAT'],['عرب سات / بدر','ARABSAT · BADR'],['ياه سات','YAHsat'],['آموس','AMOS'],['هيسباسات','HISPASAT'],['سيريوس','SIRIUS'],['هوت بيرد','HOTBIRD'],['أسترا','ASTRA'],['يوتلسات','EUTELSAT'],['ترك سات','TÜRKSAT'],['إنتلسات','INTELSAT'],['أقمار أوروبية أخرى','OTHER EUROPE'],['القنوات العالمية / الإنترنت','WORLD · ONLINE']].map(x=>'<button type="button" class="'+(x[0]===activeSatellite?'active':'')+'" data-satellite="'+esc(x[0])+'"><b>◉</b><strong>'+esc(x[0])+'</strong><small>'+esc(x[1])+'</small></button>').join('')+'</div></section>',
'<section class="stv2-player-card"><div class="stv2-player-top"><span class="stv2-live-dot"></span><span id="stv2-playing-label">اختر قناة لبدء المشاهدة</span><button id="stv2-stop" type="button">إيقاف</button></div><div class="stv2-video-wrap"><video id="stv2-video" controls playsinline webkit-playsinline preload="none"></video><div id="stv2-player-empty" class="stv2-player-empty"><span>▶</span><strong>نافذة تلفزيون شرف</strong><small>اضغط على أي قناة لتشغيلها هنا</small></div></div><div class="stv2-player-tools"><span id="stv2-player-status">المشغل جاهز لاستقبال قائمة قنواتك</span><button id="stv2-fullscreen" type="button">ملء الشاشة ⛶</button></div></section>',
'<div id="stv2-status" class="stv2-status" role="status">اختر قناة مجانية متاحة للبث عبر الإنترنت. دليل القنوات يُحدّث بحسب مصادر البث الرسمية المتاحة.</div>',
'<section class="stv2-source-box"><div class="stv2-section-head"><div><h3>إضافة قائمة IPTV</h3><p>يدعم M3U / M3U8 و Xtream Codes</p></div><button id="stv2-toggle-source" type="button">إظهار / إخفاء</button></div>',
'<div id="stv2-source-panel"><div class="stv2-source-tabs"><button class="active" data-source="m3u">رابط M3U</button><button data-source="file">ملف M3U</button><button data-source="xtream">Xtream Codes</button></div>',
'<div class="stv2-source-form" data-source-panel="m3u"><label>اسم القائمة (اختياري)<input id="stv2-m3u-name" placeholder="قنواتي"></label><label>رابط قائمة M3U / M3U8<input id="stv2-m3u-url" type="url" inputmode="url" placeholder="https://provider.example/playlist.m3u"></label><button id="stv2-add-m3u" class="stv2-primary" type="button">تحميل القائمة</button></div>',
'<div class="stv2-source-form" data-source-panel="file" hidden><label>اسم القائمة (اختياري)<input id="stv2-file-name" placeholder="قنوات من ملف"></label><label class="stv2-file-pick">اختر ملف M3U / M3U8<input id="stv2-file" type="file" accept=".m3u,.m3u8,audio/x-mpegurl,application/vnd.apple.mpegurl,text/plain"></label><button id="stv2-add-file" class="stv2-primary" type="button">استيراد الملف</button></div>',
'<div class="stv2-source-form" data-source-panel="xtream" hidden><label>اسم القائمة (اختياري)<input id="stv2-x-name" placeholder="اشتراكي"></label><label>عنوان الخادم<input id="stv2-x-server" type="url" inputmode="url" placeholder="http://server:port"></label><div class="stv2-two-fields"><label>اسم المستخدم<input id="stv2-x-user" autocomplete="username"></label><label>كلمة المرور<input id="stv2-x-pass" type="password" autocomplete="current-password"></label></div><label class="stv2-check"><input id="stv2-x-save" type="checkbox"> حفظ بيانات الدخول على هذا الجهاز</label><button id="stv2-add-xtream" class="stv2-primary" type="button">اتصال وجلب القنوات</button><small>لا ترسل بيانات اشتراكك إلى أي جهة أخرى. عند عدم تفعيل الحفظ تبقى بيانات الدخول في الذاكرة لهذه الجلسة فقط.</small></div>',
'<p class="stv2-privacy-note">تعمل القوائم بحسب صلاحية اشتراكك ومصدر البث. بعض الخوادم تمنع الاتصال من المتصفح عبر CORS؛ عندها جرّب ملف M3U أو اطلب من مزودك السماح بالوصول من تطبيق الويب.</p></div></section>',
'<section class="stv2-channel-area"><div class="stv2-section-head"><div><h3 id="stv2-list-title">قنوات نايل سات</h3><p id="stv2-count">دليل القنوات المجانية</p></div><button id="stv2-refresh" type="button">تحديث</button></div>',
'<div class="stv2-filter-row"><input id="stv2-search" type="search" placeholder="ابحث عن قناة..." autocomplete="off"><select id="stv2-group" aria-label="تصنيف القنوات"><option value="الكل">كل التصنيفات</option></select></div>',
'<div id="stv2-groups" class="stv2-group-chips"></div><div id="stv2-channel-list" class="stv2-channel-list"><div class="stv2-empty">يجري تجهيز دليل القنوات المجانية لهذا القمر. لن نعرض قناة قبل توفير مصدر بث قابل للتشغيل.</div></div></section>',
'<section class="stv2-manage"><div class="stv2-section-head"><div><h3>إدارة قوائمك</h3><p>تبديل القوائم أو حذف قائمة من هذا الجهاز</p></div></div><div id="stv2-playlist-list" class="stv2-playlist-list"></div></section>',
'<footer class="stv2-footer">تلفزيون شرف مستقل عن سينما شرف · لا نوفر اشتراكات أو قنوات مدفوعة؛ أضف المصادر التي تملك حق استخدامها.</footer>',
'</div>'
].join('');
}
function parseM3U(text){
const lines=String(text||'').replace(/^\uFEFF/,'').split(/\r?\n/),out=[];let meta=null,base='';
for(const raw of lines){const line=raw.trim();if(!line)continue;
if(line.startsWith('#EXTM3U')){const m=line.match(/(?:^|\s)x-tvg-url="([^"]+)"/i);if(m)base=m[1];continue}
if(line.startsWith('#EXTINF')){const comma=line.indexOf(',');const attrs=comma>=0?line.slice(8,comma):line.slice(8);const name=comma>=0?line.slice(comma+1).trim():'قناة بدون اسم';const get=k=>{const re=new RegExp('(?:^|\\\\s)'+k+'="([^"]*)"','i'),m=attrs.match(re);return m?m[1]:''};meta={name:name||get('tvg-name')||'قناة',logo:get('tvg-logo'),group:get('group-title')||'عام',satellite:get('satellite')||get('sat')||'',epg:get('tvg-id'),tvgName:get('tvg-name')};continue}
if(line.startsWith('#'))continue;
let url=line;if(!/^https?:\/\//i.test(url)&&base){try{url=new URL(url,base).href}catch{}}
if(meta){out.push({...meta,url,type:/\.m3u8(?:$|[?#])/i.test(url)?'hls':'direct'});meta=null}
}
return out.filter(c=>cleanUrl(c.url));
}
function normalizeChannels(items,sourceId){return (items||[]).map((c,i)=>({id:String(c.stream_id||c.id||sourceId+'-'+i),name:c.name||c.title||'قناة '+(i+1),logo:safeImage(c.stream_icon||c.logo||c.tvgLogo||c.tvg_logo),group:c.category_name||c.group||c.group_title||'عام',satellite:c.satellite||c.sat||'',epg:c.epg_channel_id||c.epg_id||c.tvg_id||'',url:cleanUrl(c.url||c.stream_url||c.direct_source||c.source||''),type:c.type||(/\.m3u8(?:$|[?#])/i.test(c.url||'')?'hls':'direct')})).filter(c=>c.url)}
function currentPlaylist(){return playlists.find(p=>p.id===activePlaylist)||null}
function loadPlaylist(p){activePlaylist=p.id;channels=p.channels||[];activeGroup='الكل';$('stv2-search').value='';renderChannels();renderPlaylists();$('stv2-list-title').textContent=p.name||'قنواتك';status('تم تحميل '+channels.length+' قناة من القائمة: '+(p.name||'قائمة IPTV'))}
function addPlaylist(p){if(!p.channels?.length){status('لم نعثر على قنوات صالحة في القائمة. تحقق من الرابط أو الملف.',true);return}playlists=playlists.filter(x=>x.id!==p.id);playlists.unshift(p);save(STORE,playlists);loadPlaylist(p);$('stv2-source-panel').hidden=true}
function getGroups(){return [...new Set(channels.map(c=>c.group||'عام'))].sort((a,b)=>a.localeCompare(b,'ar'))}
function renderChannels(){
const query=($('stv2-search')?.value||'').trim().toLowerCase(),group=$('stv2-group')?.value||activeGroup;
const groups=getGroups();$('stv2-group').innerHTML='<option value="الكل">كل التصنيفات</option>'+groups.map(g=>'<option value="'+esc(g)+'">'+esc(g)+'</option>').join('');$('stv2-group').value=groups.includes(group)?group:'الكل';
$('stv2-groups').innerHTML=['الكل',...groups].map(g=>'<button type="button" class="'+(g===$('stv2-group').value?'active':'')+'" data-group="'+esc(g)+'">'+esc(g)+'</button>').join('');
const list=channels.filter(c=>(activeSatellite==='القنوات العالمية / الإنترنت'||c.satellite===activeSatellite||((activeSatellite==='عرب سات / بدر')&&/عرب سات|بدر|arabsat|badr/i.test(c.satellite||c.group))||((activeSatellite==='أقمار أوروبية أخرى')&&/europe|eutelsat|astra|hotbird|european/i.test(c.satellite||c.group)))&&(group==='الكل'||c.group===group)&&(!query||(c.name+' '+c.group).toLowerCase().includes(query)));
$('stv2-count').textContent=list.length+' من '+channels.length+' قناة';
$('stv2-channel-list').innerHTML=list.length?list.map(c=>'<article class="stv2-channel" data-channel-card="'+esc(c.id)+'"><button class="stv2-channel-play" type="button" data-play="'+esc(c.id)+'"><span class="stv2-channel-logo">'+(c.logo?'<img loading="lazy" src="'+esc(c.logo)+'" alt="">':'<b>TV</b>')+'</span><span class="stv2-channel-info"><strong>'+esc(c.name)+'</strong><small>'+esc(c.group||'عام')+'</small></span><span class="stv2-play-icon">▶</span></button><button class="stv2-fav '+(favorites.includes(c.url)?'active':'')+'" type="button" data-fav="'+esc(c.url)+'" aria-label="إضافة للمفضلة">★</button></article>').join(''):'<div class="stv2-empty">لا توجد قنوات تطابق البحث أو التصنيف.</div>';
}
function renderPlaylists(){
$('stv2-playlist-list').innerHTML=playlists.length?playlists.map(p=>'<div class="stv2-playlist"><button type="button" data-load-list="'+esc(p.id)+'"><strong>'+esc(p.name)+'</strong><small>'+p.channels.length+' قناة · '+esc(p.kind)+'</small></button><button type="button" class="stv2-delete-list" data-delete-list="'+esc(p.id)+'" aria-label="حذف القائمة">حذف</button></div>').join(''):'<div class="stv2-empty">لم تضف أي قائمة بعد.</div>';
}
function loadLib(src){return new Promise((resolve,reject)=>{const existing=[...document.scripts].find(s=>s.src===src);if(existing){if(existing.dataset.loaded==='1')resolve();else{existing.addEventListener('load',resolve,{once:true});existing.addEventListener('error',reject,{once:true})}return}const s=document.createElement('script');s.src=src;s.async=true;s.onload=()=>{s.dataset.loaded='1';resolve()};s.onerror=()=>reject(Error('تعذر تحميل مكتبة تشغيل الفيديو'));document.head.appendChild(s)})}
async function ensureLibs(){
if(playerLibPromise)return playerLibPromise;
playerLibPromise=(async()=>{try{await loadLib('https://cdn.jsdelivr.net/npm/hls.js@1.6.13/dist/hls.min.js')}catch{}try{await loadLib('https://cdn.jsdelivr.net/npm/mpegts.js@1.8.0/dist/mpegts.min.js')}catch{}return true})();
return playerLibPromise;
}
function stopPlayback(){if(hls){hls.destroy();hls=null}if(mpeg){mpeg.destroy();mpeg=null}const v=$('stv2-video');try{if(typeof v.pause==='function')v.pause();if(v.tagName==='VIDEO'){v.removeAttribute('src');v.load()}}catch{}$('stv2-player-empty').hidden=false}
async function playChannel(c){
if(!c)return;const v=$('stv2-video');stopPlayback();currentChannel=c;$('stv2-player-empty').hidden=true;$('stv2-playing-label').textContent=c.name;$('stv2-player-status').textContent='جارٍ الاتصال بمصدر البث…';status('جارٍ تشغيل '+c.name+' داخل نافذة تلفزيون شرف…');
recent=[{url:c.url,name:c.name,logo:c.logo,group:c.group},...recent.filter(x=>x.url!==c.url)].slice(0,40);save(RECENT,recent);
const generation=Date.now();v.dataset.generation=String(generation);
try{
await ensureLibs();if(v.dataset.generation!==String(generation))return;
const url=c.url;
if(/youtube\.com|youtu\.be/i.test(url))throw Error('روابط صفحات YouTube ليست روابط IPTV مباشرة. أضف رابط بث HLS أو TS مباشر من مزودك.');
if(/\.m3u8(?:$|[?#])/i.test(url)){
if(window.Hls&&Hls.isSupported()){hls=new Hls({enableWorker:true,lowLatencyMode:false,backBufferLength:30});hls.loadSource(url);hls.attachMedia(v);hls.on(Hls.Events.MANIFEST_PARSED,()=>v.play().catch(()=>status('اضغط زر التشغيل داخل الفيديو لبدء البث.')));hls.on(Hls.Events.ERROR,(e,data)=>{if(data.fatal){$('stv2-player-status').textContent='تعذر تشغيل مصدر HLS؛ قد يمنع الخادم CORS أو يكون الرابط متوقفاً.';status('فشل البث من المصدر. تحقق من الرابط أو جرّب مصدراً بديلاً.',true)}})}
else if(v.canPlayType('application/vnd.apple.mpegurl')){v.src=url;await v.play().catch(()=>{})}
else throw Error('هذا المتصفح لا يدعم HLS في وضعه الحالي.');
}else if(/\.ts(?:$|[?#])/i.test(url)&&window.mpegts&&mpegts.isSupported()){mpeg=mpegts.createPlayer({type:'mpegts',url,isLive:true},{enableWorker:true,enableStashBuffer:true,stashInitialSize:128});mpeg.attachMediaElement(v);mpeg.load();await mpeg.play().catch(()=>{})}
else{v.src=url;await v.play().catch(()=>{})}
$('stv2-player-status').textContent='المصدر: '+(new URL(url)).hostname+' · إذا لم يبدأ تلقائياً اضغط تشغيل';
}catch(err){$('stv2-player-status').textContent=err.message||'تعذر تشغيل القناة';status('لم يبدأ البث: '+(err.message||'تحقق من مصدر القناة وصلاحية الوصول').slice(0,220),true);$('stv2-player-empty').hidden=false}
}
function switchTab(tab){
activeTab=tab;root.querySelectorAll('.stv2-tabs [data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
if(tab==='favorites'){channels=allKnownChannels().filter(c=>favorites.includes(c.url));$('stv2-list-title').textContent='القنوات المفضلة'}
else if(tab==='recent'){channels=recent.map((c,i)=>({...c,id:'recent-'+i}));$('stv2-list-title').textContent='آخر المشاهدة'}
else if(tab==='playlists'){$('stv2-list-title').textContent='قوائم التشغيل';$('stv2-channel-list').innerHTML='<div class="stv2-empty">اختر قائمة من قسم إدارة قوائمك.</div>';return}
else{const p=currentPlaylist();channels=p?.channels||[];$('stv2-list-title').textContent=p?.name||'قنواتك'}
renderChannels()
}
function allKnownChannels(){return playlists.flatMap(p=>p.channels||[])}
async function loadM3uUrl(){
const url=cleanUrl($('stv2-m3u-url').value);if(!url){status('أدخل رابط M3U يبدأ بـ http أو https.',true);return}
status('جارٍ تنزيل قائمة M3U…');
try{const res=await fetch(url,{cache:'no-store'});if(!res.ok)throw Error('الخادم أعاد HTTP '+res.status);const parsed=parseM3U(await res.text());addPlaylist({id:id(),name:$('stv2-m3u-name').value.trim()||'قائمة M3U',kind:'M3U URL',source:url,channels:normalizeChannels(parsed,id())})}
catch(e){status('تعذر جلب القائمة من المتصفح. قد يمنع مزود الخدمة CORS؛ نزّل ملف M3U من المزود ثم استورده من تبويب «ملف M3U». التفاصيل: '+e.message,true)}
}
async function loadFile(){
const file=$('stv2-file').files?.[0];if(!file){status('اختر ملف M3U أو M3U8 أولاً.',true);return}
try{const parsed=parseM3U(await file.text());addPlaylist({id:id(),name:$('stv2-file-name').value.trim()||file.name,kind:'ملف M3U',source:file.name,channels:normalizeChannels(parsed,id())})}
catch(e){status('تعذر قراءة الملف: '+e.message,true)}
}
async function loadXtream(){
const server=cleanUrl($('stv2-x-server').value),user=$('stv2-x-user').value.trim(),pass=$('stv2-x-pass').value;
if(!server||!user||!pass){status('أدخل عنوان الخادم واسم المستخدم وكلمة المرور.',true);return}
const base=server.replace(/\/+$/,'');const api=base+'/player_api.php?username='+encodeURIComponent(user)+'&password='+encodeURIComponent(pass);
status('جارٍ الاتصال بخادم Xtream وجلب التصنيفات والقنوات…');
try{
const [auth,cats,items]=await Promise.all([fetch(api,{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()}),fetch(api+'&action=get_live_categories',{cache:'no-store'}).then(r=>r.ok?r.json():[]),fetch(api+'&action=get_live_streams',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()})]);
if(auth.user_info?.auth===0)throw Error('بيانات الدخول غير صحيحة أو الاشتراك غير مفعل');
const categoryMap=new Map((Array.isArray(cats)?cats:[]).map(c=>[String(c.category_id),c.category_name]));
const normalized=(Array.isArray(items)?items:[]).map(c=>({id:c.stream_id,name:c.name,logo:c.stream_icon,group:categoryMap.get(String(c.category_id))||'عام',epg:c.epg_channel_id,url:base+'/live/'+encodeURIComponent(user)+'/'+encodeURIComponent(pass)+'/'+c.stream_id+'.m3u8',type:'hls'}));
const p={id:id(),name:$('stv2-x-name').value.trim()||'Xtream IPTV',kind:'Xtream Codes',source:base,channels:normalizeChannels(normalized,id()),credentials:$('stv2-x-save').checked?{server:base,user,pass}:null};
if(!p.channels.length)throw Error('تم الاتصال لكن الخادم لم يُرجع قنوات مباشرة.');
addPlaylist(p);
if(!p.credentials){$('stv2-x-pass').value='';$('stv2-x-user').value=''}
}catch(e){status('تعذر الاتصال بخادم Xtream. قد تكون بيانات الدخول غير صحيحة أو الخادم يمنع CORS من المتصفح. لا يمكن تجاوز حماية مزود الخدمة من داخل التطبيق. '+e.message,true)}
}
function refreshXtream(p){
if(!p?.credentials){status('هذه القائمة لا تحتوي بيانات دخول محفوظة. أعد إدخالها من تبويب Xtream.',true);return}
$('stv2-x-server').value=p.credentials.server;$('stv2-x-user').value=p.credentials.user;$('stv2-x-pass').value=p.credentials.pass;loadXtream()
}

async function loadFreeGuide(){
 const feed='https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8';
 status('جارٍ تحميل دليل القنوات المجانية…');
 try{
  const res=await fetch(feed,{cache:'no-store'});
  if(!res.ok)throw Error('HTTP '+res.status);
  const parsed=parseM3U(await res.text());
  const selected=parsed.filter(c=>/arab|العربية|arabic|france 24|dw |sky news|al jazeera|alarabiya|bbc/i.test(c.name+' '+c.group));
  const p={id:'sharaf-free-public-guide',name:'القنوات المجانية المتاحة عبر الإنترنت',kind:'دليل مجاني',source:feed,channels:normalizeChannels(selected,'free')};
  if(!p.channels.length)throw Error('لم تتوفر قنوات عربية في المصدر حالياً');
  playlists=playlists.filter(x=>x.id!==p.id);playlists.unshift(p);save(STORE,playlists);
  activePlaylist=p.id;channels=p.channels;activeGroup='الكل';
  $('stv2-list-title').textContent='القنوات المجانية عبر الإنترنت';
  renderChannels();renderPlaylists();
  status('تم تحميل '+channels.length+' قناة مجانية من دليل عام. قد يختلف التوفر حسب البلد ومصدر البث.');
 }catch(e){status('تعذر تحميل الدليل المجاني تلقائياً: '+e.message+'. سيبقى دليل القنوات فارغاً بدلاً من عرض قنوات غير مختبرة.',true)}
}

function bind(){
root.addEventListener('click',e=>{
const sat=e.target.closest('[data-satellite]');if(sat){activeSatellite=sat.dataset.satellite;root.querySelectorAll('[data-satellite]').forEach(x=>x.classList.toggle('active',x===sat));$('stv2-list-title').textContent='قنوات '+activeSatellite;activeGroup='الكل';$('stv2-group').value='الكل';renderChannels();status(channels.some(c=>c.satellite===activeSatellite)?'تم عرض القنوات الموسومة لهذا القمر في مصدر القائمة.':'لا توجد حالياً قنوات موثقة لهذا القمر ضمن مصادر البث المحمّلة. دليل القنوات العامة لا يثبت موقع القمر أو التردد.');return}
const tab=e.target.closest('[data-tab]');if(tab){switchTab(tab.dataset.tab);return}
const src=e.target.closest('[data-source]');if(src){root.querySelectorAll('[data-source]').forEach(x=>x.classList.toggle('active',x===src));root.querySelectorAll('[data-source-panel]').forEach(x=>x.hidden=x.dataset.sourcePanel!==src.dataset.source);return}
const group=e.target.closest('[data-group]');if(group){activeGroup=group.dataset.group;$('stv2-group').value=activeGroup;renderChannels();return}
const play=e.target.closest('[data-play]');if(play){const c=channels.find(x=>x.id===play.dataset.play)||allKnownChannels().find(x=>x.id===play.dataset.play);playChannel(c);return}
const fav=e.target.closest('[data-fav]');if(fav){const url=fav.dataset.fav;favorites=favorites.includes(url)?favorites.filter(x=>x!==url):[...favorites,url];save(FAV,favorites);fav.classList.toggle('active',favorites.includes(url));status(favorites.includes(url)?'أضيفت القناة إلى المفضلة.':'أزيلت القناة من المفضلة.');return}
const load=e.target.closest('[data-load-list]');if(load){const p=playlists.find(x=>x.id===load.dataset.loadList);if(p){loadPlaylist(p);switchTab('channels')}return}
const del=e.target.closest('[data-delete-list]');if(del){const p=playlists.find(x=>x.id===del.dataset.deleteList);if(!p)return;if(!confirm('هل تريد حذف قائمة '+p.name+' من هذا الجهاز؟'))return;playlists=playlists.filter(x=>x.id!==p.id);save(STORE,playlists);if(activePlaylist===p.id){activePlaylist='';channels=[];renderChannels()}renderPlaylists();status('تم حذف القائمة من هذا الجهاز.');return}
});
$('stv2-add-m3u').addEventListener('click',loadM3uUrl);$('stv2-add-file').addEventListener('click',loadFile);$('stv2-add-xtream').addEventListener('click',loadXtream);
$('stv2-toggle-source').addEventListener('click',()=>$('stv2-source-panel').hidden=!$('stv2-source-panel').hidden);
$('stv2-search').addEventListener('input',renderChannels);$('stv2-group').addEventListener('change',()=>{activeGroup=$('stv2-group').value;renderChannels()});
$('stv2-refresh').addEventListener('click',()=>{const p=currentPlaylist();if(p?.kind==='Xtream Codes')refreshXtream(p);else if(p?.kind==='M3U URL'){$('stv2-m3u-url').value=p.source;loadM3uUrl()}else status('لإعادة تحميل ملف M3U، اختر الملف مرة أخرى من تبويب ملف M3U.')});
$('stv2-stop').addEventListener('click',()=>{stopPlayback();currentChannel=null;$('stv2-playing-label').textContent='تم إيقاف التشغيل';$('stv2-player-status').textContent='المشغل متوقف'});
$('stv2-fullscreen').addEventListener('click',()=>{const v=$('stv2-video');if(v.requestFullscreen)v.requestFullscreen().catch(()=>{});else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen()});
$('stv2-x-save').checked=false;
}
renderShell();bind();renderPlaylists();
const p=currentPlaylist();if(p)loadPlaylist(p);else {renderChannels();loadFreeGuide();}
})();
