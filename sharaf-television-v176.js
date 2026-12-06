/* Sharaf Television v176 — independent satellite guide and tested legal-stream player */
(()=>{'use strict';
const root=document.getElementById('sharafTelevision');if(!root)return;
const $=id=>document.getElementById(id);
const sats=[
{id:'nilesat',name:'نايل سات / يوتلسات 7° غرباً',pos:'7.0°W',region:'الشرق الأوسط وشمال أفريقيا',url:'https://en.kingofsat.tv/pos-7.0W',lyng:'https://www.lyngsat.com/Nilesat-201-301-and-Eutelsat-7-West-A.html'},
{id:'badr',name:'عرب سات / بدر 26° شرقاً',pos:'26.0°E',region:'الشرق الأوسط وأفريقيا وأوروبا',url:'https://en.kingofsat.tv/pos-26.0E',lyng:'https://www.lyngsat.com/Badr-8.html'},
{id:'hotbird',name:'Hot Bird 13° شرقاً',pos:'13.0°E',region:'أوروبا وشمال أفريقيا والشرق الأوسط',url:'https://en.kingofsat.tv/pos-13.0E',lyng:'https://www.lyngsat.com/hotbird.html'},
{id:'astra',name:'Astra 19.2° شرقاً',pos:'19.2°E',region:'أوروبا',url:'https://en.kingofsat.tv/pos-19.2E',lyng:'https://www.lyngsat.com/Astra-1.html'},\n{id:'astra28',name:'Astra 28.2° شرقاً',pos:'28.2°E',region:'المملكة المتحدة وأوروبا الغربية',url:'https://en.kingofsat.tv/pos-28.2E',lyng:'https://www.lyngsat.com/Astra-2.html'},
{id:'amos',name:'Amos 4° غرباً',pos:'4.0°W',region:'شرق أوروبا والشرق الأوسط',url:'https://en.kingofsat.tv/pos-4.0W',lyng:'https://www.lyngsat.com/Amos-3-7.html'},
{id:'hellas',name:'Hellas Sat 39° شرقاً',pos:'39.0°E',region:'جنوب شرق أوروبا والشرق الأوسط',url:'https://en.kingofsat.tv/pos-39.0E',lyng:'https://www.lyngsat.com/Hellas-Sat-4.html'},
{id:'sirius',name:'Astra 4A (Sirius سابقاً) 4.8° شرقاً',pos:'4.8°E',region:'أوروبا الشرقية والشمالية',url:'https://en.kingofsat.tv/pos-4.8E',lyng:'https://www.lyngsat.com/Astra-4A.html'}
];
const channels=[
{id:'fr24',name:'فرانس 24 العربية',country:'فرنسا',category:'أخبار',sat:'hotbird',url:'https://live.france24.com/hls/live/2037222-b/F24_AR_HI_HLS/master_2300.m3u8',site:'https://www.france24.com/ar/live',tested:true},
{id:'dw',name:'DW عربية',country:'ألمانيا',category:'أخبار',sat:'astra',url:'https://dwamdstream103.akamaized.net/hls/live/2015526/dwstream103/master.m3u8',site:'https://www.dw.com/ar/live-tv/s-100825',tested:true},
{id:'aljazeera',name:'الجزيرة',country:'قطر',category:'أخبار',sat:'nilesat',site:'https://www.aljazeera.net/live'},
{id:'aljazeera-en',name:'Al Jazeera English',country:'قطر',category:'أخبار',sat:'badr',site:'https://www.aljazeera.com/video/live/'},
{id:'sky-ar',name:'سكاي نيوز عربية',country:'الإمارات',category:'أخبار',sat:'nilesat',site:'https://www.skynewsarabia.com/live'},
{id:'alarabiya',name:'العربية',country:'السعودية',category:'أخبار',sat:'badr',site:'https://www.alarabiya.net/live-stream'},
{id:'asharq',name:'الشرق للأخبار',country:'السعودية',category:'أخبار',sat:'badr',site:'https://asharq.com/'},
{id:'bbc-ar',name:'BBC News عربي',country:'المملكة المتحدة',category:'أخبار',sat:'hotbird',site:'https://www.bbc.com/arabic'},
{id:'trt-ar',name:'TRT عربي',country:'تركيا',category:'أخبار',sat:'hellas',site:'https://www.trtarabi.com/live'},
{id:'rt-ar',name:'RT Arabic',country:'دولي',category:'أخبار',sat:'amos',site:'https://arabic.rt.com/'},
{id:'euronews',name:'Euronews',country:'أوروبا',category:'أخبار',sat:'astra',site:'https://www.euronews.com/live'},
{id:'ert',name:'ERT World',country:'اليونان',category:'عام',sat:'hellas',site:'https://www.ertflix.gr/'},
{id:'i24',name:'i24NEWS',country:'إسرائيل',category:'أخبار',sat:'amos',site:'https://www.i24news.tv/en'},
{id:'kan',name:'KAN 11',country:'إسرائيل',category:'عام',sat:'amos',site:'https://www.kan.org.il/'}
];
const FAV='sharaf-tv-favorites-v176',CUSTOM='sharaf-tv-custom-v176';
let fav=[],custom=[],activeSat='all',activeCat='الكل',hls=null,token=0;
try{fav=JSON.parse(localStorage.getItem(FAV)||'[]');if(!Array.isArray(fav))fav=[];}catch{}
try{custom=JSON.parse(localStorage.getItem(CUSTOM)||'[]');if(!Array.isArray(custom))custom=[];}catch{}
const all=()=>channels.concat(custom);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function status(s,bad=false){$('sharafTVStatus').textContent=s;$('sharafTVStatus').classList.toggle('bad',bad);}
function stop(){token++;if(hls){hls.destroy();hls=null;}const v=$('sharafTVVideo');v.pause();v.removeAttribute('src');v.load();$('sharafTVStage').dataset.mode='empty';}
function renderSats(){
 $('sharafTVSatTabs').innerHTML='<button class="active" data-sat="all">كل الأقمار</button>'+sats.map(s=>'<button data-sat="'+s.id+'">'+esc(s.name)+'</button>').join('');
 $('sharafTVSatGrid').innerHTML=sats.map(s=>'<article class="tv-satellite"><strong>🛰️ '+esc(s.name)+'</strong><small>الموقع المداري: '+s.pos+'<br>التغطية: '+esc(s.region)+'</small><div class="tv-links"><a href="'+s.url+'" target="_blank" rel="noopener">قائمة القنوات والترددات</a><a href="'+s.lyng+'" target="_blank" rel="noopener">LyngSat</a><button type="button" data-sat="'+s.id+'">عرض قنوات الدليل</button></div></article>').join('');
 $('sharafTVSatTabs').querySelectorAll('[data-sat]').forEach(b=>b.addEventListener('click',()=>{activeSat=b.dataset.sat;renderChannels();$('sharafTVSatTabs').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));}));
 $('sharafTVSatGrid').querySelectorAll('button[data-sat]').forEach(b=>b.addEventListener('click',()=>{activeSat=b.dataset.sat;renderChannels();$('sharafTVSatTabs').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x.dataset.sat===activeSat));$('sharafTVChannels').scrollIntoView({behavior:'smooth',block:'start'});}));
}
function renderChannels(){
 const q=$('sharafTVSearch').value.trim().toLocaleLowerCase('ar');
 const list=all().filter(c=>(activeSat==='all'||c.sat===activeSat)&&(activeCat==='الكل'||(activeCat==='المفضلة'?fav.includes(c.id):c.category===activeCat))&&(!q||(c.name+' '+c.country+' '+c.category).toLocaleLowerCase('ar').includes(q)));
 $('sharafTVChannels').innerHTML=list.map(c=>'<article class="tv-channel"><strong>'+esc(c.name)+'</strong><small>'+esc(c.country)+' · '+esc(c.category)+' · '+esc(sats.find(s=>s.id===c.sat)?.pos||'قناة مضافة')+'</small><small>'+(c.tested?'✓ رابط داخلي اجتاز اختبار الهاتف':'المصدر الرسمي؛ التشغيل الداخلي غير مؤكد')+'</small><button type="button" data-play="'+esc(c.id)+'">'+(c.url?'تشغيل داخل تلفزيون شرف':'فتح صفحة البث الرسمية')+'</button><button type="button" data-fav="'+esc(c.id)+'">'+(fav.includes(c.id)?'♥ إزالة من المفضلة':'♡ إضافة للمفضلة')+'</button></article>').join('')||'<p class="tv-note">لا توجد قنوات مطابقة. اختر قمراً آخر أو امسح البحث.</p>';
 $('sharafTVChannels').querySelectorAll('[data-play]').forEach(b=>b.addEventListener('click',()=>play(all().find(c=>c.id===b.dataset.play))));
 $('sharafTVChannels').querySelectorAll('[data-fav]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.fav;fav=fav.includes(id)?fav.filter(x=>x!==id):fav.concat(id);localStorage.setItem(FAV,JSON.stringify(fav));renderChannels();}));
}
async function getHls(){if(window.Hls)return window.Hls;await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/hls.js@1.5.20/dist/hls.min.js';s.onload=resolve;s.onerror=()=>reject(new Error('تعذر تحميل مكتبة HLS'));document.head.appendChild(s);});return window.Hls;}
async function play(c){
 stop();const id=++token;$('sharafTVNow').textContent=c.name;$('sharafTVStage').dataset.mode='video';$('sharafTVOfficial').href=c.site||'#';$('sharafTVOfficial').hidden=!c.site;
 if(!c.url){status('لا يتوفر في الدليل رابط بث داخلي موثق لهذه القناة. افتح صفحة الناشر الرسمية.',true);return;}
 status('جارٍ الاتصال بـ '+c.name+'…');const v=$('sharafTVVideo');
 v.onplaying=()=>{if(id===token)status('بدأ البث. تحقق من ظهور الصورة وسماع الصوت.');};
 v.onerror=()=>{if(id===token)status('تعذر تحميل البث داخل المتصفح. قد يكون المصدر قد غيّر الرابط أو يمنع التشغيل من هذا الجهاز.',true);};
 try{if(/\\.(mp4|webm)(?:$|[?#])/i.test(c.url)){v.src=c.url;v.load();v.play().catch(()=>status('تم تحميل الفيديو. اضغط تشغيل داخل المشغل.'));return;}const Hls=await getHls();if(id!==token)return;if(!Hls.isSupported())throw new Error('المتصفح لا يدعم HLS.');hls=new Hls({enableWorker:true,lowLatencyMode:false});hls.on(Hls.Events.MANIFEST_PARSED,()=>{if(id===token){status('تم تحميل قائمة البث؛ جارٍ بدء التشغيل…');v.play().catch(()=>status('تم تحميل البث. اضغط تشغيل داخل الفيديو.'));}});hls.on(Hls.Events.ERROR,(_e,d)=>{if(id!==token||!d.fatal)return;status('تعذر تشغيل البث: '+d.details+'. افتح المصدر الرسمي.',true);});hls.loadSource(c.url);hls.attachMedia(v);}
 catch(e){if(id===token)status('فشل تشغيل القناة: '+e.message,true);}
}
$('sharafTVSearch').addEventListener('input',renderChannels);
$('sharafTVCategory').addEventListener('change',e=>{activeCat=e.target.value;renderChannels();});
$('sharafTVStop').addEventListener('click',()=>{stop();$('sharafTVNow').textContent='لم يتم اختيار قناة';$('sharafTVOfficial').hidden=true;status('تم إيقاف البث.');});
$('sharafTVAdd').addEventListener('click',()=>{
 const name=$('sharafTVNewName').value.trim(),url=$('sharafTVNewUrl').value.trim(),sat=$('sharafTVNewSat').value,site=$('sharafTVNewSite').value.trim();
 if(!name||!/^https:\/\//i.test(url)){status('أدخل اسم القناة ورابط HLS أو MP4 يبدأ بـ https://.',true);return;}
 custom.push({id:'custom-'+Date.now(),name,url,site:site||url,sat,country:'مخصص',category:'عام',tested:false});
 localStorage.setItem(CUSTOM,JSON.stringify(custom));$('sharafTVNewName').value='';$('sharafTVNewUrl').value='';$('sharafTVNewSite').value='';renderChannels();status('أضيفت القناة على هذا الجهاز فقط. أضف روابط تملك حق استخدامها.');
});
$('sharafTVExport').addEventListener('click',()=>{const blob=new Blob([JSON.stringify({favorites: fav,custom},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='sharaf-tv-guide.json';a.click();URL.revokeObjectURL(a.href);});
renderSats();renderChannels();
})();