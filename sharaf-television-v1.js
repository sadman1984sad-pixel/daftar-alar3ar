/* Sharaf Television v2 — independent HLS player, channel guide and diagnostics */
(() => {
'use strict';
const $=id=>document.getElementById(id);
const channels=[
{id:'fr24-ar',name:'فرانس 24 العربية',group:'أخبار',url:'https://live.france24.com/hls/live/2037222/F24_AR_HI_HLS/master_2300.m3u8',site:'https://www.france24.com/ar/'},
{id:'dw-ar',name:'DW عربية',group:'أخبار',url:'https://dwamdstream103.akamaized.net/hls/live/2015526/dwstream103/index.m3u8',site:'https://www.dw.com/ar/live-tv/s-100825'},
{id:'aljazeera-ar',name:'الجزيرة',group:'أخبار',url:'https://live-hls-apps-aja-fa.getaj.net/AJA/index.m3u8',site:'https://www.aljazeera.net/live'},
{id:'aljazeera-en',name:'Al Jazeera English',group:'أخبار',url:'https://live-hls-apps-aje-fa.getaj.net/AJE/index.m3u8',site:'https://www.aljazeera.com/video/live/'},
{id:'sky-ar',name:'سكاي نيوز عربية',group:'أخبار',url:'https://stream.skynewsarabia.com/hls/sna.m3u8',site:'https://www.skynewsarabia.com/live'},
{id:'rt-ar',name:'RT Arabic',group:'أخبار',url:'https://rt-arb.rttv.com/live/rtarab/playlist.m3u8',site:'https://arabic.rt.com/'},
{id:'trt-ar',name:'TRT عربي',group:'أخبار',url:'https://tv-trtarabi.medya.trt.com.tr/master.m3u8',site:'https://www.trtarabi.com/live'},
{id:'asharq',name:'الشرق للأخبار',group:'أخبار',url:'https://live-news.asharq.com/asharq.m3u8',site:'https://asharq.com/'},
{id:'alaraby',name:'العربي',group:'أخبار',url:'https://alarabyta.cdn.octivid.com/alaraby/smil:alaraby.stream.smil/chunklist.m3u8',site:'https://www.alaraby.com/'},
{id:'almayadeen',name:'الميادين',group:'أخبار',url:'https://mdnlv.cdn.octivid.com/almdn/smil:mpegts.stream.smil/chunklist.m3u8',site:'https://www.almayadeen.net/'},
{id:'syria-tv',name:'تلفزيون سوريا',group:'أخبار',url:'https://live.kwikmotion.com/syriatvlive/syriatv.smil/playlist_dvr.m3u8',site:'https://www.syria.tv/'}
];
const STORE='sharaf-tv-favorites-v2';
let activeGroup='الكل',hls=null,favorites=[],current=null,requestId=0;
try{favorites=JSON.parse(localStorage.getItem(STORE)||'[]');if(!Array.isArray(favorites))favorites=[];}catch{favorites=[];}
const safeUrl=v=>{try{const u=new URL(v);return u.protocol==='https:'?u:null;}catch{return null;}};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function status(msg,bad=false){const e=$('sharafTVStatus');if(e){e.textContent=msg;e.classList.toggle('is-error',!!bad);}}
function stop(keepSelection=false){
requestId++;
if(hls){try{hls.destroy();}catch{}hls=null;}
const v=$('sharafTVVideo');if(v){v.pause();v.removeAttribute('src');v.load();v.onerror=null;}
const f=$('sharafTVFrame');if(f)f.src='about:blank';
const s=$('sharafTVStage');if(s)s.dataset.mode='empty';
if(!keepSelection)current=null;
}
function render(){
const host=$('sharafTVChannels');if(!host)return;
const q=($('sharafTVSearch')?.value||'').trim().toLocaleLowerCase('ar');
const rows=channels.filter(c=>(activeGroup==='الكل'||(activeGroup==='المفضلة'?favorites.includes(c.id):c.group===activeGroup))&&(!q||(c.name+' '+c.group).toLocaleLowerCase('ar').includes(q)));
host.innerHTML=rows.map(c=>'<article class="sharaf-tv-channel"><button type="button" class="sharaf-tv-fav" data-fav="'+c.id+'" aria-label="إضافة إلى المفضلة">'+(favorites.includes(c.id)?'♥':'♡')+'</button><button type="button" class="sharaf-tv-channel-play" data-play="'+c.id+'"><span class="sharaf-tv-channel-icon">▶</span><strong>'+esc(c.name)+'</strong><small>'+esc(c.group)+' · بث مباشر HLS</small></button></article>').join('')||'<p class="sharaf-tv-empty">لا توجد قنوات مطابقة في هذا التصنيف.</p>';
host.querySelectorAll('[data-play]').forEach(b=>b.addEventListener('click',()=>play(channels.find(c=>c.id===b.dataset.play))));
host.querySelectorAll('[data-fav]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.fav;favorites=favorites.includes(id)?favorites.filter(x=>x!==id):favorites.concat(id);try{localStorage.setItem(STORE,JSON.stringify(favorites));}catch{}render();}));
}
async function getHls(){
if(window.Hls)return window.Hls;
await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js';s.onload=resolve;s.onerror=()=>reject(new Error('تعذر تحميل مكتبة HLS'));document.head.appendChild(s);});
return window.Hls;
}
async function play(c){
if(!c)return;
stop(true);current=c;const token=++requestId;
const stage=$('sharafTVStage'),video=$('sharafTVVideo'),official=$('sharafTVOfficial');
$('sharafTVNow').textContent=c.name;
official.href=c.site;official.hidden=false;
stage.dataset.mode='video';
status('جارٍ الاتصال بمصدر '+c.name+'…');
video.onplaying=()=>{if(token===requestId)status('يعمل البث الآن داخل مشغل تلفزيون شرف.');};
video.onwaiting=()=>{if(token===requestId)status('تم الاتصال بالقناة؛ جارٍ تحميل البث…');};
video.onerror=()=>{if(token===requestId)status('تعذر تشغيل البث داخل المتصفح. قد يكون المصدر متوقفاً أو محجوباً جغرافياً أو يمنع الاتصال من هذا الجهاز. جرّب المصدر الرسمي.',true);};
try{
if(video.canPlayType('application/vnd.apple.mpegurl')){video.src=c.url;video.load();}
else{
const Hls=await getHls();if(token!==requestId)return;
if(!Hls.isSupported())throw new Error('هذا المتصفح لا يدعم HLS.');
hls=new Hls({enableWorker:true,lowLatencyMode:false,backBufferLength:30,maxBufferLength:30});
hls.on(Hls.Events.MANIFEST_PARSED,()=>{if(token===requestId)status('تم تحميل قائمة البث. جارٍ بدء التشغيل…');});
hls.on(Hls.Events.ERROR,(_event,data)=>{if(token!==requestId||!data.fatal)return;
if(data.type===Hls.ErrorTypes.NETWORK_ERROR){status('انقطع الاتصال بمصدر القناة. أعد اختيار القناة للمحاولة مجدداً.',true);}
else if(data.type===Hls.ErrorTypes.MEDIA_ERROR){status('تعذر فك ترميز بث القناة على هذا الجهاز.',true);try{hls.recoverMediaError();}catch{}}
else{status('رفض مصدر القناة تشغيل البث داخل المتصفح. استخدم المصدر الرسمي.',true);try{hls.destroy();}catch{}hls=null;}
});
hls.loadSource(c.url);hls.attachMedia(video);
}
const p=video.play();if(p&&typeof p.then==='function')await p;
if(token===requestId)status('تم إرسال طلب التشغيل. انتظر ظهور الصورة والصوت؛ ستظهر رسالة عند تعذر البث.');
}catch(e){if(token===requestId){stage.dataset.mode='empty';status('فشل بدء المشغل: '+(e.message||'خطأ غير معروف')+'. يمكنك فتح صفحة القناة الرسمية.',true);}}
}
function init(){
if(!$('sharafTelevision'))return;
$('sharafTVSearch')?.addEventListener('input',render);
document.querySelectorAll('[data-tv-group]').forEach(b=>b.addEventListener('click',()=>{activeGroup=b.dataset.tvGroup;document.querySelectorAll('[data-tv-group]').forEach(x=>x.classList.toggle('active',x===b));render();}));
$('sharafTVStop')?.addEventListener('click',()=>{stop();$('sharafTVNow').textContent='لم يتم اختيار قناة';const a=$('sharafTVOfficial');if(a)a.hidden=true;status('تم إيقاف المشغل.');});
render();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.addEventListener('pagehide',()=>stop());
})();
