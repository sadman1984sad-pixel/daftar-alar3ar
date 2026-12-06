(()=>{'use strict';
const root=document.getElementById('sharafTelevisionMount');if(!root||root.dataset.satelliteV182==='1')return;root.dataset.satelliteV182='1';
const nav=root.querySelector('.stv-nav');if(!nav)return;
const tab=document.createElement('button');tab.type='button';tab.dataset.view='satellite-live';tab.textContent='القنوات حسب القمر';nav.appendChild(tab);
const pane=document.createElement('section');pane.className='stv-pane';pane.id='stv-satellite-live';pane.hidden=true;
pane.innerHTML=`
<div class="stv-section-title"><h3>القنوات الفضائية والبث المباشر</h3><p>اختر القمر ثم القناة؛ المشغل يعمل داخل تلفزيون شرف</p></div>
<div class="stv-sat-warning"><strong>تنبيه الدقة:</strong> بيانات القمر والتردد تثبت وجود القناة فضائياً، أما رابط HLS فهو بث الإنترنت الرسمي/المتاح للناشر. لا يمكن تحويل تردد DVB إلى رابط إنترنت من دون جهاز استقبال وبوابة بث. لا نعرض قناة على قمر إلا إذا وُجد سجل نقل فضائي موثق.</div>
<div class="stv-sat-grid" id="stv182-sat-grid"></div>
<div class="stv182-selected"><div><strong id="stv182-sat-name">اختر قمراً صناعياً</strong><small id="stv182-sat-info">ستظهر القنوات المؤكدة وتردداتها هنا</small></div><a id="stv182-sat-directory" target="_blank" rel="noopener noreferrer" hidden>قائمة القمر والترددات ↗</a></div>
<div class="stv182-channels" id="stv182-channels"></div>
<div class="stv182-player">
<div class="stv182-stage"><video id="stv182-video" controls playsinline preload="none"></video><iframe id="stv182-frame" title="مشغل القناة الفضائية" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen hidden></iframe></div>
<div class="stv182-now"><strong id="stv182-now">اختر قناة</strong><a id="stv182-source" target="_blank" rel="noopener noreferrer" hidden>المصدر الرسمي ↗</a></div>
<p id="stv182-status" aria-live="polite">اختر القمر ثم اضغط على قناة لبدء البث عبر الإنترنت.</p>
<button type="button" id="stv182-stop">إيقاف البث</button>
</div>
<p class="stv-note">ترددات الأقمار تتغير وقد تختلف حسب الحزمة والمنطقة. الروابط المرجعية تفتح أحدث جداول القنوات. حالة التشغيل النهائية تتأكد فقط عند ظهور الصورة وسماع الصوت على هاتفك؛ بعض الناشرين يطبقون الحجب الجغرافي أو يمنعون التضمين.</p>`;
nav.after(pane);
const sats=[
{id:'nilesat',name:'نايل سات / Eutelsat 7 West',orbit:'7° غرباً',url:'https://en.kingofsat.tv/freqs.php?aff=zap&lim=160&ordre=freq&pos=7W&standard=All',desc:'قنوات عربية ودولية مجانية لمنطقة الشرق الأوسط وشمال أفريقيا.'},
{id:'yahsat',name:'ياه سات Al Yah 1',orbit:'52.5° شرقاً',url:'https://en.kingofsat.net/pos-52.5E',desc:'تغطية الشرق الأوسط وأفريقيا وآسيا؛ تحقق من الحزمة التي تستقبلها.'},
{id:'arabsat',name:'عرب سات بدر 7/8',orbit:'26° شرقاً',url:'https://en.kingofsat.net/freqs.php?aff=zap&cl=ara&filtre=Clear&lim=80&ordre=freq&pos=26E&standard=Digital',desc:'قنوات عربية ودولية مجانية، منها فرانس 24 وBBC العربية وسكاي نيوز عربية.'},
{id:'amos',name:'Amos / مدار Amos',orbit:'17° شرقاً (Amos 17)',url:'https://en.kingofsat.net/pos-17E',desc:'Amos 17 عند 17° شرقاً. مدار 4° غرباً ليس مرادفاً تلقائياً لقمر Amos النشط حالياً.'},
{id:'sirius',name:'Sirius سابقاً / Astra 4A وSES-5',orbit:'4.8° شرقاً',url:'https://en.kingofsat.eu/tvsat-astra4',desc:'الموقع المعروف تاريخياً باسم Sirius؛ القمر الحالي في الدليل Astra 4A وSES-5.'},
{id:'hotbird',name:'Hot Bird 13F / 13G',orbit:'13° شرقاً',url:'https://en.kingofsat.net/freqs.php?aff=list&cl=ara&filtre=Clear&lim=70&ordre=date_maj&pos=13E&standard=All',desc:'حزم أوروبية ودولية وقنوات عربية مفتوحة.'},
{id:'hellas',name:'Hellas Sat 3 / 4',orbit:'39° شرقاً',url:'https://en.kingofsat.eu/pos-39E',desc:'حزم أوروبية وبلقانية وإقليمية.'},
{id:'hispasat',name:'Hispasat 30W-5 / 30W-6',orbit:'30° غرباً',url:'https://en.kingofsat.net/freqs.php?aff=zap&filtre=Clear&ordre=freq&pos=30W&standard=All',desc:'قنوات مجانية لأوروبا والأمريكيتين، ومنها HispanTV ضمن قوائم FTA.'}
];
const channels=[
{id:'f24-nilesat',sat:'nilesat',name:'فرانس 24 العربية',frequency:'11449.41 MHz · أفقي H · DVB-S2 · 27500 · FEC 3/4',proof:'Eutelsat 7 West A · تغطية MENA · Clear',url:'https://live.france24.com/hls/live/2037222-b/F24_AR_HI_HLS/master_5000.m3u8',site:'https://www.france24.com/ar/live',type:'hls'},
{id:'f24-badr',sat:'arabsat',name:'فرانس 24 العربية',frequency:'11996 MHz · أفقي H · DVB-S · 27500 · FEC 3/4 · TP 15',proof:'Badr 8 · 26°E · Clear',url:'https://live.france24.com/hls/live/2037222-b/F24_AR_HI_HLS/master_5000.m3u8',site:'https://www.france24.com/ar/live',type:'hls'},
{id:'bbc-badr',sat:'arabsat',name:'BBC News عربي',frequency:'11996 MHz · أفقي H · DVB-S · 27500 · FEC 3/4 · TP 15',proof:'Badr 8 · 26°E · Clear',url:'https://vs-hls-pushb-ww.live.cf.md.bbci.co.uk/x=4/i=urn:bbc:pips:service:bbc_arabic_tv/pc_hd_abr_v2.m3u8',site:'https://www.bbc.com/arabic',type:'hls'},
{id:'sky-badr',sat:'arabsat',name:'سكاي نيوز عربية',frequency:'11996 MHz · أفقي H · DVB-S · 27500 · FEC 3/4 · TP 15',proof:'Badr 8 · 26°E · Clear',url:'https://live-stream.skynewsarabia.com/c-horizontal-channel/horizontal-stream/index.m3u8',site:'https://www.skynewsarabia.com/live',type:'hls'},
{id:'dw-online',sat:'online',name:'DW عربية',frequency:'بث إنترنت مباشر · غير منسوب إلى قمر في هذا الإصدار',proof:'رابط HLS من مصدر DW؛ لا نملك إثبات نقل فضائي حالي ضمن سجلات الأقمار أعلاه',url:'https://dwamdstream103.akamaized.net/hls/live/2015526/dwstream103/master.m3u8',site:'https://www.dw.com/ar/live-tv/s-100825',type:'hls'},
{id:'aljazeera-online',sat:'online',name:'الجزيرة العربية',frequency:'بث إنترنت مباشر · غير منسوب إلى قمر في هذا الإصدار',proof:'رابط HLS منشور للقناة؛ يلزم التحقق من شروط الإتاحة الجغرافية',url:'https://live-hls-apps-aja-fa.getaj.net/AJA/index.m3u8',site:'https://www.aljazeera.net/live',type:'hls'},
{id:'trt-arabi-online',sat:'online',name:'TRT عربي',frequency:'بث إنترنت مباشر · غير منسوب إلى قمر في هذا الإصدار',proof:'رابط بث مباشر منشور من TRT',url:'https://tv-trtarabi.medya.trt.com.tr/master.m3u8',site:'https://www.trt.net.tr/arabic',type:'hls'}
];
const $=id=>document.getElementById(id),esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let hls=null;
function status(s,bad=false){$('stv182-status').textContent=s;$('stv182-status').classList.toggle('error',bad);}
function stop(){if(hls){hls.destroy();hls=null;}const v=$('stv182-video');v.pause();v.removeAttribute('src');v.load();const f=$('stv182-frame');f.hidden=true;f.src='about:blank';v.hidden=false;}
function play(c){stop();$('stv182-now').textContent=c.name;$('stv182-source').href=c.site;$('stv182-source').hidden=false;const v=$('stv182-video');status('جارٍ الاتصال برابط البث…');if(v.canPlayType('application/vnd.apple.mpegurl')){v.src=c.url;v.load();v.play().then(()=>status('بدأ التشغيل. تحقق من الصورة والصوت.')).catch(()=>status('تم تجهيز رابط البث؛ اضغط زر التشغيل داخل الفيديو.',true));return;}if(!window.Hls){const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/hls.js@1.5.20/dist/hls.min.js';s.onload=()=>attach(c);s.onerror=()=>status('تعذر تحميل محرك HLS. افتح المصدر الرسمي.',true);document.head.appendChild(s);}else attach(c);}
function attach(c){const v=$('stv182-video');if(!window.Hls||!window.Hls.isSupported()){status('هذا الجهاز لا يدعم HLS داخل المتصفح؛ افتح المصدر الرسمي.',true);return;}hls=new window.Hls({enableWorker:true});hls.on(window.Hls.Events.MANIFEST_PARSED,()=>v.play().then(()=>status('بدأ التشغيل. تحقق من الصورة والصوت.')).catch(()=>status('تم تحميل البث؛ اضغط تشغيل.',true)));hls.on(window.Hls.Events.ERROR,(_e,d)=>{if(d.fatal)status('تعذر تشغيل المصدر ('+d.details+'). قد يكون الرابط محجوباً أو تغيّر.',true);});hls.loadSource(c.url);hls.attachMedia(v);}
function choose(id){const sat=sats.find(x=>x.id===id);if(!sat)return;$('stv182-sat-name').textContent=sat.name+' · '+sat.orbit;$('stv182-sat-info').textContent=sat.desc;$('stv182-sat-directory').href=sat.url;$('stv182-sat-directory').hidden=false;const list=channels.filter(c=>c.sat===id);$('stv182-channels').innerHTML=list.length?list.map(c=>'<button type="button" class="stv182-channel" data-channel="'+c.id+'"><strong>'+esc(c.name)+'</strong><small>'+esc(c.frequency)+'</small><em>'+esc(c.proof)+'</em><span>▶ تشغيل بث الإنترنت داخل شرف</span></button>').join(''):'<div class="stv182-empty">لم نثبت بعد قناة مجانية مع رابط بث إنترنت قابل للتضمين لهذا القمر. افتح دليل الترددات لمعرفة القنوات المفتوحة؛ لن نضع روابط لقنوات مشفرة أو روابط بث غير موثوقة.</div>';$('stv182-channels').querySelectorAll('[data-channel]').forEach(b=>b.addEventListener('click',()=>play(channels.find(c=>c.id===b.dataset.channel))));}
$('stv182-sat-grid').innerHTML=sats.map(s=>'<button type="button" class="stv182-sat" data-sat="'+s.id+'"><strong>'+esc(s.name)+'</strong><small>'+esc(s.orbit)+'</small></button>').join('');
$('stv182-sat-grid').querySelectorAll('[data-sat]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('#stv182-sat-grid [data-sat]').forEach(x=>x.classList.toggle('active',x===b));choose(b.dataset.sat);}));
$('stv182-stop').addEventListener('click',()=>{stop();status('تم إيقاف البث.');});
tab.addEventListener('click',()=>{root.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b===tab));root.querySelectorAll('.stv-pane').forEach(p=>p.hidden=p!==pane);});
const online=document.createElement('button');online.type='button';online.className='stv182-online';online.textContent='قنوات بث الإنترنت (غير مرتبطة بقمر)';online.addEventListener('click',()=>{$('stv182-sat-name').textContent='قنوات الإنترنت العالمية';$('stv182-sat-info').textContent='هذه القنوات لها بث إنترنت، ولا ننسبها إلى قمر دون دليل نقل فضائي.';$('stv182-sat-directory').hidden=true;$('stv182-channels').innerHTML=channels.filter(c=>c.sat==='online').map(c=>'<button type="button" class="stv182-channel" data-channel="'+c.id+'"><strong>'+esc(c.name)+'</strong><small>'+esc(c.frequency)+'</small><em>'+esc(c.proof)+'</em><span>▶ تشغيل داخل شرف</span></button>').join('');$('stv182-channels').querySelectorAll('[data-channel]').forEach(b=>b.addEventListener('click',()=>play(channels.find(c=>c.id===b.dataset.channel))));});$('stv182-sat-grid').after(online);
})();
