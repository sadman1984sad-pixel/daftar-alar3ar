/* Sharaf Weather v300 — deterministic city switching for assistant requests. */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)},cities={
'دمشق':[33.5138,36.2765],'ريف دمشق':[33.55,36.37],'حمص':[34.7324,36.7137],'حماة':[35.1318,36.7515],'حلب':[36.2021,37.1343],'اللاذقية':[35.5317,35.7901],'طرطوس':[34.889,35.8866],'إدلب':[35.9306,36.6339],'درعا':[32.6189,36.1021],'السويداء':[32.7089,36.5695],'دير الزور':[35.3359,40.1408],'الرقة':[35.9528,39.0079],'الحسكة':[36.5024,40.7477],'القنيطرة':[33.1259,35.8246]
},labels={0:'سماء صافية',1:'غائم غالباً',2:'غائم جزئياً',3:'غائم',45:'ضباب',48:'ضباب متجمد',51:'رذاذ خفيف',53:'رذاذ',55:'رذاذ كثيف',61:'مطر خفيف',63:'مطر متوسط',65:'مطر غزير',71:'ثلوج خفيفة',73:'ثلوج',75:'ثلوج كثيفة',80:'زخات خفيفة',81:'زخات مطر',82:'زخات غزيرة',95:'عواصف رعدية',96:'عواصف مع برد',99:'عواصف شديدة'};
var icon=function(c){return c===0?'☀️':c<=2?'🌤️':c===3?'☁️':c<=48?'🌫️':c<=67?'🌧️':c<=77?'❄️':c<=82?'🌦️':'⛈️'},fmt=function(n){return n===null||n===undefined||n===''?'—':(Number.isFinite(Number(n))?Number(n).toLocaleString('ar-SY',{maximumFractionDigits:0}):'—')},safe=function(v){return String(v||'').replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})},key=function(c){return 'sharaf_weather_'+c},seq=0,airSeq=0,activeCityName=null,activeCoords=null;
function clock(value){return value?String(value).slice(11,16):'—'}
function dayLabel(value,weekday){var date=String(value||'').slice(0,10);return date?new Date(date+'T12:00:00Z').toLocaleDateString('ar-SY',{weekday:weekday||'short',day:'numeric',month:'long',timeZone:'UTC'}):'—'}
function renderDayPlan(city,d){
 var box=$('weatherDayPlan');if(!box)return;
 var h=d.hourly||{},times=h.time||[],c=d.current||{},from=times.findIndex(function(t){return t>=String(c.time||'')});
 from=Math.max(0,from);var limit=Math.min(times.length,from+12),best=-1;
 function suitable(i){var rain=Number((h.precipitation_probability||[])[i]||0),feel=Number((h.apparent_temperature||[])[i]),wind=Number((h.wind_speed_10m||[])[i]||0),uv=Number((h.uv_index||[])[i]||0);return rain<=35&&(!Number.isFinite(feel)||(feel>=12&&feel<=30))&&wind<=30&&uv<=7}
 for(var i=from;i<limit-1;i++){if(suitable(i)&&suitable(i+1)){best=i;break}}
 var probs=(h.precipitation_probability||[]).slice(from,limit).map(Number).filter(Number.isFinite),peak=probs.length?Math.max.apply(null,probs):null;
 var peakIndex=peak===null?-1:(h.precipitation_probability||[]).findIndex(function(v,i){return i>=from&&i<limit&&Number(v)===peak});
 var timing=best>=0?clock(times[best])+' – '+clock(times[best+1]):'لا تظهر نافذة مثالية واضحة الآن';
 var reason=best>=0?'تجمع هذه الفترة بين احتمال مطر أقل وحرارة ورياح وأشعة فوق بنفسجية ضمن مستويات أكثر ملاءمة.':'توقعات الساعات القادمة تشير إلى ضرورة اختيار وقت الخروج وفق النصائح والتنبيهات أدناه.';
 var rainText=peak===null?'بيانات احتمال المطر غير متاحة':('أعلى احتمال للمطر خلال 12 ساعة: '+fmt(peak)+'٪'+(peakIndex>=0?' قرب '+clock(times[peakIndex]):''));
 box.innerHTML='<div class="weather-plan-grid"><article><span>🧭 نافذة مقترحة للخروج</span><strong>'+timing+'</strong><small>'+reason+'</small></article><article><span>☔ متابعة الهطول</span><strong>'+rainText+'</strong><small>تقدير للساعات القادمة وقد يتغير مع تحديث النشرة</small></article></div>';
}
function advice(d,forecast){
 var h=d.hourly||{},c=d.current||{},i=(h.time||[]).findIndex(function(t){return t>=c.time});i=Math.max(0,i);
 var rain=forecast.rainProbability,uv=forecast.uv,feel=forecast.feelsLike,wind=forecast.wind,code=forecast.code,tips=[];
 if(rain>=40)tips.push(['☔','احمل مظلة معك','احتمال الهطول نحو '+fmt(rain)+'٪ في الفترة القريبة.']);
 if(uv>=3)tips.push(['🕶️','احمِ عينيك وبشرتك','الأشعة فوق البنفسجية مرتفعة؛ استخدم النظارات وواقياً مناسباً واطلب الظل.']);
 if(feel<=14)tips.push(['🧥','ارتدِ سترة مناسبة','الحرارة المحسوسة قرابة '+fmt(feel)+'°م.']);
 if(feel>=30)tips.push(['💧','اشرب الماء وخفف التعرض للشمس','الجو حار؛ خذ فترات راحة في الظل وتجنب المجهود الشديد وقت الذروة.']);
 if(wind>=35)tips.push(['🌬️','انتبه للرياح','الرياح نشطة؛ ثبّت الأغراض الخفيفة وتجنب الأماكن المكشوفة.']);
 if(code===45||code===48)tips.push(['🚗','قد بحذر','الضباب قد يقلل الرؤية؛ خفف السرعة واترك مسافة أمان.']);
 if(code>=61&&code<=82)tips.push(['🚶','اختر حذاءً مناسباً للمطر','قد تصبح الأرصفة والطرقات زلقة أثناء الهطول.']);
 if(Number(d.daily.temperature_2m_min[0])<=2)tips.push(['🌱','احمِ النباتات الحساسة','تشير التوقعات إلى برودة شديدة؛ تحقق من النشرة المحلية قبل اتخاذ إجراء زراعي.']);
 if(Number(d.daily.precipitation_probability_max[0])>=65)tips.push(['🌱','راجع خطة الري','قد تهطل أمطار؛ تحقق من رطوبة التربة وتوقعات منطقتك قبل تشغيل الري.']);
 if(!tips.length)tips.push(['🌤️','أجواء مناسبة للأنشطة الخارجية','اختر وقتاً مريحاً للخروج وتابع تغيرات الطقس.']);
 var alerts=[],horizon=Math.max(0,i);for(var z=horizon;z<Math.min((h.time||[]).length,horizon+6);z++){var wc=Number(h.weather_code[z]||0),rp=Number(h.precipitation_probability[z]||0),ws=Number(h.wind_speed_10m[z]||0);if(wc>=95)alerts.push('عواصف رعدية محتملة خلال الساعات القادمة؛ تابع التحذيرات الرسمية.');else if(rp>=75&&Number(h.precipitation[z]||0)>=1)alerts.push('احتمال مرتفع لهطول المطر خلال الساعات القادمة.');if(ws>=55)alerts.push('رياح قوية متوقعة؛ انتبه للأجسام الخفيفة والأماكن المكشوفة.');}
 $('weatherAlerts').innerHTML=Array.from(new Set(alerts)).map(function(a){return '<div class="weather-alert"><strong>تنبيه جوي استباقي</strong>'+a+'</div>'}).join('');
 $('weatherAdvice').innerHTML=tips.map(function(t){return '<article class="weather-advice-item"><span>'+t[0]+'</span><div><strong>'+t[1]+'</strong><p>'+t[2]+'</p></div></article>'}).join('');
}
function nextHourForecast(d){
 var c=d.current||{},h=d.hourly||{},times=h.time||[],start=String(c.time||''),base=Date.parse(start+'Z'),end=Number.isFinite(base)?new Date(base+3600000).toISOString().slice(0,16):'',indices=[];
 for(var n=0;n<times.length;n++){if(times[n]>=start&&(!end||times[n]<end))indices.push(n)}
 if(!indices.length){var first=times.findIndex(function(t){return t>=start});if(first>=0)indices=[first]}
 var pick=function(name,fallback){var a=h[name]||[],values=indices.map(function(i){return Number(a[i])}).filter(Number.isFinite);return values.length?values:fallback};
 var temps=pick('apparent_temperature',[Number(c.apparent_temperature)]),winds=pick('wind_speed_10m',[Number(c.wind_speed_10m)]),probs=pick('precipitation_probability',[0]),uvs=pick('uv_index',[Number(c.uv_index)||0]),rains=pick('precipitation',[0]),codes=pick('weather_code',[Number(c.weather_code)||0]);
 var max=function(a){return Math.max.apply(null,a)},min=function(a){return Math.min.apply(null,a)},first=indices.length?times[indices[0]]:start;
 return {start:first,rainProbability:max(probs),rainMm:rains.reduce(function(a,b){return a+b},0),uv:max(uvs),feelsLike:min(temps),wind:max(winds),code:codes[0]||0,tempMin:min(pick('temperature_2m',[Number(c.temperature_2m)])),tempMax:max(pick('temperature_2m',[Number(c.temperature_2m)]))};
}
function renderNextHour(city,f){
 var box=$('weatherNextHour');if(!box){var live=$('weatherLiveInfo');if(!live)return;live.insertAdjacentHTML('afterend','<section id="weatherNextHour" class="weather-next-hour" aria-live="polite"></section>');box=$('weatherNextHour')}
 var when=f.start?f.start.slice(11,16):'الفترة القريبة';
 box.innerHTML='<div class="weather-next-hour-head"><strong>⏱️ خلال الساعة القادمة في '+safe(city)+'</strong><span>توقع قريب · '+when+'</span></div><div class="weather-next-hour-grid"><span>🌡️ الحرارة<strong>'+fmt(f.tempMin)+'° – '+fmt(f.tempMax)+'°م</strong></span><span>☔ احتمال المطر<strong>'+fmt(f.rainProbability)+'٪</strong></span><span>🌧️ الهطول المتوقع<strong>'+fmt(f.rainMm)+' مم</strong></span><span>🌬️ الرياح<strong>'+fmt(f.wind)+' كم/س</strong></span><span>☀️ الأشعة فوق البنفسجية<strong>'+fmt(f.uv)+'</strong></span><span>🌤️ الحالة<strong>'+(labels[f.code]||'متغيرة')+'</strong></span></div>';
}
function render(city,d,stamp,cached){
 var c=d.current||{},h=d.hourly||{},day=d.daily||{},forecast=nextHourForecast(d);
 $('weatherLiveInfo').innerHTML='<section class="weather-hero"><div><span class="weather-city">'+safe(city)+'</span><div class="weather-temp">'+icon(c.weather_code)+' '+fmt(c.temperature_2m)+'°</div><strong>'+(labels[c.weather_code]||'حالة جوية متغيرة')+'</strong><p>المحسوسة '+fmt(c.apparent_temperature)+'°م · العظمى '+fmt(day.temperature_2m_max[0])+'° / الصغرى '+fmt(day.temperature_2m_min[0])+'°</p></div><div class="weather-metrics"><span>💧 الرطوبة<strong>'+fmt(c.relative_humidity_2m)+'٪</strong></span><span>🌬️ الرياح<strong>'+fmt(c.wind_speed_10m)+' كم/س</strong></span><span>☀️ مؤشر UV<strong>'+fmt(c.uv_index||day.uv_index_max[0])+'</strong></span><span>🌧️ المطر<strong>'+fmt(c.precipitation)+' مم</strong></span></div></section>';
 var times=h.time||[],start=times.findIndex(function(t){return t>=c.time}),rows=[];
 for(var n=Math.max(0,start);n<Math.min(times.length,Math.max(0,start)+24);n++){rows.push('<div class="weather-hour"><small>'+clock(times[n])+'</small><b>'+icon(h.weather_code[n])+'</b><strong>'+fmt(h.temperature_2m[n])+'°</strong><small>💧 '+fmt(h.precipitation_probability[n])+'٪</small></div>')}
 $('weatherHourly').innerHTML=rows.join('')||'<p class="hint">التوقعات الساعية غير متاحة حالياً.</p>';renderNextHour(city,forecast);renderDayPlan(city,d);advice(d,forecast);
 var tomorrow=1;$('weatherTomorrow').innerHTML=day.time&&day.time[tomorrow]?'<div class="weather-tomorrow-main"><span>'+icon(day.weather_code[tomorrow])+'</span><div><strong>غداً · '+dayLabel(day.time[tomorrow],'long')+'</strong><p>'+(labels[day.weather_code[tomorrow]]||'حالة متغيرة')+'</p></div><b>'+fmt(day.temperature_2m_max[tomorrow])+'° / '+fmt(day.temperature_2m_min[tomorrow])+'°</b></div><p>احتمال المطر '+fmt(day.precipitation_probability_max[tomorrow])+'٪ · UV الأقصى '+fmt(day.uv_index_max[tomorrow])+'</p>':'لا تتوفر توقعات الغد حالياً.';
 $('weatherWeekly').innerHTML=(day.time||[]).map(function(date,n){return '<div class="weather-day"><span>'+dayLabel(date,'short')+'</span><b>'+icon(day.weather_code[n])+'</b><strong>'+fmt(day.temperature_2m_max[n])+'°</strong><small>'+fmt(day.temperature_2m_min[n])+'° · مطر '+fmt(day.precipitation_probability_max[n])+'٪</small></div>'}).join('');
 $('weatherSun').textContent=(day.sunrise[0]?'الشروق '+clock(day.sunrise[0]):'')+(day.sunset[0]?' · الغروب '+clock(day.sunset[0]):'');
 $('weatherLiveStatus').textContent=(cached?'بيانات محفوظة · ':'آخر تحديث · ')+new Date(stamp).toLocaleString('ar')+' · المصدر: Open-Meteo';
 var pt=cities[city]||activeCoords;if(pt)$('weatherMapLink').href='https://www.openstreetmap.org/?mlat='+pt[0]+'&mlon='+pt[1]+'#map=9/'+pt[0]+'/'+pt[1];
}
function air(city,pt){
 var id=++airSeq,box=$('weatherAir'),cacheKey='sharaf_air_'+city;function draw(data,cached){var a=data.current||{},v=Number(a.us_aqi),level=!Number.isFinite(v)?'غير متاح':v<=50?'جيدة':v<=100?'متوسطة':v<=150?'غير صحية للفئات الحساسة':v<=200?'غير صحية':v<=300?'سيئة جداً':'خطرة';box.innerHTML='<div class="weather-air-grid"><strong>مؤشر AQI: '+fmt(a.us_aqi)+'</strong><strong>'+level+'</strong><span>PM2.5: '+fmt(a.pm2_5)+' µg/m³</span><span>PM10: '+fmt(a.pm10)+' µg/m³</span><span>الغبار: '+fmt(a.dust)+' µg/m³</span></div><small>تقدير نمذجي من Open-Meteo وليس قياس محطة محلية.'+(cached?' بيانات محفوظة.':'')+'</small>'}
 var old=null;try{old=JSON.parse(localStorage.getItem(cacheKey)||'null')}catch(e){}if(old&&old.data&&Date.now()-old.at<1800000){draw(old.data,true);return}
 box.textContent='جارٍ تحميل جودة الهواء…';
 fetch('https://air-quality-api.open-meteo.com/v1/air-quality?latitude='+pt[0]+'&longitude='+pt[1]+'&current=us_aqi,pm2_5,pm10,dust&timezone=auto',{signal:AbortSignal.timeout(9000)}).then(function(r){if(!r.ok)throw Error();return r.json()}).then(function(d){if(id!==airSeq)return;try{localStorage.setItem(cacheKey,JSON.stringify({data:d,at:Date.now()}))}catch(e){}draw(d,false)}).catch(function(){if(id===airSeq){if(old&&old.data)draw(old.data,true);else box.textContent='بيانات جودة الهواء غير متاحة حالياً لهذه المدينة.'}});
}
async function refresh(force){
 var city=activeCityName||$('weatherCity').value||'دمشق',pt=activeCoords||cities[city],status=$('weatherLiveStatus');if(!pt)return;activeCoords=pt;var id=++seq,k=key(city);status.textContent='جارٍ تحديث توقعات '+city+'…';
 try{
 var old=null;try{old=JSON.parse(localStorage.getItem(k)||'null')}catch(e){}
 if(!force&&old&&old.data&&old.data.hourly&&Date.now()-Date.parse(old.updatedAt)<900000){render(city,old.data,old.updatedAt,true);air(city,pt);return true}
 if(!navigator.onLine)throw Error('لا يوجد اتصال بالإنترنت');
 var url='https://api.open-meteo.com/v1/forecast?latitude='+pt[0]+'&longitude='+pt[1]+'&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,relative_humidity_2m,wind_speed_10m,uv_index&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code,uv_index_max,sunrise,sunset&timezone=auto&forecast_days=7';
 var response=await fetch(url,{signal:AbortSignal.timeout(14000)});if(!response.ok)throw Error('خدمة التوقعات غير متاحة');var data=await response.json();if(!data.current||!data.hourly||id!==seq)throw Error('بيانات الطقس غير مكتملة');
 var out={city:city,data:data,updatedAt:new Date().toISOString()};try{localStorage.setItem(k,JSON.stringify(out))}catch(e){}render(city,data,out.updatedAt,false);air(city,pt);return true;
 }catch(e){if(id!==seq)return;var cached=null;try{cached=JSON.parse(localStorage.getItem(k)||'null')}catch(x){}if(cached&&cached.data){render(city,cached.data,cached.updatedAt,true);status.textContent='تعذر التحديث؛ نعرض آخر بيانات محفوظة.';air(city,pt);return false}else status.textContent='تعذر جلب التوقعات الآن. تحقق من الاتصال وحاول مجدداً.'}
}
$('refreshWeather').addEventListener('click',function(){refresh(true)});
$('weatherCity').addEventListener('change',function(){activeCityName=null;activeCoords=null;$('weatherGlobalStatus').textContent='';refresh(false)});
document.querySelectorAll('[data-tab="weather"]').forEach(function(el){el.addEventListener('click',function(){if($('weather').classList.contains('active'))refresh(false)})});
$('weatherSearchCity').addEventListener('click',async function(){var input=$('weatherGlobalCity'),status=$('weatherGlobalStatus'),query=input.value.trim();if(!query){status.textContent='اكتب اسم المدينة أولاً.';return;}status.textContent='جارٍ البحث عن المدينة…';try{var response=await fetch('https://geocoding-api.open-meteo.com/v1/search?name='+encodeURIComponent(query)+'&count=5&language=ar&format=json',{signal:AbortSignal.timeout(9000)});if(!response.ok)throw Error();var results=(await response.json()).results||[];if(!results.length){status.textContent='لم نعثر على مدينة بهذا الاسم؛ جرّب الاسم بالإنكليزية.';return;}var place=results[0];activeCityName=[place.name,place.admin1,place.country].filter(Boolean).join(' · ');activeCoords=[place.latitude,place.longitude];status.textContent='تم اختيار '+activeCityName;refresh(true);}catch(e){status.textContent='تعذر البحث عن المدينة الآن؛ تحقق من الاتصال.';}});$('weatherGlobalCity').addEventListener('keydown',function(e){if(e.key==='Enter')$('weatherSearchCity').click()});
var dash=$('dashboardWeatherCity'),detail=$('weatherCity'),names={'damascus':'دمشق','rif-dimashq':'ريف دمشق','homs':'حمص','hama':'حماة','aleppo':'حلب','latakia':'اللاذقية','tartus':'طرطوس','idlib':'إدلب','daraa':'درعا','sweida':'السويداء','deir-ez-zor':'دير الزور','raqqa':'الرقة','hasakah':'الحسكة','quneitra':'القنيطرة'};
if(dash&&detail)dash.addEventListener('change',function(){activeCityName=null;activeCoords=null;var city=names[dash.value];if(city&&detail.value!==city){detail.value=city;if($('weather').classList.contains('active'))refresh(false)}});
window.sharafWeatherSetCity=async function(city){city=String(city||'').trim();if(!cities[city])throw new Error('المدينة غير مدعومة في قائمة المحافظات: '+city);activeCityName=city;activeCoords=cities[city];var select=$('weatherCity');if(select)select.value=city;var dash=$('dashboardWeatherCity');if(dash){var ids={'دمشق':'damascus','ريف دمشق':'rif-dimashq','حمص':'homs','حماة':'hama','حلب':'aleppo','اللاذقية':'latakia','طرطوس':'tartus','إدلب':'idlib','درعا':'daraa','السويداء':'sweida','دير الزور':'deir-ez-zor','الرقة':'raqqa','الحسكة':'hasakah','القنيطرة':'quneitra'};if(ids[city])dash.value=ids[city]}return await refresh(true)};
if($('weather').classList.contains('active'))refresh(false);
})();