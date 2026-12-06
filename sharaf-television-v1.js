/* Sharaf Television v1 — independent TV section */
(() => {
'use strict';
const $=id=>document.getElementById(id);
const channels=[
{id:'fr24-ar',name:'فرانس 24 العربية',group:'أخبار',kind:'hls',url:'https://static.france24.com/live/F24_AR_HI_HLS/live_tv.m3u8',site:'https://www.france24.com/ar/'},
{id:'dw-ar',name:'DW عربية',group:'أخبار',kind:'hls',url:'https://dwamdstream103.akamaized.net/hls/live/2015526/dwstream103/master.m3u8',site:'https://www.dw.com/ar/live-tv/s-100825'},
{id:'aljazeera',name:'الجزيرة',group:'أخبار',kind:'page',url:'https://www.aljazeera.net/live',site:'https://www.aljazeera.net/live'},
{id:'aljazeera-en',name:'Al Jazeera English',group:'أخبار',kind:'page',url:'https://www.aljazeera.com/video/live/',site:'https://www.aljazeera.com/video/live/'},
{id:'skynews',name:'سكاي نيوز عربية',group:'أخبار',kind:'page',url:'https://www.skynewsarabia.com/live',site:'https://www.skynewsarabia.com/live'},
{id:'trt',name:'TRT عربي',group:'أخبار',kind:'page',url:'https://www.trtarabi.com/live',site:'https://www.trtarabi.com/live'},
{id:'aj-doc',name:'الجزيرة الوثائقية',group:'وثائقي',kind:'page',url:'https://doc.aljazeera.net/',site:'https://doc.aljazeera.net/'},
{id:'france24-en',name:'France 24 English',group:'أخبار',kind:'page',url:'https://www.france24.com/en/live',site:'https://www.france24.com/en/live'},
{id:'nasa',name:'NASA TV',group:'علوم',kind:'page',url:'https://www.nasa.gov/nasatv/',site:'https://www.nasa.gov/nasatv/'},
{id:'euronews',name:'Euronews',group:'أخبار',kind:'page',url:'https://www.euronews.com/live',site:'https://www.euronews.com/live'}
];
const STORE='sharaf-tv-favorites-v1';let activeGroup='الكل',hls=null,favorites=[];
try{favorites=JSON.parse(localStorage.getItem(STORE)||'[]');if(!Array.isArray(favorites))favorites=[];}catch{favorites=[];}
const safeUrl=v=>{try{const u=new URL(v);return u.protocol==='https:'?u:null;}catch{return null;}};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function status(msg,bad=false){const e=$('sharafTVStatus');if(e){e.textContent=msg;e.classList.toggle('is-error',bad);}}
function stop(){if(hls){try{hls.destroy();}catch{}hls=null;}const v=$('sharafTVVideo');if(v){v.pause();v.removeAttribute('src');v.load();}const f=$('sharafTVFrame');if(f)f.src='about:blank';const s=$('sharafTVStage');if(s)s.dataset.mode='empty';}
function render(){
const host=$('sharafTVChannels');if(!host)return;const q=($('sharafTVSearch')?.value||'').trim().toLocaleLowerCase('ar');
const rows=channels.filter(c=>(activeGroup==='الكل'||(activeGroup==='المفضلة'?favorites.includes(c.id):c.group===activeGroup))&&(!q||(c.name+' '+c.group).toLocaleLowerCase('ar').includes(q)));
host.innerHTML=rows.map(c=>'<article class="sharaf-tv-channel"><button type="button" class="sharaf-tv-fav" data-fav="'+c.id+'" aria-label="إضافة إلى المفضلة">'+(favorites.includes(c.id)?'♥':'♡')+'</button><button type="button" class="sharaf-tv-channel-play" data-play="'+c.id+'"><span class="sharaf-tv-channel-icon">▶</span><strong>'+esc(c.name)+'</strong><small>'+esc(c.group)+' · '+(c.kind==='hls'?'مشغل داخلي':'المصدر الرسمي')+'</small></button></article>').join('')||'<p class="sharaf-tv-empty">لا توجد قنوات في هذا التصنيف.</p>';
host.querySelectorAll('[data-play]').forEach(b=>b.addEventListener('click',()=>play(channels.find(c=>c.id===b.dataset.play))));
host.querySelectorAll('[data-fav]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.fav;favorites=favorites.includes(id)?favorites.filter(x=>x!==id):favorites.concat(id);try{localStorage.setItem(STORE,JSON.stringify(favorites));}catch{}render();}));
}
async function getHls(){if(window.Hls)return window.Hls;await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js';s.onload=resolve;s.onerror=reject;document.head.appendChild(s);});return window.Hls;}
async function play(c){
if(!c)return;stop();$('sharafTVNow').textContent=c.name;$('sharafTVOfficial').href=c.site;$('sharafTVOfficial').hidden=false;
const stage=$('sharafTVStage'),video=$('sharafTVVideo');
if(c.kind!=='hls'){status('هذه القناة لا توفر رابط تضمين عام مؤكداً. افتح البث من موقع الناشر الرسمي عبر الزر أدناه.');return;}
stage.dataset.mode='video';
try{if(video.canPlayType('application/vnd.apple.mpegurl'))video.src=c.url;else{const Hls=await getHls();if(!Hls.isSupported())throw new Error('المتصفح لا يدعم HLS');hls=new Hls({enableWorker:true});hls.loadSource(c.url);hls.attachMedia(video);}
video.play().then(()=>status('بدأ طلب تشغيل البث داخل مشغل تلفزيون شرف.')).catch(()=>status('تم تحميل رابط البث. اضغط زر التشغيل داخل المشغل.'));
video.onerror=()=>status('تعذر تشغيل هذا البث حالياً؛ قد يكون الرابط تغيّر أو يقيّد الناشر التشغيل.',true);
}catch(e){stage.dataset.mode='empty';status('تعذر تشغيل البث الداخلي: '+e.message+'. يمكنك فتح المصدر الرسمي.',true);}
}
function init(){
if(!$('sharafTelevision'))return;
$('sharafTVSearch')?.addEventListener('input',render);
document.querySelectorAll('[data-tv-group]').forEach(b=>b.addEventListener('click',()=>{activeGroup=b.dataset.tvGroup;document.querySelectorAll('[data-tv-group]').forEach(x=>x.classList.toggle('active',x===b));render();}));
$('sharafTVStop')?.addEventListener('click',()=>{stop();$('sharafTVNow').textContent='لم يتم اختيار قناة';status('تم إيقاف المشغل.');});
render();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.addEventListener('pagehide',stop);
})();