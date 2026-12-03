
const DB_NAME='DaftarAlAsaarDB', STORE='products';
let db, products=[], settings={rateType:'parallel',parallelRate:0,officialRate:0,lastRateUpdate:null,rateSource:'manual',theme:'dark'};
const RATE_API='https://lirascope.syria-cloud.sy/api/v1/rates/latest?currencies=USD&lang=ar';
const OLD_POUND_FACTOR=100;
const $=id=>document.getElementById(id);
const num=id=>{const v=parseFloat($(id).value);return Number.isFinite(v)?v:0};
const fmt=n=>Number(n||0).toLocaleString('en-US',{maximumFractionDigits:2});
const HISTORY_KEY='daftar_price_history_v1';
function getHistory(){try{return JSON.parse(localStorage.getItem(HISTORY_KEY)||'[]')}catch{return []}}
function putHistory(items){localStorage.setItem(HISTORY_KEY,JSON.stringify(items.slice(-1500)))}
function logPriceChange(name,label,before,after){if(Number(before||0)===Number(after||0))return;const h=getHistory();h.unshift({date:new Date().toISOString(),name,label,before:Number(before||0),after:Number(after||0)});putHistory(h)}
function rate(){return settings.rateType==='official'?Number(settings.officialRate):Number(settings.parallelRate)}
async function migrateUsdBase(){
  const r=rate();let changed=false;
  products=products.map(p=>{
    const invoice=Number(p.invoicePurchaseSyp)>0?Number(p.invoicePurchaseSyp):(Number(p.purchaseSyp)||0);
    const entryRate=Number(p.purchaseRateAtEntry)>0?Number(p.purchaseRateAtEntry):r;
    let usd=Number(p.purchaseUsd)>0?Number(p.purchaseUsd):0;
    if(!(usd>0)){
      if(invoice>0&&entryRate>0)usd=invoice/entryRate;
      else if(Number(p.purchaseSyp)>0&&r>0)usd=Number(p.purchaseSyp)/r;
    }
    const next={...p,invoicePurchaseSyp:invoice,purchaseRateAtEntry:entryRate||0,purchaseUsd:usd,purchaseBaseInitialized:true};
    if(next.invoicePurchaseSyp!==p.invoicePurchaseSyp||next.purchaseRateAtEntry!==p.purchaseRateAtEntry||next.purchaseUsd!==p.purchaseUsd||p.purchaseBaseInitialized!==true)changed=true;
    return next;
  });
  if(changed)await persistAllProducts();
  localStorage.setItem('daftar_purchase_base_migrated_v2','1');
}
function persistAllProducts(){return tx('readwrite',(s,res)=>{if(!products.length){res();return}let left=products.length;products.forEach(p=>{const q=s.put(p);q.onsuccess=()=>{if(!--left)res()};q.onerror=()=>res()})})}
async function repriceProducts(){await migrateUsdBase();const r=rate();if(!(r>0))return;products=products.map(p=>{const costUsd=Number(p.purchaseUsd)>0?Number(p.purchaseUsd):0;const costSyp=costUsd*r,margin=Number(p.profitPercent??10),saleUsd=costUsd*(1+margin/100),saleSyp=saleUsd*r;if(Math.abs(Number(p.purchaseSyp||0)-costSyp)>0.01)logPriceChange(p.name,'تغير تكلفة الشراء بعد تحديث الصرف / ل.س',p.purchaseSyp,costSyp);if(Math.abs(Number(p.retailSyp||0)-saleSyp)>0.01)logPriceChange(p.name,'تغير سعر المبيع بعد تحديث الصرف / ل.س',p.retailSyp,saleSyp);return {...p,purchaseSyp:costSyp,retailSyp:saleSyp,retailUsd:saleUsd,wholesaleSyp:Number(p.wholesaleUsd||0)*r}});await persistAllProducts();render();updatePricePreviews()}
function updatePricePreviews(){const r=rate(),invoice=num('purchaseSyp'),margin=num('profitPercent'),id=$('editId').value?Number($('editId').value):0,old=id?products.find(x=>x.id===id):null,changed=!old||Math.abs(invoice-Number(old.invoicePurchaseSyp??old.purchaseSyp??0))>0.005;const entryRate=old&&!changed?Number(old.purchaseRateAtEntry||r):r;const baseUsd=old&&!changed?Number(old.purchaseUsd||0):(entryRate>0?invoice/entryRate:0);const currentCost=baseUsd*r,currentUsd=r>0?currentCost/r:0;$('purchaseUsdPreview').textContent='قيمة الفاتورة بالدولار وقت الشراء: '+(baseUsd>0?fmt(baseUsd)+' $':'أدخل سعر الصرف أولاً');$('purchaseRatePreview').textContent='سعر الدولار وقت الشراء: '+(entryRate>0?fmt(entryRate)+' ل.س':'—');$('currentUsdPreview').textContent='قيمة الشراء بالدولار حسب الصرف الحالي: '+(r>0&&currentUsd>0?fmt(currentUsd)+' $':'—');$('currentCostPreview').textContent='تكلفة الشراء الحالية بالليرة: '+(r>0&&baseUsd>0?fmt(currentCost)+' ل.س':'—');$('sellSypPreview').value=fmt(currentCost*(1+margin/100))+' ل.س';$('wholesaleSypPreview').textContent='بالليرة السورية: '+(r>0?fmt(num('wholesaleUsd')*r):'أدخل سعر الصرف أولاً')}

function activeType(){return settings.rateType==='official'?'السعر الرسمي':'السوق الموازية'}
function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB_NAME,2);req.onupgradeneeded=()=>{const d=req.result;if(!d.objectStoreNames.contains(STORE))d.createObjectStore(STORE,{keyPath:'id',autoIncrement:true});if(!d.objectStoreNames.contains('safetySnapshots'))d.createObjectStore('safetySnapshots',{keyPath:'id',autoIncrement:true})};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
function tx(mode,fn){return new Promise((resolve,reject)=>{const t=db.transaction(STORE,mode),s=t.objectStore(STORE);fn(s,resolve,reject);t.onerror=()=>reject(t.error)})}
// SHARAF v40: clear legacy demo products once, then preserve all newly added data.
async function resetLegacyProductsOnce(){
  const KEY='sharaf_products_clean_start_v40';
  if(localStorage.getItem(KEY)==='1') return;
  await new Promise((resolve,reject)=>{
    const transaction=db.transaction(STORE,'readwrite');
    transaction.objectStore(STORE).clear();
    transaction.oncomplete=()=>resolve();
    transaction.onerror=()=>reject(transaction.error||new Error('تعذر تصفير المواد القديمة'));
    transaction.onabort=()=>reject(transaction.error||new Error('أُلغيت عملية تصفير المواد القديمة'));
  });
  products=[];
  localStorage.removeItem(HISTORY_KEY);
  localStorage.setItem(KEY,'1');
}
async function load(){products=await tx('readonly',(s,res)=>{const r=s.getAll();r.onsuccess=()=>res(r.result)});render()}
async function saveProduct(p){await tx('readwrite',(s,res)=>{const r=p.id?s.put(p):s.add(p);r.onsuccess=()=>res()});await load()}
async function deleteProduct(id){await tx('readwrite',(s,res)=>{const r=s.delete(id);r.onsuccess=()=>res()});await load()}
function render(){const q=$('search').value.trim().toLowerCase(),cat=$('categoryFilter')?.value||'';const list=products.filter(p=>(p.name||'').toLowerCase().includes(q)&&(!cat||(p.category||'عام')===cat));$('count').textContent=list.length+' مادة';$('productRows').innerHTML=list.length?list.map(p=>{const cost=Number(p.purchaseSyp||0),profit=Number(p.retailSyp||0)-cost;return `<tr><td>${esc(p.category||'عام')}</td><td><b>${esc(p.name)}</b></td><td>${fmt(p.invoicePurchaseSyp??p.purchaseSyp)}</td><td>${fmt(p.purchaseSyp)}</td><td>${fmt(p.purchaseRateAtEntry)}</td><td>${fmt(rate()>0?Number(p.purchaseSyp||0)/rate():0)}</td><td>${fmt(p.profitPercent??10)}%</td><td class="profit-positive">${fmt(profit)}</td><td>${fmt(p.retailSyp)}</td><td>${fmt(p.retailUsd)}</td><td>${fmt(p.wholesaleSyp)}</td><td>${fmt(p.wholesaleUsd)}</td><td>${fmt(p.packQty)}</td><td>${p.packQty>0?fmt(p.wholesaleSyp/p.packQty):'—'}</td><td>${esc(p.notes||'')}</td><td class="no-print"><div class="actions"><button class="secondary" onclick="editProduct(${p.id})">تعديل</button><button class="danger" onclick="removeProduct(${p.id})">حذف</button></div></td></tr>`}).join(''):'<tr><td colspan="15">لا توجد نتائج.</td></tr>';renderHistory();renderDashboardProductTicker()}
let dashboardProductTickerIndex=0;
function renderDashboardProductTicker(advance=false){
  const nameEl=$('dashboardProductName'),priceEl=$('dashboardProductPrice'),metaEl=$('dashboardProductMeta');
  if(!nameEl||!priceEl||!metaEl)return;
  const list=(Array.isArray(products)?products:[]).filter(p=>String(p.name||'').trim());
  if(!list.length){nameEl.textContent='لا توجد مواد مضافة بعد';priceEl.textContent='أضف السكر أو الشاي من قسم الأسعار';metaEl.textContent='ستظهر المواد هنا تلقائياً بعد حفظها';return;}
  if(advance)dashboardProductTickerIndex=(dashboardProductTickerIndex+1)%list.length;
  dashboardProductTickerIndex%=list.length;
  const p=list[dashboardProductTickerIndex],sale=Number(p.retailSyp||0),cost=Number(p.purchaseSyp||0),price=sale>0?sale:cost;
  nameEl.textContent=p.name;
  priceEl.textContent=price>0?fmt(price)+' ل.س':'لم يُحدد السعر بعد';
  const bits=[p.category||'عام',p.notes||''].filter(Boolean);
  metaEl.textContent=(dashboardProductTickerIndex+1)+' / '+list.length+(bits.length?' · '+bits.join(' · '):'')+' — اضغط لفتح قائمة الأسعار';
}
setInterval(()=>renderDashboardProductTicker(true),4000);
function renderHistory(){const h=getHistory();const body=$('historyRows');if(!body)return;body.innerHTML=h.length?h.map(x=>`<tr><td>${new Date(x.date).toLocaleString('ar')}</td><td>${esc(x.name)}</td><td>${esc(x.label)}</td><td>${fmt(x.before)}</td><td>${fmt(x.after)}</td></tr>`).join(''):'<tr><td colspan="5">لا توجد تغييرات مسجلة بعد.</td></tr>'}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
window.editProduct=id=>{const p=products.find(x=>x.id===id);if(!p)return;$('editId').value=p.id;$('name').value=p.name;$('notes').value=p.notes||'';$('category').value=p.category||'عام';$('purchaseSyp').value=p.invoicePurchaseSyp??p.purchaseSyp??0;$('profitPercent').value=p.profitPercent??10;['wholesaleUsd','packQty'].forEach(k=>$(k).value=p[k]??'');updatePricePreviews();$('formTitle').textContent='تعديل المادة';window.scrollTo({top:0,behavior:'smooth'})}
window.removeProduct=async id=>{if(confirm('هل تريد حذف هذه المادة؟'))await deleteProduct(id)}
function clearForm(){['editId','name','notes','purchaseSyp','wholesaleUsd','packQty'].forEach(k=>$(k).value='');$('profitPercent').value='10';$('category').value='عام';$('formTitle').textContent='إضافة مادة جديدة';$('formMsg').textContent='';updatePricePreviews()}
$('clearForm').onclick=clearForm;
$('saveProduct').onclick=async()=>{const name=$('name').value.trim();if(!name){$('formMsg').textContent='يرجى إدخال اسم المادة.';return}
const invoiceSyp=num('purchaseSyp'),margin=num('profitPercent'),ex=rate();
const id=$('editId').value?Number($('editId').value):undefined;
const old=id?products.find(x=>x.id===id):null;const changedInvoice=!old||Math.abs(invoiceSyp-Number(old.invoicePurchaseSyp??old.purchaseSyp??0))>0.005;const invoicePurchaseSyp=changedInvoice?invoiceSyp:Number(old.invoicePurchaseSyp??old.purchaseSyp??invoiceSyp);const purchaseRateAtEntry=changedInvoice?ex:Number(old.purchaseRateAtEntry||ex);const purchaseUsd=changedInvoice?(ex>0?invoiceSyp/ex:0):Number(old.purchaseUsd||0);const currentCostSyp=ex>0?purchaseUsd*ex:0;const sale=currentCostSyp*(1+margin/100);if(old){logPriceChange(name,'تكلفة الشراء الحالية / ل.س',old.purchaseSyp,currentCostSyp);logPriceChange(name,'سعر المبيع / ل.س',old.retailSyp,sale);logPriceChange(name,'نسبة الربح %',old.profitPercent??10,margin)}else{logPriceChange(name,'سعر المبيع الأول / ل.س',0,sale)}await saveProduct({...(id?{id}:{}),name,category:$('category').value||'عام',notes:$('notes').value.trim(),invoicePurchaseSyp,purchaseRateAtEntry,purchaseBaseInitialized:true,purchaseSyp:currentCostSyp,purchaseUsd,profitPercent:margin,retailSyp:sale,retailUsd:purchaseUsd*(1+margin/100),wholesaleUsd:num('wholesaleUsd'),wholesaleSyp:ex>0?num('wholesaleUsd')*ex:0,packQty:num('packQty')});clearForm();$('formMsg').textContent='تم حفظ المادة وحساب سعر المبيع حسب نسبة الربح.'};
$('search').oninput=render;$('categoryFilter').onchange=render;$('purchaseSyp').oninput=updatePricePreviews;$('profitPercent').oninput=updatePricePreviews;$('wholesaleUsd').oninput=updatePricePreviews;
function updateRateUI(){$('activeRate').textContent=rate()>0?fmt(rate())+' ل.س':'غير محدد';$('activeType').textContent=activeType();$('rateType').value=settings.rateType;$('parallelRate').value=settings.parallelRate||'';$('officialRate').value=settings.officialRate||'';$('rateStatus').textContent='المصدر الحالي: '+activeType()+' — '+(rate()>0?fmt(rate())+' ل.س لكل دولار':'لم يتم إدخال سعر لهذا المصدر')}
$('saveRates').onclick=async()=>{settings={...settings,rateType:$('rateType').value,parallelRate:num('parallelRate'),officialRate:num('officialRate'),rateSource:'manual'};localStorage.setItem('daftar_settings',JSON.stringify(settings));await repriceProducts();updateRateUI();const mc=localStorage.getItem('daftar_metals_cache');if(mc){try{renderMetals(JSON.parse(mc),true)}catch{}}$('rateStatus').textContent='تم حفظ سعر الصرف وإعادة حساب تكلفة الشراء وسعر المبيع بالليرة السورية وفق التكلفة الثابتة بالدولار.'};
$('rateType').onchange=async()=>{settings.rateType=$('rateType').value;await repriceProducts();localStorage.setItem('daftar_settings',JSON.stringify(settings));updateRateUI();const mc=localStorage.getItem('daftar_metals_cache');if(mc){try{renderMetals(JSON.parse(mc),true)}catch{}}$('rateStatus').textContent='تم التبديل وإعادة حساب الأسعار بالليرة وفق التكلفة الثابتة بالدولار.'};
const LIRASCOPE_RATES_URL='https://lirascope.syria-cloud.sy/api/v1/rates/latest?currencies=USD,EUR,GBP,JPY,CNY,TRY,SAR,QAR,AED,KWD,BHD,OMR,JOD,EGP,CHF,CAD,DKK,SEK,NOK,AUD,RUB,IQD,BRL,DZD,LYD,MAD,MYR,NZD,SGD,TND,ZAR&lang=ar';
const CURRENCY_NAMES={USD:'الدولار الأمريكي',EUR:'اليورو',GBP:'الجنيه الإسترليني',JPY:'الين الياباني',CNY:'اليوان الصيني',TRY:'الليرة التركية',SAR:'الريال السعودي',QAR:'الريال القطري',AED:'الدرهم الإماراتي',KWD:'الدينار الكويتي',BHD:'الدينار البحريني',OMR:'الريال العُماني',JOD:'الدينار الأردني',EGP:'الجنيه المصري',CHF:'الفرنك السويسري',CAD:'الدولار الكندي',DKK:'الكرونة الدنماركية',SEK:'الكرونة السويدية',NOK:'الكرونة النرويجية',AUD:'الدولار الأسترالي',RUB:'الروبل الروسي',IQD:'الدينار العراقي',BRL:'الريال البرازيلي',DZD:'الدينار الجزائري',LYD:'الدينار الليبي',MAD:'الدرهم المغربي',MYR:'الرينغيت الماليزي',NZD:'الدولار النيوزيلندي',SGD:'الدولار السنغافوري',TND:'الدينار التونسي',ZAR:'الراند الجنوب أفريقي'};
const CURRENCY_CACHE_KEY='sharaf_lirascope_rates_v91';
async function fetchLiraScopeRates(){const response=await fetch(LIRASCOPE_RATES_URL,{cache:'no-store'});if(!response.ok)throw new Error('LiraScope HTTP '+response.status);const data=await response.json();if(!Array.isArray(data.cbsRates)||(!Array.isArray(data.marketRates)&&!Array.isArray(data.effectiveRates)))throw new Error('تنسيق بيانات العملات غير مكتمل');return data}
function currencyMid(x){const m=Number(x?.mid);if(m>0)return m;const b=Number(x?.buy),s=Number(x?.sell);return b>0&&s>0?(b+s)/2:0}
function moneyPair(x){if(!x)return '—';const b=Number(x.buy),s=Number(x.sell);if(!(b>0)&&!(s>0))return '—';const nb=b>0?b:s,ns=s>0?s:b;return `${fmt(nb,3)} / ${fmt(ns,3)} جديدة<br><small>${fmt(nb*100,0)} / ${fmt(ns*100,0)} قديمة</small>`}
function renderCurrencyRates(data,fromCache=false){const body=$('liveCurrencyRows');if(!body)return;const official=Array.isArray(data.cbsRates)?data.cbsRates:[],market=Array.isArray(data.marketRates)?data.marketRates:(data.effectiveRates||[]);const codes=[...new Set([...official,...market].map(x=>x.currency).filter(Boolean))];const ordered=Object.keys(CURRENCY_NAMES).filter(c=>codes.includes(c)).concat(codes.filter(c=>!CURRENCY_NAMES[c]));if(!ordered.length){body.innerHTML='<tr><td colspan="3">لا توجد أسعار عملات متاحة من المصدر.</td></tr>';return}body.innerHTML=ordered.map(code=>{const o=official.find(x=>x.currency===code),m=market.find(x=>x.currency===code);return `<tr><td><b>${CURRENCY_NAMES[code]||code}</b><br><small>${code}</small></td><td>${moneyPair(o)}</td><td>${moneyPair(m)}</td></tr>`}).join('');const stamps=[...official,...market].map(x=>x.timestampUtc).filter(Boolean).sort();const stamp=stamps.at(-1)||data.timestampUtc||'';const status=$('liveRatesStatus');if(status)status.textContent=(fromCache?'آخر بيانات محفوظة':'تم تحديث أسعار العملات')+(stamp?' — '+new Date(stamp).toLocaleString('ar-SY'):'')+' — الأسعار بالليرة الجديدة والقديمة. السوق الموازي مرجع عام وليس تسعيراً موثقاً لحمص حصراً.'}
function saveCurrencyCache(data){try{localStorage.setItem(CURRENCY_CACHE_KEY,JSON.stringify({data,updatedAt:new Date().toISOString()}))}catch{}}
function loadCurrencyCache(){try{const x=JSON.parse(localStorage.getItem(CURRENCY_CACHE_KEY)||'null');return x?.data||null}catch{return null}}
async function refreshRates(){const state=$('networkState');if(!navigator.onLine){state.textContent='لا يوجد اتصال بالإنترنت. سيبقى آخر سعر محفوظ مستخدماً.';const c=loadCurrencyCache();if(c)renderCurrencyRates(c,true);return}state.textContent='جارٍ جلب النشرة الرسمية وأسعار السوق…';try{const data=await fetchLiraScopeRates();saveCurrencyCache(data);renderCurrencyRates(data,false);const usdMarket=data.marketRates?.find(x=>x.currency==='USD')||data.effectiveRates?.find(x=>x.currency==='USD');const usdOfficial=data.cbsRates?.find(x=>x.currency==='USD');const parallelNew=currencyMid(usdMarket),officialNew=currencyMid(usdOfficial);if(parallelNew>0)settings.parallelRate=parallelNew*OLD_POUND_FACTOR;if(officialNew>0)settings.officialRate=officialNew*OLD_POUND_FACTOR;if(!(parallelNew>0)&&!(officialNew>0))throw new Error('لا يوجد سعر USD في النشرة أو السوق');settings.lastRateUpdate=usdMarket?.timestampUtc||usdOfficial?.timestampUtc||data.timestampUtc||new Date().toISOString();settings.rateSource='LiraScope + CBS';localStorage.setItem('daftar_settings',JSON.stringify(settings));await repriceProducts();updateRateUI();const mc=localStorage.getItem('daftar_metals_cache');if(mc){try{renderMetals(JSON.parse(mc),true)}catch{}}const stamp=new Date(settings.lastRateUpdate).toLocaleString('ar');state.textContent=`تم التحديث: ${stamp}. السوق الموازي: ${parallelNew>0?fmt(parallelNew,3)+' ل.س جديدة ('+fmt(parallelNew*100,0)+' قديمة)':'غير متاح'}؛ الرسمي: ${officialNew>0?fmt(officialNew,3)+' ل.س جديدة ('+fmt(officialNew*100,0)+' قديمة)':'غير متاح'}. سعر التطبيق الداخلي محفوظ بالليرة القديمة.`;$('rateStatus').textContent='تم جلب السعرين من LiraScope ومصرف سورية المركزي، وإعادة حساب الأسعار بالليرة القديمة.'}catch(e){const c=loadCurrencyCache();if(c)renderCurrencyRates(c,true);state.textContent='تعذر تحديث المصدر المباشر: '+e.message+'. تم الاحتفاظ بآخر سعر محفوظ دون استبداله بقيمة تقديرية.'}}
$('refreshInfo').onclick=refreshRates;
const TROY_OUNCE_GRAMS=31.1035;
function renderMetals(data,fromCache=false){
  const gold=Number(data.gold?.price),silver=Number(data.silver?.price),r=rate();
  if(!(gold>0)||!(silver>0))throw new Error('بيانات المعادن غير مكتملة');
  const g24=gold/TROY_OUNCE_GRAMS,g21=g24*21/24,g18=g24*18/24,ag=silver/TROY_OUNCE_GRAMS;
  const put=(id,value,suffix='')=>$(id).textContent=fmt(value)+suffix;
  put('gold24Usd',g24,' $');put('gold24Syp',g24*r,' ل.س');put('gold21Usd',g21,' $');put('gold21Syp',g21*r,' ل.س');put('gold18Usd',g18,' $');put('gold18Syp',g18*r,' ل.س');put('goldOzUsd',gold,' $');put('silverUsd',ag,' $');put('silverSyp',ag*r,' ل.س');put('silverOzUsd',silver,' $');
  const stamp=data.gold.updatedAt||data.silver.updatedAt||new Date().toISOString();
  $('metalsStatus').textContent=(fromCache?'آخر أسعار محفوظة':'آخر تحديث')+': '+new Date(stamp).toLocaleString('ar')+' — '+(r>0?'تم التحويل بسعر الصرف المعتمد. أدخل/حدّث سعر الصرف للحصول على قيمة محلية أدق.':'أدخل سعر الصرف لعرض المقابل بالليرة السورية.');
}
async function refreshMetals(){const status=$('metalsStatus');if(!navigator.onLine){const cached=localStorage.getItem('daftar_metals_cache');if(cached){try{renderMetals(JSON.parse(cached),true);return}catch{}}status.textContent='لا يوجد اتصال بالإنترنت ولا توجد أسعار محفوظة.';return}
 status.textContent='جارٍ جلب أسعار الذهب والفضة…';try{const [g,s]=await Promise.all([fetch('https://api.gold-api.com/price/XAU',{cache:'no-store'}),fetch('https://api.gold-api.com/price/XAG',{cache:'no-store'})]);if(!g.ok||!s.ok)throw new Error('تعذر الاتصال بمصدر الأسعار');const [gold,silver]=await Promise.all([g.json(),s.json()]);const data={gold,silver};renderMetals(data);localStorage.setItem('daftar_metals_cache',JSON.stringify(data));}catch(e){const cached=localStorage.getItem('daftar_metals_cache');if(cached){try{renderMetals(JSON.parse(cached),true);status.textContent+=' — تعذر جلب سعر جديد؛ المعروض آخر سعر محفوظ.';return}catch{}}status.textContent='تعذر جلب أسعار الذهب والفضة الآن. حاول مجدداً لاحقاً.'}}
$('refreshMetals').onclick=refreshMetals;
const NEWS_FEEDS={
 syria:'(سوريا OR دمشق OR حلب OR حمص) (site:sana.sy OR site:enabbaladi.net OR site:almodon.com OR site:alaraby.co.uk) when:2d',
 arab:'(أخبار الوطن العربي OR الشرق الأوسط) (site:aljazeera.net OR site:alarabiya.net OR site:skynewsarabia.com OR site:asharq.com) when:2d',
 world:'(أخبار العالم) (site:bbc.com/arabic OR site:reuters.com OR site:dw.com OR site:france24.com/ar) when:2d',
 tech:'(التكنولوجيا OR الذكاء الاصطناعي) (site:techcrunch.com OR site:theverge.com OR site:technologyreview.com OR site:bbc.com/arabic) when:2d',
 sports:'(أخبار الرياضة OR كرة القدم) (site:beinsports.com OR site:fifa.com OR site:uefa.com OR site:kooora.com) when:2d',
 aljazeera:'(أخبار OR عاجل OR سياسة OR اقتصاد) site:aljazeera.net when:2d',
 cnn_ar:'(أخبار OR عاجل OR سياسة OR اقتصاد) site:arabic.cnn.com when:2d',
 alarabiya:'(أخبار OR عاجل OR سياسة OR اقتصاد) site:alarabiya.net when:2d',
 alhadath:'(أخبار OR عاجل OR سياسة OR اقتصاد) site:alhadath.net when:2d',
 france24:'(أخبار OR عاجل OR سياسة OR اقتصاد) site:france24.com/ar when:2d',
 bbc_en:'(world news OR breaking news OR politics OR business) (site:bbc.com/news OR site:bbc.co.uk/news) when:2d',
 dw:'(أخبار OR سياسة OR اقتصاد) (site:dw.com/ar OR site:dw.com) when:2d',
 almayadeen:'(أخبار OR عاجل OR سياسة OR اقتصاد) site:almayadeen.net when:2d',
 rt_ar:'(أخبار OR عاجل OR سياسة OR اقتصاد OR روسيا) site:arabic.rt.com when:2d',
 trt_ar:'(أخبار OR عاجل OR سياسة OR اقتصاد OR تركيا) site:trt.net.tr/ar when:2d',
 turkey_today:'(أخبار OR عاجل OR سياسة OR اقتصاد OR تركيا) site:turkeytodey.com when:2d',
 cnbc_global:'(global economy OR world markets OR business OR finance OR stocks OR energy) site:cnbc.com when:2d'
};
NEWS_FEEDS.all='(أخبار سوريا OR أخبار العالم OR أخبار عربية OR اقتصاد OR سياسة OR world news) (site:aljazeera.net OR site:arabic.cnn.com OR site:alarabiya.net OR site:alhadath.net OR site:bbc.com/arabic OR site:bbc.com/news OR site:france24.com/ar OR site:dw.com/ar OR site:dw.com OR site:almayadeen.net OR site:sana.sy OR site:enabbaladi.net OR site:almodon.com OR site:arabic.rt.com OR site:trt.net.tr/ar OR site:turkeytodey.com OR site:cnbc.com) when:2d';
let activeNews='syria';
function newsRssUrl(key){const q=NEWS_FEEDS[key],english=key==='bbc_en';return 'https://news.google.com/rss/search?q='+encodeURIComponent(q)+(english?'&hl=en&gl=GB&ceid=GB:en':'&hl=ar&gl=SA&ceid=SA:ar')}
function cleanNewsText(value){const d=document.createElement('div');d.innerHTML=String(value||'');return (d.textContent||d.innerText||'').replace(/\s+/g,' ').trim().slice(0,360)}
function parseNewsXml(xml){const doc=new DOMParser().parseFromString(xml,'text/xml');if(doc.querySelector('parsererror'))throw Error('صيغة موجز الأخبار غير صالحة');return [...doc.querySelectorAll('item')].map(n=>({title:n.querySelector('title')?.textContent||'',link:n.querySelector('link')?.textContent||'',description:n.querySelector('description')?.textContent||'',pubDate:n.querySelector('pubDate')?.textContent||'',author:n.querySelector('source')?.textContent||'مصدر إخباري'})).filter(x=>x.title&&x.link)}
async function fetchNewsItems(key){
 const queries=[newsRssUrl(key),newsRssUrl(key).replace('when:2d','when:7d')];
 const proxies=[
  u=>'https://api.allorigins.win/raw?url='+encodeURIComponent(u),
  u=>'https://corsproxy.io/?url='+encodeURIComponent(u)
 ];
 let lastError=null;
 for(const rss of queries){
  const encoded=encodeURIComponent(rss);
  for(const proxy of proxies){
   try{const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);let response;try{response=await fetch(proxy(rss),{cache:'no-store',signal:controller.signal})}finally{clearTimeout(timer)}if(!response.ok)throw Error('تعذر الاتصال بخدمة موجز الأخبار');const items=parseNewsXml(await response.text());if(items.length)return items}catch(e){lastError=e}
  }
  try{const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);let response;try{response=await fetch('https://api.rss2json.com/v1/api.json?rss_url='+encoded,{cache:'no-store',signal:controller.signal})}finally{clearTimeout(timer)}if(!response.ok)throw Error('RSS2JSON HTTP '+response.status);const j=await response.json();if(j.status==='ok'&&Array.isArray(j.items)&&j.items.length)return j.items.map(x=>({...x,author:x.author||x.source||'مصدر إخباري'}));throw Error('لم يعُد محول الأخبار عناوين صالحة')}catch(e){lastError=e}
 }
 throw lastError||Error('لم تصل أخبار من المصادر');
}
function renderNews(items){const list=$('newsList');if(!items?.length){list.innerHTML='<div class="news-item">لا توجد أخبار متاحة حالياً لهذا القسم.</div>';return}list.innerHTML=items.slice(0,18).map(item=>{const title=cleanNewsText(item.title)||'خبر';const desc=cleanNewsText(item.description||item.content);const source=cleanNewsText(item.author||'مصدر الخبر');const date=item.pubDate?new Date(item.pubDate).toLocaleString('ar',{dateStyle:'medium',timeStyle:'short'}):'';const url=/^https?:\/\//i.test(item.link||'')?item.link:'#';return `<article class="news-item"><div class="news-meta"><span>${esc(source)}</span>${date?'<span>• '+esc(date)+'</span>':''}</div><h3>${esc(title)}</h3>${desc?'<p>'+esc(desc)+'</p>':''}<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">قراءة الخبر من المصدر ↗</a></article>`}).join('')}
async function refreshNews(){const status=$('newsStatus'),key=activeNews;status.textContent='جارٍ جلب الأخبار من المصادر…';$('newsList').innerHTML='';try{if(!navigator.onLine)throw Error('لا يوجد اتصال بالإنترنت');const items=await fetchNewsItems(key);localStorage.setItem('daftar_news_'+key,JSON.stringify({items,updatedAt:new Date().toISOString()}));renderNews(items);status.textContent='تم التحديث: '+new Date().toLocaleString('ar')+' — '+items.length+' عنواناً'}catch(e){const cached=localStorage.getItem('daftar_news_'+key);if(cached){try{const old=JSON.parse(cached);renderNews(old.items||[]);status.textContent='تعذر الاتصال بالمصادر الآن. هذه آخر عناوين محفوظة بتاريخ '+new Date(old.updatedAt).toLocaleString('ar');return}catch{}}status.textContent='تعذر جلب الأخبار من المصادر البديلة. تحقق من الاتصال وحاول لاحقاً.'}}

// Home news carousel: refresh from the selected source set and rotate every 4 seconds.
let dashboardNewsItems=[],dashboardNewsIndex=0,dashboardNewsTimer=null,dashboardNewsPaused=false;
function dashboardNewsRender(){
 const title=$('dashboardNewsTitle'),summary=$('dashboardNewsSummary'),source=$('dashboardNewsSource'),link=$('dashboardNewsStory'),counter=$('dashboardNewsCounter'),dots=$('dashboardNewsDots');
 if(!dashboardNewsItems.length){title.textContent='لا توجد أخبار متاحة حالياً';summary.textContent='تحقق من اتصال الإنترنت أو افتح مركز الأخبار للتحديث.';source.textContent='شرف للأخبار';link.href='#news';counter.textContent='بانتظار الأخبار';dots.innerHTML='';return}
 const item=dashboardNewsItems[dashboardNewsIndex],cleanTitle=cleanNewsText(item.title)||'خبر جديد',cleanDesc=cleanNewsText(item.description||item.content)||'اضغط لقراءة تفاصيل الخبر من المصدر الأصلي.';
 title.textContent=cleanTitle;summary.textContent=cleanDesc;source.textContent='المصدر: '+cleanNewsText(item.author||item.source||'مصدر إخباري');
 link.href=/^https?:\/\//i.test(item.link||'')?item.link:'#news';
 counter.textContent=(dashboardNewsIndex+1)+' / '+dashboardNewsItems.length;
 dots.innerHTML=dashboardNewsItems.slice(0,9).map((_,i)=>'<button type="button" class="'+(i===dashboardNewsIndex?'active':'')+'" data-dash-dot="'+i+'" aria-label="الانتقال إلى الخبر '+(i+1)+'"></button>').join('');
 dots.querySelectorAll('[data-dash-dot]').forEach(b=>b.addEventListener('click',()=>{dashboardNewsIndex=Number(b.dataset.dashDot);dashboardNewsRender();}));
}
function dashboardNewsStep(delta){if(!dashboardNewsItems.length)return;dashboardNewsIndex=(dashboardNewsIndex+delta+dashboardNewsItems.length)%dashboardNewsItems.length;dashboardNewsRender()}
function startDashboardNewsRotation(){
 if(dashboardNewsTimer)clearInterval(dashboardNewsTimer);
 dashboardNewsTimer=setInterval(()=>{if(!dashboardNewsPaused&&document.visibilityState==='visible')dashboardNewsStep(1)},4000);
}
async function loadDashboardNews(){
 const panel=$('dashboardNewsPanel');if(!panel)return;
 const cached=localStorage.getItem('daftar_dashboard_news_v92');
 if(cached){try{dashboardNewsItems=JSON.parse(cached);dashboardNewsRender()}catch{}}
 if(!navigator.onLine){dashboardNewsRender();startDashboardNewsRotation();return}
 try{
  panel.classList.add('is-loading');
  const fresh=await fetchNewsItems('all');
  const seen=new Set();dashboardNewsItems=fresh.filter(x=>{const k=(x.link||x.title||'').trim();if(!k||seen.has(k))return false;seen.add(k);return true}).slice(0,18);
  dashboardNewsIndex=0;localStorage.setItem('daftar_dashboard_news_v92',JSON.stringify(dashboardNewsItems));dashboardNewsRender();
 }catch(e){if(!dashboardNewsItems.length){const fallback=localStorage.getItem('daftar_news_'+activeNews);if(fallback){try{dashboardNewsItems=JSON.parse(fallback).items||[];dashboardNewsRender()}catch{}}}}
 finally{panel.classList.remove('is-loading');startDashboardNewsRotation()}
}
$('dashboardNewsPrev').onclick=()=>dashboardNewsStep(-1);
$('dashboardNewsNext').onclick=()=>dashboardNewsStep(1);
const dashboardNewsPanel=$('dashboardNewsPanel');
let dashboardNewsResumeTimer=null;
function pauseDashboardNewsForReading(ms=12000){
 dashboardNewsPaused=true;
 if(dashboardNewsResumeTimer)clearTimeout(dashboardNewsResumeTimer);
 dashboardNewsResumeTimer=setTimeout(()=>{dashboardNewsPaused=false;dashboardNewsResumeTimer=null},ms);
}
dashboardNewsPanel.addEventListener('pointerenter',()=>{dashboardNewsPaused=true;if(dashboardNewsResumeTimer){clearTimeout(dashboardNewsResumeTimer);dashboardNewsResumeTimer=null}});
dashboardNewsPanel.addEventListener('pointerleave',()=>{if(!dashboardNewsResumeTimer)dashboardNewsPaused=false});
dashboardNewsPanel.addEventListener('pointerdown',()=>{dashboardNewsPaused=true;if(dashboardNewsResumeTimer){clearTimeout(dashboardNewsResumeTimer);dashboardNewsResumeTimer=null}});
dashboardNewsPanel.addEventListener('pointerup',()=>pauseDashboardNewsForReading(12000));
dashboardNewsPanel.addEventListener('pointercancel',()=>pauseDashboardNewsForReading(3000));
dashboardNewsPanel.addEventListener('focusin',()=>{dashboardNewsPaused=true;if(dashboardNewsResumeTimer){clearTimeout(dashboardNewsResumeTimer);dashboardNewsResumeTimer=null}});
dashboardNewsPanel.addEventListener('focusout',()=>pauseDashboardNewsForReading(8000));
const dashboardNewsStory=$('dashboardNewsStory');
dashboardNewsStory.addEventListener('click',()=>pauseDashboardNewsForReading(15000));
dashboardNewsStory.addEventListener('contextmenu',event=>{event.preventDefault();pauseDashboardNewsForReading(15000)});
loadDashboardNews();

document.querySelectorAll('[data-news]').forEach(b=>b.onclick=()=>{activeNews=b.dataset.news;document.querySelectorAll('[data-news]').forEach(x=>x.classList.toggle('active',x===b));refreshNews()});
$('refreshNews').onclick=refreshNews;

// Daily football fixtures from ESPN. All dates and kickoff times are Syria local time.
const MATCH_LEAGUES=[
 {id:'eng.1',name:'الدوري الإنجليزي الممتاز'},
 {id:'esp.1',name:'الدوري الإسباني'},
 {id:'esp.copa_del_rey',name:'كأس ملك إسبانيا'},
 {id:'ger.1',name:'الدوري الألماني'},
 {id:'ita.1',name:'الدوري الإيطالي'},
 {id:'fra.1',name:'الدوري الفرنسي'},
 {id:'uefa.champions',name:'دوري أبطال أوروبا'},
 {id:'uefa.nations',name:'دوري الأمم الأوروبية'}
];
let activeLeague='all',matchesRefreshTimer=null;
function syriaDateInput(date=new Date()){const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Damascus',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date),v=k=>p.find(x=>x.type===k)?.value;return `${v('year')}-${v('month')}-${v('day')}`}
function syriaDateStamp(date){return date.replaceAll('-','')}
function shiftIsoDate(date,days){const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10)}
function fmtKickoff(date){return new Intl.DateTimeFormat('ar-SY',{timeZone:'Asia/Damascus',hour:'2-digit',minute:'2-digit',hour12:true}).format(new Date(date))}
function fmtSyriaDate(date){return new Intl.DateTimeFormat('ar-SY',{timeZone:'Asia/Damascus',day:'numeric',month:'long'}).format(new Date(date))}
function matchState(g){const t=g.status?.type||{},state=t.state;if(state==='in')return '🔴 مباشرة الآن'+(g.status?.displayClock?' — '+g.status.displayClock:'');if(state==='post')return 'انتهت المباراة'+(t.shortDetail&& !/^(Final|FT)$/i.test(t.shortDetail)?' — '+t.shortDetail:'');if(t.name?.includes('POSTPONED')||t.description?.includes('Postponed'))return 'مؤجلة';if(t.name?.includes('CANCELED')||t.description?.includes('Canceled'))return 'أُلغيت';return 'لم تبدأ بعد'}
const TEAM_COUNTRY_FLAGS=[[/England|London|Manchester|Liverpool|Birmingham|Newcastle|Brighton|Leeds|Nottingham|Wolverhampton|West Ham|Tottenham|Chelsea|Arsenal/i,'🏴󠁧󠁢󠁥󠁮󠁧󠁿','إنجلترا'],[/Spain|Madrid|Barcelona|Sevilla|Valencia|Girona|Bilbao|Villarreal/i,'🇪🇸','إسبانيا'],[/Germany|Munich|Dortmund|Leverkusen|Leipzig|Frankfurt|Stuttgart|Freiburg/i,'🇩🇪','ألمانيا'],[/Italy|Milan|Roma|Naples|Turin|Florence|Bologna|Bergamo/i,'🇮🇹','إيطاليا'],[/France|Paris|Marseille|Lyon|Monaco|Lille|Nice|Lens/i,'🇫🇷','فرنسا'],[/Netherlands|Amsterdam|Eindhoven|Rotterdam/i,'🇳🇱','هولندا'],[/Portugal|Lisbon|Porto|Braga/i,'🇵🇹','البرتغال'],[/Turkey|Istanbul/i,'🇹🇷','تركيا'],[/Scotland|Glasgow|Edinburgh/i,'🏴','اسكتلندا']];
function teamCountry(team,leagueId){const loc=team?.location||team?.name||'';for(const [rx,flag,name] of TEAM_COUNTRY_FLAGS)if(rx.test(loc))return {flag,name};const fallback={'eng.1':['🏴󠁧󠁢󠁥󠁮󠁧󠁿','إنجلترا'],'esp.1':['🇪🇸','إسبانيا'],'esp.copa_del_rey':['🇪🇸','إسبانيا'],'ger.1':['🇩🇪','ألمانيا'],'ita.1':['🇮🇹','إيطاليا'],'fra.1':['🇫🇷','فرنسا']}[leagueId];return fallback?{flag:fallback[0],name:fallback[1]}:{flag:'🌍',name:'غير محدد'};}
function teamMarkup(team,name,leagueId){const country=teamCountry(team,leagueId),logo=team?.logos?.[0]?.href||team?.logo||'';return `<div class="match-team"><button class="team-profile-trigger" type="button" data-team-id="${esc(team?.id||'')}" data-league-id="${esc(leagueId||'')}" data-team-name="${esc(name)}" data-team-location="${esc(team?.location||'')}" data-team-flag="${esc(country.flag)}" data-team-country="${esc(country.name)}">${logo?`<img class="team-crest" src="${esc(logo)}" alt="شعار ${esc(name)}" loading="lazy" onerror="this.style.display='none'">`:''}<span class="team-country" title="${esc(country.name)}">${country.flag}</span><strong>${esc(name)}</strong><small>اضغط لنبذة الفريق</small></button><div class="team-profile hidden" aria-live="polite"></div></div>`}
const MATCH_FAVORITES_KEY='sharafV105MatchFavorites';function getMatchFavorites(){try{return JSON.parse(localStorage.getItem(MATCH_FAVORITES_KEY)||'[]').map(String)}catch{return []}}function toggleMatchFavorite(id){const a=getMatchFavorites(),v=String(id);localStorage.setItem(MATCH_FAVORITES_KEY,JSON.stringify(a.includes(v)?a.filter(x=>x!==v):[...a,v]));}
function renderMatches(games){const list=$('matchList');if(!games.length){list.innerHTML='<div class="news-item">لا توجد مباريات مسجلة لهذه البطولة في التاريخ المحدد بتوقيت سوريا.</div>';return}list.innerHTML=games.sort((a,b)=>new Date(a.date)-new Date(b.date)).map(g=>{const t=g.status?.type||{},state=matchState(g),live=t.state==='in',hasScore=g.homeScore!==null&&g.homeScore!==undefined&&g.awayScore!==null&&g.awayScore!==undefined,score=hasScore?`<b>${esc(g.homeScore)} - ${esc(g.awayScore)}</b>`:'<b>—</b>';return `<article class="news-item match-card" data-match-id="${esc(g.id||'')}" style="${live?'border:2px solid #d92d20':''}"><div class="news-meta"><span>${esc(g.league)}</span><span>${esc(fmtSyriaDate(g.date))} • ${esc(fmtKickoff(g.date))} بتوقيت سوريا</span></div><div class="match-versus">${teamMarkup(g.homeTeam,g.home,g.leagueId)}<span class="match-score">${score}</span>${teamMarkup(g.awayTeam,g.away,g.leagueId)}</div><p class="match-state" style="color:${live?'#d92d20':'var(--muted)'}">${esc(state)}</p>${g.venue?`<p class="hint">📍 ${esc(g.venue)}</p>`:''}<div class="row"><button class="secondary match-reminder-btn" type="button" data-fav-match="${esc(g.id||'')}">${getMatchFavorites().includes(String(g.id))?'★ ضمن المفضلة':'☆ أضف للمفضلة'}</button><button class="secondary match-reminder-btn" type="button" data-remind-match="${esc(g.id||'')}" data-kickoff="${esc(g.date)}" data-home="${esc(g.home)}" data-away="${esc(g.away)}">🔔 ذكّرني قبل المباراة</button><a class="secondary match-reminder-btn" href="https://www.espn.com/soccer/" target="_blank" rel="noopener noreferrer">تفاصيل ونتائج ESPN ↗</a></div><details class="match-broadcasts"><summary>📺 القنوات وطرق المشاهدة الرسمية</summary><div class="match-broadcast-links"><a href="https://www.bein.com/" target="_blank" rel="noopener noreferrer">beIN SPORTS</a><a href="https://www.tod.tv/" target="_blank" rel="noopener noreferrer">TOD</a><a href="https://ssc.tv/" target="_blank" rel="noopener noreferrer">SSC</a><a href="https://www.dazn.com/" target="_blank" rel="noopener noreferrer">DAZN</a><a href="https://www.skysports.com/" target="_blank" rel="noopener noreferrer">Sky Sports</a><a href="https://www.tntsports.co.uk/" target="_blank" rel="noopener noreferrer">TNT Sports</a></div><div class="match-satellite-guide"><strong>🛰️ الأقمار الصناعية ومناطق البث</strong><ul>
<li><b>beIN SPORTS:</b> نايل سات 7° غرباً، وسهيل سات 25.5° شرقاً بحسب الباقة والمنطقة.</li>
<li><b>TOD:</b> خدمة بث عبر الإنترنت؛ لا تحتاج إلى طبق أو قمر صناعي.</li>
<li><b>SSC:</b> عبر خدماتها الرقمية، وقد تتوفر قنواتها الفضائية عبر عربسات/بدر 26° شرقاً حسب الباقة والمنطقة.</li>
<li><b>DAZN:</b> خدمة بث عبر الإنترنت في معظم الأسواق؛ لا يوجد قمر فضائي موحد.</li>
<li><b>Sky Sports:</b> عبر أسترا 28.2° شرقاً في المملكة المتحدة، إضافة إلى خدمات البث.</li>
<li><b>TNT Sports:</b> عبر خدمات البث ومزودي التلفزيون في المملكة المتحدة؛ قد تتغير طريقة الاستقبال حسب المزود.</li>
</ul></div><p class="match-broadcast-note">هذه معلومات إرشادية عن منصات التوزيع وليست تأكيداً لتوفر كل قناة في كل بلد. تحقق من اسم القناة والباقة والتردد الحالي لدى الناقل قبل ضبط جهاز الاستقبال؛ فالترددات وحقوق النقل تتغير.</p></details></article>`}).join('')}
async function loadTeamProfile(button){
 const box=button.parentElement.querySelector('.team-profile');if(!box)return;
 if(!box.classList.contains('hidden')){box.classList.add('hidden');return}
 box.classList.remove('hidden');if(box.dataset.loaded==='1')return;
 const name=button.dataset.teamName||'الفريق',location=button.dataset.teamLocation||'',country=button.dataset.teamCountry||'غير محدد',flag=button.dataset.teamFlag||'🌍',id=button.dataset.teamId,league=button.dataset.leagueId;
 box.innerHTML='<span class="hint">جارٍ تحميل نبذة الفريق من مصدر المباريات…</span>';
 const escText=v=>esc(String(v||''));let t=null,sourceUrl='https://www.espn.com/soccer/';
 if(id&&league){
  const url=`https://site.api.espn.com/apis/site/v2/sports/soccer/${encodeURIComponent(league)}/teams/${encodeURIComponent(id)}`;
  try{const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9000);try{const r=await fetch(url,{cache:'no-store',signal:controller.signal});if(r.ok){const j=await r.json();t=j.team||j;if(t&&typeof t==='object')sourceUrl=`https://www.espn.com/soccer/team/_/id/${encodeURIComponent(id)}`}}finally{clearTimeout(timer)}}catch(err){console.warn('Team profile source unavailable',err)}
 }
 const venue=t?.franchise?.venue||t?.venue||{};
 const city=t?.location||location;
 const fullName=t?.displayName||t?.name||name;
 const nickname=t?.nickname||t?.shortDisplayName||'';
 const abbreviation=t?.abbreviation||'';
 const founded=t?.founded||t?.established||t?.yearFounded||'';
 const website=(t?.links||[]).find(x=>/official|team/i.test((x?.text||'')+' '+(x?.rel||[]).join(' ')))?.href;
 const rows=[];
 if(city)rows.push(`<div><b>المدينة / المقر:</b> ${escText(city)}</div>`);
 if(country)rows.push(`<div><b>الدولة:</b> ${flag} ${escText(country)}</div>`);
 if(venue?.fullName||venue?.name)rows.push(`<div><b>الملعب:</b> ${escText(venue.fullName||venue.name)}</div>`);
 if(venue?.address?.city||venue?.city)rows.push(`<div><b>موقع الملعب:</b> ${escText(venue.address?.city||venue.city)}</div>`);
 if(founded)rows.push(`<div><b>سنة التأسيس:</b> ${escText(founded)}</div>`);
 if(nickname&&nickname!==name)rows.push(`<div><b>الاسم المختصر:</b> ${escText(nickname)}</div>`);
 if(abbreviation)rows.push(`<div><b>الرمز:</b> ${escText(abbreviation)}</div>`);
 const summary=t?.description||t?.note||t?.standingSummary||'';
 if(summary)rows.push(`<div><b>نبذة:</b> ${escText(summary)}</div>`);
 const sourceLink=`<a href="${escText(website||sourceUrl)}" target="_blank" rel="noopener noreferrer">مصدر معلومات الفريق – ESPN</a>`;
 box.innerHTML=`<div class="team-profile-content"><strong>${flag} ${escText(fullName)}</strong><div class="team-profile-facts">${rows.length?rows.join(''):`<div>لم تتوفر تفاصيل إضافية لهذا الفريق من المصدر حالياً.</div>`}</div><p class="hint" style="margin:7px 0 0">${sourceLink}</p><p class="hint" style="margin:3px 0 0">تُعرض فقط البيانات التي وفرها المصدر؛ وقد تختلف التفاصيل المتاحة من فريق لآخر.</p></div>`;
 box.dataset.loaded='1';
}
$('matchList').addEventListener('click',e=>{const b=e.target.closest('.team-profile-trigger');if(b)loadTeamProfile(b)});
async function fetchLeagueDay(league,date){const url=`https://site.api.espn.com/apis/site/v2/sports/soccer/${league.id}/scoreboard?dates=${syriaDateStamp(date)}`;const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),14000);try{const r=await fetch(url,{cache:'no-store',signal:controller.signal});if(!r.ok)throw Error(league.id+' HTTP '+r.status);const j=await r.json();return (j.events||[]).map(e=>{const c=e.competitions?.[0]||{},home=c.competitors?.find(t=>t.homeAway==='home'),away=c.competitors?.find(t=>t.homeAway==='away');return {id:e.id,league:league.name,leagueId:league.id,date:e.date,home:home?.team?.displayName||'الفريق الأول',away:away?.team?.displayName||'الفريق الثاني',homeTeam:home?.team||{},awayTeam:away?.team||{},homeScore:home?.score??null,awayScore:away?.score??null,status:e.status,venue:c.venue?.fullName}})}finally{clearTimeout(timer)}}
async function matchJobsWithLimit(jobs,limit=8){const out=new Array(jobs.length);let cursor=0;const workers=Array.from({length:Math.min(limit,jobs.length)},async()=>{while(true){const i=cursor++;if(i>=jobs.length)return;try{out[i]={status:'fulfilled',value:await jobs[i]()}}catch(reason){out[i]={status:'rejected',reason}}}});await Promise.all(workers);return out;}
async function refreshMatches(){const status=$('matchStatus'),date=$('matchDate').value||syriaDateInput(),statusDate=date;status.textContent='جارٍ تحميل المباريات والنتائج…';$('matchList').innerHTML='';const leagues=(activeLeague==='all'||activeLeague==='favorites')?MATCH_LEAGUES:MATCH_LEAGUES.filter(x=>x.id===activeLeague);try{if(!navigator.onLine)throw Error('لا يوجد اتصال بالإنترنت');const span=Math.max(1,Math.min(7,Number($('matchDays')?.value||7)));const adjacent=Array.from({length:span},(_,i)=>shiftIsoDate(date,i));const jobs=leagues.flatMap(l=>adjacent.map(d=>()=>fetchLeagueDay(l,d)));const results=await matchJobsWithLimit(jobs,8);const games=results.filter(x=>x.status==='fulfilled').flatMap(x=>x.value);const endDate=shiftIsoDate(date,span-1);let unique=[...new Map(games.filter(g=>{const gd=syriaDateInput(new Date(g.date));return gd>=statusDate&&gd<=endDate}).map(g=>[g.id||g.league+g.date+g.home+g.away,g])).values()];if(activeLeague==='favorites')unique=unique.filter(g=>getMatchFavorites().includes(String(g.id)));const failed=results.filter(x=>x.status==='rejected').length;if(!results.some(x=>x.status==='fulfilled'))throw Error('تعذر الاتصال بمصدر المباريات');localStorage.setItem('daftar_matches_'+date,JSON.stringify({games:unique,updatedAt:new Date().toISOString()}));renderMatches(unique);status.textContent='آخر تحديث: '+new Date().toLocaleString('ar',{timeZone:'Asia/Damascus'})+' بتوقيت سوريا — '+unique.length+' مباراة'+(failed?' — تعذر تحميل بعض البطولات':'')+(unique.length?'':' — لا توجد مباريات في هذا اليوم ضمن البطولات المختارة.')}catch(e){const cached=localStorage.getItem('daftar_matches_'+date);if(cached){try{const old=JSON.parse(cached),games=(old.games||[]).filter(g=>activeLeague==='all'||MATCH_LEAGUES.find(l=>l.id===activeLeague)?.name===g.league);renderMatches(games);status.textContent='تعذر جلب بيانات جديدة. المعروض آخر جدول محفوظ بتاريخ '+new Date(old.updatedAt).toLocaleString('ar',{timeZone:'Asia/Damascus'})+' بتوقيت سوريا؛ قد لا تعكس الحالة المباشرة الآن.';return}catch{}}status.textContent='تعذر تحميل المباريات حالياً. تحقق من الإنترنت وحاول مجدداً.'}}
function startLiveMatchRefresh(){if(matchesRefreshTimer)clearInterval(matchesRefreshTimer);matchesRefreshTimer=setInterval(()=>{if($('matches')?.classList.contains('active'))refreshMatches()},60000)}
document.querySelectorAll('[data-league]').forEach(b=>b.onclick=()=>{activeLeague=b.dataset.league;document.querySelectorAll('[data-league]').forEach(x=>x.classList.toggle('active',x===b));refreshMatches()});$('matchList').addEventListener('click',e=>{const b=e.target.closest('[data-fav-match]');if(!b)return;toggleMatchFavorite(b.dataset.favMatch);b.textContent=getMatchFavorites().includes(String(b.dataset.favMatch))?'★ ضمن المفضلة':'☆ أضف للمفضلة';});
$('refreshMatches').onclick=refreshMatches;$('matchDate').value=syriaDateInput();$('matchDate').onchange=refreshMatches;startLiveMatchRefresh();

// Match reminders: browser notifications are scheduled locally while the page remains open.
const MATCH_REMINDERS_KEY='sharafV105MatchReminders';let matchReminderTimers=[];
function getMatchReminders(){try{return JSON.parse(localStorage.getItem(MATCH_REMINDERS_KEY)||'[]')}catch{return []}}
function scheduleMatchReminders(){matchReminderTimers.forEach(clearTimeout);matchReminderTimers=[];const now=Date.now();getMatchReminders().forEach(item=>{const delay=new Date(item.fireAt).getTime()-now;if(delay>0&&delay<2147480000){const timer=setTimeout(()=>{if('Notification'in window&&Notification.permission==='granted'){const opts={body:`${item.home} × ${item.away} — تبدأ المباراة الآن تقريباً`,icon:'./icon-sharaf-192.png'};if('serviceWorker'in navigator)navigator.serviceWorker.ready.then(reg=>reg.showNotification('تذكير مباراة شرف',opts)).catch(()=>new Notification('تذكير مباراة شرف',opts));else new Notification('تذكير مباراة شرف',opts);}},delay);matchReminderTimers.push(timer)}})}
$('enableMatchNotifications')?.addEventListener('click',async()=>{if(!('Notification'in window)){alert('المتصفح لا يدعم إشعارات الويب.');return}const permission=await Notification.requestPermission();$('matchStatus').textContent=permission==='granted'?'تم تفعيل إشعارات المباريات على هذا الجهاز.':'لم يتم منح إذن الإشعارات.';});
$('matchList')?.addEventListener('click',async e=>{const b=e.target.closest('[data-remind-match]');if(!b)return;const kickoff=new Date(b.dataset.kickoff).getTime(),lead=Number($('matchReminderLead')?.value||10),fireAt=kickoff-lead*60000;if(fireAt<=Date.now()){alert('موعد هذه المباراة قريب جداً أو بدأ بالفعل؛ لا يمكن ضبط تذكير قبل بدايتها.');return}if(!('Notification'in window)){alert('المتصفح لا يدعم الإشعارات.');return}if(Notification.permission!=='granted'){const permission=await Notification.requestPermission();if(permission!=='granted'){alert('يرجى السماح بالإشعارات من إعدادات المتصفح.');return}}const item={id:b.dataset.remindMatch,home:b.dataset.home,away:b.dataset.away,kickoff:new Date(kickoff).toISOString(),fireAt:new Date(fireAt).toISOString(),lead};const all=getMatchReminders().filter(x=>x.id!==item.id);all.push(item);localStorage.setItem(MATCH_REMINDERS_KEY,JSON.stringify(all));scheduleMatchReminders();b.textContent=`✓ تم ضبط التذكير قبل ${lead} دقيقة`;});
scheduleMatchReminders();
function renderMatchQuickDays(){const box=$('matchQuickDays');if(!box)return;const start=$('matchDate').value||syriaDateInput();box.innerHTML=Array.from({length:7},(_,i)=>{const d=shiftIsoDate(start,i),label=i===0?'اليوم':new Intl.DateTimeFormat('ar-SY',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'));return `<button type="button" data-match-day="${d}" class="${i===0?'active':''}">${label}</button>`}).join('')}
$('matchQuickDays')?.addEventListener('click',e=>{const b=e.target.closest('[data-match-day]');if(!b)return;$('matchDate').value=b.dataset.matchDay;renderMatchQuickDays();refreshMatches()});$('matchDate')?.addEventListener('change',renderMatchQuickDays);$('matchDays')?.addEventListener('change',refreshMatches);renderMatchQuickDays();
// Cinema library: TVmaze for TV titles/people and Wikidata for films and people.
let cinemaType='movie',cinemaLastResults=[];const CINEMA_FAV_KEY='sharafV105CinemaFavorites';
function cinemaFavs(){try{return JSON.parse(localStorage.getItem(CINEMA_FAV_KEY)||'[]')}catch{return []}}
function cinemaIsFav(id){return cinemaFavs().some(x=>x.id===id)}
function cinemaToggleFav(item){let a=cinemaFavs();if(a.some(x=>x.id===item.id))a=a.filter(x=>x.id!==item.id);else a.unshift(item);localStorage.setItem(CINEMA_FAV_KEY,JSON.stringify(a.slice(0,500)));}
function cinemaCard(item){const fav=cinemaIsFav(item.id),poster=item.image||'';return `<article class="cinema-card">${poster?`<img class="cinema-card-poster" src="${esc(poster)}" alt="ملصق ${esc(item.title)}" loading="lazy" onerror="this.style.display='none'">`:`<div class="cinema-card-poster" role="img" aria-label="لا تتوفر صورة">🎬</div>`}<div class="cinema-card-body"><h3>${esc(item.title)}</h3><p>${esc([item.year,item.typeLabel,item.country].filter(Boolean).join(' • '))}</p><p>${esc(item.genres||item.description||'لا تتوفر نبذة مختصرة')}</p><div class="cinema-card-actions"><button type="button" data-cinema-open="${esc(item.id)}">التفاصيل</button><button type="button" class="secondary cinema-favorite ${fav?'active':''}" data-cinema-fav="${esc(item.id)}">${fav?'★':'☆'}</button></div></div></article>`}
function renderCinema(items){cinemaLastResults=items;$('cinemaResults').innerHTML=items.length?items.map(cinemaCard).join(''):'<div class="news-item">لم نعثر على نتائج مطابقة. جرّب اسماً آخر أو بالإنجليزية.</div>';}
async function cinemaFetchMovies(){
 const year=$('cinemaYear').value,genre=$('cinemaGenre').value;
 const minYear=year?Number(year):new Date().getFullYear()-2;
 const genreFilter=genre?`?item wdt:P136/wdt:P279* ?genre . ?genre rdfs:label ?genreLabel . FILTER(LANG(?genreLabel)="en") FILTER(CONTAINS(LCASE(?genreLabel), "${genre.toLowerCase().replace(/[^a-z-]/g,'')}"))`:'';
 const query=`SELECT DISTINCT ?item ?itemLabel ?date ?image ?description WHERE {
 ?item wdt:P31/wdt:P279* wd:Q11424; wdt:P577 ?date .
 FILTER(YEAR(?date) >= ${minYear} && YEAR(?date) <= ${new Date().getFullYear()+1})
 OPTIONAL { ?item wdt:P18 ?image . }
 OPTIONAL { ?item schema:description ?description . FILTER(LANG(?description)="en") }
 ${genreFilter}
 SERVICE wikibase:label { bd:serviceParam wikibase:language "ar,en". }
} ORDER BY DESC(?date) LIMIT 60`;
 const url='https://query.wikidata.org/sparql?format=json&query='+encodeURIComponent(query);
 const r=await fetch(url,{headers:{Accept:'application/sparql-results+json'},cache:'no-store'});if(!r.ok)throw Error('Wikidata SPARQL');
 const j=await r.json();return (j.results?.bindings||[]).map((b,i)=>({id:'wd-'+b.item.value.split('/').pop(),title:b.itemLabel?.value||'فيلم',year:(b.date?.value||'').slice(0,4),typeLabel:'فيلم',description:b.description?.value||'فيلم سينمائي؛ افتح التفاصيل للاطلاع على البيانات المتاحة.',image:b.image?.value||'',url:b.item.value,source:'Wikidata',raw:{}}));
}
async function cinemaLoadFeatured(){
 const status=$('cinemaStatus');status.textContent='جارٍ تحميل أحدث الأفلام والأعمال المتاحة…';$('cinemaResults').innerHTML='';
 try{
  let items=[];
  if(cinemaType==='series'){
   const r=await fetch('https://api.tvmaze.com/shows?page=0',{cache:'no-store'});if(!r.ok)throw Error('TVmaze');const data=await r.json();
   items=data.filter(x=>x.image).slice(0,60).map(z=>({id:'tvmaze-'+z.id,title:z.name||'—',year:(z.premiered||'').slice(0,4),typeLabel:'مسلسل',genres:(z.genres||[]).join('، '),description:(z.summary||'').replace(/<[^>]*>/g,' ').slice(0,180),image:z.image?.original||z.image?.medium||'',url:z.url,source:'TVmaze',raw:z}));
   const y=$('cinemaYear').value,g=$('cinemaGenre').value;items=items.filter(x=>(!y||x.year===y)&&(!g||(x.genres||'').toLowerCase().includes(g.toLowerCase())));
  }else if(cinemaType==='movie'){items=await cinemaFetchMovies();}
  renderCinema(items);status.textContent=`تُعرض ${items.length} نتيجة من المكتبة المفتوحة. اختر عملاً لعرض التفاصيل والروابط المتاحة.`;
 }catch(err){status.textContent='تعذر تحميل القائمة التلقائية الآن. يمكنك استخدام البحث بالاسم أو إعادة المحاولة.';$('cinemaResults').innerHTML='<button type="button" id="cinemaRetry">إعادة تحميل المكتبة</button>';$('cinemaRetry')?.addEventListener('click',cinemaLoadFeatured);}
}
async function cinemaSearch(){
 const q=$('cinemaSearch').value.trim(),status=$('cinemaStatus');$('cinemaDetails').hidden=true;
 if(cinemaType==='favorites'){renderCinema(cinemaFavs());status.textContent='الأعمال التي حفظتها في مكتبتك على هذا الجهاز.';return}
 if(!q){return cinemaLoadFeatured()}
 status.textContent='جارٍ البحث في المصادر المفتوحة…';$('cinemaResults').innerHTML='';
 try{let items=[];
 if(cinemaType==='series'){const r=await fetch(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(q)}`);if(!r.ok)throw Error('TVmaze');const data=await r.json();items=data.map(x=>{const z=x.show||{};return{id:'tvmaze-'+z.id,title:z.name||'—',year:(z.premiered||'').slice(0,4),typeLabel:'مسلسل',genres:(z.genres||[]).join('، '),description:(z.summary||'').replace(/<[^>]*>/g,' ').slice(0,180),image:z.image?.original||z.image?.medium||'',url:z.url,source:'TVmaze',raw:z}})}
 else if(cinemaType==='person'){const r=await fetch(`https://api.tvmaze.com/search/people?q=${encodeURIComponent(q)}`);if(!r.ok)throw Error('TVmaze');const data=await r.json();items=data.map(x=>{const z=x.person||{};return{id:'person-'+z.id,title:z.name||'—',year:z.country?.name||'',typeLabel:'شخصية فنية',description:z.birthday?'تاريخ الميلاد: '+z.birthday:'',image:z.image?.original||z.image?.medium||'',url:z.url,source:'TVmaze',raw:z}})}
 else {const url=`https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(q)}&language=ar&uselang=ar&type=item&limit=30&format=json&origin=*`;const r=await fetch(url);if(!r.ok)throw Error('Wikidata');const data=await r.json();let hits=(data.search||[]).filter(x=>/film|movie|فيلم|cinema/i.test((x.description||'')+' '+(x.label||'')));if(!hits.length){const er=await fetch(`https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(q)}&language=en&uselang=en&type=item&limit=30&format=json&origin=*`);if(er.ok){const ej=await er.json();hits=(ej.search||[]).filter(x=>/film|movie|cinema/i.test((x.description||'')+' '+(x.label||'')));}}const ids=hits.slice(0,20).map(x=>x.id);if(ids.length){const er=await fetch(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${ids.join('|')}&props=claims&languages=ar|en&format=json&origin=*`);const ej=await er.json();items=hits.slice(0,20).map(x=>{const z=ej.entities?.[x.id]||{},cl=z.claims||{},val=p=>cl[p]?.[0]?.mainsnak?.datavalue?.value;const date=val('P577'),img=val('P18');return{id:'wd-'+x.id,title:x.label,year:date?.time?.slice(1,5)||'',typeLabel:'فيلم',description:x.description||'',image:img?'https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(img):'',url:'https://www.wikidata.org/wiki/'+x.id,source:'Wikidata',raw:z}})}}
 const genre=$('cinemaGenre').value,year=$('cinemaYear').value;if(genre)items=items.filter(x=>(x.genres||'').toLowerCase().includes(genre.toLowerCase()));if(year)items=items.filter(x=>x.year===year);renderCinema(items);status.textContent=`عُثر على ${items.length} نتيجة.`;
 }catch(err){status.textContent='تعذر الاتصال بمصدر المكتبة الآن. حاول مجدداً.';$('cinemaResults').innerHTML='<div class="news-item">لم يتم تحميل النتائج.</div>';}
}
$('cinemaSearchBtn')?.addEventListener('click',cinemaSearch);$('cinemaSearch')?.addEventListener('keydown',e=>{if(e.key==='Enter')cinemaSearch()});$('cinemaGenre')?.addEventListener('change',()=>cinemaSearch());$('cinemaYear')?.addEventListener('change',()=>cinemaSearch());
document.querySelectorAll('[data-cinema-type]').forEach(b=>b.addEventListener('click',()=>{cinemaType=b.dataset.cinemaType;document.querySelectorAll('[data-cinema-type]').forEach(x=>x.classList.toggle('active',x===b));$('cinemaSearch').placeholder=cinemaType==='person'?'ابحث باسم الممثل أو المخرج…':'ابحث باسم العمل…';if(cinemaType==='favorites')cinemaSearch();else if(cinemaType==='person'){$('cinemaStatus').textContent='ابحث عن الممثلين والشخصيات الفنية.';$('cinemaResults').innerHTML='';}else{ $('cinemaSearch').value='';cinemaLoadFeatured();}}));
cinemaLoadFeatured();
async function cinemaWikidataCredits(item){let claims=item.raw?.claims||{};if(!Object.keys(claims).length&&item.id.startsWith('wd-')){try{const rr=await fetch(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${item.id.slice(3)}&props=claims&languages=ar|en&format=json&origin=*`);const jj=await rr.json();claims=jj.entities?.[item.id.slice(3)]?.claims||{};item.raw={...(item.raw||{}),claims};}catch{}}const ids=[];for(const [prop,label] of [['P161','cast'],['P57','director'],['P136','genre'],['P495','country']]){const arr=(claims[prop]||[]).slice(0,prop==='P161'?8:4).map(c=>c.mainsnak?.datavalue?.value?.id).filter(Boolean);ids.push(...arr)}const unique=[...new Set(ids)].slice(0,20);if(!unique.length)return{};try{const r=await fetch(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${unique.join('|')}&props=labels&languages=ar|en&format=json&origin=*`);const j=await r.json();const names={};for(const id of unique){const e=j.entities?.[id];names[id]=e?.labels?.ar?.value||e?.labels?.en?.value||id}const out={};for(const [prop,label] of [['P161','الممثلون'],['P57','المخرج'],['P136','النوع'],['P495','بلد الإنتاج']]){const a=(claims[prop]||[]).slice(0,prop==='P161'?8:4).map(c=>names[c.mainsnak?.datavalue?.value?.id]).filter(Boolean);if(a.length)out[label]=a.join('، ')}return out}catch{return{}}}
$('cinemaResults')?.addEventListener('click',async e=>{const fav=e.target.closest('[data-cinema-fav]');if(fav){const item=cinemaLastResults.find(x=>x.id===fav.dataset.cinemaFav)||cinemaFavs().find(x=>x.id===fav.dataset.cinemaFav);if(item){cinemaToggleFav(item);fav.classList.toggle('active',cinemaIsFav(item.id));fav.textContent=cinemaIsFav(item.id)?'★':'☆';}return}const b=e.target.closest('[data-cinema-open]');if(!b)return;const item=cinemaLastResults.find(x=>x.id===b.dataset.cinemaOpen)||cinemaFavs().find(x=>x.id===b.dataset.cinemaOpen);if(!item)return;const d=$('cinemaDetails');d.hidden=false;d.innerHTML='<p class="hint">جارٍ تجهيز التفاصيل المتاحة…</p>';const credits=item.source==='Wikidata'?await cinemaWikidataCredits(item):{};d.innerHTML=`<div class="cinema-detail-layout">${item.image?`<img src="${esc(item.image)}" alt="${esc(item.title)}">`:''}<div><h3>${esc(item.title)}</h3><p><b>النوع:</b> ${esc(item.typeLabel||'—')} · <b>الإصدار:</b> ${esc(item.year||'غير متوفر')}</p><p>${esc(item.description||'لا تتوفر نبذة موثقة في المصدر حالياً.')}</p>${item.genres?`<p><b>التصنيفات:</b> ${esc(item.genres)}</p>`:''}${Object.entries(credits).map(([k,v])=>`<p><b>${esc(k)}:</b> ${esc(v)}</p>`).join('')}${item.duration?`<p><b>المدة:</b> ${esc(item.duration)} دقيقة تقريباً</p>`:''}<p class="hint">المصدر: ${esc(item.source||'قاعدة البيانات')} — قد لا تتوفر كل البيانات أو الصور.</p><div class="cinema-links"><a href="${esc(item.url||'#')}" target="_blank" rel="noopener noreferrer">صفحة المصدر ↗</a>${item.raw?.externals?.imdb?`<a href="https://www.imdb.com/title/${esc(item.raw.externals.imdb)}/" target="_blank" rel="noopener noreferrer">IMDb ↗</a>`:''}${item.raw?.officialSite?`<a href="${esc(item.raw.officialSite)}" target="_blank" rel="noopener noreferrer">الموقع الرسمي ↗</a>`:''}<a href="https://www.justwatch.com/uk/search?q=${encodeURIComponent(item.title)}" target="_blank" rel="noopener noreferrer">ابحث عن منصة مشاهدة قانونية ↗</a></div></div></div>`;d.scrollIntoView({behavior:'smooth',block:'start'});});
function calculateExpression(){const e=$('calcExpr').value.replace(/\s/g,'');if(!e){$('calcResult').textContent='0';return}if(!/^[0-9+\-*/().%]+$/.test(e)){$('calcResult').textContent='صيغة غير صالحة';return}try{const v=Function('"use strict";return ('+e.replace(/(\d+(?:\.\d+)?)%/g,'($1/100)')+')')();$('calcResult').textContent=Number.isFinite(v)?fmt(v):'تعذر الحساب'}catch{$('calcResult').textContent='تعذر الحساب'}}
document.querySelectorAll('[data-value]').forEach(b=>b.onclick=()=>{$('calcExpr').value+=b.dataset.value;calculateExpression()});
document.querySelectorAll('[data-calc]').forEach(b=>b.onclick=()=>{if(b.dataset.calc==='clear'){$('calcExpr').value='';$('calcResult').textContent='0'}else if(b.dataset.calc==='back'){$('calcExpr').value=$('calcExpr').value.slice(0,-1);calculateExpression()}else if(b.dataset.calc==='sqrt'){const v=Number($('calcResult').textContent.replace(/,/g,''));$('calcExpr').value=String(Math.sqrt(v));calculateExpression()}else if(b.dataset.calc==='square'){$('calcExpr').value='('+ $('calcExpr').value +')*('+ $('calcExpr').value +')';calculateExpression()}else calculateExpression()});
$('calcExpr').addEventListener('input',calculateExpression);

$('convertBtn').onclick=()=>{const a=num('amount'),r=rate();if(r<=0){$('convertResult').textContent='أدخل سعر الصرف أولاً من قسم سعر الصرف.';return}const v=$('direction').value==='usd-syp'?a*r:a/r;$('convertResult').textContent=fmt(v)+($('direction').value==='usd-syp'?' ليرة سورية قديمة':' دولار أمريكي')};
function listText(){return ['قائمة الأسعار — '+new Date().toLocaleDateString('ar'), 'سعر الصرف ('+activeType()+'): '+fmt(rate())+' ل.س لكل دولار','',...products.map(p=>`${p.name} | شراء: ${fmt(p.purchaseSyp)} ل.س / ${fmt(p.purchaseUsd)} $ | ربح: ${fmt(p.profitPercent??10)}% | مبيع: ${fmt(p.retailSyp)} ل.س / ${fmt(p.retailUsd)} $ | جملة الطرد: ${fmt(p.wholesaleSyp)} ل.س / ${fmt(p.wholesaleUsd)} $ | عدد القطع: ${fmt(p.packQty)} | ملاحظات: ${p.notes||''}`)].join('\n')}
$('shareList').onclick=async()=>{const text=listText();if(navigator.share){try{await navigator.share({title:'تطبيق الأسعار السورية شرف',text})}catch(e){}}else{await navigator.clipboard.writeText(text);$('backupMsg').textContent='تم نسخ القائمة. يمكنك لصقها في أي تطبيق.'}};
$('whatsappList').onclick=()=>{const text=listText();window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank','noopener')};
$('downloadCsv').onclick=()=>{const rows=[['القسم','اسم المادة','فاتورة الشراء الأصلية ل.س','سعر الصرف وقت الشراء','تكلفة الشراء الحالية ل.س','قيمة الشراء الحالية دولار','نسبة الربح','قيمة الربح ل.س','مبيع ل.س','مبيع دولار','جملة الطرد ل.س','جملة الطرد دولار','كمية الطرد','ملاحظات'],...products.map(p=>[p.category||'عام',p.name,p.invoicePurchaseSyp,p.purchaseRateAtEntry,p.purchaseSyp,rate()>0?p.purchaseSyp/rate():0,p.profitPercent,Number(p.retailSyp||0)-Number(p.purchaseSyp||0),p.retailSyp,p.retailUsd,p.wholesaleSyp,p.wholesaleUsd,p.packQty,p.notes])];const csv='\uFEFF'+rows.map(r=>r.map(x=>'"'+String(x??'').replace(/"/g,'""')+'"').join(',')).join('\n');download('prices.csv',csv,'text/csv;charset=utf-8')};
async function makeBackupPayload(){
  const storage={};
  for(let i=0;i<localStorage.length;i++){
    const k=localStorage.key(i);
    if(k && k!=='daftar_pre_restore_backup') storage[k]=localStorage.getItem(k);
  }
  return {format:'sharaf-platform-backup',schemaVersion:1,app:'منصة شرف',createdAt:new Date().toISOString(),products:await tx('readonly',(s,res)=>{const r=s.getAll();r.onsuccess=()=>res(r.result)}),settings,history:getHistory(),localStorage:storage};
}
async function sha256(text){
  if(!globalThis.crypto?.subtle) throw new Error('لا يمكن التحقق من سلامة الملف في هذا المتصفح. افتح المنصة عبر HTTPS ثم أعد المحاولة.');
  const bytes=new TextEncoder().encode(text),hash=await crypto.subtle.digest('SHA-256',bytes);
  return [...new Uint8Array(hash)].map(x=>x.toString(16).padStart(2,'0')).join('');
}
async function downloadBackup(prefix){
  const payload=await makeBackupPayload(),canonical=JSON.stringify(payload),checksum=await sha256(canonical);
  const envelope={...payload,integrity:{algorithm:'SHA-256',checksum}};
  download(prefix+'-sharaf-backup-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(envelope,null,2),'application/json;charset=utf-8');
  return payload;
}
$('exportJson').onclick=async()=>{try{$('backupMsg').textContent='جارٍ تجهيز النسخة الكاملة والتحقق منها…';await downloadBackup('manual');$('backupMsg').textContent='تم إنشاء النسخة الاحتياطية الكاملة. انقل ملف JSON إلى الهاتف الآخر عبر واتساب أو Bluetooth أو Quick Share.'}catch(err){$('backupMsg').textContent='تعذر إنشاء النسخة: '+err.message}};
async function saveAutomaticSafetySnapshot(){const payload=await makeBackupPayload();const record={createdAt:payload.createdAt,payload};await new Promise((resolve,reject)=>{const t=db.transaction('safetySnapshots','readwrite'),store=t.objectStore('safetySnapshots');store.add(record);t.oncomplete=resolve;t.onerror=()=>reject(t.error)});await new Promise((resolve,reject)=>{const t=db.transaction('safetySnapshots','readwrite'),store=t.objectStore('safetySnapshots'),r=store.getAll();r.onsuccess=()=>{const rows=r.result.sort((a,b)=>a.id-b.id);rows.slice(0,Math.max(0,rows.length-3)).forEach(x=>store.delete(x.id))};t.oncomplete=resolve;t.onerror=()=>reject(t.error)});return record}
$('exportAutoBackup').onclick=async()=>{try{$('backupMsg').textContent='جارٍ تجهيز آخر لقطة أمان محفوظة…';const rows=await new Promise((resolve,reject)=>{const t=db.transaction('safetySnapshots','readonly'),r=t.objectStore('safetySnapshots').getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});if(!rows.length)throw new Error('لا توجد لقطة تلقائية بعد؛ افتح المنصة واتركها تكمل التحميل أولاً.');const latest=rows.sort((a,b)=>b.id-a.id)[0].payload,checksum=await sha256(JSON.stringify(latest));download('automatic-sharaf-backup-'+new Date(latest.createdAt).toISOString().slice(0,10)+'.json',JSON.stringify({...latest,integrity:{algorithm:'SHA-256',checksum}},null,2),'application/json;charset=utf-8');$('backupMsg').textContent='تم تنزيل آخر لقطة أمان تلقائية. احتفظ بالملف خارج التطبيق.'}catch(err){$('backupMsg').textContent='تعذر تنزيل اللقطة: '+err.message}};
$('downloadPdf').onclick=()=>{document.querySelectorAll('.panel').forEach(x=>x.classList.toggle('active',x.id==='products'));window.print()};
$('exportHistory').onclick=()=>{const h=getHistory(),rows=[['التاريخ','المادة','التغيير','السعر السابق','السعر الجديد'],...h.map(x=>[new Date(x.date).toLocaleString('ar'),x.name,x.label,x.before,x.after])];const csv='\uFEFF'+rows.map(r=>r.map(x=>'"'+String(x??'').replace(/"/g,'""')+'"').join(',')).join('\n');download('sharaf-price-history.csv',csv,'text/csv;charset=utf-8')};
$('clearHistory').onclick=()=>{if(confirm('مسح سجل تغييرات الأسعار فقط؟ لن تتأثر المواد والأسعار الحالية.')){putHistory([]);renderHistory()}};
function download(name,data,type){const a=document.createElement('a'),u=URL.createObjectURL(new Blob([data],{type}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1500)}
let pendingRestore=null;
$('importBtn').onclick=()=>$('importFile').click();
$('cancelRestore').onclick=()=>{pendingRestore=null;$('restorePreview').style.display='none';$('importFile').value='';$('backupMsg').textContent='تم إلغاء الاستعادة.'};
$('importFile').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  try{
    if(f.size>25*1024*1024)throw new Error('حجم الملف أكبر من 25 ميغابايت.');
    const data=JSON.parse(await f.text());
    if(data.format!=='sharaf-platform-backup'||data.schemaVersion!==1||!Array.isArray(data.products)||!data.settings||!Array.isArray(data.history)||!data.localStorage||!data.integrity?.checksum)throw new Error('صيغة الملف غير مدعومة أو أن الملف غير مكتمل.');
    const payload={format:data.format,schemaVersion:data.schemaVersion,app:data.app,createdAt:data.createdAt,products:data.products,settings:data.settings,history:data.history,localStorage:data.localStorage};
    if(await sha256(JSON.stringify(payload))!==data.integrity.checksum)throw new Error('فشل فحص سلامة الملف؛ قد يكون تالفاً أو تم تعديله.');
    if(data.products.some(x=>!x||typeof x!=='object'||typeof x.name!=='string'))throw new Error('تحتوي النسخة على سجل مواد غير صالح.');
    pendingRestore=data;
    $('restoreDetails').textContent='تاريخ النسخة: '+new Date(data.createdAt).toLocaleString('ar')+' — عدد المواد: '+data.products.length+' — سجلات تغييرات الأسعار: '+data.history.length;
    $('restorePreview').style.display='block';
    $('backupMsg').textContent='تم فحص الملف بنجاح. اختر طريقة الاستعادة ثم أكد العملية.';
  }catch(err){pendingRestore=null;$('restorePreview').style.display='none';$('backupMsg').textContent='تعذر قبول النسخة: '+err.message}
  e.target.value='';
};
$('confirmRestore').onclick=async()=>{
  if(!pendingRestore)return;
  const data=pendingRestore,mode=$('restoreMode').value;
  if(mode==='replace'&&!confirm('تحذير: سيتم استبدال المواد والإعدادات وسجل الأسعار على هذا الهاتف. سيتم تنزيل نسخة من بيانات الهاتف الحالية أولاً. هل تريد المتابعة؟'))return;
  const btn=$('confirmRestore');btn.disabled=true;
  try{
    await downloadBackup('before-restore');
    if(mode==='replace'){
      await tx('readwrite',(store,res,reject)=>{const r=store.clear();r.onsuccess=()=>res();r.onerror=()=>reject(r.error)});
      for(const item of data.products) await tx('readwrite',(store,res,reject)=>{const r=store.put(item);r.onsuccess=()=>res();r.onerror=()=>reject(r.error)});
      Object.keys(localStorage).forEach(k=>{if(k!=='daftar_pre_restore_backup')localStorage.removeItem(k)});
      for(const [k,v] of Object.entries(data.localStorage))localStorage.setItem(k,v);
      settings={...data.settings};localStorage.setItem('daftar_settings',JSON.stringify(settings));putHistory(data.history);
      $('backupMsg').textContent='تم استبدال البيانات بنجاح. احتفظنا بملف احتياطي من بيانات هذا الهاتف قبل الاستعادة.';
    }else{
      const existing=await tx('readonly',(store,res)=>{const r=store.getAll();r.onsuccess=()=>res(r.result)});
      const known=new Set(existing.map(x=>(String(x.category||'عام').trim().toLowerCase()+'|'+String(x.name||'').trim().toLowerCase())));
      let added=0;
      for(const item of data.products){
        const key=String(item.category||'عام').trim().toLowerCase()+'|'+String(item.name||'').trim().toLowerCase();
        if(known.has(key))continue;
        const copy={...item};delete copy.id;
        await tx('readwrite',(store,res,reject)=>{const r=store.add(copy);r.onsuccess=()=>res();r.onerror=()=>reject(r.error)});
        known.add(key);added++;
      }
      if(data.settings){settings={...settings,...data.settings};localStorage.setItem('daftar_settings',JSON.stringify(settings))}
      putHistory([...data.history,...getHistory()]);
      for(const [k,v] of Object.entries(data.localStorage||{})){
        if(k==='daftar_settings'||k==='daftar_price_history_v1'||k==='daftar_pre_restore_backup')continue;
        if(localStorage.getItem(k)===null)localStorage.setItem(k,v);
      }
      $('backupMsg').textContent='اكتمل الدمج الآمن: أضيفت '+added+' مادة جديدة، وتُركت المواد الموجودة كما هي. تم حفظ نسخة من بيانات الهاتف قبل الدمج.';
    }
    pendingRestore=null;$('restorePreview').style.display='none';await load();updateRateUI();renderHistory();if(typeof applyTheme==='function')applyTheme(settings.theme||'dark');
  }catch(err){$('backupMsg').textContent='تعذرت الاستعادة: '+err.message+' — لم يكتمل الإجراء.'}
  finally{btn.disabled=false}
};

function applyTheme(theme){
  theme=theme==='light'?'light':'dark';
  document.body.dataset.theme=theme;
  settings.theme=theme;
  try{localStorage.setItem('daftar_settings',JSON.stringify(settings))}catch(e){}
  const toggle=$('themeToggle');
  if(toggle){toggle.textContent=theme==='dark'?'☀️ المظهر الساطع':'🌙 المظهر الداكن';toggle.setAttribute('aria-pressed',theme==='dark'?'true':'false')}
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.content=theme==='dark'?'#071a33':'#eaf3ff';
  document.documentElement.style.colorScheme=theme;
}

$('themeToggle').addEventListener('click',()=>applyTheme(document.body.dataset.theme==='dark'?'light':'dark'));
async function refreshPrayerTimes(){const el=$('prayerStatus');if(!navigator.onLine){el.textContent='لا يوجد اتصال بالإنترنت؛ حاول التحديث عند الاتصال.';return}el.textContent='جارٍ جلب أوقات الصلاة لحمص…';try{const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Damascus',day:'2-digit',month:'2-digit',year:'numeric'}).formatToParts(new Date());const part=k=>parts.find(x=>x.type===k)?.value||'00';const date=[part('day'),part('month'),part('year')].join('-');const url='https://api.aladhan.com/v1/timingsByCity/'+date+'?city=Homs&country=Syria&method=3';const res=await fetch(url,{cache:'no-store'});if(!res.ok)throw Error('HTTP '+res.status);const j=await res.json();if(j.code!==200||!j.data?.timings)throw Error('No timings');const t=j.data.timings;for(const [id,key] of [['prFajr','Fajr'],['prSunrise','Sunrise'],['prDhuhr','Dhuhr'],['prAsr','Asr'],['prMaghrib','Maghrib'],['prIsha','Isha']])$(id).textContent=(t[key]||'—').split(' ')[0];el.textContent='تم التحديث لمدينة حمص بتاريخ '+(j.data.date?.readable||date)+' — '+(j.data.meta?.method?.name||'طريقة الحساب 3');localStorage.setItem('daftar_prayer_cache',JSON.stringify({date,timings:t,readable:j.data.date?.readable||date}))}catch(e){const c=localStorage.getItem('daftar_prayer_cache');if(c){const x=JSON.parse(c);for(const [id,key] of [['prFajr','Fajr'],['prSunrise','Sunrise'],['prDhuhr','Dhuhr'],['prAsr','Asr'],['prMaghrib','Maghrib'],['prIsha','Isha']])$(id).textContent=(x.timings[key]||'—').split(' ')[0];el.textContent='تعذر التحديث الآن؛ المعروض آخر توقيت محفوظ بتاريخ '+x.readable}else el.textContent='تعذر جلب المواقيت. تحقق من الاتصال ثم حاول مجدداً.'}}
$('refreshPrayer').onclick=refreshPrayerTimes;
// التقويم الهجري ومحتوى معرفي متجدد عند كل تشغيل للتطبيق
const WISDOM_ITEMS=[
 {category:'حكمة دينية',text:'من حسن إسلام المرء تركه ما لا يعنيه.',author:'حديث نبوي شريف — رواه الترمذي وابن ماجه'},
 {category:'علماء ومفكرون',text:'العلم في الصغر كالنقش على الحجر.',author:'حكمة عربية متداولة'},
 {category:'فكر واجتماع',text:'الإنسان مدنيٌّ بالطبع، ولا تقوم حياته إلا بالتعاون.',author:'فكرة مستلهمة من ابن خلدون'},
 {category:'سياسة وعمران',text:'الظلم مؤذن بخراب العمران.',author:'ابن خلدون — المقدمة'},
 {category:'علماء الدين',text:'الدين النصيحة.',author:'حديث نبوي شريف — رواه مسلم'},
 {category:'اقتصاد',text:'الادخار والاستثمار المنتج يساعدان على بناء الثروة على المدى الطويل.',author:'مبدأ اقتصادي عام، وليس اقتباساً حرفياً'},
 {category:'أدب وشعر',text:'وإنما الأمم الأخلاق ما بقيت، فإن همُ ذهبت أخلاقهم ذهبوا.',author:'أحمد شوقي'},
 {category:'اقتصاد',text:'تقسيم العمل والتخصص يرفعان الإنتاجية عندما تتسع الأسواق.',author:'فكرة من كتاب ثروة الأمم — آدم سميث'},
 {category:'سياسة وفكر',text:'الغاية من الحكم الرشيد حماية الحقوق وخدمة الصالح العام.',author:'فكرة سياسية عامة مستلهمة من الفكر الدستوري'},
 {category:'أدب عالمي',text:'ليس المهم أن تقرأ كثيراً، بل أن تفكر فيما تقرأ.',author:'حكمة متداولة في أدب القراءة'},
 {category:'علماء الدين',text:'قيمة الإنسان فيما يحسنه ويتقنه وينفع به الناس.',author:'حكمة عربية في إتقان العمل'},
 {category:'فلسفة',text:'الحياة التي لا يراجع فيها الإنسان أفكاره تفقد فرصة النمو.',author:'فكرة مستلهمة من سقراط'},
 {category:'اقتصاد ومجتمع',text:'الثقة والاستقرار والشفافية عناصر أساسية لازدهار النشاط الاقتصادي.',author:'مبدأ عام في علم الاقتصاد المؤسسي'},
 {category:'سياسة',text:'الحوار واحترام الاختلاف أساس بناء مجتمع متماسك.',author:'مقولة فكرية عامة'},
 {category:'أدب عربي',text:'وما نيل المطالب بالتمني، ولكن تؤخذ الدنيا غلابا.',author:'أحمد شوقي'},
 {category:'علم ومعرفة',text:'كلما اتسعت دائرة المعرفة أدرك الإنسان اتساع ما يجهله.',author:'حكمة فكرية متداولة'},
 {category:'فكر ديني',text:'يسروا ولا تعسروا، وبشروا ولا تنفروا.',author:'حديث نبوي شريف — متفق عليه'},
 {category:'كتّاب عالميون',text:'القراءة تمنحنا عوالم وتجارب تتجاوز حدود أعمارنا.',author:'فكرة عامة عن أثر الأدب والقراءة'}
];
const GENERAL_FACTS=[
 'يستغرق ضوء الشمس نحو 8 دقائق و20 ثانية للوصول إلى الأرض.',
 'يُعدّ البحر المتوسط بحراً شبه مغلق، ويتصل بالمحيط الأطلسي عبر مضيق جبل طارق.',
 'اللغة العربية من اللغات السامية، وتُكتب من اليمين إلى اليسار.',
 'يضم جسم الإنسان البالغ عادةً 206 عظمات، وقد يختلف العدد قليلاً بين الأفراد.',
 'الماء النقي يتجمد عند صفر مئوي ويغلي عند 100 مئوي تقريباً عند ضغط جوي واحد.',
 'تقع دمشق ضمن أقدم المدن المأهولة باستمرار في العالم، ولها تاريخ حضاري موغل في القدم.',
 'تتكون السنة الشمسية من نحو 365.2422 يوماً، ولذلك نستخدم السنوات الكبيسة لمواءمة التقويم.',
 'النحل يتواصل مع أفراد خليته بحركات تُعرف برقصة الاهتزاز لتحديد اتجاه الغذاء ومسافته.',
 'الأرض ليست كرة تامة؛ فهي مفلطحة قليلاً عند القطبين بسبب دورانها.',
 'القراءة المنتظمة توسّع المفردات وتدعم الذاكرة والتركيز على المدى الطويل.',
 'أكبر محيطات الأرض هو المحيط الهادئ، ويغطي مساحة أكبر من أي محيط آخر.',
 'الذهب عنصر كيميائي رمزه Au وعدده الذري 79.'
];
function randomDifferentIndex(length,key){const old=Number(localStorage.getItem(key));let n=Math.floor(Math.random()*length);if(length>1&&n===old)n=(n+1+Math.floor(Math.random()*(length-1)))%length;localStorage.setItem(key,String(n));return n}
function showWisdom(){const x=WISDOM_ITEMS[randomDifferentIndex(WISDOM_ITEMS.length,'sharaf_wisdom_last')];$('wisdomCategory').textContent=x.category;$('wisdomText').textContent='«'+x.text+'»';$('wisdomAuthor').textContent=x.author}
function showFact(){ $('generalFact').textContent=GENERAL_FACTS[randomDifferentIndex(GENERAL_FACTS.length,'sharaf_fact_last')] }
function updateCalendar(){const now=new Date();$('gregorianDate').textContent=new Intl.DateTimeFormat('ar-SY',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Damascus'}).format(now);try{$('hijriDate').textContent=new Intl.DateTimeFormat('ar-SY-u-ca-islamic-umalqura',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Damascus'}).format(now)}catch(e){$('hijriDate').textContent=new Intl.DateTimeFormat('ar-SA-u-ca-islamic',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Damascus'}).format(now)}}
$('refreshCalendar').onclick=updateCalendar;$('nextWisdom').onclick=showWisdom;$('nextFact').onclick=showFact;
updateCalendar();showWisdom();showFact();setInterval(updateCalendar,60000);


// SHARAF v33 — bilingual daily knowledge encyclopedia (no quizzes)
const KNOWLEDGE={
 english:{name:'هل تعلم في اللغة الإنجليزية؟',items:[
  {title:'كلمة بلا حرف علة تقليدي',body:'تُعد كلمة “rhythm” مثالاً مشهوراً لكلمة إنجليزية لا تحتوي على الحروف الصوتية الخمسة التقليدية A, E, I, O, U، مع أنها تحتوي على صوت علّة.',en:'Rhythm is often cited as a word without the traditional vowel letters A, E, I, O, U.',source:'مرجع لغوي: Oxford Learner’s Dictionaries — spelling and pronunciation.'},
  {title:'أطول كلمة شائعة في القواميس',body:'من الكلمات الطويلة المعروفة “antidisestablishmentarianism”، وتُستخدم تاريخياً لوصف معارضة إلغاء الصفة الرسمية لكنيسة قائمة.',en:'Antidisestablishmentarianism: opposition to removing an established church’s official status.',source:'مرجع لغوي: Oxford English Dictionary.'},
  {title:'كلمة تتغير دلالتها بحسب السياق',body:'كلمة “cleave” قد تعني الالتصاق أو الانقسام، أي إن لها معنيين متضادين بحسب الاستعمال.',en:'Cleave can mean either to split apart or to cling closely.',source:'مرجع لغوي: Merriam-Webster Dictionary.'}
 ]},
 world:{name:'هل تعلم نوادر العالم؟',items:[
  {title:'بلد داخل بلد',body:'تُحيط إيطاليا بدولتين مستقلتين صغيرتين هما الفاتيكان وسان مارينو، ولكل منهما سيادته وحدوده.' ,source:'المصدر: Encyclopaedia Britannica — Vatican City / San Marino.'},
  {title:'قارة من الجليد',body:'القارة القطبية الجنوبية هي أبرد قارات الأرض، وتحتوي على معظم جليد العالم العذب المخزون.' ,source:'المصدر: National Geographic — Antarctica.'},
  {title:'مدينة على قارتين',body:'تقع إسطنبول على جانبي مضيق البوسفور، وتمتد أحياؤها بين قارتي آسيا وأوروبا.' ,source:'المصدر: Encyclopaedia Britannica — Istanbul.'}
 ]},
 rare:{name:'هل تعلم معلومات نادرة؟',items:[
  {title:'للأخطبوط ثلاثة قلوب',body:'يمتلك الأخطبوط ثلاثة قلوب: اثنان يضخان الدم إلى الخياشيم، والثالث يضخه إلى بقية الجسم.',source:'المصدر: Smithsonian Ocean — Octopus biology.'},
  {title:'رائحة المطر لها اسم',body:'تُعرف الرائحة الترابية التي تظهر بعد المطر باسم “Petrichor”، ويرتبط جزء منها بزيوت نباتية ومركبات تنتجها كائنات دقيقة في التربة.',en:'Petrichor: the earthy smell after rain.',source:'المصدر: Encyclopaedia Britannica — Petrichor.'},
  {title:'العسل محفوظ طبيعياً',body:'تركيبة العسل قليلة الماء وحمضية نسبياً، وهذا يساعده على مقاومة نمو كثير من الكائنات الدقيقة عند تخزينه جيداً.',source:'المصدر: National Honey Board — Honey properties.'}
 ]},
 today:{name:'حدث في مثل هذا اليوم',items:[
  {date:'11-30',title:'30 نوفمبر 1874 — ميلاد ونستون تشرشل',body:'في مثل هذا اليوم وُلد ونستون تشرشل في قصر بلينهايم بإنجلترا، وأصبح لاحقاً رئيساً لوزراء المملكة المتحدة خلال الحرب العالمية الثانية.',source:'المصدر: Encyclopaedia Britannica — Winston Churchill (born 30 November 1874).'},
  {date:'07-20',title:'20 يوليو 1969 — هبوط أبولو 11',body:'هبطت المركبة القمرية التابعة لمهمة أبولو 11 على سطح القمر، وأصبح نيل أرمسترونغ أول إنسان يطأ سطحه.',source:'المصدر: NASA — Apollo 11 mission.'},
  {date:'01-01',title:'1 يناير 1999 — إطلاق اليورو محاسبياً',body:'بدأ استخدام اليورو عملةً إلكترونية ومحاسبية في عدد من الدول الأوروبية، قبل طرح الأوراق النقدية والعملات المعدنية عام 2002.',source:'المصدر: European Central Bank — History of the euro.'}
 ]},
 science:{name:'هل تعلم في العلوم والاكتشافات؟',items:[
  {title:'سرعة الضوء',body:'تبلغ سرعة الضوء في الفراغ نحو 299,792 كيلومتراً في الثانية، وهي قيمة أساسية في الفيزياء الحديثة.',source:'المصدر: NIST — Speed of light.'},
  {title:'الماء يتمدد عند التجمد',body:'على خلاف معظم المواد، تزداد كثافة الماء عند تبريده حتى نحو 4 درجات مئوية، ثم يتمدد عندما يتجمد؛ لذلك يطفو الجليد على الماء.',source:'المصدر: USGS — Water properties.'}
 ]},
 space:{name:'هل تعلم أسرار الفضاء والكون؟',items:[
  {title:'اليوم على كوكب الزهرة',body:'يدور كوكب الزهرة حول محوره ببطء شديد؛ فاليوم النجمي عليه أطول من سنته التي يقضيها في الدوران حول الشمس.',source:'المصدر: NASA Solar System Exploration — Venus.'},
  {title:'الشمس نجم',body:'الشمس نجم متوسط الحجم من نجوم مجرة درب التبانة، وتنتج طاقتها من الاندماج النووي في مركزها.',source:'المصدر: NASA — Sun.'}
 ]},
 human:{name:'هل تعلم أسرار جسم الإنسان؟',items:[
  {title:'العظام نسيج حي',body:'العظام ليست هياكل جامدة؛ إنها أنسجة حية يعاد تشكيلها باستمرار عبر عمليتي بناء العظم وامتصاصه.',source:'المصدر: NIH / MedlinePlus — Bone health.'},
  {title:'الجلد أكبر أعضاء الجسم',body:'يُعد الجلد أكبر أعضاء الجسم من حيث المساحة، ويساعد على الحماية وتنظيم الحرارة والإحساس.',source:'المصدر: Cleveland Clinic — Skin.'}
 ]},
 history:{name:'هل تعلم في التاريخ والحضارات؟',items:[
  {title:'الكتابة المسمارية',body:'ظهرت الكتابة المسمارية في بلاد الرافدين القديمة، وكانت تُضغط علاماتها على ألواح طينية باستخدام قلم قصبي.',source:'المصدر: The British Museum — Cuneiform.'},
  {title:'مكتبة الإسكندرية القديمة',body:'كانت مكتبة الإسكندرية القديمة من أشهر مراكز العلم والمعرفة في العالم الهلنستي، واجتذبت العلماء والباحثين.',source:'المصدر: Encyclopaedia Britannica — Library of Alexandria.'}
 ]},
 nature:{name:'هل تعلم في عالم الحيوان والطبيعة؟',items:[
  {title:'النحل يتواصل بالرقص',body:'تستخدم بعض أنواع نحل العسل رقصة الاهتزاز لإيصال معلومات عن اتجاه مصدر الغذاء وبعده لبقية أفراد الخلية.',source:'المصدر: Smithsonian Institution — Honey bee waggle dance.'},
  {title:'أشجار السيكويا العملاقة',body:'تضم كاليفورنيا أشجار سيكويا ساحلية تُعد من أطول الأشجار في العالم، وقد يتجاوز ارتفاع بعضها 100 متر.',source:'المصدر: National Park Service — Coast redwoods.'}
 ]},
 tech:{name:'هل تعلم في التكنولوجيا؟',items:[
  {title:'أصل كلمة روبوت',body:'انتشرت كلمة “robot” عالمياً بعد استخدامها في مسرحية R.U.R للكاتب التشيكي كارل تشابيك عام 1920، وترتبط بجذر لغوي يعني العمل الشاق.',en:'Robot — popularized by Karel Čapek’s 1920 play R.U.R.',source:'المصدر: Oxford English Dictionary — robot.'},
  {title:'أول موقع ويب',body:'أنشأ تيم بيرنرز-لي أول موقع ويب في مركز CERN، وشرح فيه فكرة الشبكة العالمية وطريقة استخدامها.',source:'المصدر: CERN — The birth of the Web.'}
 ]},
 life:{name:'هل تعلم أموراً حياتية؟',items:[
  {title:'قاعدة دقيقة واحدة',body:'في تنظيم المهام، جرّب إنجاز المهمة الصغيرة التي تستغرق دقيقة أو دقيقتين فوراً بدلاً من تأجيلها؛ إنها حيلة تنظيمية وليست قاعدة علمية ملزمة.',source:'معلومة مهارية عامة — اقتراح لتنظيم الوقت.'},
  {title:'التهوية تقلل تراكم الرطوبة',body:'يساعد فتح النوافذ أو استخدام التهوية المناسبة في تقليل الرطوبة الداخلية، خصوصاً بعد الطبخ والاستحمام.',source:'المصدر: US Environmental Protection Agency — Indoor air quality.'}
 ]},
 records:{name:'هل تعلم الأرقام والأرقام القياسية؟',items:[
  {title:'أعلى جبل فوق مستوى البحر',body:'يُعد جبل إيفرست أعلى قمة جبلية فوق مستوى سطح البحر، ويبلغ ارتفاعه المعتمد حديثاً 8,848.86 متراً.',source:'المصدر: Government of Nepal / China joint announcement, 2020.'},
  {title:'أعمق نقطة معروفة في المحيط',body:'تقع تشالنجر ديب في خندق ماريانا غرب المحيط الهادئ، وهي أعمق نقطة معروفة في قاع المحيطات.',source:'المصدر: NOAA Ocean Exploration — Mariana Trench.'}
 ]},
 psychology:{name:'هل تعلم في علم النفس والسلوك؟',items:[
  {title:'الذاكرة ليست تسجيلاً حرفياً',body:'تعيد الذاكرة بناء تفاصيل الخبرات عند التذكر، وقد تتأثر بالمعلومات اللاحقة والسياق؛ لذلك لا تكون كل الذكريات نسخة مطابقة للحدث.',source:'المصدر: American Psychological Association — Memory.'},
  {title:'النوم والتعلم',body:'يساعد النوم الكافي على ترسيخ بعض أنواع التعلم والذاكرة، كما يدعم الانتباه والأداء الذهني.',source:'المصدر: NIH — Sleep and memory.'}
 ]},
 inventions:{name:'هل تعلم عن الاختراعات؟',items:[
  {title:'الطباعة بالحروف المتحركة',body:'أسهم يوهانس غوتنبرغ في انتشار الطباعة بالحروف المعدنية المتحركة في أوروبا خلال القرن الخامس عشر، ما سهّل إنتاج الكتب على نطاق أوسع.',source:'المصدر: Encyclopaedia Britannica — Printing press.'},
  {title:'شبكة الويب ليست الإنترنت نفسه',body:'الإنترنت بنية تربط الشبكات والأجهزة، أما الويب فهو أحد الخدمات التي تعمل فوق الإنترنت وتتيح تصفح الصفحات والروابط.',source:'المصدر: CERN — The Web and the Internet.'}
 ]},
 daily:{name:'معلومة اليوم',items:[
  {title:'كل يوم فرصة لاكتشاف جديد',body:'اختر باباً من أبواب موسوعة شرف، واقرأ معلومة قصيرة، ثم شاركها مع شخص تحب أن يتعلم شيئاً جديداً اليوم.',source:'موسوعة شرف — بطاقة يومية متجددة.'},
  {title:'المعرفة تتراكم',body:'تعلّم معلومة صغيرة يومياً في موضوعات متنوعة يساعدك على بناء حصيلة معرفية أوسع مع مرور الوقت.',source:'موسوعة شرف — بطاقة يومية متجددة.'}
 ]}
};
let activeKnowledge='english',knowledgeIndex=0;
function knowledgeDayIndex(){const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)}
function renderKnowledge(){const group=KNOWLEDGE[activeKnowledge];if(!group)return;const items=group.items;let idx=(knowledgeIndex+Math.abs(knowledgeDayIndex()))%items.length;let fact=items[idx];if(activeKnowledge==='today'){const d=new Date(),dateKey=String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');const dated=items.findIndex(x=>x.date===dateKey);if(dated>=0){idx=dated;fact=items[dated]}else{idx=-1;fact={title:'أحداث هذا التاريخ قيد الإثراء',body:'نضيف إلى هذا الباب أحداثاً تاريخية موثقة مرتبطة بأيام السنة. اختر باباً آخر الآن، وعد لاحقاً لاكتشاف ما أُضيف.',source:'موسوعة شرف — تُضاف الأحداث بعد التحقق من تواريخها.'}}}$('knowledgeCategory').textContent=group.name;$('knowledgeCounter').textContent=activeKnowledge==='today'?(idx>=0?'حدث موثق لهذا اليوم':'قريباً'):('معلومة '+(idx+1)+' من '+items.length);$('knowledgeTitle').textContent=fact.title;$('knowledgeBody').textContent=fact.body;$('knowledgeEnglish').hidden=!fact.en;$('knowledgeEnglish').textContent=fact.en||'';$('knowledgeSource').textContent=fact.source?'المصدر: '+fact.source:'';$('knowledgeDate').textContent='تاريخ اليوم: '+new Date().toLocaleDateString('ar',{year:'numeric',month:'long',day:'numeric'});const key=activeKnowledge+':'+idx;const fav=JSON.parse(localStorage.getItem('sharaf_knowledge_favorites')||'[]');$('knowledgeFavorite').textContent=fav.includes(key)?'★ محفوظة في المفضلة':'☆ أضف للمفضلة';}
$('knowledgeSelect').addEventListener('change',()=>{activeKnowledge=$('knowledgeSelect').value;knowledgeIndex=0;renderKnowledge()});
$('knowledgeNext').addEventListener('click',()=>{knowledgeIndex++;renderKnowledge()});

// قارئ الفواتير: OCR للنص + التقاط باركود اختياري + مراجعة يدوية قبل الحفظ.
let invoiceRows=[];
function normalizeInvoiceDigits(v){return String(v||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٬،]/g,'').replace(/٫/g,'.')}
function parseInvoiceLines(text){
  const lines=String(text||'').split(/\n|\r/).map(x=>x.trim()).filter(Boolean),out=[];
  for(const line of lines){
    const clean=normalizeInvoiceDigits(line).replace(/\s+/g,' ');
    const nums=[...clean.matchAll(/(?:\d{1,3}(?:,\d{3})+|\d+(?:\.\d{1,2})?)/g)];
    if(!nums.length)continue;
    const last=nums[nums.length-1],price=Number(last[0].replace(/,/g,''));
    const name=clean.slice(0,last.index).replace(/[|:؛،\-]+$/,'').trim();
    if(name.length>=2 && price>0 && !/^(المجموع|الإجمالي|الضريبة|الخصم|المدفوع|الباقي|total|tax|discount)/i.test(name))out.push({name,price,checked:true});
  }
  return out;
}
function renderInvoiceReview(){const host=$('invoiceReview'),btn=$('importInvoiceItems');if(!invoiceRows.length){host.innerHTML='';btn.hidden=true;return}host.innerHTML='<div class="tablewrap"><table><thead><tr><th>اختيار</th><th>اسم المادة</th><th>السعر من الفاتورة</th></tr></thead><tbody>'+invoiceRows.map((r,i)=>`<tr><td><input type="checkbox" data-inv-check="${i}" ${r.checked?'checked':''}></td><td><input type="text" data-inv-name="${i}" value="${esc(r.name)}"></td><td><input type="number" min="0" step="any" data-inv-price="${i}" value="${r.price}"></td></tr>`).join('')+'</tbody></table></div>';btn.hidden=false}
$('readInvoice').addEventListener('click',async()=>{const file=$('invoiceImage').files?.[0];if(!file){$('invoiceStatus').textContent='اختر صورة الفاتورة أولاً.';return}if(!file.type.startsWith('image/')){$('invoiceStatus').textContent='يرجى اختيار صورة بصيغة مدعومة.';return}$('invoiceStatus').textContent='جارٍ تحميل محرك قراءة الفواتير…';try{if(!window.Tesseract){await new Promise((resolve,reject)=>{const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';sc.onload=resolve;sc.onerror=()=>reject(new Error('تعذر تحميل محرك OCR. تحقق من اتصال الإنترنت.'));document.head.appendChild(sc)})} $('invoiceStatus').textContent='جارٍ قراءة الفاتورة؛ قد تستغرق العملية بعض الوقت…';const result=await Tesseract.recognize(file,'ara+eng',{logger:m=>{if(m.status==='recognizing text')$('invoiceStatus').textContent='قراءة النص: '+Math.round((m.progress||0)*100)+'٪'}});$('invoiceOcrText').value=result.data.text||'';invoiceRows=parseInvoiceLines(result.data.text||'');renderInvoiceReview();$('invoiceStatus').textContent='اكتملت القراءة. راجع النص والمواد والأسعار قبل الإضافة.';
    $('invoiceBarcode').textContent='';if('BarcodeDetector' in window){try{const detector=new BarcodeDetector();const bitmap=await createImageBitmap(file);const codes=await detector.detect(bitmap);if(codes.length)$('invoiceBarcode').textContent='الباركود المكتشف: '+codes.map(x=>x.rawValue).join('، ');else $('invoiceBarcode').textContent='لم يُكتشف باركود في الصورة؛ تمت قراءة نص الفاتورة.'}catch{$('invoiceBarcode').textContent='قراءة الباركود غير مدعومة في هذا المتصفح؛ يمكن متابعة قراءة نص الفاتورة.'}}else $('invoiceBarcode').textContent='المتصفح لا يدعم قراءة الباركود المباشرة؛ تمت قراءة نص الفاتورة.';
  }catch(e){$('invoiceStatus').textContent='تعذرت قراءة الفاتورة: '+(e.message||'خطأ غير معروف')+'. يمكنك لصق النص يدوياً ثم الضغط على استخراج المواد والأسعار.'}});
$('parseInvoice').addEventListener('click',()=>{invoiceRows=parseInvoiceLines($('invoiceOcrText').value);renderInvoiceReview();$('invoiceStatus').textContent=invoiceRows.length?'تم استخراج '+invoiceRows.length+' سطراً مرشحاً. تحقق من الأسماء والأسعار.':'لم أتعرف على مواد وأسعار واضحة؛ صحح النص أو أدخل المواد يدوياً.'});
$('invoiceReview').addEventListener('input',e=>{const t=e.target;if(t.dataset.invName!==undefined)invoiceRows[Number(t.dataset.invName)].name=t.value;if(t.dataset.invPrice!==undefined)invoiceRows[Number(t.dataset.invPrice)].price=Number(t.value)});
$('invoiceReview').addEventListener('change',e=>{const t=e.target;if(t.dataset.invCheck!==undefined)invoiceRows[Number(t.dataset.invCheck)].checked=t.checked});
$('importInvoiceItems').addEventListener('click',async()=>{const selected=invoiceRows.filter(x=>x.checked&&x.name.trim()&&Number(x.price)>0);if(!selected.length){$('invoiceStatus').textContent='حدد مادة واحدة على الأقل وتأكد من صحة أسعارها.';return}if(!confirm('سيتم تسجيل '+selected.length+' مادة في قسم الأسعار. هل راجعت الأسماء والأسعار؟'))return;const ex=rate();let added=0,updated=0;for(const row of selected){const name=row.name.trim(),invoiceSyp=Number(row.price);const old=products.find(p=>String(p.name||'').trim().toLowerCase()===name.toLowerCase());const margin=Number(old?.profitPercent??10),purchaseUsd=ex>0?invoiceSyp/ex:0,currentCost=ex>0?purchaseUsd*ex:invoiceSyp,sale=currentCost*(1+margin/100);if(old){logPriceChange(name,'سعر فاتورة جديدة / ل.س',old.invoicePurchaseSyp??old.purchaseSyp,invoiceSyp);logPriceChange(name,'تحديث تكلفة الشراء من قارئ الفاتورة / ل.س',old.purchaseSyp,currentCost);await saveProduct({...old,invoicePurchaseSyp:invoiceSyp,purchaseRateAtEntry:ex||Number(old.purchaseRateAtEntry||0),purchaseBaseInitialized:true,purchaseUsd,purchaseSyp:currentCost,retailSyp:sale,retailUsd:purchaseUsd*(1+margin/100),lastInvoiceDate:new Date().toISOString()});updated++}else{logPriceChange(name,'إضافة من قارئ الفاتورة / ل.س',0,sale);await saveProduct({name,category:'عام',notes:'أضيفت من قارئ الفواتير',invoicePurchaseSyp:invoiceSyp,purchaseRateAtEntry:ex,purchaseBaseInitialized:true,purchaseUsd,purchaseSyp:currentCost,profitPercent:10,retailSyp:sale,retailUsd:purchaseUsd*1.1,wholesaleUsd:0,wholesaleSyp:0,packQty:0,lastInvoiceDate:new Date().toISOString()});added++}}await load();$('invoiceStatus').textContent='تمت الإضافة: '+added+' مادة جديدة، وتحديث '+updated+' مادة موجودة. بقيت السجلات السابقة محفوظة في سجل الأسعار.';invoiceRows=[];renderInvoiceReview()});
$('clearInvoice').addEventListener('click',()=>{$('invoiceImage').value='';$('invoiceOcrText').value='';$('invoiceStatus').textContent='تم مسح بيانات القراءة.';$('invoiceBarcode').textContent='';invoiceRows=[];renderInvoiceReview()});

$('knowledgeFavorite').addEventListener('click',()=>{const fav=JSON.parse(localStorage.getItem('sharaf_knowledge_favorites')||'[]');const group=KNOWLEDGE[activeKnowledge],idx=(knowledgeIndex+Math.abs(knowledgeDayIndex()))%group.items.length,key=activeKnowledge+':'+idx;const at=fav.indexOf(key);if(at>=0)fav.splice(at,1);else fav.push(key);localStorage.setItem('sharaf_knowledge_favorites',JSON.stringify(fav));renderKnowledge()});
$('knowledgeShare').addEventListener('click',()=>{const title=$('knowledgeTitle').textContent,body=$('knowledgeBody').textContent,src=$('knowledgeSource').textContent;const msg='هل تعلم؟ — منصة شرف\n'+title+'\n'+body+(src?'\n'+src:'');window.open('https://wa.me/?text='+encodeURIComponent(msg),'_blank','noopener')});
renderKnowledge();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./service-worker.js').catch(()=>{}));
}
$('copyrightYear').textContent=new Date().getFullYear();
// v42: live search across the main portal sections and available tools.
const portalSearch=document.getElementById('portalSearch');
if(portalSearch){
  const searchable=[...document.querySelectorAll('#portalMainGrid [data-search],#portalToolsGrid [data-search]')];
  const status=document.getElementById('portalSearchStatus');
  const empty=document.getElementById('portalNoResults');
  portalSearch.addEventListener('input',()=>{
    const q=portalSearch.value.trim().toLocaleLowerCase('ar');let shown=0;
    searchable.forEach(item=>{const hay=(item.dataset.search+' '+item.textContent).toLocaleLowerCase('ar');const match=!q||hay.includes(q);item.hidden=!match;if(match)shown++});
    empty.hidden=shown!==0;status.textContent=q?(shown+' نتيجة مطابقة'): 'اختر أحد الأقسام للبدء';
  });
}


// SHARAF v43 — searchable Syrian governorates and service categories directory
(function(){
 const govs=[['دمشق','دمشق'],['ريف دمشق','دوما'],['حلب','حلب'],['حمص','حمص'],['حماة','حماة'],['اللاذقية','اللاذقية'],['طرطوس','طرطوس'],['إدلب','إدلب'],['درعا','درعا'],['السويداء','السويداء'],['القنيطرة','القنيطرة'],['دير الزور','دير الزور'],['الرقة','الرقة'],['الحسكة','الحسكة']];
 const cats=[['health','🏥','الصحة','المشافي والمراكز الصحية والعيادات والصيدليات'],['education','🎓','التعليم','المدارس والجامعات والمعاهد ومراكز التدريب'],['government','🏛️','الخدمات الحكومية','الدوائر الرسمية والمعاملات والخدمات العامة'],['emergency','🚑','الطوارئ','الإسعاف والإطفاء والجهات المعنية بالطوارئ'],['business','🏪','التجارة والأسواق','المحال التجارية والأسواق والشركات'],['crafts','🛠️','الحرف والخدمات المهنية','الكهرباء والسباكة والصيانة والورش الفنية'],['transport','🚌','النقل والمواصلات','النقل الداخلي وبين المدن ومحطات السفر'],['community','🤝','الخدمات المجتمعية','الجمعيات والمبادرات ومراكز الدعم']];
 const $=id=>document.getElementById(id),gov=$('syGovernorate'),cat=$('syCategory'),search=$('sySearch'),grid=$('syGovernorateGrid'),results=$('syResults'),count=$('syResultsCount');
 if(!gov||!cat||!search||!grid||!results)return;
 govs.forEach(([name])=>{const o=document.createElement('option');o.value=name;o.textContent=name;gov.append(o)});
 cats.forEach(([id,icon,name])=>{const o=document.createElement('option');o.value=id;o.textContent=icon+' '+name;cat.append(o)});
 let selected='';
 const norm=x=>(x||'').toLocaleLowerCase('ar').trim();
 function render(){const q=norm(search.value),g=gov.value,c=cat.value;grid.innerHTML='';govs.forEach(([name,center])=>{const b=document.createElement('button');b.type='button';b.className='sy-gov'+(selected===name?' active':'');b.textContent=name;b.setAttribute('aria-pressed',String(selected===name));b.addEventListener('click',()=>{selected=selected===name?'':name;gov.value=selected;render()});if(q&&!norm(name+' '+center).includes(q)&&!cats.some(x=>norm(x[2]+' '+x[3]).includes(q)))b.hidden=true;grid.append(b)});
 const matched=govs.filter(([name,center])=>!g||g===name).flatMap(([name,center])=>cats.filter(x=>(!c||c===x[0])&&(!q||norm(name+' '+center+' '+x[2]+' '+x[3]).includes(q))).map(x=>({gov:name,center,cat:x})));
 count.textContent='عدد النتائج: '+matched.length+' — '+(g||'كل المحافظات');results.innerHTML='';matched.forEach(({gov,center,cat:x})=>{const el=document.createElement('article');el.className='sy-result';const icon=document.createElement('div');icon.className='sy-emoji';icon.textContent=x[1];const title=document.createElement('strong');title.textContent=x[2]+' — '+gov;const desc=document.createElement('p');desc.textContent=x[3];const meta=document.createElement('small');meta.textContent='المركز الإداري: '+center;el.append(icon,title,desc,meta);results.append(el)});
 if(!matched.length){const empty=document.createElement('p');empty.className='portal-no-results';empty.textContent='لا توجد نتائج مطابقة. جرّب تغيير المحافظة أو نوع الخدمة.';results.append(empty)}
 }
 gov.addEventListener('change',()=>{selected=gov.value;render()});cat.addEventListener('change',render);search.addEventListener('input',render);render();
})();


// SHARAF v44 — verified emergency, health and telecom directory content.
(function(){
 const health=[
  {city:'دمشق — المزة',name:'مستوصف الأكرم التابع للهلال الأحمر',address:'دمشق، المزة، جامع الأكرم',phones:['0116111545','0116110765']},
  {city:'دمشق — برزة',name:'مستوصف الهلال الأحمر في برزة',address:'برزة، حاميش، مدرسة صالح سلامة شاهين',phones:['0115111632']},
  {city:'ريف دمشق — السيدة زينب',name:'مستوصف الهلال الأحمر',address:'السيدة زينب، بلدية السيدة',phones:['0116479650']},
  {city:'ريف دمشق — قدسيا',name:'مستوصف الهلال الأحمر',address:'قدسيا، شارع الثورة، بناء عنقة وحليمة',phones:['0113224462']},
  {city:'حلب — الصاخور',name:'مستوصف الهلال الأحمر في الصاخور',address:'الصاخور، مدرسة غزة',phones:['0214551096','0943077727']},
  {city:'القامشلي',name:'مستوصف البِر للرعاية الصحية الأولية',address:'حي الأربوية، أمام جامع البشير',phones:['0991871352']},
  {city:'الحسكة',name:'مستوصف البِر',address:'ساحة الساعة، جانب الجامع الكبير',phones:['0995453580']},
  {city:'تل حميس',name:'مستوصف البِر',address:'طريق القامشلي، مقابل المصرف الزراعي',phones:['0932088690']}
 ];
 const healthRoot=document.getElementById('healthDirectory'),healthSearch=document.getElementById('healthSearch');
 const norm=x=>(x||'').toLocaleLowerCase('ar').trim();
 function renderHealth(){if(!healthRoot)return;const q=norm(healthSearch?.value);const rows=health.filter(x=>norm(x.city+' '+x.name+' '+x.address).includes(q));healthRoot.innerHTML='';rows.forEach(x=>{const el=document.createElement('article');el.className='directory-entry';const title=document.createElement('strong');title.textContent=x.name+' — '+x.city;const address=document.createElement('p');address.textContent=x.address;el.append(title,address);x.phones.forEach(n=>{const a=document.createElement('a');a.href='tel:'+n;a.textContent=n;a.style.marginInlineEnd='10px';el.append(a)});healthRoot.append(el)});if(!rows.length)healthRoot.textContent='لا توجد نتائج مطابقة.'}
 healthSearch?.addEventListener('input',renderHealth);renderHealth();
})();

function showSharafPanel(target){
 const panels=[...document.querySelectorAll('main>.panel')];
 if(!panels.some(panel=>panel.id===target))return false;
 panels.forEach(panel=>{const selected=panel.id===target;panel.classList.toggle('active',selected);panel.hidden=!selected;panel.setAttribute('aria-hidden',String(!selected));});
 document.querySelectorAll('.bottom-nav button').forEach(button=>button.classList.toggle('active',button.dataset.tab===target));
 if(target==='news')refreshNews();
 if(target==='matches'){refreshMatches();startLiveMatchRefresh();}
 if(target==='cinema'&&cinemaType==='favorites')cinemaSearch();
 window.scrollTo({top:0,behavior:'smooth'});
 return true;
}
// Keep exactly one section visible, including on the first load and after navigation.
document.querySelectorAll('main>.panel').forEach(panel=>{const selected=panel.id==='home';panel.classList.toggle('active',selected);panel.hidden=!selected;panel.setAttribute('aria-hidden',String(!selected));});
document.querySelectorAll('[data-tab]').forEach(button=>button.addEventListener('click',()=>showSharafPanel(button.dataset.tab)));
const sideMenu=$('sideMenu'),sideBackdrop=$('sideMenuBackdrop');
function closeSideMenu(){sideMenu.classList.remove('open');sideMenu.setAttribute('aria-hidden','true');$('sideMenuToggle').setAttribute('aria-expanded','false');sideBackdrop.hidden=true;document.body.classList.remove('menu-open')}
function openSideMenu(){sideBackdrop.hidden=false;requestAnimationFrame(()=>sideMenu.classList.add('open'));sideMenu.setAttribute('aria-hidden','false');$('sideMenuToggle').setAttribute('aria-expanded','true');document.body.classList.add('menu-open')}
$('sideMenuToggle').addEventListener('click',openSideMenu);
$('sideMenuClose').addEventListener('click',closeSideMenu);
sideBackdrop.addEventListener('click',closeSideMenu);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSideMenu()});
document.querySelectorAll('#sideMenu [data-tab]').forEach(b=>b.addEventListener('click',closeSideMenu));

$('printBtn').onclick=()=>window.print();
(async()=>{try{db=await openDB();const saved=localStorage.getItem('daftar_settings');if(saved)settings={...settings,...JSON.parse(saved)};await resetLegacyProductsOnce();applyTheme(settings.theme||'dark');updateRateUI();await load();await migrateUsdBase();if(rate()>0)await repriceProducts();updateRateUI();try{await saveAutomaticSafetySnapshot();$('backupMsg').textContent='تم حفظ لقطة أمان تلقائية محلياً. يُنصح بتنزيل نسخة JSON والاحتفاظ بها خارج الهاتف.'}catch(snapshotError){$('backupMsg').textContent='تعذر إنشاء لقطة الأمان التلقائية: '+snapshotError.message}refreshRates();refreshMetals();refreshPrayerTimes();setInterval(()=>{if(document.visibilityState==='visible'){refreshRates();refreshMetals();refreshPrayerTimes()}},60*60*1000)}catch(e){alert('تعذر فتح قاعدة البيانات في هذا المتصفح. يرجى استخدام Chrome حديث.')}})();

// SHARAF v46 — guided assistant and step-by-step learning workspace.
(function(){
 const $=id=>document.getElementById(id);
 const networkData={
  syriatel:{items:[['قائمة الباقات والعروض','*999#','تصفح باقات الخطوط مسبقة الدفع'],['إهداء الرصيد','*1233#','تحويل/إهداء رصيد حتى 1000 ليرة وفق المنشور الرسمي'],['باقات التجوال','*151#','باقات تجوال البيانات'],['برنامج شكراً والهدايا','*1111#','الاطلاع على النقاط والهدايا'],['تعبئة قسيمة','*123#','إعادة تعبئة الرصيد']],packages:[
   ['باقة تواصل اجتماعي يومية','4 غيغابايت للتواصل الاجتماعي','40','يوم واحد','*999#'],['باقة إنترنت ساعية','3 غيغابايت','30','3 ساعات','*999#'],['باقة السهرة الشهرية','30 غيغابايت + 500 دقيقة','200','شهرياً — حسب العرض المنشور','*999#']
  ],transfer:'إهداء رصيد حتى 1,000 ل.س لأي رقم سيريتل عبر *1233# أو تطبيق أقرب إليك.'},
  mtn:{items:[['قائمة الباقات','*111#','تصفح باقات الإنترنت والدقائق والرسائل'],['تحويل/إهداء الرصيد','*181#','خدمة تحويل الرصيد بين خطوط MTN؛ راجع الكلفة الظاهرة قبل التأكيد'],['تطبيق MyMTN','*1900#','إدارة الخط ومعرفة العروض'],['باقات الطلاب والمعلمين','*1111#','عروض الفئات المؤهلة بحسب شروط الشركة']],packages:[
   ['باقة توفير ساعية','1000 ميغابايت','10','ساعة واحدة','*111#'],['باقة توفير سوشال','4 غيغابايت','40','حسب شروط الباقة','*111#'],['باقة شهرية','300 دقيقة + 300 رسالة + 1.5 غيغابايت','240','30 يوماً','*111#'],['باقة شهرية','400 دقيقة + 400 رسالة + 6 غيغابايت','480','30 يوماً','*111#'],['باقة شهرية','500 دقيقة + 500 رسالة + 10 غيغابايت','700','30 يوماً','*111#']
  ],transfer:'تحويل الرصيد عبر *181#؛ أعلنت MTN في منشور رسمي عن كلفة 50 ل.س للتحويل في عرض منشور، وقد تختلف التعرفة حسب التحديث وشروط الخط.'}
 };
 let active='syriatel';
 const root=$('telecomDirectory'),packages=$('telecomPackages'),transfer=$('telecomTransfer');
 function copyButton(code){const b=document.createElement('button');b.className='secondary';b.type='button';b.textContent='نسخ الكود';b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(code);b.textContent='تم النسخ ✓'}catch{b.textContent='انسخ: '+code}});return b}
 function renderTelecom(){if(!root)return;root.innerHTML='';networkData[active].items.forEach(([name,code,desc])=>{const el=document.createElement('article');el.className='telecom-entry';const t=document.createElement('strong');t.textContent=name;const p=document.createElement('p');p.textContent=desc;const line=document.createElement('div');line.className='code-line';const c=document.createElement('code');c.dir='ltr';c.textContent=code;line.append(c,copyButton(code));el.append(t,p,line);root.append(el)});
  packages.innerHTML='';networkData[active].packages.forEach(([name,details,price,duration,code])=>{const el=document.createElement('article');el.className='telecom-package';const t=document.createElement('strong');t.textContent=name;const d=document.createElement('p');d.textContent=details;const pr=document.createElement('div');pr.className='price';pr.textContent=price+' ل.س جديدة';const sm=document.createElement('small');sm.textContent=duration+' · التفعيل عبر '+code;const line=document.createElement('div');line.className='code-line';line.append(copyButton(code));el.append(t,d,pr,sm,line);packages.append(el)});
  transfer.innerHTML='';const tr=document.createElement('article');tr.className='telecom-package';tr.textContent=networkData[active].transfer;transfer.append(tr);
 }
 document.querySelectorAll('#telecom .telecom-tab[data-network]').forEach(b=>b.addEventListener('click',()=>{active=b.dataset.network;document.querySelectorAll('#telecom .telecom-tab[data-network]').forEach(x=>x.classList.toggle('active',x===b));renderTelecom()}));renderTelecom();
 // SHARAF v52 — expanded learning paths and subject catalogue
 const topics={
  math:[['الابتدائية','الأعداد والعمليات والكسور والقياس والهندسة'],['الإعدادية','الأعداد النسبية والمعادلات والمتباينات والهندسة والنسب'],['الثانوية','الدوال والمثلثات والنهايات والاشتقاق والتكامل والاحتمالات'],['الجامعية','التفاضل والتكامل والجبر الخطي والمعادلات التفاضلية والإحصاء']],
  physics:[['الابتدائية','الحركة والقوة والطاقة والحرارة والضوء'],['الإعدادية','السرعة والتسارع وقوانين نيوتن والكهرباء البسيطة'],['الثانوية','الميكانيك والطاقة والكهرباء والمغناطيسية والأمواج'],['الجامعية','الميكانيك الكلاسيكي والكهرومغناطيسية والديناميكا الحرارية والفيزياء الحديثة']],
  chemistry:[['الابتدائية','المادة وحالاتها والمخاليط والتغيرات'],['الإعدادية','الذرة والعناصر والمركبات والجدول الدوري والتفاعلات'],['الثانوية','المول والكتلة المولية والمعادلات والروابط والحموض والقواعد'],['الجامعية','الكيمياء العامة والعضوية والتحليلية والاتزان والحركية']],
  arabic:[['الابتدائية','الحروف والقراءة والفهم وبناء الجملة والإملاء والتعبير'],['الإعدادية','أنواع الجمل والإعراب والمشتقات والإملاء والتعبير'],['الثانوية','النحو والصرف والبلاغة والعروض وتحليل النصوص'],['الجامعية','اللسانيات والنقد الأدبي والبلاغة وتحليل الخطاب']],
  english:[['الابتدائية','الحروف والأصوات والمفردات والجمل اليومية والقراءة'],['الإعدادية','الأزمنة الأساسية والضمائر والصفات والقراءة والاستماع'],['الثانوية','الأزمنة المتقدمة والكتابة الأكاديمية والقراءة والمحادثة'],['الجامعية','الكتابة الأكاديمية والقواعد المتقدمة والبحث والعرض الشفهي']],
  biology:[['الابتدائية','الكائنات الحية والنبات والحيوان وأعضاء الجسم'],['الإعدادية','الخلية وأجهزة الجسم والتكاثر والبيئة'],['الثانوية','الوراثة والتطور والتصنيف وأجهزة الجسم والبيئة'],['الجامعية','علم الخلية والوراثة والأحياء الدقيقة والبيئة والفسيولوجيا']],
  geography:[['الابتدائية','الاتجاهات والخرائط والقارات والمحيطات'],['الإعدادية','التضاريس والمناخ والسكان والموارد الطبيعية'],['الثانوية','الجغرافيا الطبيعية والبشرية والاقتصادية والخرائط'],['الجامعية','نظم المعلومات الجغرافية والاستشعار عن بعد والجغرافيا البشرية']],
  history:[['الابتدائية','الزمن والتسلسل التاريخي والحضارات القديمة'],['الإعدادية','حضارات الشرق القديم والتاريخ العربي والعالمي'],['الثانوية','العصور الوسطى والحديثة والتاريخ المعاصر ومناهج البحث'],['الجامعية','مصادر التاريخ والنقد التاريخي وتاريخ الحضارات']],
  computer:[['الابتدائية','أجزاء الحاسوب والاستخدام الآمن والملفات'],['الإعدادية','أنظمة التشغيل والإنترنت والمواطنة الرقمية والخوارزميات'],['الثانوية','أساسيات البرمجة والبيانات والشبكات والأمن الرقمي'],['الجامعية','هياكل البيانات وقواعد البيانات وتطوير الويب والذكاء الاصطناعي']]
 };
 const lessonCatalog={
  math:{'الابتدائية':['الأعداد والعمليات الأربع','القيمة المنزلية والتقريب','الكسور الاعتيادية والعشرية','القياس والهندسة','المحيط والمساحة'],'الإعدادية':['الأعداد النسبية والحقيقية','التعابير الجبرية','المعادلات والمتباينات','التناسب والنسبة المئوية','الهندسة والمثلثات'],'الثانوية':['المعادلات والمتراجحات','الدوال والتمثيل البياني','المثلثات','النهايات والاشتقاق','التكامل والاحتمالات'],'الجامعية':['التفاضل والتكامل','الجبر الخطي','المعادلات التفاضلية','الإحصاء والاحتمالات']},
  physics:{'الابتدائية':['الحركة والقوة','الضوء والصوت','الحرارة والطاقة'],'الإعدادية':['السرعة والتسارع','قوانين نيوتن','الشغل والاستطاعة','الدارة الكهربائية'],'الثانوية':['الحركة والقوى','الطاقة وحفظها','الكهرباء والمغناطيسية','الأمواج والاهتزازات'],'الجامعية':['الميكانيك','الكهرباء والمغناطيسية','الديناميكا الحرارية','الفيزياء الحديثة']},
  chemistry:{'الابتدائية':['المادة وحالاتها','المخاليط والتغيرات'],'الإعدادية':['الذرة والعناصر','المركبات والروابط','الجدول الدوري والتفاعلات'],'الثانوية':['المول والكتلة المولية','المعادلات الكيميائية','الحموض والقواعد','الاتزان الكيميائي'],'الجامعية':['الكيمياء العامة','الكيمياء العضوية','الكيمياء التحليلية','الاتزان والحركية']},
  arabic:{'الابتدائية':['الحروف والقراءة','الجملة الاسمية والفعلية','التاء المربوطة والمفتوحة','التعبير الكتابي'],'الإعدادية':['المبتدأ والخبر','الفاعل والمفعول به','كان وأخواتها','الهمزات والإملاء'],'الثانوية':['النواسخ والإعراب','المشتقات والصرف','البلاغة والصور البيانية','تحليل النص الأدبي'],'الجامعية':['علم اللغة','النقد الأدبي','تحليل الخطاب','العروض والقافية']},
  english:{'الابتدائية':['Alphabet and sounds','Basic vocabulary','Present simple','Everyday sentences'],'الإعدادية':['Present and past tenses','Pronouns and adjectives','Reading comprehension','Question forms'],'الثانوية':['Conditionals and passive voice','Reported speech','Essay writing','Listening and speaking'],'الجامعية':['Academic writing','Advanced grammar','Research vocabulary','Presentation skills']},
  biology:{'الابتدائية':['الكائنات الحية','أجزاء النبات','أعضاء جسم الإنسان'],'الإعدادية':['الخلية وأجزاؤها','أجهزة جسم الإنسان','السلاسل الغذائية'],'الثانوية':['الوراثة والحمض النووي','الانقسام الخلوي','التطور والتنوع الحيوي'],'الجامعية':['علم الوراثة','الأحياء الدقيقة','علم وظائف الأعضاء','علم البيئة']},
  geography:{'الابتدائية':['القارات والمحيطات','الاتجاهات الأصلية','قراءة الخريطة'],'الإعدادية':['التضاريس والمناخ','السكان والهجرة','الموارد الطبيعية'],'الثانوية':['الجغرافيا الطبيعية','الجغرافيا البشرية','الجغرافيا الاقتصادية'],'الجامعية':['نظم المعلومات الجغرافية GIS','الاستشعار عن بعد','التحليل المكاني']},
  history:{'الابتدائية':['مفهوم الزمن التاريخي','الحضارات القديمة','آثار بلادي'],'الإعدادية':['بلاد الرافدين ومصر القديمة','الحضارة اليونانية والرومانية','التاريخ العربي'],'الثانوية':['العصور الوسطى','العصر الحديث','التاريخ المعاصر'],'الجامعية':['منهج البحث التاريخي','نقد المصادر والوثائق','تاريخ الحضارات']},
  computer:{'الابتدائية':['مكونات الحاسوب','الملفات والمجلدات','السلامة على الإنترنت'],'الإعدادية':['أنظمة التشغيل','الخوارزميات والمخططات','المواطنة الرقمية'],'الثانوية':['مبادئ البرمجة','المتغيرات والشروط والحلقات','الشبكات والأمن الرقمي'],'الجامعية':['Python ومبادئ البرمجة','هياكل البيانات','قواعد البيانات','مقدمة في الذكاء الاصطناعي']}
 };
 function renderTopics(){const stage=$('eduStage')?.value,sub=$('eduSubject')?.value,root=$('eduTopics'),grade=$('eduGrade'),lesson=$('eduLesson');if(!root)return;const grades={'الابتدائية':['الصف الأول','الصف الثاني','الصف الثالث','الصف الرابع','الصف الخامس','الصف السادس'],'الإعدادية':['الصف السابع','الصف الثامن','الصف التاسع'],'الثانوية':['الصف العاشر','الصف الحادي عشر العلمي','الصف الحادي عشر الأدبي','الصف الثالث الثانوي العلمي','الصف الثالث الثانوي الأدبي'],'الجامعية':['السنة الجامعية الأولى','السنة الجامعية الثانية','السنة الجامعية الثالثة','السنة الجامعية الرابعة']};if(grade){const prior=grade.value;grade.innerHTML='';(grades[stage]||[]).forEach(v=>{const o=document.createElement('option');o.textContent=v;grade.append(o)});if((grades[stage]||[]).includes(prior))grade.value=prior}const names={math:'الرياضيات',physics:'الفيزياء',chemistry:'الكيمياء',arabic:'اللغة العربية',english:'اللغة الإنجليزية',biology:'الأحياء والعلوم',geography:'الجغرافيا',history:'التاريخ والحضارات',computer:'الحاسوب والبرمجة'};const lessons=lessonCatalog[sub]?.[stage]||[];if(lesson){const prior=lesson.value;lesson.innerHTML='';lessons.forEach(v=>{const o=document.createElement('option');o.textContent=v;lesson.append(o)});if(lessons.includes(prior))lesson.value=prior}root.innerHTML='';const el=document.createElement('article');el.className='edu-topic';const title=document.createElement('strong');title.textContent=names[sub]+' — '+(grade?.value||stage)+' — '+(lesson?.value||'');const p=document.createElement('p');const stageTopics=topics[sub]?.find(x=>x[0]===stage)?.[1]||'';p.textContent='محاور مقترحة: '+stageTopics+'. اختر موضوعاً من القائمة لمتابعة التعلم. المحتوى إرشادي عام وليس نقلاً عن كتاب رسمي.';el.append(title,p);root.append(el)}
 $('eduStage')?.addEventListener('change',renderTopics);$('eduSubject')?.addEventListener('change',renderTopics);$('eduGrade')?.addEventListener('change',renderTopics);$('eduLesson')?.addEventListener('change',renderTopics);renderTopics();
 // Interactive mini-quiz: authored practice questions with immediate feedback.
 const quizBank={
  math:[['ما ناتج 7 × 8؟',['54','56','64','48'],1,'نضرب 7 في 8 فنحصل على 56.'],['إذا كان 25٪ من 200، فما الناتج؟',['25','40','50','75'],2,'25٪ تساوي ربع العدد؛ 200 ÷ 4 = 50.'],['مجموع زوايا المثلث؟',['90°','180°','270°','360°'],1,'مجموع الزوايا الداخلية لأي مثلث يساوي 180 درجة.']],
  physics:[['ما وحدة قياس القوة في النظام الدولي؟',['الجول','النيوتن','الواط','الأمبير'],1,'تقاس القوة بالنيوتن (N).'],['السرعة تساوي:',['الزمن ÷ المسافة','المسافة × الزمن','المسافة ÷ الزمن','الكتلة × التسارع'],2,'السرعة المتوسطة = المسافة المقطوعة ÷ الزمن.']],
  chemistry:[['ما الرمز الكيميائي للماء؟',['CO₂','H₂O','O₂','NaCl'],1,'يتكون جزيء الماء من ذرتي هيدروجين وذرة أكسجين.'],['ما العدد الذري للكربون؟',['6','8','12','14'],0,'العدد الذري للكربون هو 6، أي لديه ستة بروتونات.']],
  arabic:[['أي الكلمات الآتية فعل ماضٍ؟',['يكتب','اكتب','كتب','كاتب'],2,'«كتب» فعل ماضٍ يدل على حدث وقع في الزمن الماضي.'],['ما نوع الجملة «العلمُ نورٌ»؟',['فعلية','اسمية','شرطية','استفهامية'],1,'بدأت الجملة باسم، فهي جملة اسمية.']],
  english:[['Choose the correct form: She ___ to school every day.',['go','goes','going','gone'],1,'مع الفاعل المفرد الغائب في المضارع البسيط نضيف s للفعل: goes.'],['What is the opposite of “early”?',['Fast','Late','Near','Easy'],1,'عكس early هو late.']],
  biology:[['ما الوحدة الأساسية لبناء الكائنات الحية؟',['النسيج','العضو','الخلية','الجهاز'],2,'الخلية هي الوحدة البنيوية والوظيفية الأساسية للكائن الحي.'],['أي جزء من النبات يمتص الماء غالباً؟',['الأوراق','الجذور','الأزهار','الثمار'],1,'تمتص الجذور الماء والأملاح المعدنية من التربة.']],
  geography:[['ما أكبر محيط على الأرض؟',['الأطلسي','الهندي','المتجمد الشمالي','الهادئ'],3,'المحيط الهادئ هو الأكبر مساحة بين محيطات العالم.'],['ما الأداة الأساسية لتمثيل سطح الأرض؟',['الخريطة','الميزان','المجهر','المقياس الحراري'],0,'الخريطة تمثيل مصغر لسطح الأرض أو جزء منه وفق مقياس ورموز.']],
  history:[['أي حضارة ارتبطت بالكتابة المسمارية في بلاد الرافدين؟',['السومرية','الرومانية','الفينيقية','الإغريقية'],0,'ارتبط أقدم استخدام معروف للكتابة المسمارية بالسومريين في جنوب بلاد الرافدين.'],['ما فائدة الخط الزمني في دراسة التاريخ؟',['قياس الحرارة','ترتيب الأحداث زمنياً','رسم الخرائط','حساب المساحة'],1,'يساعد الخط الزمني على ترتيب الأحداث وفهم تعاقبها ومددها.']],
  computer:[['ما وظيفة نظام التشغيل؟',['إدارة موارد الحاسوب','زيادة حجم الشاشة','شحن البطارية','تنظيف لوحة المفاتيح'],0,'يدير نظام التشغيل موارد الجهاز ويتيح تشغيل التطبيقات والتعامل مع الملفات.'],['ما المقصود بالخوارزمية؟',['لغة جهاز فقط','خطوات مرتبة لحل مشكلة','نوع شاشة','ملف صورة'],1,'الخوارزمية مجموعة خطوات واضحة ومنتهية لحل مسألة أو تنفيذ مهمة.']]
 };
 let currentQuiz=null,quizScore=0,quizAnswered=0,quizSelection=-1;
 function newQuizQuestion(){const key=$('eduQuizSubject')?.value||'math',arr=quizBank[key]||quizBank.math;currentQuiz=arr[Math.floor(Math.random()*arr.length)];quizSelection=-1;$('eduQuizQuestion').textContent=currentQuiz[0];const root=$('eduQuizChoices');root.innerHTML='';currentQuiz[1].forEach((choice,i)=>{const b=document.createElement('button');b.type='button';b.className='edu-quiz-choice';b.textContent=choice;b.addEventListener('click',()=>{quizSelection=i;root.querySelectorAll('button').forEach(x=>x.classList.toggle('selected',x===b))});root.append(b)});$('eduQuizFeedback').textContent='نتيجتك: '+quizScore+' إجابة صحيحة من '+quizAnswered+'.'}
 $('eduQuizNew')?.addEventListener('click',newQuizQuestion);$('eduQuizSubject')?.addEventListener('change',()=>{quizScore=0;quizAnswered=0;newQuizQuestion()});$('eduQuizCheck')?.addEventListener('click',()=>{if(!currentQuiz){$('eduQuizFeedback').textContent='اضغط «سؤال جديد» أولاً.';return}if(quizSelection<0){$('eduQuizFeedback').textContent='اختر إجابة أولاً.';return}const buttons=[...$('eduQuizChoices').querySelectorAll('button')];buttons.forEach((b,i)=>{b.disabled=true;if(i===currentQuiz[2])b.classList.add('selected')});quizAnswered++;if(quizSelection===currentQuiz[2]){quizScore++;$('eduQuizFeedback').textContent='إجابة صحيحة ✓ '+currentQuiz[3]}else{$('eduQuizFeedback').textContent='ليست صحيحة. الإجابة الصحيحة: '+currentQuiz[1][currentQuiz[2]]+'. '+currentQuiz[3]}$('eduQuizFeedback').textContent+=' | النتيجة: '+quizScore+' من '+quizAnswered});
 // Local-only daily study planner.
 const planKey='sharafEduPlanV52';let studyPlan=[];try{studyPlan=JSON.parse(localStorage.getItem(planKey)||'[]')}catch{studyPlan=[]}
 function renderStudyPlan(){const root=$('eduPlanList');if(!root)return;root.innerHTML='';if(!studyPlan.length){root.textContent='لم تضف مهاماً بعد.';return}studyPlan.forEach((item,i)=>{const row=document.createElement('div');row.className='edu-plan-item';const name=document.createElement('span');name.textContent=item.name;const mins=document.createElement('small');mins.textContent=item.minutes+' دقيقة';const done=document.createElement('button');done.type='button';done.className='secondary';done.textContent='حذف';done.addEventListener('click',()=>{studyPlan.splice(i,1);localStorage.setItem(planKey,JSON.stringify(studyPlan));renderStudyPlan()});row.append(name,mins,done);root.append(row)})}
 $('eduPlanAdd')?.addEventListener('click',()=>{const name=$('eduPlanSubject').value.trim(),minutes=Number($('eduPlanMinutes').value);if(!name){$('eduPlanSubject').focus();return}if(!Number.isInteger(minutes)||minutes<5||minutes>300){$('eduPlanMinutes').focus();return}studyPlan.push({name,minutes});localStorage.setItem(planKey,JSON.stringify(studyPlan));$('eduPlanSubject').value='';renderStudyPlan()});renderStudyPlan();
 // Only the three implemented numerical solvers are advertised as step-by-step solvers.
 const numericalSubjects=['math','physics','chemistry'];
 $('studySolve')?.addEventListener('click',()=>{if(!numericalSubjects.includes($('eduSubject').value)){$('studyResult').textContent='حل المسائل التلقائي لهذه المادة غير مفعّل بعد. استخدم قائمة الدروس والمصادر والاختبارات التفاعلية، وسنضيف شروحاً وتمارين مخصصة لها تدريجياً.';return}$('studyResult').textContent=solveStudyProblem($('studyQuestion').value,$('eduSubject').value)});

 // Safe arithmetic parser: accepts only numeric literals, + - * / % ^ and parentheses.
 function calc(expr){if(!/^[0-9+\-*/().%^\s]+$/.test(expr))throw Error('استخدم الأرقام والعمليات الحسابية فقط.');const tokens=expr.match(/\d+(?:\.\d+)?|[()+\-*/%^]/g)||[];let i=0;function primary(){let t=tokens[i++];if(t==='('){let v=add();if(tokens[i++]!==')')throw Error('الأقواس غير متوازنة.');return v}if(t==='-')return -primary();if(t==='+')return primary();if(!t||!/^\d/.test(t))throw Error('تحقق من صيغة المسألة.');return Number(t)}function power(){let v=primary();if(tokens[i]==='^'){i++;v=Math.pow(v,power())}return v}function mul(){let v=power();while(['*','/','%'].includes(tokens[i])){let op=tokens[i++],r=power();v=op==='*'?v*r:op==='/'?v/r:v%r}return v}function add(){let v=mul();while(['+','-'].includes(tokens[i])){let op=tokens[i++],r=mul();v=op==='+'?v+r:v-r}return v}const v=add();if(i!==tokens.length||!Number.isFinite(v))throw Error('تعذر حساب الناتج؛ تحقق من القسمة على صفر وصحة التعبير.');return v}

 function normDigits(v){return String(v).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٫،]/g,'.').replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-')}
 function fmt(n){return Number(n.toFixed(6)).toLocaleString('en-US')}
 function solveStudyProblem(raw,subject){const q=normDigits(raw).replace(/\s+/g,' ').trim();let m;if(!q)return 'اكتب نص المسألة أولاً.';
  if((subject==='math'||/معادلة|نسبة مئوية|مساحة دائرة/.test(q))&&(m=q.match(/(?:حل المعادلة\s*)?(-?\d+(?:\.\d+)?)\s*\*?\s*x\s*([+-])\s*(\d+(?:\.\d+)?)\s*=\s*(-?\d+(?:\.\d+)?)/i))){const a=Number(m[1]),b=(m[2]==='+'?1:-1)*Number(m[3]),c=Number(m[4]);if(!a)return 'المعامل أمام x يساوي صفراً.';const x=(c-b)/a;return `فهم المسألة: نريد إيجاد x في ${m[1]}x ${m[2]} ${m[3]} = ${m[4]}\n\nالخطوة 1 — ننقل الحد الثابت إلى الطرف الآخر: ${m[1]}x = ${fmt(c-b)}\nالخطوة 2 — نقسم الطرفين على معامل x (${m[1]}).\nالخطوة 3 — x = ${fmt(c-b)} ÷ ${m[1]} = ${fmt(x)}\nالتحقق: ${fmt(a*x+b)} = ${fmt(c)}، إذن الحل صحيح.`}
  if(/نسبة|النسبة|كم.*٪|كم.*%/.test(q)&&(m=q.match(/.*?(-?\d+(?:\.\d+)?)\s*(?:من|\/|من أصل)\s*(-?\d+(?:\.\d+)?)/))){const part=Number(m[1]),whole=Number(m[2]);if(!whole)return 'لا يمكن أن يكون الكل صفراً.';return `المعطيات: الجزء = ${part}، والكل = ${whole}\nالقانون: النسبة المئوية = (الجزء ÷ الكل) × 100\nالتعويض: (${part} ÷ ${whole}) × 100\nالحساب: ${fmt(part/whole)} × 100 = ${fmt(part/whole*100)}٪\nالنتيجة: ${fmt(part/whole*100)}٪.`}
  if(subject==='physics'||/السرعة|القوة|الكثافة|قانون أوم|الجهد/.test(q)){
   if((m=q.match(/(?:سرعة|السرعة).*?(\d+(?:\.\d+)?)\s*(?:متر|م).*?(?:خلال|زمن|ثوان|ثانية).*?(\d+(?:\.\d+)?)/i))){const d=Number(m[1]),t=Number(m[2]);if(t>0)return `المعطيات: المسافة = ${d} متر، الزمن = ${t} ثانية\nالمطلوب: السرعة\nالقانون: السرعة = المسافة ÷ الزمن\nالتعويض: v = ${d} ÷ ${t}\nالحساب: v = ${fmt(d/t)} متر/ثانية\nالنتيجة: السرعة = ${fmt(d/t)} متر/ثانية.`}
   if((m=q.match(/(?:قوة|القوة).*?(\d+(?:\.\d+)?)\s*(?:كغ|كيلوغرام).*?(?:تسارع|بتسارع).*?(\d+(?:\.\d+)?)/i))){const mass=Number(m[1]),acc=Number(m[2]);return `المعطيات: الكتلة = ${mass} كغ، التسارع = ${acc} م/ث²\nالقانون: F = m × a (قانون نيوتن الثاني)\nالتعويض: F = ${mass} × ${acc}\nالنتيجة: القوة = ${fmt(mass*acc)} نيوتن.`}
   if((m=q.match(/(?:كثافة|الكثافة).*?(\d+(?:\.\d+)?)\s*(?:غ|غرام).*?(\d+(?:\.\d+)?)\s*(?:سم3|سم³|سم مكعب)/i))){const mass=Number(m[1]),vol=Number(m[2]);if(vol>0)return `المعطيات: الكتلة = ${mass} غ، الحجم = ${vol} سم³\nالقانون: الكثافة = الكتلة ÷ الحجم\nالتعويض: ${mass} ÷ ${vol}\nالنتيجة: الكثافة = ${fmt(mass/vol)} غ/سم³.`}
   return 'لم أتعرف بعد على صيغة هذه المسألة الفيزيائية. اكتب المعطيات مع وحداتها بوضوح أو استخدم حاسبة قوانين الفيزياء.'}
  if(subject==='chemistry'||/كتلة مولية|مولية الماء|H2O|CO2|NaCl|H2SO4|CaCO3|NH3|CH4/.test(q)){const f={H2O:['الماء',18.015],CO2:['ثاني أكسيد الكربون',44.01],NaCl:['كلوريد الصوديوم',58.44],H2SO4:['حمض الكبريتيك',98.079],CaCO3:['كربونات الكالسيوم',100.086],NH3:['الأمونيا',17.031],CH4:['الميثان',16.043]};const key=Object.keys(f).find(k=>q.includes(k));if(key)return `المركب: ${f[key][0]} (${key})\nنحسب مساهمة كل عنصر وفق عدد ذراته وكتلته الذرية، ثم نجمع المساهمات.\nالنتيجة التقريبية: ${f[key][1]} غرام/مول.`}
  if(/مساحة دائرة/.test(q)&&(m=q.match(/(?:نصف قطرها|نصف القطر)\s*(\d+(?:\.\d+)?)/))){const r=Number(m[1]);return `المعطيات: نصف القطر r = ${r}\nالقانون: مساحة الدائرة = π × r²\nالتعويض: A = π × ${r}²\nالنتيجة: A ≈ ${fmt(Math.PI*r*r)} وحدة مربعة.`}
  const e=q.match(/[0-9][0-9\s()+\-*/.%^]*/);if(e&&/[+*/^]/.test(e[0])){try{return `التعبير الحسابي: ${e[0].trim()}\nنراعي ترتيب العمليات: الأقواس ثم الأسس ثم الضرب والقسمة ثم الجمع والطرح.\nالناتج = ${fmt(calc(e[0].trim()))}`}catch{}}
  return 'لم أتعرف على نوع المسألة المدعوم بعد. اكتب السؤال كاملاً وحدد المعطيات والمطلوب والوحدات. لن أخمّن حلاً غير موثوق.'}

 $('studyExample')?.addEventListener('click',()=>{const ex={math:'حل المعادلة 3x + 4 = 19',physics:'احسب السرعة إذا قطعت سيارة 120 متر خلال 10 ثوانٍ',chemistry:'احسب الكتلة المولية للماء H2O',arabic:'أعرب الجملة: العلم نور',english:'Write five sentences about your daily routine.',biology:'ما وظيفة الجذور في النبات؟',geography:'اذكر الفرق بين الطقس والمناخ.',history:'اذكر ميزتين من مميزات الحضارة السومرية.',computer:'اكتب خطوات خوارزمية لحساب مجموع عددين.'};const subject=$('eduSubject').value;$('studyQuestion').value=ex[subject]||'';if(['math','physics','chemistry'].includes(subject))$('studyResult').textContent=solveStudyProblem($('studyQuestion').value,subject);else $('studyResult').textContent='تم تحميل مثال تدريبي. استخدمه للمراجعة أو الاختبار الذاتي؛ الحل التلقائي لهذه المادة غير مفعّل في هذه النسخة بعد.'});

 $('mathSolve')?.addEventListener('click',()=>{try{$('mathResult').textContent='الناتج = '+calc($('mathExpression').value)}catch(e){$('mathResult').textContent=e.message}});
 const formula=$('physicsFormula'),a=$('physicsA'),b=$('physicsB');function formulaLabels(){const map={speed:['المسافة (متر)','الزمن (ثانية)','السرعة (متر/ثانية)'],force:['الكتلة (كغ)','التسارع (متر/ثانية²)','القوة (نيوتن)'],density:['الكتلة (غرام)','الحجم (سم³)','الكثافة (غ/سم³)'],ohm:['التيار (أمبير)','المقاومة (أوم)','الجهد (فولت)'],work:['القوة (نيوتن)','الإزاحة (متر)','الشغل (جول)'],power:['الشغل (جول)','الزمن (ثانية)','الاستطاعة (واط)']};const x=map[formula.value];$('physicsALabel').textContent=x[0];$('physicsBLabel').textContent=x[1];$('physicsSolve').textContent='احسب '+x[2]}
 formula?.addEventListener('change',formulaLabels);formulaLabels();$('physicsSolve')?.addEventListener('click',()=>{const x=Number(a.value),y=Number(b.value);if(a.value===''||b.value===''||!Number.isFinite(x)||!Number.isFinite(y)){ $('physicsResult').textContent='أدخل قيمتين صحيحتين.';return}let v,unit;switch(formula.value){case'speed':v=x/y;unit='متر/ثانية';break;case'force':v=x*y;unit='نيوتن';break;case'density':v=x/y;unit='غرام/سم³';break;case'ohm':v=x*y;unit='فولت';break;case'work':v=x*y;unit='جول';break;case'power':v=x/y;unit='واط'}$('physicsResult').textContent=Number.isFinite(v)?'الناتج = '+v.toLocaleString('ar')+' '+unit:'لا يمكن القسمة على صفر.'});
 const molar={H2O:18.015,CO2:44.01,NaCl:58.44,H2SO4:98.079,CaCO3:100.086,NH3:17.031,CH4:16.043};$('chemSolve')?.addEventListener('click',()=>{$('chemResult').textContent='الكتلة المولية للمركب = '+molar[$('chemCompound').value]+' غرام/مول.'});
 // SHARAF v50 — local cross-platform assistant, section search and direct navigation.
 const chat=$('assistantChat'),input=$('assistantInput');
 const tabNames={home:'الرئيسية',news:'شرف الأخبار',rates:'الاقتصاد والأسواق',products:'الأسعار والتجارة',history:'سجل الأسعار',calc:'الحاسبة والأرباح',convert:'محول العملات',knowledge:'موسوعة هل تعلم',matches:'المباريات',prayer:'أوقات الصلاة',wisdom:'التقويم والحكمة',shamcash:'شام كاش',services:'شرف الخدمات',telecom:'شرف الاتصالات',satellite:'ترددات الأقمار الصناعية',assistant:'مساعد شرف الذكي',education:'شرف التعليم',mythology:'عالم الأساطير والخيال',poetry:'ديوان الشعر',humanhistory:'تاريخ البشرية والحضارات',religionshistory:'تاريخ الأديان والأنبياء',secrets:'الروايات والأسرار العالمية',folktales:'حكايات من العالم',recipes:'وصفاتي',planting:'متى تزرع؟',livestock:'تربية الدواجن والحيوانات',backup:'النسخ الاحتياطي ونقل البيانات',notifications:'مركز الإشعارات',more:'المزيد',worldprices:'الأسعار العالمية والمحلية',technology:'عالم التكنولوجيا',shopping:'دليل التسوق الذكي',government:'الخدمات الحكومية السورية',transport:'المواصلات والسفر',jobs:'فرص العمل والمنح',realestate:'دليل العقارات',weather:'الطقس والإرشاد الزراعي',budget:'الميزانية المنزلية',debts:'الديون والمستحقات',documents:'ماسح المستندات',marketplace:'سوق شرف المحلي'};
 function addMsg(text,who,tab){const el=document.createElement('div');el.className='assistant-message '+who;const p=document.createElement('p');p.textContent=text;el.append(p);if(tab&&tabNames[tab]){const b=document.createElement('button');b.type='button';b.className='assistant-open-section';b.textContent='فتح قسم «'+tabNames[tab]+'»';b.addEventListener('click',()=>{const target=document.querySelector('[data-tab="'+tab+'"]');if(target)target.click();else showSharafPanel(tab)});el.append(b)}chat.append(el);chat.scrollTop=chat.scrollHeight}
 function norm(v){return (v||'').toLocaleLowerCase('ar').normalize('NFD').replace(/[\u064b-\u065f\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[ؤئ]/g,'ء').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim()}
 const routes=[
  {tab:'recipes',re:/وصف|طبخ|اكل|طعام|حلويات|مطبخ|كبسه|كبه|تبوله|مقلوبه/},
  {tab:'planting',re:/زراع|ازرع|مواعيد الزرع|قمح|شعير|بطاطا|بندوره|طماطم|اشجار|نبات|شتل|ري المحاصيل/},
  {tab:'livestock',re:/دواجن|دجاج|فروج|بيض|اغنام|ماعز|ابقار|مواشي|حيوانات|تربيه|قطيع|اعلاف/},
  {tab:'telecom',re:/سيريتل|mtn|ام تي ان|باقه|باقات|رصيد|كود اتصال|اتصالات|انترنت الهاتف/},
  {tab:'products',re:/اسعار|سعر|مواد|منتج|بيع|شراء|ربح|تجاره|فاتوره/},
  {tab:'rates',re:/صرف|دولار|ليره|عمله|ذهب|فضه|سعر الصرف/},
  {tab:'calc',re:/حاسبه|احسب|حساب|نسبه مئويه|ارباح|عمليه حسابيه/},
  {tab:'convert',re:/حول العمله|تحويل العملات|تحويل دولار|تحويل يورو/},
  {tab:'education',re:/رياضيات|فيزياء|كيمياء|مدرسه|درس|معادله|مساله|واجب|تعليم|طالب|امتحان/},
  {tab:'news',re:/اخبار|خبر|سوريا اليوم|اخر المستجدات|سياسه|اقتصاد العالم/},
  {tab:'matches',re:/مباراه|مباريات|كره القدم|دوري|ريال مدريد|برشلونه|ليفربول|نتيجه المباراه/},
  {tab:'prayer',re:/صلاه|الصلاة|اذان|مواقيت/},
  {tab:'backup',re:/نسخه احتياطيه|نسخ احتياطي|نقل البيانات|استعاده البيانات|تصدير البيانات/},
  {tab:'shamcash',re:/شام كاش|qr|دفع|رمز الدفع/},
  {tab:'poetry',re:/شعر|قصيده|المتنبي|نزار قباني|درويش/},
  {tab:'mythology',re:/اسطوره|جلجامش|اطلانطس|خيال علمي|نبوءه/},
  {tab:'religionshistory',re:/اديان|دين|انبياء|رسل|القران|التوراه|الانجيل|موسى|ابراهيم|عيسي|محمد|بوذيه|هندوسيه|زرادشتيه|الحاد|استشراق/},
  {tab:'humanhistory',re:/تاريخ|حضاره|سومر|روما|مصر القديمه|بلاد الرافدين/},
  {tab:'secrets',re:/مخطوطات البحر الميت|اسرار|وثائق|لغز عالمي/},
  {tab:'folktales',re:/حكايه|حكايات|قصه شعبيه|السندباد|علاء الدين/},
  {tab:'knowledge',re:/معلومه|هل تعلم|ثقافه|علوم|معرفه/},
  {tab:'services',re:/خدمات|دليل الخدمات|مساعده يوميه/}
 ];
 function searchSections(q){const words=norm(q).split(' ').filter(w=>w.length>2);const hits=[];document.querySelectorAll('main .panel').forEach(panel=>{if(panel.id==='assistant'||panel.id==='home')return;const nodes=[...panel.querySelectorAll('h2,h3,h4,p,li,td,.news-item,.edu-topic,.recipe-card,.plant-card')];let best=null;for(const node of nodes){const txt=(node.innerText||node.textContent||'').replace(/\s+/g,' ').trim();if(txt.length<24)continue;const n=norm(txt);let score=0;words.forEach(w=>{if(n.includes(w))score+=w.length>5?3:1});if(score&&(!best||score>best.score))best={score,text:txt.slice(0,260)}}if(best)hits.push({tab:panel.id,...best})});return hits.sort((a,b)=>b.score-a.score).slice(0,3)}
 function todayInfo(){
  const now=new Date();
  const greg=now.toLocaleDateString('ar-SY',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
  let hijri='';try{hijri=new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'}).format(now)}catch(e){}
  const key=String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
  const events={
   '01-01':['1801 — دخول التقويم الميلادي عامه الجديد وفق التقويم الغريغوري الحديث.','1892 — افتتاح جزيرة إليس لاستقبال المهاجرين في نيويورك.'],
   '02-11':['1979 — انتصار الثورة الإيرانية وإعلان قيام الجمهورية الإسلامية.','1990 — إطلاق سراح نيلسون مانديلا بعد 27 عاماً في السجن.'],
   '03-08':['1917 — انطلاق احتجاجات نسائية واسعة في بتروغراد خلال الثورة الروسية وفق التقويم الغريغوري.','1975 — احتفال الأمم المتحدة رسمياً باليوم الدولي للمرأة.'],
   '04-12':['1961 — يوري غاغارين يصبح أول إنسان يسافر إلى الفضاء.','1981 — إطلاق أول مكوك فضائي أمريكي، كولومبيا.'],
   '05-01':['1886 — إضراب عمال شيكاغو الذي ارتبط بتاريخ عيد العمال العالمي.','1890 — إحياء عيد العمال في عدد من البلدان للمرة الأولى.'],
   '06-05':['1967 — اندلاع حرب الأيام الستة في الشرق الأوسط.','1972 — انعقاد أول مؤتمر للأمم المتحدة حول البيئة البشرية في ستوكهولم.'],
   '07-20':['1969 — هبوط أبولو 11 على سطح القمر ومشي نيل أرمسترونغ عليه.','1976 — هبوط مركبة فايكنغ 1 على سطح المريخ.'],
   '08-13':['1961 — بدء بناء جدار برلين.','1926 — ولادة فيدل كاسترو.'],
   '09-21':['1937 — نشر رواية الهوبيت للكاتب ج. ر. ر. تولكين.','1981 — استقلال بليز عن المملكة المتحدة.'],
   '10-24':['1945 — دخول ميثاق الأمم المتحدة حيز التنفيذ.','1929 — الخميس الأسود في بورصة نيويورك ضمن أحداث الكساد الكبير.'],
   '11-09':['1989 — فتح معابر جدار برلين وبدء انهياره.','1938 — pogrom ليلة الكريستال ضد اليهود في ألمانيا النازية والنمسا.'],
   '12-01':['1918 — أصبحت آيسلندا دولة ذات سيادة باتحادها مع الدنمارك.','1955 — رفضت روزا باركس التخلي عن مقعدها في حافلة بمدينة مونتغومري، في حدث بارز من حركة الحقوق المدنية الأمريكية.','1959 — توقيع معاهدة أنتاركتيكا لتخصيص القارة للأغراض السلمية والبحث العلمي.','1988 — إحياء اليوم العالمي الأول للإيدز.']
  };
  let out='📅 تاريخ اليوم: '+greg+(hijri?'\n🗓️ التاريخ الهجري التقريبي: '+hijri:'');
  const list=events[key];
  if(list&&list.length)out+='\n\n🏛️ ماذا حدث في مثل هذا اليوم؟\n'+list.map((x,i)=>(i+1)+'. '+x).join('\n');
  else out+='\n\n📚 لا تتوفر في قاعدة الأحداث المحلية الحالية أحداث موثقة مضافة لهذا اليوم تحديداً. يمكن توسيع سجل الأحداث التاريخية في تحديث لاحق.';
  out+='\n\nالمراجع التاريخية للأحداث المختارة: الموسوعة البريطانية، الأرشيف الوطني الأمريكي، أمانة معاهدة أنتاركتيكا، وبرنامج الأمم المتحدة المشترك المعني بفيروس نقص المناعة البشرية/الإيدز (UNAIDS).';
  out+='\nملاحظة: التاريخ الهجري محسوب تقويمياً وقد يختلف يوماً بحسب الرؤية والتقويم الرسمي في بلدك.';
  return out;
 }
 function reply(q){const t=norm(q),mode=$('assistantMode').value,level=$('assistantLevel').value;
  if(/(ما|كم|شو|ايش)?\s*(تاريخ|تاريخه|اليوم|تاريخ اليوم)|ماذا حدث في مثل هذا اليوم|ما حدث في مثل هذا اليوم|حدث اليوم|مثل هذا اليوم/.test(t))return {text:todayInfo(),tab:null};
  if(mode==='solve'||/حل|احسب|معادله|مساله|نسبه مئويه/.test(t)){const result=solveStudyProblem(q,$('eduSubject').value);if(!/لم اتعرف|لم أتعرف/.test(result))return {text:result,tab:/رياضيات|فيزياء|كيمياء|معادله|مساله/.test(t)?'education':'calc'};}
  if(/نيوتن/.test(t))return {text:'قانون نيوتن الثاني: القوة المحصلة تساوي الكتلة مضروبة بالتسارع. F = m × a. مثال: كتلة 2 كغ وتسارع 3 م/ث²؛ القوة = 6 نيوتن.'+(level==='advanced'?' وحدة القوة هي kg·m/s² وتسمى نيوتن (N).':''),tab:'education'};
  if(/منصه شرف|كيف استخدم|كيف ابدا|الاقسام|دليل المنصه/.test(t))return {text:'أستطيع إرشادك إلى جميع أقسام المنصة. اكتب اسم الخدمة أو الموضوع، أو استخدم أزرار الوصول السريع. تشمل المنصة الأخبار والأسواق والأسعار والاتصالات والتعليم والموسوعات ووصفاتي والزراعة وتربية الحيوانات والنسخ الاحتياطي.',tab:'home'};
  if(mode==='write'||/اكتب|صياغه|رساله|موضوع/.test(t))return {text:'يمكنني مساعدتك في إعداد مسودة قصيرة. اكتب موضوع النص والجهة التي سيوجّه إليها والنبرة المطلوبة: رسمية أو ودية أو مختصرة. ملاحظة: لا أستطيع في هذه النسخة إنشاء نصوص طويلة مفتوحة مثل نموذج توليدي متصل.',tab:null};
  if(mode==='summarize'||/لخص|تلخيص|اختصر/.test(t))return {text:'ألصق النص الذي تريد تلخيصه هنا. يمكنني مساعدتك في تنظيم النصوص القصيرة، أما التحليل الطويل والمتقدم فيحتاج إلى ربط آمن بنموذج لغوي في مرحلة لاحقة.',tab:null};
  const hits=searchSections(q);if(hits.length){const lines=hits.map((h,i)=>(i+1)+'. '+tabNames[h.tab]+': '+h.text);return {text:'وجدت هذه المعلومات داخل المنصة:\n'+lines.join('\n\n')+'\n\nهذه النتائج مستخرجة من المحتوى الموجود حالياً في صفحات المنصة، وقد لا تغطي كل جوانب سؤالك.',tab:hits[0].tab}}
  const route=routes.find(x=>x.re.test(t));if(route)return {text:'يبدو أن القسم الأنسب لسؤالك هو «'+tabNames[route.tab]+'». يمكنك فتحه مباشرة من الزر أدناه.',tab:route.tab};
  if(/عنصر|مركب/.test(t))return {text:'العنصر مادة نقية تتكون من نوع واحد من الذرات مثل الحديد Fe. أما المركب فيتكون من اتحاد عنصرين أو أكثر كيميائياً بنسبة ثابتة، مثل الماء H₂O وكلوريد الصوديوم NaCl.',tab:'education'};
  return {text:'لم أعثر على نتيجة مطابقة في المحتوى المحلي. جرّب كلمات مفتاحية أقصر، أو اذكر اسم القسم الذي تقصده. أستطيع البحث في أقسام المنصة وفتح القسم المناسب، لكنني لست متصلاً حالياً بنموذج ذكاء اصطناعي توليدي أو بمصادر الإنترنت.',tab:null};
 }
 function send(){const q=input.value.trim();if(!q)return;addMsg(q,'user');const r=reply(q);addMsg(r.text,'bot',r.tab);input.value=''}
 $('assistantSend')?.addEventListener('click',send);input?.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}});$('assistantClear')?.addEventListener('click',()=>{chat.innerHTML='';addMsg('بدأنا محادثة جديدة. اسألني عن أي قسم أو خدمة في منصة شرف.','bot')});document.querySelectorAll('#assistant [data-prompt]').forEach(b=>b.addEventListener('click',()=>{input.value=b.dataset.prompt;send()}));

})();

