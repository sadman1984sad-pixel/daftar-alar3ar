/* Sharaf Voice Accessibility v296 — header assistant, quick prices, radio directory search */
(()=>{'use strict';
if(window.__sharafVoiceV280)return;window.__sharafVoiceV280=true;
const $=id=>document.getElementById(id),N=s=>String(s||'').toLocaleLowerCase('ar').normalize('NFD').replace(/[\u064b-\u065f\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[ؤئ]/g,'ء').replace(/ة/g,'ه').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim(),wait=ms=>new Promise(r=>setTimeout(r,ms));
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let onlineLang='ar-SA';
const aliases={'الرئيسية':'home','الصفحة الرئيسية':'home','الاسعار':'products','الاسعار والمواد':'products','اسعار المواد':'products','قائمة الاسعار':'products','سعر الصرف':'rates','اسعار العملات':'rates','الدولار':'rates','الذهب':'rates','التلفزيون':'television','تلفزيون شرف':'television','التلفاز':'television','القنوات':'television','الراديو':'radio','الاذاعة':'radio','الطقس':'weather','حالة الطقس':'weather','النشرة الجوية':'weather','الاخبار':'news','الاخبار السورية':'news','الاخبار العالمية':'news','الرياضة':'matches','المباريات':'matches','كرة القدم':'matches','مساعد شرف':'assistant','المساعد':'assistant','التنبيهات':'notifications','مركز التنبيهات':'notifications','دليل شرف':'services','الدليل':'services','دليل الخدمات':'services','الطوارئ':'emergency','الاسعاف':'emergency','الحاسبة':'calc','الآلة الحاسبة':'calc','التعليم':'education','التقويم':'wisdom','النسخ الاحتياطي':'backup','الاتصالات':'telecom','الاقمار الصناعية':'satellite','التسوق':'shopping','قائمة المشتريات':'shopping','وصفاتي':'recipes','الوصفات':'recipes','الزراعة':'planting','الحيوانات':'livestock','تربية الحيوانات':'livestock','العقارات':'realestate','الوظائف':'jobs','السفر':'transport','المواصلات':'transport','الخريطة':'sharafmap','خريطة شرف':'sharafmap','التكنولوجيا':'technology','التقنية':'technology','الاسعار العالمية':'worldprices','الموسوعة':'knowledge','التاريخ':'humanhistory','الشعر':'poetry','القصص الشعبية':'folktales','الاساطير':'mythology','تاريخ الاديان':'religionshistory','التحويل':'convert','تحويل العملات':'convert','الميزانية':'budget','الديون':'debts','الوثائق':'documents','السوق':'marketplace','الخدمات الحكومية':'government','مواقيت الصلاة':'prayer','شام كاش':'shamcash'};
let rec=null,active=false,busy=false,restart=null,hands=true,voiceReply=true,muted=false,lastReply='',previousSection='home';
const panel=document.createElement('section');panel.id='sharafVoicePanel';panel.dir='rtl';panel.lang='ar';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','false');panel.setAttribute('aria-labelledby','sv257Title');
panel.innerHTML='<header class="sv257-head"><div><strong id="sv257Title">مساعد شرف الصوتي</strong><small>قل ما تريد وسأنفذه داخل المنصة</small></div><button id="sv257Close" aria-label="إغلاق">×</button></header><p id="sv257Status" role="status" aria-live="polite">اضغط «ابدأ الاستماع» واسمح باستخدام الميكروفون.</p><div class="sv257-box"><small>طلبك الصوتي</small><div id="sv257Heard">أنا جاهز للاستماع</div></div><div class="sv257-box"><small>النتيجة</small><div id="sv257Reply">مثال: أعطني سعر السكر · افتح الأسعار · شغّل إذاعة القرآن</div></div><div class="sv257-actions"><button id="sv257Start" class="sv257-primary">🎙 ابدأ الاستماع</button><button id="sv257Stop">■ إيقاف الاستماع</button></div><div class="sv257-options"><label><input id="sv257Hands" type="checkbox" checked> متابعة الاستماع بعد تنفيذ الأمر</label><label><input id="sv257Speak" type="checkbox" checked> الرد بصوت مسموع</label></div><small>يتطلب التعرف على الكلام اتصالاً بالإنترنت وإذن الميكروفون.</small>';
document.body.append(panel);const launch=$('sharafVoiceHeaderLauncher');if(!launch)throw new Error('زر المساعد في رأس المنصة غير موجود');launch.setAttribute('aria-haspopup','dialog');launch.setAttribute('aria-expanded','false');
const css=document.createElement('style');css.textContent='#sharafVoiceHeaderLauncher{display:inline-flex;align-items:center;justify-content:center;grid-column:3;grid-row:1;min-width:48px;min-height:48px;margin:0;border:1px solid #72caff;border-radius:13px;background:linear-gradient(145deg,#0a4c78,#062b4a);color:#fff;font-size:22px;box-shadow:0 3px 12px #00182c55}#sharafVoiceHeaderLauncher[aria-expanded="true"]{background:#087aaf;outline:2px solid #8ddfff}#sharafVoicePanel{position:fixed;z-index:99999;left:9px;right:9px;top:calc(env(safe-area-inset-top) + 9px);bottom:auto;max-width:500px;margin:0 auto;padding:12px;background:#071f38;color:#f4f9ff;border:2px solid #42a9e8;border-radius:17px;box-shadow:0 12px 42px #0009;font:15px/1.55 system-ui,Tahoma,sans-serif;max-height:67dvh;overflow:auto}#sharafVoicePanel[hidden]{display:none!important}.sv257-head,.sv257-actions{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.sv257-head strong{display:block;font-size:18px}.sv257-head small,.sv257-box small{color:#b8d5ea}.sv257-head button,.sv257-actions button{border:1px solid #72caff;border-radius:10px;padding:9px 13px;background:#123f64;color:white;min-height:42px;font:inherit}.sv257-primary{background:#087aaf!important}.sv257-box{background:#0d3152;border-radius:11px;padding:9px;margin:8px 0;overflow-wrap:anywhere}.sv257-box div{font-weight:650}.sv257-options{display:grid;gap:7px;margin:9px 0}.sv257-options label{display:flex;align-items:center;gap:9px}.sv257-options input{width:20px;height:20px}#sharafVoicePanel button:focus-visible,#sharafVoiceHeaderLauncher:focus-visible{outline:3px solid #ffe27a;outline-offset:3px}#sv274QuickResult{position:fixed;z-index:100000;top:calc(env(safe-area-inset-top) + 8px);left:10px;right:10px;max-width:440px;margin:auto;padding:10px 13px;border:2px solid #65d7ff;border-radius:13px;background:#062846;color:#fff;box-shadow:0 8px 30px #00182ccc;font:700 15px/1.55 system-ui,Tahoma,sans-serif;display:none;white-space:pre-wrap;overflow-wrap:anywhere}#sv274QuickResult[hidden]{display:none!important}.sv304-result-text{max-height:34dvh;overflow:auto;white-space:pre-wrap}.sv304-result-actions{display:flex;gap:8px;margin-top:9px}.sv304-result-actions button{flex:1;min-height:38px;border:1px solid #65d7ff;border-radius:9px;background:#0b4770;color:#fff;font:700 13px system-ui,Tahoma,sans-serif;padding:7px}@media(max-width:520px){#sharafVoiceHeaderLauncher{width:48px;height:48px;min-width:48px;min-height:48px;margin:0}#sharafVoicePanel{left:7px;right:7px;max-height:65dvh}#sharafVoiceHeaderLauncher{min-width:38px;min-height:38px;margin-inline:3px}}';css.textContent += '#sharafVoicePanel{box-sizing:border-box}#sharafVoicePanel .sv257-head{position:sticky;top:-12px;z-index:3;background:#071f38;padding:7px 0 10px;border-bottom:1px solid #285a7c}#sv257Close{min-width:46px;min-height:46px;font-size:28px;font-weight:800;flex:0 0 46px}@media(max-width:600px){#sharafVoicePanel{inset:0!important;top:0!important;left:0!important;right:0!important;bottom:0!important;width:100%!important;height:100dvh!important;max-height:100dvh!important;max-width:none!important;margin:0!important;padding:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom))!important;border-radius:0!important;border:0!important;overflow-y:auto!important;overscroll-behavior:contain}#sharafVoicePanel .sv257-head{top:calc(-1 * max(12px,env(safe-area-inset-top)));padding-top:8px}#sharafVoicePanel .sv257-box{font-size:16px;line-height:1.7}#sv257Close{position:sticky;top:4px}#sv302Reader{inset:0!important;padding:0!important}#sv302Reader .sv302-window{width:100%!important;max-width:none!important;height:100dvh!important;border-radius:0!important;border:0!important}#sv302Reader .sv302-window>header{position:sticky;top:0;z-index:4}#sv302Reader .sv302-window>header button{min-width:46px;min-height:46px;font-size:28px}}';document.head.append(css);
const status=t=>{if($('sv257Status'))$('sv257Status').textContent=t},show=(q,r)=>{if($('sv257Heard'))$('sv257Heard').textContent=q;if($('sv257Reply'))$('sv257Reply').textContent=r;lastReply=r};
const quickResult=document.createElement('div');quickResult.id='sv274QuickResult';quickResult.hidden=true;quickResult.setAttribute('role','status');quickResult.setAttribute('aria-live','polite');document.body.append(quickResult);let quickResultTimer=null;
function showQuickResult(message){clearTimeout(quickResultTimer);const esc=String(message||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));quickResult.innerHTML='<div class="sv304-result-text">'+esc+'</div><div class="sv304-result-actions"><button type="button" data-result-pin>📌 تثبيت للقراءة</button><button type="button" data-result-close>× إغلاق</button></div>';quickResult.dataset.pinned='0';quickResult.hidden=false;quickResult.style.display='block';quickResultTimer=setTimeout(()=>{if(quickResult.dataset.pinned!=='1'){quickResult.hidden=true;quickResult.style.display='none'}},12000)}
quickResult.addEventListener('click',e=>{const pin=e.target.closest('[data-result-pin]'),close=e.target.closest('[data-result-close]');if(pin){const pinned=quickResult.dataset.pinned==='1';quickResult.dataset.pinned=pinned?'0':'1';pin.textContent=pinned?'📌 تثبيت للقراءة':'📍 مثبتة — إلغاء التثبيت';if(!pinned)clearTimeout(quickResultTimer);else quickResultTimer=setTimeout(()=>{if(quickResult.dataset.pinned!=='1'){quickResult.hidden=true;quickResult.style.display='none'}},12000)}if(close){clearTimeout(quickResultTimer);quickResult.dataset.pinned='0';quickResult.hidden=true;quickResult.style.display='none'}});

function say(t){clearTimeout(restart);show($('sv257Heard')?.textContent||'',t);status(t);if(voiceReply&&!muted&&'speechSynthesis'in window){try{speechSynthesis.cancel();const voices=speechSynthesis.getVoices();const v=voices.find(x=>/^ar([-_]|$)/i.test(x.lang)&&x.localService===true);if(!v){status(t+' — الرد الصوتي يحتاج إلى صوت عربي مثبت على الهاتف.');if(active&&hands)restartLater(900);return}const u=new SpeechSynthesisUtterance(String(t).slice(0,700));u.lang=v.lang;u.rate=.94;u.voice=v;u.onend=()=>{if(active&&hands)restartLater(450)};u.onerror=()=>{if(active&&hands)restartLater(700)};speechSynthesis.speak(u)}catch(e){if(active&&hands)restartLater(900)}}}
function restartLater(ms){clearTimeout(restart);if(active&&hands)restart=setTimeout(start,ms)}
async function prepareOnlineRecognition(){if(!SR){status('التعرف الصوتي غير متاح في هذا المتصفح. افتح المنصة في Chrome وحدّثه ثم حاول مجدداً.');return false}status('التعرف الصوتي عبر الإنترنت جاهز. اسمح باستخدام الميكروفون عند الطلب.');return true}
async function startRec(){
if(!active||busy||!SR)return;
if(!await prepareOnlineRecognition()){active=false;return}
let gotFinal=false,gotInterim='';
try{
rec=new SR();
rec.lang=onlineLang;
rec.continuous=false;
rec.interimResults=true;
rec.maxAlternatives=3;
rec.onstart=()=>status('الميكروفون يعمل. قل أمرك الآن بوضوح…');
rec.onaudiostart=()=>status('تم فتح قناة الصوت. أنتظر كلامك…');
rec.onspeechstart=()=>status('التقطت صوتاً بشرياً. جارٍ التعرف على الكلمات…');
rec.onspeechend=()=>{if(!gotFinal&&gotInterim)status('وصل صوتك، لكن لم يكتمل التعرف على الكلمات. حاول التحدث ببطء.');};
rec.onresult=e=>{
let finalText='';
for(let i=e.resultIndex;i<e.results.length;i++){
const item=e.results[i],text=item[0]?.transcript||'';
if(item.isFinal){finalText+=text;gotFinal=true}
else if(text)gotInterim+=text;
}
if(gotInterim&&!gotFinal){if($('sv257Heard'))$('sv257Heard').textContent=gotInterim;status('أسمعك… جارٍ تحويل الكلام إلى نص.')}
if(finalText.trim()){if($('sv257Heard'))$('sv257Heard').textContent=finalText.trim();runCommand(finalText.trim())}
};
rec.onnomatch=()=>{active=false;status('سمعت صوتاً لكن لم أتعرف على الكلمات العربية. جرّب جملة قصيرة وبلهجة واضحة.');};
rec.onerror=e=>{
active=false;clearTimeout(restart);
const messages={
'not-allowed':'إذن الميكروفون مرفوض. اسمح للمتصفح باستخدام الميكروفون من إعدادات الموقع.',
'service-not-allowed':'خدمة التعرف الصوتي محظورة في المتصفح أو الجهاز.',
'audio-capture':'لم أتمكن من الوصول إلى الميكروفون.',
'network':'تعذر الاتصال بخدمة التعرف الصوتي. تحقق من الإنترنت أو أوقف VPN مؤقتاً للاختبار.',
'no-speech':'لم ألتقط كلاماً. اضغط بدء الاستماع وتحدث فور ظهور عبارة «أنتظر كلامك».',
'aborted':'توقف التعرف الصوتي قبل التقاط الكلام.',
'language-not-supported':'خدمة التعرف لا تدعم إعداد اللغة العربية الحالي على هذا المتصفح.'
};
status(messages[e.error]||('تعذر التعرف الصوتي: '+e.error+'. اضغط بدء الاستماع للمحاولة مجدداً.'));
};
rec.onend=()=>{
rec=null;
if(!gotFinal&&active){
active=false;
status(gotInterim?'التقطت جزءاً من كلامك ولم يكتمل التعرف. اضغط بدء الاستماع وحاول بجملة أقصر.':'انتهت جلسة الاستماع دون التقاط كلام. تحقق من اتصال الإنترنت وخدمة التعرف في المتصفح.');
}
};
rec.start();
}catch(e){active=false;status('تعذر تشغيل التعرف الصوتي: '+(e?.message||'خطأ غير معروف')+'. تحقق من إذن الميكروفون والاتصال.')}
}
async function start(){if(!SR){status('التعرف الصوتي غير مدعوم في هذا المتصفح. افتح المنصة باستخدام Chrome مع اتصال بالإنترنت.');return}active=true;await startRec()}
function stop(){active=false;busy=false;clearTimeout(restart);try{rec?.stop()}catch(e){}rec=null;if(window.speechSynthesis)speechSynthesis.cancel();status('تم إيقاف الاستماع.')}
const open=()=>{panel.hidden=false;launch.setAttribute('aria-expanded','true');$('sv257Start').focus()},close=()=>{stop();panel.hidden=true;panel.style.removeProperty('display');launch.setAttribute('aria-expanded','false');};
function items(){
const m=new Map();
document.querySelectorAll('button[data-tab]').forEach(b=>{
const id=b.dataset.tab,panel=document.querySelector('main>.panel#'+CSS.escape(id));
const label=(b.innerText||panel?.querySelector('h1,h2,h3')?.textContent||'').trim(),normalized=N(label);
if(id&&panel&&normalized&&!m.has(id))m.set(id,{id,label,n:normalized});
});
document.querySelectorAll('main>.panel').forEach(p=>{
if(!m.has(p.id)){const label=(p.querySelector('h1,h2,h3')?.textContent||p.id||'').trim(),normalized=N(label);if(normalized)m.set(p.id,{id:p.id,label,n:normalized})}
});
return [...m.values()];
}
function section(q){
const n=N(q);if(!n)return null;if(aliases[n])return aliases[n];
let best=null,score=0;
for(const x of items()){if(!x.n)continue;let v=n===x.n?120:n.includes(x.n)?90:x.n.includes(n)?70:0;for(const w of x.n.split(' '))if(w.length>2&&n.includes(w))v+=8;if(v>score){score=v;best=x.id}}
return score>=20?best:null;
}
function keepPanelVisible(){
if(!panel.isConnected)document.body.append(panel);
panel.hidden=false;
panel.style.setProperty('display','block','important');
panel.style.setProperty('visibility','visible','important');
panel.style.setProperty('z-index','2147483000','important');
launch.setAttribute('aria-expanded','true');
}
async function go(id,showAssistant=false){
const current=document.querySelector('main>.panel.active');
if(current?.id&&current.id!==id)previousSection=current.id;
if(current?.id!==id){
if(typeof window.showSharafPanel==='function'){
const result=await window.showSharafPanel(id);
if(result===false&&document.querySelector('main>.panel.active')?.id!==id)return false;
}else{
const b=document.querySelector('button[data-tab="'+CSS.escape(id)+'"]');
if(!b)return false;b.click();
}
await wait(700);
}
const opened=!!document.querySelector('main>.panel#'+CSS.escape(id)+'.active');
if(showAssistant)keepPanelVisible();else close();
return opened;
}
async function prices(q){
const material=q.replace(/(كم|ما|شو|اعطني|اعطيني|اعطنيلي|اريد|بدي|من فضلك|لو سمحت|سعر|اسعار|السعر|ثمن|كيلو|الكيلو|اليوم|الان|الآن|مادة|المادة)/g,' ').replace(/\s+/g,' ').trim();
await go('products');const input=$('voicePriceQuery'),btn=$('voicePriceSearch');if(!input||!btn)return 'وصلت إلى قسم الأسعار لكن أداة البحث غير جاهزة.';
input.value=material;btn.click();await wait(300);const box=$('voicePriceResults'),article=box?.querySelector('.assistant-search-hit');
if(!article){const msg=$('voicePriceStatus')?.textContent||'لم أجد '+material+' في قائمة المواد المحفوظة.';showQuickResult(msg);$('voicePriceFinder')?.scrollIntoView({behavior:'smooth',block:'center'});return msg+' لم أخترع سعراً.'}
const detail=(article.innerText||'').replace(/\s+/g,' ').trim();showQuickResult(detail);article.scrollIntoView({behavior:'smooth',block:'center'});article.style.outline='2px solid #43c8ff';article.style.outlineOffset='3px';setTimeout(()=>{article.style.outline='';article.style.outlineOffset=''},5000);
return 'وجدت سعر '+material+'. ظهرت بطاقة السعر وانتقلت مباشرة إلى نتيجتها في قسم الأسعار.';
}
async function quickMaterialPrice(q){
const material=String(q||'').replace(/^(يا\s+)?(مساعد شرف|يا شرف|شرف)\s*/,'').replace(/(من فضلك|لو سمحت|اليوم|الان|الآن|سعر|ثمن|كيلو|الكيلو|مادة|المادة)/g,' ').replace(/\s+/g,' ').trim();
if(!material||material.length>36||material.split(' ').length>3||/^(افتح|شغل|شغ ل|اذهب|انتقل|ابحث|طقس|اخبار|مباريات|الراديو|التلفزيون|قناة|احسب)/.test(N(material)))return null;
await go('products');
const input=$('voicePriceQuery'),btn=$('voicePriceSearch');
if(!input||!btn)return null;
input.value=material;btn.click();await wait(350);
const article=$('voicePriceResults')?.querySelector('.assistant-search-hit');
if(!article)return null;
const detail=(article.innerText||'').replace(/\s+/g,' ').trim();
showQuickResult(detail);article.scrollIntoView({behavior:'smooth',block:'center'});
return 'سعر '+material+': '+detail;
}
async function weatherCommand(q){
 const opened=await go('weather');if(!opened)return 'تعذر فتح قسم طقس شرف.';
 const nq=N(q),aliases=[['ريف دمشق','ريف دمشق'],['دمشق','دمشق'],['حمص','حمص'],['حماة','حماة'],['حلب','حلب'],['اللاذقية','اللاذقية'],['طرطوس','طرطوس'],['إدلب','إدلب'],['درعا','درعا'],['السويداء','السويداء'],['دير الزور','دير الزور'],['الرقة','الرقة'],['الحسكة','الحسكة'],['القنيطرة','القنيطرة'],['damascus','دمشق'],['aleppo','حلب'],['homs','حمص'],['latakia','اللاذقية'],['tartus','طرطوس']];
 const city=aliases.find(([alias])=>nq.includes(N(alias)))?.[1]||window.__sharafLastWeatherCity||'';
 if(city){window.__sharafLastWeatherCity=city;if(typeof window.sharafWeatherSetCity==='function')await window.sharafWeatherSetCity(city);else{const select=$('weatherCity');if(select){select.value=city;select.dispatchEvent(new Event('change',{bubbles:true}));$('refreshWeather')?.click()}}}
 else if($('refreshWeather'))$('refreshWeather').click();
 const info=$('weatherLiveInfo'),status=$('weatherLiveStatus');let summary='';
 for(let i=0;i<55;i++){await wait(250);const current=info?.querySelector('.weather-hero')?.innerText?.replace(/\s+/g,' ').trim();if(current&&(!city||N(current).includes(N(city)))){summary=current;break}if(status?.textContent&&!/جارٍ|تحميل/.test(status.textContent)&&/تعذر|غير متاح/.test(status.textContent)){summary=status.textContent;break}}
 if(!summary)summary=info?.innerText?.replace(/\s+/g,' ').trim()||status?.textContent||'لم تصل بيانات الطقس بعد. تحقق من الاتصال وحاول مرة أخرى.';
 summary=(city?'طقس '+city+': ':'طقس اليوم: ')+summary;
 if(/معلومات|تفاصيل|عنها|عنه/.test(nq)){const details=$('weather')?.innerText?.replace(/\s+/g,' ').trim();if(details)summary+='\nتفاصيل النشرة: '+details.slice(0,850)}
 showQuickResult(summary.slice(0,1200));return summary.slice(0,1200);
}
async function newsCommand(q){
await go('news');const n=N(q);
const map=[['سوريا','syria'],['سوري','syria'],['عربي','arab'],['العالم','world'],['عالمي','world'],['تقني','tech'],['تكنولوجيا','tech'],['رياض','sports'],['الجزيرة','aljazeera'],['سي ان ان','cnn_ar'],['العربية','alarabiya'],['الحدث','alhadath'],['فرانس','france24'],['بي بي سي','bbc_en'],['bbc','bbc_en'],['دويتشه','dw'],['دي دبليو','dw'],['الميادين','almayadeen'],['روسيا اليوم','rt_ar']];
const chosen=map.find(([w])=>n.includes(N(w)));if(chosen)document.querySelector('#news [data-news="'+chosen[1]+'"]')?.click();else $('refreshNews')?.click();
await wait(850);return ($('news')?.innerText||'تم فتح الأخبار وتحديثها.').replace(/\s+/g,' ').slice(0,850);
}
async function sportsCommand(q){
await go('matches');const n=N(q);
const map=[['الدوري الانجليزي','eng.1'],['انجليزي','eng.1'],['انجلترا','eng.1'],['ريال مدريد','esp.1'],['برشلونة','esp.1'],['الدوري الاسباني','esp.1'],['اسباني','esp.1'],['اسبانيا','esp.1'],['الدوري الالماني','ger.1'],['الماني','ger.1'],['المانيا','ger.1'],['الدوري الايطالي','ita.1'],['ايطالي','ita.1'],['ايطاليا','ita.1'],['الدوري الفرنسي','fra.1'],['فرنسي','fra.1'],['فرنسا','fra.1'],['ابطال اوروبا','uefa.champions'],['دوري الابطال','uefa.champions'],['امم اوروبا','uefa.nations']];
const chosen=map.find(([w])=>n.includes(N(w)));
const today=typeof syriaDateInput==='function'?syriaDateInput():new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Damascus',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
if($('matchDate'))$('matchDate').value=today;
if($('matchDays'))$('matchDays').value='1';
const filter=document.querySelector('#matchFilters [data-league="'+(chosen?chosen[1]:'all')+'"]');
if(filter)filter.click();else $('refreshMatches')?.click();
for(let i=0;i<55&&/^جارٍ تحميل|^جارٍ الاتصال|^تحميل/.test($('matchStatus')?.textContent||'');i++)await wait(300);
const status=$('matchStatus')?.textContent?.replace(/\s+/g,' ').trim()||'لم تصل حالة جدول المباريات.';
const cards=[...($('matchList')?.querySelectorAll('.match-card')||[])];
const details=cards.slice(0,4).map(card=>(card.innerText||'').replace(/\s+/g,' ').trim()).filter(Boolean);
let summary=details.length?'مباريات اليوم بتوقيت سوريا: '+details.join(' | '):'مباريات اليوم: '+status;
showQuickResult(summary.slice(0,900));
return summary.slice(0,900);
}
async function emergencyCommand(q){
const root=$('emergency'),cards=[...(root?.querySelectorAll('.s255-emergency-call')||[])];
const n=N(q),wanted=[];
if(/(اسعاف|اسعافي|الاسعاف)/.test(n))wanted.push(...cards.filter(x=>/اسعاف/.test(N(x.innerText))));
else if(/(اطفاء|الاطفاء|حريق|الدفاع المدني)/.test(n))wanted.push(...cards.filter(x=>/اطفاء/.test(N(x.innerText))));
else if(/(شرطه|الشرطه|نجده|النجده|الامن)/.test(n))wanted.push(...cards.filter(x=>/شرطه|نجده/.test(N(x.innerText))));
else wanted.push(...cards);
const lines=wanted.map(card=>{const number=card.querySelector('strong')?.textContent?.trim(),label=card.querySelector('span')?.textContent?.trim();return number&&label?label+': '+number:null}).filter(Boolean);
const result=lines.length?lines.join(' · ')+' — اضغط الرقم في قسم الطوارئ للاتصال.':'لم أجد رقماً مطابقاً في دليل الطوارئ المحفوظ بالمنصة.';
showQuickResult(result+' (الأرقام المدرجة للاتصال داخل سوريا؛ تحقق من توفر الخدمة في منطقتك.)');
return result;
}
async function serviceSearch(q){
await go('services');const term=q.replace(/(ابحث|عن|في|دليل|الخدمات|خدمة|خدمات|شرف|من فضلك)/g,' ').replace(/\s+/g,' ').trim();
const input=$('sySearch');if(!input)return 'فتح دليل شرف لكن مربع البحث غير جاهز.';
input.value=term;input.dispatchEvent(new Event('input',{bubbles:true}));await wait(350);
return ($('services')?.innerText||'تم البحث في دليل الخدمات.').replace(/\s+/g,' ').slice(0,700);
}
async function mapCommand(q){
 const raw=String(q||'').replace(/[؟?!.؛;]+/g,' ').replace(/\s+/g,' ').trim();
  let pair=raw.match(/(?:(?:احسب(?:\s+لي)?|اعطني|أعطني)\s+)?(?:ما\s+(?:هي\s+)?المسافه|ما\s+(?:هي\s+)?المسافة|كم\s+(?:تبلغ\s+)?المسافه|كم\s+(?:تبلغ\s+)?المسافة|المسافه|المسافة|كم تبعد|ارسم طريق|طريق).*?بين\s+(.+?)\s+(?:و|مع)\s*(.+)$/i);
 if(!pair)pair=raw.match(/(?:كم\s+تبعد|ما\s+المسافة|ما\s+المسافه|كم\s+المسافة|كم\s+المسافه|المسافة|المسافه)\s+(.+?)\s+(?:عن|من)\s+(.+)$/i);
 if(!pair)pair=raw.match(/(?:من)\s+(.+?)\s+(?:الى|إلى)\s+(.+)$/i);
 if(!pair)pair=raw.match(/^\s*(.+?)\s+(?:الى|إلى)\s+(.+)$/i);
 if(!pair)return 'فتحت خريطة شرف. اذكر نقطة البداية والوجهة، مثلاً: احسب المسافة بين الرستن في حمص ومدينة حمص في سوريا.';
 const cleanPlace=s=>String(s||'').replace(/^[،,\s]+|[،,\s]+$/g,'').replace(/^(?:يا مساعد شرف\s*)?(?:اعطني|أعطني|احسب(?: لي)?|كم تبلغ المسافه|كم تبلغ المسافة|المسافه بين|المسافة بين)\s+/i,'').replace(/^(?:مدينة|مدينه|قرية|قريه|بلدة|بلده)\s+/,'').replace(/\s+(?:المدينة|المدينه)$/,'').replace(/\s+/g,' ').trim();
 let a=cleanPlace(pair[1]),b=cleanPlace(pair[2]);
 const placeKey=x=>N(x).replace(/\\b(?:في|دوله|الدوله)\\b/g,' ').replace(/\\s+/g,' ').trim();
 const ak=placeKey(a),bk=placeKey(b),countries=['سوريا','سوريه','الجمهوريه العربيه السوريه','syria'];
 if((countries.includes(ak)&&!countries.includes(bk))||(countries.includes(bk)&&!countries.includes(ak))){
   const city=countries.includes(ak)?b:a;
   const msg='لا يمكن حساب مسافة بين مدينة ودولة تحتويها: '+city+' تقع داخل سوريا. اذكر مدينة أو موقعاً آخر، مثلاً: احسب المسافة بين دمشق وحمص.';
   showQuickResult(msg);return msg;
 }
 const opened=await go('sharafmap');if(!opened)return 'تعذر فتح قسم خريطة شرف.';
 await wait(350);
 const syrianNames=['الرستن','حمص','تدمر','القصير','حماة','دمشق','طرطوس','اللاذقية','حلب','إدلب','درعا','السويداء','دير الزور','الرقة','الحسكة'];
 const enrich=s=>{const n=N(s);if(/الرستن/.test(n))return 'الرستن، حمص، سوريا';if(syrianNames.some(x=>N(x)===n))return s+'، سوريا';if(/حمص/.test(n)&&!/(سوريا|السوريه)/.test(n))return s+'، سوريا';return s};
 a=enrich(a);b=enrich(b);
 if(!a||!b)return 'لم أتعرف على اسمي المكانين. اذكر نقطة البداية ثم الوجهة مع الدولة إن أمكن.';
 const origin=$('sharafMapOrigin'),dest=$('sharafMapDestination');if(!origin||!dest)return 'فتحت خريطة شرف لكن حقول البحث غير جاهزة.';
 origin.value=a;dest.value=b;origin.dispatchEvent(new Event('input',{bubbles:true}));dest.dispatchEvent(new Event('input',{bubbles:true}));
 const result=$('sharafMapDistance');if(result)result.textContent='جارٍ تحديد '+a+' و'+b+' على الخريطة وحساب المسافة…';
 if(typeof window.sharafCalculateMapRoute!=='function')return 'فتحت الخريطة وملأت المكانين، لكن محرك حساب المسافة لم يجهز بعد. اضغط زر حساب المسار داخل الخريطة.';
 try{const reply=await window.sharafCalculateMapRoute({voice:true});const detail=result?.textContent||'';showQuickResult((reply||'')+(detail?'\n'+detail:''));return reply}catch(e){const msg='تعذر حساب المسافة: '+(e?.message||'تحقق من الاتصال واسمَي المكانين.');showQuickResult(msg);return msg}
}
async function calculatorCommand(q){
await go('calc');const expr=q.replace(/(احسب لي|احسب|كم يساوي|ما ناتج|يساوي|الحاسبة|من فضلك)/g,' ').replace(/زائد/g,'+').replace(/ناقص/g,'-').replace(/ضرب|مضروب في/g,'*').replace(/قسمة على|مقسوم على/g,'/').replace(/\s+/g,' ').trim();
const input=$('calcExpr');if(!input)return 'فتحت الحاسبة لكن خانة العملية غير جاهزة.';
if(!/[0-9٠-٩]/.test(expr))return 'قل العملية بالأرقام، مثل: احسب 25 ضرب 4 زائد 10.';
input.value=expr.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^0-9+*/().% -]/g,'');
document.querySelector('#calc [data-calc="equals"]')?.click();await wait(120);return 'نتيجة العملية: '+(input.value||'لم أتمكن من حساب العملية.');
}
async function educationCommand(q){
await go('education');const input=$('studyQuestion'),btn=$('studySolve');if(!input||!btn)return 'قسم التعليم مفتوح لكن أداة حل السؤال غير جاهزة.';
input.value=q.replace(/(حل|اشرح|جاوب|السؤال|في التعليم|من فضلك)/g,' ').trim();btn.click();await wait(850);
return ($('education')?.innerText||'أرسلت السؤال إلى مساعد التعليم.').replace(/\s+/g,' ').slice(-850);
}
async function television(q){
const normalized=N(q);
const known=[
{name:'العربية الحدث',search:'Al Hadath',id:'ns-11747-7',satellite:'nilesat'},
{name:'الجزيرة مباشر',search:'Al Jazeera Mubasher'},
{name:'سكاي نيوز عربية',search:'Sky News Arabia'},
{name:'فرانس 24 العربية',search:'France 24 Arabic'},
{name:'دي دبليو عربية',search:'DW Arabic'},
{name:'بي بي سي عربي',search:'BBC News Arabic',id:'ns-12207-74',satellite:'nilesat'},
{name:'بي بي سي',search:'BBC News Arabic',id:'ns-12207-74',satellite:'nilesat'},
{name:'فرانس 24',search:'France 24'},
{name:'سكاي نيوز',search:'Sky News'},
{name:'دي دبليو',search:'DW Arabic'},
{name:'الجزيرة',search:'Al Jazeera'},
{name:'العربية',search:'Alarabiya',id:'ns-11747-6',satellite:'nilesat'}
];
const selected=known.find(x=>normalized.includes(N(x.name)));
const name=selected?.search||q.replace(/(شغل|شغ ل|افتح|القناه|قناه|على|من فضلك|لو سمحت)/g,' ').trim();
if(!navigator.onLine)return 'يلزم اتصال بالإنترنت لتشغيل القنوات الحية.';
const opened=await go('television',false);
if(!opened)return 'تعذر فتح قسم تلفزيون شرف.';
if(typeof window.sharafLoadSectionAssets==='function')await window.sharafLoadSectionAssets('television');
let root=$('sharafTelevisionMount');
for(let n=0;n<35&&(!root||!root.querySelector('#stv2-search'));n++){await wait(200);root=$('sharafTelevisionMount')}
if(!root||!root.querySelector('#stv2-search'))return 'تم فتح التلفزيون وإخفاء نافذة المساعد، لكن مشغل القنوات لم يكتمل تحميله.';
const satellite=root.querySelector('[data-satellite="'+(selected?.satellite||'nilesat')+'"]');
if(satellite)satellite.click();
await wait(300);
const directory=root.querySelector('[data-view-mode="directory"]');
if(directory)directory.click();
await wait(200);
const input=$('stv2-search');
if(!input)return 'تم فتح التلفزيون، لكن مربع البحث عن القنوات غير جاهز.';
input.value=selected?.search||name;
input.dispatchEvent(new Event('input',{bubbles:true}));
await wait(350);
let target=selected?.id?root.querySelector('#stv2-channel-list button[data-play="'+selected.id+'"]'):null;
if(!target){
const words=N(name).split(' ').filter(w=>w.length>2);
const buttons=[...(root.querySelector('#stv2-channel-list')?.querySelectorAll('button[data-play]')||[])];
target=buttons.find(b=>{
const card=b.closest('[data-channel-card]');
const hay=N((card?.innerText||'')+' '+(card?.dataset.channelCard||''));
return words.length>0&&words.every(w=>hay.includes(w));
});
}
if(!target)return 'لم أجد رابط بث قابلًا للتشغيل لقناة '+(selected?.name||name)+' في دليل القنوات الحالي. أبقيت نافذة المساعد مغلقة داخل التلفزيون.';
const card=target.closest('[data-channel-card]');
const label=card?.querySelector('.stv2-channel-info strong')?.textContent?.trim()||selected?.name||name;
target.click();
const video=$('stv2-video');
const deadline=Date.now()+26000;
while(Date.now()<deadline){
await wait(500);
if(video&&!video.paused&&video.readyState>=2&&video.videoWidth>0&&video.videoHeight>0&&video.currentTime>0.1){
return 'بدأ تشغيل قناة '+label+' وظهرت صورة البث داخل تلفزيون شرف.';
}
const statusText=$('stv2-player-status')?.textContent||'';
if(/لن نعد القناة عاملة|تعذر تشغيل|لم يكتمل تشغيل المصدر|رفض الخادم|يتطلب ترويسة/.test(statusText)){
return 'تعذر تشغيل قناة '+label+'. '+statusText;
}
}
const statusText=$('stv2-player-status')?.textContent?.trim()||'لم تصل صورة البث بعد.';
return 'تم اختيار قناة '+label+' لكن لم أتحقق من بدء الصورة. حالة المشغل: '+statusText;
}
async function radioCommand(q){
let name=q.replace(/(شغّل|شغل|افتح|أريد|اريد|من فضلك|لو سمحت|الراديو|الإذاعة|الاذاعه|اذاعة|إذاعة|محطة|محطه|قناة|قناه|القرآن الكريم|القران الكريم|القرآن|القران|على|لي|بصوت|صوت|القارئ|الشيخ|باللغة الإنجليزية|بالانجليزية|بالإنجليزي|بالانجليزي)/g,' ').replace(/\s+/g,' ').trim();
 if(/dance\s*wave|دانس\s*ويف|دانسويف/i.test(q))name='Dance Wave';
const normalized=N(q);
if(/عبد\s*الباسط|عبدالباسط|abdul\s*basit|abdulbasit|abdelbaset/i.test(q)||(/باس[طته]/.test(normalized)&&/صمد/.test(normalized)))name='عبدالباسط عبدالصمد';
if(!name||/^(القرآن الكريم|القران الكريم|قرآن|قران)$/i.test(name))name='القرآن الكريم';
await go('radio');for(let i=0;i<30&&!window.sharafRadioVoicePlay;i++)await wait(200);
if(!navigator.onLine)return 'فتحت راديو شرف. البحث عن محطات الإنترنت وتشغيلها يحتاج إلى اتصال.';
if(typeof window.sharafRadioVoicePlay!=='function')return 'فتحت راديو شرف، لكن دليل المحطات لم يكتمل تحميله.';
return await window.sharafRadioVoicePlay(name)||'انتهى البحث في دليل المحطات.';
}
async function ratesCommand(q){
const n=N(q),gold=/(ذهب|الذهب|فضه|فضة|عيار|اونصه|اونصة)/.test(n),fuel=/(بنزين|مازوت|ديزل|غاز|محروقات|وقود)/.test(n);
await go('rates');
const refresh=gold?$('refreshOfficialMetals'):fuel?null:$('refreshLiveRates');
refresh?.click();await wait(1000);
const ids=gold?['officialMetalsRows','gold21Usd','gold21Syp','gold24Usd','gold18Usd','silverUsd','metalsStatus']:fuel?['officialFuelRows','officialPricesCard','officialPricesStatus']:['liveCurrencyRows','parallelBuyRate','parallelSellRate','officialBuyRate','officialSellRate','liveRatesStatus','rateStatus'];
const parts=ids.map(id=>$(id)?.innerText||$(id)?.textContent||'').map(x=>x.replace(/\s+/g,' ').trim()).filter(x=>x&&x.length>1);
return parts.length?(gold?'أسعار الذهب والفضة: ':fuel?'أسعار المحروقات: ':'أسعار الصرف: ')+parts.join(' — ').slice(0,950):'فتحت قسم الأسعار وطلبت تحديث البيانات، لكن الأسعار لم تظهر بعد.';
}
async function notificationsCommand(){
await go('notifications');await wait(350);
const ids=['shNotifStatus','shNotifList','s255ReminderStatus','s255ReminderList'];
const parts=ids.map(id=>$(id)?.innerText||$(id)?.textContent||'').map(x=>x.replace(/\s+/g,' ').trim()).filter(x=>x&&x.length>1);
return parts.length?'مركز التنبيهات: '+parts.join(' — ').slice(0,850):'فتحت مركز التنبيهات، ولا توجد تنبيهات ظاهرة حالياً.';
}
async function ensureTvPanel(){
if(document.querySelector('main>.panel#television.active'))return true;
const ok=await go('television',false);
if(!ok)return false;
if(typeof window.sharafLoadSectionAssets==='function')await window.sharafLoadSectionAssets('television');
for(let i=0;i<35;i++){if($('stv2-video')&&$('stv2-channel-list'))return true;await wait(200)}
return !!$('stv2-video');
}
async function televisionControl(q){
if(!await ensureTvPanel())return 'تعذر تجهيز تلفزيون شرف لتنفيذ الأمر.';
const n=N(q),video=$('stv2-video'),click=selector=>{const el=$(selector);if(el){el.click();return true}return false};
if(/(القناه التاليه|القناة التالية|التاليه|التالي)/.test(n)){return click('stv2-next')?'تم الانتقال إلى القناة التالية.':'زر القناة التالية غير جاهز.'}
if(/(القناه السابقه|القناة السابقة|السابقه|السابق)/.test(n)){return click('stv2-prev')?'تم الانتقال إلى القناة السابقة.':'زر القناة السابقة غير جاهز.'}
if(/(اخر قناه|آخر قناة|القناه الاخيره|القناة الأخيرة)/.test(n)){return click('stv2-last-channel')?'طلبت إعادة تشغيل آخر قناة.':'زر آخر قناة غير جاهز.'}
if(/(المفضله|المفضلة|قنواتي المفضله)/.test(n)&&/(افتح|اعرض|اذهب|انتقل|شغل)/.test(n)){const tab=document.querySelector('#television [data-tab="favorites"]');if(tab){tab.click();return 'فتحت قائمة القنوات المفضلة.'}}
if(/(القنوات العربيه|القنوات العربية|القنوات المجانيه|القنوات المجانية)/.test(n)&&/(افتح|اعرض|اذهب|انتقل|شغل)/.test(n)){const tab=document.querySelector('#television [data-tab="free"]');if(tab){tab.click();return 'فتحت قائمة القنوات العربية المتاحة.'}}
if(/(كل القنوات|جميع القنوات)/.test(n)){const tab=document.querySelector('#television [data-tab="channels"]');if(tab){tab.click();return 'فتحت قائمة كل القنوات.'}}
if(/(المشاهده مؤخرا|المشاهدة مؤخراً|اخر ما شاهدت)/.test(n)){const tab=document.querySelector('#television [data-tab="recent"]');if(tab){tab.click();return 'فتحت آخر القنوات التي شاهدتها.'}}
if(/(نايل سات|نايلسات)/.test(n)){const sat=document.querySelector('#television [data-satellite="nilesat"]');if(sat){sat.click();return 'تم اختيار قمر نايل سات.'}}
if(/(عرب سات|عربسات)/.test(n)){const sat=document.querySelector('#television [data-satellite="arabsat"]');if(sat){sat.click();return 'تم اختيار قمر عرب سات.'}}
if(/(الدليل العالمي|القنوات العالميه|القنوات العالمية|كل الاقمار)/.test(n)){const sat=document.querySelector('#television [data-satellite="world"]');if(sat){sat.click();return 'تم فتح الدليل العالمي للقنوات.'}}
if(/(دليل البرامج|البرنامج الحالي|البرنامج القادم|ماذا يعرض)/.test(n)){click('stv2-epg-toggle');return $('stv2-epg-content')?.innerText?.trim()||'فتحت دليل البرامج. قد لا تتوفر بيانات لكل القنوات.'}
if(/(اعاده المحاوله|أعد المحاولة|اعد الاتصال|اعادة الاتصال)/.test(n)){click('stv2-retry');return 'طلبت إعادة الاتصال بمصدر القناة الحالية.'}
if(/(قائمه القنوات|قائمة القنوات|اعرض القنوات)/.test(n)){click('stv2-drawer-toggle');return 'فتحت قائمة القنوات بجانب المشغل.'}
if(/(ملء الشاشه|ملء الشاشة|شاشه كامله|شاشة كاملة)/.test(n)){click('stv2-fullscreen');return 'طلبت عرض البث بملء الشاشة.'}
if(/(نافذه عائمه|نافذة عائمة|صوره داخل صوره|صورة داخل صورة)/.test(n)){click('stv2-pip');return 'طلبت فتح نافذة عائمة إذا كان المتصفح ومصدر البث يدعمان ذلك.'}
if(/(وفر البيانات|توفير البيانات|فعل توفير البيانات)/.test(n)){const box=$('stv2-data-saver');if(box&&!box.checked){box.click();return 'فعّلت وضع توفير البيانات حتى 480p عند توفره.'}return 'وضع توفير البيانات مفعّل بالفعل.'}
if(/(الغ|الغاء|اوقف|أوقف).*(توفير البيانات)/.test(n)){const box=$('stv2-data-saver');if(box?.checked){box.click();return 'تم إيقاف وضع توفير البيانات.'}return 'وضع توفير البيانات متوقف بالفعل.'}
if(/(الجوده التلقائيه|الجودة التلقائية|جوده تلقائيه|الجودة تلقائية)/.test(n)){const sel=$('stv2-quality');if(sel){sel.value='-1';sel.dispatchEvent(new Event('change',{bubbles:true}));return 'تم اختيار الجودة التلقائية.'}}
const quality=n.match(/(?:الجوده|الجودة)\s*(\d{3,4})/);
if(quality){const sel=$('stv2-quality');if(sel){const opt=[...sel.options].find(o=>N(o.textContent).includes(quality[1])||o.value===quality[1]);if(opt){sel.value=opt.value;sel.dispatchEvent(new Event('change',{bubbles:true}));return 'تم اختيار الجودة '+quality[1]+' عند توفرها.'}return 'هذه الجودة غير متاحة لهذا البث.'}}
if(/(اضف|أضف|احفظ|حفظ).*(للمفضله|للمفضلة)/.test(n)||/(المفضله|المفضلة).*(اضف|أضف|احفظ)/.test(n)){
const button=$('stv2-favorite-current');if(!button||button.disabled)return 'لا توجد قناة محددة لإضافتها للمفضلة؛ شغّل قناة أولاً.';
const saved=button.textContent.includes('إزالة');if(!saved)button.click();return saved?'القناة محفوظة بالفعل في المفضلة.':'تم حفظ القناة الحالية في المفضلة.';
}
if(/(احذف|ازل|شيل).*(من المفضله|من المفضلة)/.test(n)){
const button=$('stv2-favorite-current');if(!button||button.disabled)return 'لا توجد قناة محددة حالياً.';
const saved=button.textContent.includes('إزالة');if(saved)button.click();return saved?'تمت إزالة القناة الحالية من المفضلة.':'القناة غير موجودة في المفضلة.';
}
if(/(التقط|صور|خذ).*(صوره|صورة|الشاشه|الشاشة)/.test(n)){return click('stv2-screenshot')?'فتحت معاينة لقطة البث؛ يمكنك حفظ الصورة من نافذة المعاينة.':'أداة التقاط الصورة غير جاهزة.'}
if(/(مؤقت|موقت).*(15|ثلاثين|30|60|90|ساعه|ساعة)/.test(n)||/(اوقف|اغلق).*(بعد).*(دقيقه|دقيقة)/.test(n)){
const minutes=n.match(/(15|30|60|90)/)?.[1]||(n.includes('ثلاثين')?'30':n.includes('ساعه')||n.includes('ساعة')?'60':'0'),sel=$('stv2-sleep');
if(!sel||![...sel.options].some(o=>o.value===minutes))return 'مدة المؤقت المطلوبة غير متاحة.';
sel.value=minutes;sel.dispatchEvent(new Event('change',{bubbles:true}));return 'تم ضبط مؤقت إيقاف التلفزيون بعد '+minutes+' دقيقة.';
}
if(/(الغ|الغاء|اوقف|أوقف).*(مؤقت النوم|المؤقت)/.test(n)){const sel=$('stv2-sleep');if(!sel)return 'المؤقت غير متاح.';sel.value='0';sel.dispatchEvent(new Event('change',{bubbles:true}));return 'تم إلغاء مؤقت النوم.'}
if(/(اوقف|وقف|اغلق|ايقاف).*(البث|القناه|القناة|التلفزيون)/.test(n)){return click('stv2-stop')?'تم إيقاف بث التلفزيون.':'لا يوجد مشغل جاهز للإيقاف.'}

if(/(ابحث|فتش|دور).*(قناه|قناة)/.test(n)){const name=q.replace(/(ابحث|فتش|دور|عن|قناه|قناة|في التلفزيون|في القنوات|من فضلك)/g,' ').trim();const input=$('stv2-search');if(input){input.value=name;input.dispatchEvent(new Event('input',{bubbles:true}));return 'بحثت عن '+name+' في دليل القنوات.'}}
return null;
}
async function findTelevisionChannel(q){
const term=q.replace(/(ابحث|فتش|عن|قناه|قناة|من فضلك|لو سمحت)/g,' ').replace(/\s+/g,' ').trim();
if(!term)return 'قل: ابحث عن قناة الجزيرة أو ابحث عن قناة العربية.';
if(!navigator.onLine)return 'البحث في دليل القنوات يحتاج إلى اتصال بالإنترنت.';
const opened=await go('television',false);
if(!opened)return 'تعذر فتح تلفزيون شرف.';
if(typeof window.sharafLoadSectionAssets==='function')await window.sharafLoadSectionAssets('television');
let root=$('sharafTelevisionMount');
for(let i=0;i<35&&(!root||!root.querySelector('#stv2-search'));i++){await wait(200);root=$('sharafTelevisionMount')}
if(!root)return 'مشغل التلفزيون لم يجهز بعد.';
root.querySelector('[data-view-mode="directory"]')?.click();
await wait(180);
const input=$('stv2-search');
if(!input)return 'مربع البحث عن القنوات غير جاهز.';
input.value=term;input.dispatchEvent(new Event('input',{bubbles:true}));await wait(450);
const cards=[...(root.querySelector('#stv2-channel-list')?.querySelectorAll('button[data-play]')||[])];
const names=cards.slice(0,7).map(b=>b.closest('[data-channel-card]')?.querySelector('.stv2-channel-info strong')?.textContent?.trim()||b.closest('[data-channel-card]')?.innerText?.split('\n')[0]).filter(Boolean);
return names.length?'وجدت هذه القنوات المطابقة: '+names.join('، ')+'. قل شغل قناة ثم الاسم.':'لم أجد قناة مطابقة في الدليل الحالي. جرّب اسماً آخر أو حدّث مكتبة القنوات.';
}
async function readCurrentSection(){
const activePanel=document.querySelector('main>.panel.active');
const content=(activePanel?.innerText||'').replace(/\s+/g,' ').trim();
return content?content.slice(0,1400):'لا يوجد محتوى ظاهر لقراءته.';
}
async function runCommand(raw){const q=raw.replace(/^(يا\s+)?(مساعد شرف|يا شرف|شرف)\s*/,'').trim(),n=N(q);if(!n)return;show(raw,'جارٍ تنفيذ الأمر…');if(window.SharafUnifiedAssistant){try{const handled=await window.SharafUnifiedAssistant.handle(q,{go,sportsCommand,showQuickResult,wait,mapCommand,weatherCommand,debtCommand:async text=>typeof window.sharafDebtVoiceCommand==='function'?window.sharafDebtVoiceCommand(text):'وظيفة الديون غير جاهزة حالياً.',radioCommand,televisionCommand:television,findTelevisionChannel,priceCommand:prices,quickMaterialPrice,sectionCommand:section});if(handled){say(handled);return}}catch(error){console.warn('[Sharaf Unified Assistant]',error);say('تعذر تنفيذ الطلب الذكي: '+(error?.message||'حدث خطأ غير متوقع'));return}}
if(/(رقم|ارقام|الارقام|اعطني|اعطيني|ما هو|ما هي|بدي|اريد).*(اسعاف|طوارء|اطفاء|حريق|شرطه|نجده|الدفاع المدني)|^(الطوارء|ارقام الطوارء|رقم الطوارء|رقم الاسعاف|رقم الاطفاء|رقم الشرطه)$/.test(n)){busy=true;try{say(await emergencyCommand(q))}finally{busy=false;if(active&&hands)restartLater(700)}return}
if(/^(توقف|ايقاف|وقف)( عن)? الاستماع$/.test(n)||n==='اغلق المساعد'){stop();show(raw,'تم إيقاف الاستماع.');return}
if(n==='مساعدة'||n==='ساعدني'||n==='ماذا استطيع ان افعل'){say('قل: أعطني سعر السكر، كيف الطقس اليوم، ما مباريات اليوم، رقم الإسعاف أو الإطفاء، شغّل إذاعة القرآن بصوت عبد الباسط عبد الصمد، شغّل قناة العربية، افتح قسماً، أو اقرأ محتوى الصفحة.');return}
if(/(اغلق نافذه المساعد|اغلق نافذة المساعد|اخف المساعد|اخف نافذه المساعد)/.test(n)){stop();close();show(raw,'أغلقت نافذة المساعد وأوقفت الاستماع.');return}
if(/(ارجع للقسم السابق|عد الى القسم السابق|ارجع للقسم اللي قبله|القسم السابق)/.test(n)){const target=previousSection||'home';busy=true;const ok=await go(target,target!=='television');busy=false;say(ok?'عدت إلى القسم السابق.':'لم أتمكن من العودة إلى القسم السابق.');return}
if(/(ابحث|فتش).*(قناه|قناة)/.test(n)){busy=true;try{say(await findTelevisionChannel(q))}finally{busy=false;if(active&&hands)restartLater(700)}return}
if(/(اقرأ|اقرا|اقرئ).*(الصفحه|الصفحة|القسم|المحتوى)/.test(n)){say(await readCurrentSection());return}
if(/(الغ الكتم|الغاء الكتم)/.test(n)){muted=false;say('تم إلغاء كتم الصوت.');return}
if(/(كتم الصوت|اوقف الصوت|الغ الصوت)/.test(n)){muted=true;speechSynthesis?.cancel();show(raw,'تم كتم الرد الصوتي.');return}
if(/(ارسم طريق|طريق الى|المسافه الى|المسافه بين|المسافة بين|المسافه من|المسافة من|المسافة الجوية|المسافه الجويه|كم المسافه|كم تبعد|خريطه).*/.test(n)){busy=true;try{const result=await mapCommand(n);say(result||'تم فتح خريطة شرف.')}catch(e){say('تعذر تنفيذ طلب الخريطة: '+(e?.message||'خطأ غير معروف'))}finally{busy=false;if(active&&hands)restartLater(700)}return}
if(/(سجل|سجّل|اضف|أضف|ضيف|دين على|اعرض ديوني|اعرض الديون|كم ديوني|احذف دين|امسح دين|مستحقات)/.test(n)&&typeof window.sharafDebtVoiceCommand==='function'){busy=true;try{const result=await window.sharafDebtVoiceCommand(q);say(result||'لم تُرجع وظيفة الديون نتيجة.')}catch(e){say('تعذر تنفيذ أمر تسجيل الدين: '+(e?.message||'خطأ غير معروف'))}finally{busy=false;if(active&&hands)restartLater(700)}return}
if(/(كم|ما|شو|اعطني|اعطيني|اريد|بدي|اقرأ|اعرض).*(سعر|اسعار|صرف|دولار|ذهب|فضه|فضة|ليره|بنزين|مازوت|ديزل|غاز|محروقات)|^(سعر|ثمن|اسعار|صرف)\b/.test(n)&&/(دولار|صرف|ليره|ذهب|فضه|فضة|اونصه|اونصة|سوري|بنزين|مازوت|ديزل|غاز|محروقات)/.test(n)){busy=true;try{say(await ratesCommand(q))}finally{busy=false;if(active&&hands)restartLater(700)}return}
if(/(اقرأ|اقرا|اعرض|ما هي|ما عندي|شو عندي).*(تنبيه|تنبيهات|اشعار|اشعارات|تذكير|تذكيرات)|^(التنبيهات|الاشعارات)$/.test(n)){busy=true;try{say(await notificationsCommand())}finally{busy=false;if(active&&hands)restartLater(700)}return}
if(/(القناه التاليه|القناة التالية|القناه اللي بعدها|القناة اللي بعدها)/.test(n)&&$('stv2-next')){$('stv2-next').click();say('انتقلت إلى القناة التالية.');return}
if(/(القناه السابقه|القناة السابقة|القناه اللي قبلها|القناة اللي قبلها)/.test(n)&&$('stv2-prev')){$('stv2-prev').click();say('عدت إلى القناة السابقة.');return}
if(/(ملء الشاشه|ملء الشاشة|شاشه كامله|شاشة كاملة)/.test(n)&&$('stv2-fullscreen')){$('stv2-fullscreen').click();say('طلبت عرض التلفزيون بملء الشاشة.');return}
if(/(اعد المحاوله|اعادة المحاوله|حاول مجددا)/.test(n)&&$('stv2-retry')){$('stv2-retry').click();say('طلبت إعادة محاولة تشغيل القناة.');return}
if(/(اوقف الراديو|وقف الراديو|اغلق الراديو)/.test(n)&&$('radioStop')){$('radioStop').click();say('تم إيقاف الراديو.');return}
if(/(المحطه التاليه|المحطة التالية|الاذاعه التاليه|الإذاعة التالية)/.test(n)&&$('radioNext')){$('radioNext').click();say('انتقلت إلى المحطة التالية.');return}

 if(/(دين|ديون|مديون|مستحقات|سداد|سدّد|سدد)/.test(n)&&window.sharafDebtVoiceCommand){busy=true;try{const result=await window.sharafDebtVoiceCommand(q);if(result)say(result)}finally{busy=false;if(active&&hands)restartLater(700)}return}
 if(/(طقس|الطقس|حالة الجو|درجه الحراره|درجة الحرارة|تمطر|مطر)/.test(n)){busy=true;try{say(await weatherCommand(n))}finally{busy=false;if(active&&hands)restartLater(700)}return}
if(/(اخبار|الاخبار|خبر)/.test(n)){busy=true;try{say(await newsCommand(n))}finally{busy=false;if(active&&hands)restartLater(700)}return}
if(/(مباريات|المباريات|الدوري|كرة القدم|كره القدم|نتائج المباريات)/.test(n)){busy=true;try{say(await sportsCommand(n))}finally{busy=false;if(active&&hands)restartLater(700)}return}
if(/(ابحث|فتش).*(دليل|خدمه|خدمات|ورشه|مستشفى|صيدليه|مطعم)/.test(n)){busy=true;try{say(await serviceSearch(n))}finally{busy=false;if(active&&hands)restartLater(700)}return}
if(/(احسب|كم يساوي|ما ناتج)/.test(n)){busy=true;try{say(await calculatorCommand(n))}finally{busy=false;if(active&&hands)restartLater(700)}return}
if(/(حل|اشرح|جاوب).*(معادله|مساله|سؤال|رياضيات|فيزياء|كيمياء)/.test(n)){busy=true;try{say(await educationCommand(n))}finally{busy=false;if(active&&hands)restartLater(700)}return}
if(/(كم|ما|شو|اعطني|اعطيني|اريد|بدي).*(سعر|ثمن)|^(سعر|ثمن|اسعار)\b/.test(n)){busy=true;try{say(await prices(n))}finally{busy=false;if(active&&hands)restartLater(600)}return}
if((/(شغل|شغّل|افتح).*(اذاعه|اذاعة|محطه|محطة|الراديو|القرآن|القران|عبدالباسط|عبد الباسط)/.test(n)||(/(شغل|شغّل|افتح)/.test(n)&&/(dance\s*wave|دانس\s*ويف|دانسويف)/i.test(q)))){busy=true;try{say(await radioCommand(q))}finally{busy=false;if(active&&hands)restartLater(700)}return}
if(/(المفضله|المفضلة|القنوات العربيه|القنوات العربية|القنوات المجانيه|القنوات المجانية|كل القنوات|جميع القنوات|المشاهده مؤخرا|اخر ما شاهدت|نايل سات|نايلسات|عرب سات|عربسات|الدليل العالمي|القنوات العالميه|القنوات العالمية|كل الاقمار|دليل البرامج|البرنامج الحالي|البرنامج القادم|ماذا يعرض|اعاده المحاوله|اعادة المحاوله|حاول مجددا|قائمه القنوات|قائمة القنوات|اعرض القنوات|ملء الشاشه|ملء الشاشة|شاشه كامله|شاشة كاملة|وفر البيانات|توفير البيانات|الغ.*توفير البيانات|اوقف.*توفير البيانات|التقط.*صوره|التقط.*صورة|مؤقت.*(15|30|60|90|ساعه|ساعة)|الغ.*المؤقت|اوقف.*المؤقت|وقف.*(البث|التلفزيون)|اوقف.*(البث|التلفزيون)|ايقاف.*(البث|التلفزيون)|احذف.*المفضله|احذف.*المفضلة|ازل.*المفضله|ازل.*المفضلة|شيل.*المفضله|شيل.*المفضلة|الجوده التلقائيه|الجودة التلقائية|اضف.*للمفضله|احفظ.*للمفضله|حفظ.*للمفضله|ابحث.*قناه|ابحث.*قناة|القناه التاليه|القناة التالية|التاليه|القناه السابقه|القناة السابقة|السابقه|اخر قناه|آخر قناة)/.test(n)){
busy=true;try{const result=await televisionControl(q);if(result){say(result);return}}finally{busy=false;if(active&&hands)restartLater(700)}
}
if(/(شغل|شغّل|افتح|اعرض).*(قناه|قناة)|قناه العربيه|قناة العربية/.test(n)){busy=true;try{say(await television(n))}finally{busy=false;if(active&&hands)restartLater(700)}return}
const video=document.querySelector('#stv2-video, #radioAudio, video');
if(/(ارفع|زود|اعلي).*(الصوت)/.test(n)){if(video){video.muted=false;video.volume=Math.min(1,video.volume+.2);say('رفعت مستوى الصوت.')}else say('لا يوجد مشغل نشط.');return}
if(/(اخفض|وطي|قلل).*(الصوت)/.test(n)){if(video){video.volume=Math.max(0,video.volume-.2);say('خفضت الصوت.')}else say('لا يوجد مشغل نشط.');return}
if(/(اكتم|كتم).*(صوت المشغل)/.test(n)){if(video){video.muted=true;say('تم كتم صوت المشغل.')}else say('لا يوجد مشغل نشط.');return}
if(/(اوقف|وقف|ايقاف|توقف).*(الفيديو|القناه|البث)/.test(n)){if(video){video.pause();say('تم إيقاف التشغيل مؤقتاً.')}else say('لا يوجد فيديو يعمل.');return}
if(/(اكمل|تابع|استأنف|شغل).*(الفيديو|التشغيل|البث)/.test(n)){if(video){try{await video.play();say('تم استئناف التشغيل.')}catch(e){say('تعذر استئناف التشغيل.')}}else say('لا يوجد فيديو لاستئنافه.');return}
if(/(اقرأ|اقرا).*(الصفحه|القسم|المحتوى|لي)/.test(n)){say((document.querySelector('main>.panel.active')?.innerText||'لا يوجد محتوى لقراءته.').replace(/\s+/g,' ').slice(0,1500));return}
if(/(كبر|كبري|تكبير).*(الخط|النص)/.test(n)){document.documentElement.style.fontSize='112%';say('تم تكبير الخط.');return}
if(/(صغر|تصغير).*(الخط|النص)/.test(n)){document.documentElement.style.fontSize='';say('تمت إعادة حجم الخط.');return}
if(/(انزل|مرر|اسفل|تحت)/.test(n)){scrollBy({top:innerHeight*.75,behavior:'smooth'});say('انتقلت إلى أسفل الصفحة.');return}
if(/(اصعد|اعلى الصفحه|فوق)/.test(n)){scrollTo({top:0,behavior:'smooth'});say('عدت إلى أعلى الصفحة.');return}
const cleaned=N(q).replace(/^(افتح|اذهب الى|انتقل الى|اعرض|ادخل الى|روح على|بدي افتح|اريد فتح)\s*/,'').replace(/^(قسم|صفحه|تبويب)\s*/,'').trim(),id=section(cleaned)||section(cleaned.replace(/^(قسم|صفحه|تبويب)\s*/,''));
if(id){busy=true;const ok=await go(id);busy=false;say(ok?'تم فتح قسم '+(items().find(x=>x.id===id)?.label||id)+'.':'لم أتمكن من فتح هذا القسم.');if(active&&hands)restartLater(500);return}
if(/(ارجع|عود|الرئيسيه|الصفحه الرئيسيه)/.test(n)){await go('home');say('عدت إلى الصفحة الرئيسية.');return}
const barePrice=await quickMaterialPrice(q);if(barePrice){say(barePrice);return}
const ai=$('assistantInput'),send=$('assistantSend');if(ai&&send){await go('assistant');ai.value=q;send.click();await wait(250);say(($('assistantChat')?.lastElementChild?.innerText||'لم أفهم الطلب.').slice(0,650));return}
say('لم أفهم الأمر. قل مساعدة لسماع الأوامر المتاحة.')}
window.SharafVoiceBridge={onResult(text,isFinal=true){if(!active||!isFinal||!String(text||'').trim())return;runCommand(String(text).trim())},onStatus(message){status(String(message||''))},onModelReady(ready,message){status(message||(ready?'أصبح التعرف الصوتي جاهزاً.':'تعذر تجهيز التعرف الصوتي.'))},onError(message){status(String(message||'حدث خطأ في المحرك الصوتي المحلي.'))}};
launch.addEventListener('click',open);$('sv257Close').addEventListener('click',close);$('sv257Start').addEventListener('click',start);$('sv257Stop').addEventListener('click',stop);$('sv257Hands').addEventListener('change',e=>{hands=e.target.checked;if(hands&&active)restartLater(250)});$('sv257Speak').addEventListener('change',e=>voiceReply=e.target.checked);document.addEventListener('keydown',e=>{if((e.ctrlKey||e.altKey)&&e.key.toLowerCase()==='m'){e.preventDefault();open()}});
const assistant=document.querySelector('#assistant .card');if(assistant){const p=document.createElement('p');p.className='hint';p.textContent='إمكانية الوصول الصوتي: اضغط ميكروفون مساعد شرف بجانب شعار المنصة، ابدأ الاستماع مرة واحدة، ثم اطلب فتح أي قسم أو البحث عن الأسعار أو تشغيل القنوات أو قراءة محتوى الصفحة بالصوت.';assistant.append(p)}
})();