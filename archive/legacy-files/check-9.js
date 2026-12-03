
(function(){
 const $=id=>document.getElementById(id);
 const coords={
  damascus:[33.5138,36.2765],'rif-dimashq':[33.5,36.3],homs:[34.7324,36.7137],hama:[35.1318,36.7578],
  aleppo:[36.2021,37.1343],latakia:[35.5317,35.7901],tartus:[34.889,35.8866],idlib:[35.9306,36.6339],
  daraa:[32.6189,36.1021],sweida:[32.7089,36.5695],'deir-ez-zor':[35.3359,40.1408],raqqa:[35.9528,39.0079],
  hasakah:[36.5024,40.7477],quneitra:[33.125,35.824]
 };
 const names={damascus:'دمشق','rif-dimashq':'ريف دمشق',homs:'حمص',hama:'حماة',aleppo:'حلب',latakia:'اللاذقية',tartus:'طرطوس',idlib:'إدلب',daraa:'درعا',sweida:'السويداء','deir-ez-zor':'دير الزور',raqqa:'الرقة',hasakah:'الحسكة',quneitra:'القنيطرة'};
 const dashboard=$('dashboardWeatherCity'),detail=$('weatherCity');
 const weatherText={0:'سماء صافية',1:'غائم غالباً',2:'غائم جزئياً',3:'غائم',45:'ضباب',48:'ضباب متجمد',51:'رذاذ خفيف',53:'رذاذ متوسط',55:'رذاذ كثيف',61:'مطر خفيف',63:'مطر متوسط',65:'مطر غزير',71:'ثلوج خفيفة',73:'ثلوج متوسطة',75:'ثلوج كثيفة',80:'زخات مطر خفيفة',81:'زخات مطر',82:'زخات مطر غزيرة',95:'عواصف رعدية',96:'عواصف رعدية مع برد',99:'عواصف رعدية قوية'};
 let weatherRequest=0;
 function setCity(key){
  if(!names[key])return;
  try{localStorage.setItem('sharafDashboardGovernorate',key)}catch(e){}
  if(dashboard && dashboard.value!==key)dashboard.value=key;
  if(detail){const option=[...detail.options].find(o=>o.textContent.trim()===names[key]);if(option&&detail.value!==option.value){detail.value=option.value;detail.dispatchEvent(new Event('change',{bubbles:true}));}}
  loadDashboardWeather(key);
 }
 async function loadDashboardWeather(key){
  key=key||(dashboard?.value||'damascus');const pt=coords[key];if(!pt)return;
  const request=++weatherRequest,summary=$('dashboardWeatherSummary'),icon=$('dashboardWeatherIcon');
  if(summary)summary.textContent='جارٍ تحديث الطقس في '+names[key]+'…';
  try{
   const url=`https://api.open-meteo.com/v1/forecast?latitude=${pt[0]}&longitude=${pt[1]}&current=temperature_2m,weather_code&timezone=Asia%2FDamascus`;
   const response=await fetch(url,{cache:'no-store'});if(!response.ok)throw Error('HTTP '+response.status);
   const data=await response.json();if(!data.current)throw Error('لا توجد قراءة حالية');if(request!==weatherRequest)return;
   const c=data.current,desc=weatherText[c.weather_code]||'حالة جوية متغيرة';
   if(summary)summary.textContent=`${names[key]} · ${Math.round(c.temperature_2m)}°م · ${desc}`;
   if(icon){const code=c.weather_code;icon.textContent=code===0?'☀️':code<=3?'🌤️':code<=48?'🌫️':code<=67?'🌧️':code<=77?'❄️':code<=86?'🌦️':'⛈️'}
   try{localStorage.setItem('sharafDashboardWeatherCache',JSON.stringify({key,data,at:Date.now()}))}catch(e){}
  }catch(e){if(request!==weatherRequest)return;let old=null;try{old=JSON.parse(localStorage.getItem('sharafDashboardWeatherCache')||'null')}catch(x){};
   if(old?.key===key&&old.data?.current){const c=old.data.current;if(summary)summary.textContent=`${names[key]} · ${Math.round(c.temperature_2m)}°م · ${weatherText[c.weather_code]||'حالة جوية متغيرة'} (آخر قراءة محفوظة)`;}
   else if(summary)summary.textContent='تعذر جلب الطقس حالياً؛ تحقق من الاتصال.';
  }
 }
 if(dashboard){let saved='damascus';try{saved=localStorage.getItem('sharafDashboardGovernorate')||'damascus'}catch(e){};dashboard.value=coords[saved]?saved:'damascus';dashboard.addEventListener('change',()=>setCity(dashboard.value));}
 if(detail){detail.addEventListener('change',()=>{const key=Object.keys(names).find(k=>names[k]===detail.value);if(key&&dashboard&&dashboard.value!==key){dashboard.value=key;try{localStorage.setItem('sharafDashboardGovernorate',key)}catch(e){};loadDashboardWeather(key)}})}
 if(dashboard){const key=dashboard.value; if(detail){const option=[...detail.options].find(o=>o.textContent.trim()===names[key]);if(option)detail.value=option.value;}loadDashboardWeather(key);setInterval(()=>loadDashboardWeather(),15*60*1000)}
 // Homs rotating market/fuel ticker. Fuel values are read from Lira Today API;
 // unavailable products (e.g. fuel oil when absent from the feed) are never guessed.
 // The compact fuel card stays in the dashboard and rotates ONLY these three fuel types.
 // Do not add exchange rates, gas cylinders, or fuel oil to this ticker.
 const ticker=[
  {label:'بنزين أوكتان 90',price:185,unit:'ل.س جديدة / ليتر',old:18500,date:'15 تشرين الثاني 2026',source:'سانا · لجنة تسعير المشتقات'},
  {label:'بنزين أوكتان 95',price:195,unit:'ل.س جديدة / ليتر',old:19500,date:'15 تشرين الثاني 2026',source:'سانا · لجنة تسعير المشتقات'},
  {label:'مازوت أول',price:150,unit:'ل.س جديدة / ليتر',old:15000,date:'15 تشرين الثاني 2026',source:'سانا · لجنة تسعير المشتقات'},
  {label:'مازوت التدفئة المدعوم',price:115,unit:'ل.س جديدة / ليتر',old:11500,date:'آخر قيمة موثقة',source:'جهات سورية · الأسعار الرسمية'},
  {label:'غاز منزلي',price:1600,unit:'ل.س جديدة / أسطوانة',old:160000,date:'15 تشرين الثاني 2026',source:'سانا · لجنة تسعير المشتقات'},
  {label:'غاز صناعي',price:2560,unit:'ل.س جديدة / أسطوانة',old:256000,date:'15 تشرين الثاني 2026',source:'سانا · لجنة تسعير المشتقات'},
  {label:'فيول',price:52800,unit:'ل.س جديدة / طن',old:5280000,date:'13 أيلول 2026 · آخر سعر منشور',source:'سانا · لم يرد في نشرة 15 تشرين الثاني'},
  {label:'زفت MC',price:88200,unit:'ل.س جديدة / طن',old:8820000,date:'13 أيلول 2026 · آخر سعر منشور',source:'سانا · لم يرد في نشرة 15 تشرين الثاني'},
  {label:'بيتومين إسفلت 60/70',price:59440,unit:'ل.س جديدة / طن',old:5944000,date:'13 أيلول 2026 · آخر سعر منشور',source:'سانا · لم يرد في نشرة 15 تشرين الثاني'},
  {label:'كيروسين طيران',price:4770,unit:'دولار / غالون',date:'13 أيلول 2026 · آخر سعر منشور',source:'سانا'}
 ];
 let tickerIndex=0;
 function renderRotatingTicker(){const item=ticker[tickerIndex%ticker.length];const label=$('sharafTickerLabel'),value=$('sharafTickerValue'),meta=$('sharafTickerMeta');if(label)label.textContent=item.label;if(value)value.textContent=item.unit.includes('دولار')?Number(item.price).toLocaleString('en-US')+' $':Number(item.price).toLocaleString('en-US')+' جديدة · '+Number(item.old).toLocaleString('en-US')+' قديمة';if(meta)meta.textContent=item.unit+' · '+item.date+' · '+item.source;tickerIndex=(tickerIndex+1)%ticker.length;}
 renderRotatingTicker();setInterval(renderRotatingTicker,4000);
 // Support buttons reveal their own content and never navigate away unexpectedly.
 $('supportSharafToggle')?.addEventListener('click',()=>{const panel=$('supportSharafDetails');if(panel){panel.hidden=!panel.hidden;if(!panel.hidden)panel.scrollIntoView({behavior:'smooth',block:'nearest'});}});
 $('supportKindWord')?.addEventListener('click',()=>{const message=$('supportKindMessage');if(message){message.hidden=!message.hidden;if(!message.hidden)message.scrollIntoView({behavior:'smooth',block:'nearest'});}});
 ['voicePriceSearch','voicePriceMic'].forEach(id=>{const el=$(id);if(el){el.style.whiteSpace='nowrap';el.style.wordBreak='keep-all';el.style.overflowWrap='normal'}});
})();
