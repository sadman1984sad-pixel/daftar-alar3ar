(()=>{'use strict';
const root=document.getElementById('sharafWorldApp');if(!root||root.dataset.v2)return;root.dataset.v2='1';
const $=id=>document.getElementById(id),safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let countries=[],rates=null;
const key='sharaf_world_trip_check_v1';
function countryName(c){return c?.translations?.ara?.common||c?.name?.common||'—'}
function optionList(){return countries.map(c=>'<option value="'+c.cca2+'">'+safe(countryName(c))+'</option>').join('')}
function build(){
 const host=document.createElement('div');host.id='swV2';host.innerHTML=`<style>#sharafworld #swV2 .sw-compare{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}#sharafworld #swV2 label{display:grid;gap:6px;font-size:13px}#sharafworld #swV2 .sw-checks{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#sharafworld #swV2 .sw-checks label{display:flex;align-items:center;gap:7px;background:var(--soft);padding:9px;border-radius:8px}#sharafworld #swV2 .sw-checks input{width:auto}#sharafworld #swV2 .sw-compare-table{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin:12px 0}#sharafworld #swV2 .sw-compare-table>div{padding:8px;background:var(--soft);border-radius:7px;min-width:0;overflow-wrap:anywhere}#sharafworld #swV2 .sw-compare-table .sw-th{font-weight:700;color:var(--accent)}#sharafworld #swV2 .sw-card{margin-top:12px}@media(max-width:420px){#sharafworld #swV2 .sw-compare,#sharafworld #swV2 .sw-checks{grid-template-columns:1fr}#sharafworld #swV2 .sw-compare-table{font-size:12px;gap:4px}#sharafworld #swV2 .sw-compare-table>div{padding:6px}}</style>`+`
 <div class="sw-card"><h3>🧭 مقارنة دولتين</h3><div class="sw-compare"><label>الدولة الأولى<select id="swCompareA"></select></label><label>الدولة الثانية<select id="swCompareB"></select></label></div><div id="swCompareResult" class="sw-facts" aria-live="polite"></div><button type="button" id="swCompareBtn">قارن الدولتين</button></div>
 <div class="sw-card"><h3>💱 محوّل العملات العالمي</h3><p class="hint">أسعار مرجعية منشورة من Frankfurter مقابل الدولار الأمريكي حسب تاريخ المصدر؛ ليست أسعار السوق السوري أو حوالات الصرافة.</p><div class="sw-compare"><label>المبلغ بالدولار الأمريكي<input id="swUsdAmount" type="number" min="0" step="any" value="100"></label><label>العملة المستهدفة<select id="swCurrency"></select></label></div><div id="swCurrencyResult" class="result" aria-live="polite">جارٍ تحميل أسعار الصرف…</div><small id="swRateDate" class="hint"></small></div>
 <div class="sw-card"><h3>🎒 قائمة تجهيز المسافر</h3><p class="hint">قائمة تحفظ على هذا الجهاز فقط.</p><div id="swTripChecklist" class="sw-checks"></div><button type="button" class="secondary" id="swTripReset">إعادة ضبط القائمة</button></div>
 <div class="sw-card"><h3>✨ رحلة اليوم</h3><div id="swDailyTrip" class="sw-daily"></div><button type="button" id="swDailyOpen">اكتشف هذه الدولة</button></div>
 <div class="sw-card"><h3>🌍 تصفّح حسب القارة</h3><select id="swRegionFilter"><option value="">كل القارات</option><option value="Africa">أفريقيا</option><option value="Americas">الأمريكيتان</option><option value="Asia">آسيا</option><option value="Europe">أوروبا</option><option value="Oceania">أوقيانوسيا</option></select></div>`;
 const note=root.querySelector(':scope > .hint:last-child');root.insertBefore(host,note||null);
 const checks=['جواز السفر والتأشيرة','تذاكر السفر والحجوزات','تأمين السفر','الأدوية والوصفات الضرورية','شاحن الهاتف ومحوّل الكهرباء','نسخ رقمية من الوثائق','وسيلة دفع ونقد مناسب','تأكيد الطقس والقيود الرسمية'];
 let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')}catch{}
 $('swTripChecklist').innerHTML=checks.map((x,i)=>'<label><input type="checkbox" data-trip="'+i+'" '+(saved[i]?'checked':'')+'> '+x+'</label>').join('');
 $('swTripChecklist').addEventListener('change',()=>{const v={};$('swTripChecklist').querySelectorAll('[data-trip]').forEach(x=>v[x.dataset.trip]=x.checked);try{localStorage.setItem(key,JSON.stringify(v))}catch{}});
 $('swTripReset').addEventListener('click',()=>{$('swTripChecklist').querySelectorAll('input').forEach(x=>x.checked=false);try{localStorage.removeItem(key)}catch{}});
 $('swCompareA').innerHTML=optionList();$('swCompareB').innerHTML=optionList();
 $('swCompareBtn').addEventListener('click',compare);
 $('swUsdAmount').addEventListener('input',convert);$('swCurrency').addEventListener('change',convert);
 $('swRegionFilter').addEventListener('change',e=>renderCountryList(e.target.value));
 $('swDailyOpen').addEventListener('click',()=>{const c=daily();if(c){$('swSelect').value=c.cca2;$('swSelect').dispatchEvent(new Event('change'));$('swName').scrollIntoView({behavior:'smooth',block:'center'})}});
}
function daily(){if(!countries.length)return null;const day=Math.floor(Date.now()/86400000);return countries[(day*37)%countries.length]}
function renderDaily(){const c=daily();if(!c)return;$('swDailyTrip').innerHTML='<div class="sw-detail"><img src="'+safe(c.flags?.svg||c.flags?.png||'')+'" alt="" style="width:52px;height:35px;object-fit:cover"><div><b>'+safe(countryName(c))+'</b><div class="hint">'+safe(c.capital?.[0]||'العاصمة غير متاحة')+' · '+safe(c.region||'')+'</div></div></div><p class="hint">اقتراح استكشاف يومي يتغير كل يوم، مع معلومات الدولة من الدليل العام.</p>'}
function compare(){
 const a=countries.find(c=>c.cca2===$('swCompareA').value),b=countries.find(c=>c.cca2===$('swCompareB').value);if(!a||!b)return;
 const fields=[['عدد السكان',c=>Number(c.population||0).toLocaleString('ar')],['المساحة',c=>Number(c.area||0).toLocaleString('ar')+' كم²'],['العاصمة',c=>c.capital?.[0]||'غير متاحة'],['القارة',c=>c.region||'—'],['اللغات',c=>Object.values(c.languages||{}).join('، ')||'—'],['العملات',c=>Object.entries(c.currencies||{}).map(([k,v])=>k+' — '+v.name).join('، ')||'—']];
 $('swCompareResult').innerHTML='<div class="sw-compare-table"><div class="sw-th">البيان</div><div class="sw-th">'+safe(countryName(a))+'</div><div class="sw-th">'+safe(countryName(b))+'</div>'+fields.map(([label,fn])=>'<div>'+label+'</div><div>'+safe(fn(a))+'</div><div>'+safe(fn(b))+'</div>').join('')+'</div>';
}
async function loadRates(){try{const r=await fetch('https://api.frankfurter.dev/v1/latest?base=USD',{cache:'no-store'});if(!r.ok)throw Error();rates=await r.json();const codes=Object.keys(rates.rates||{}).sort();$('swCurrency').innerHTML=codes.map(c=>'<option value="'+c+'">'+c+'</option>').join('');$('swRateDate').textContent='تاريخ النشرة: '+rates.date+' · المصدر: Frankfurter';convert()}catch{$('swCurrencyResult').textContent='تعذر تحميل أسعار العملات حالياً. يمكنك استخدام بقية أدوات القسم.';$('swRateDate').textContent=''} }
function convert(){if(!rates)return;const code=$('swCurrency').value,amount=Number($('swUsdAmount').value||0),rate=rates.rates?.[code];$('swCurrencyResult').textContent=rate?amount.toLocaleString('en-US')+' USD ≈ '+(amount*rate).toLocaleString('en-US',{maximumFractionDigits:4})+' '+code:'لا يتوفر سعر لهذه العملة في النشرة الحالية.'}
function renderCountryList(region){const list=$('swList');if(!list)return;const arr=countries.filter(c=>!region||c.region===region);list.innerHTML=arr.slice(0,60).map(c=>'<button type="button" data-code="'+safe(c.cca2)+'"><img src="'+safe(c.flags?.svg||c.flags?.png||'')+'" alt=""> '+safe(countryName(c))+'</button>').join('');}
const wait=()=>{let n=0;const timer=setInterval(()=>{if(Array.isArray(window.sharafWorldData)&&window.sharafWorldData.length){countries=window.sharafWorldData;clearInterval(timer);ready()}else if(n++>80)clearInterval(timer)},250)};
function ready(){if(!countries.length)return;build();renderDaily();$('swCompareA').value='SY';$('swCompareB').value='US';loadRates();renderCountryList('');}
window.addEventListener('sharafworld:data',e=>{countries=Array.isArray(e.detail)?e.detail:[];ready()},{once:true});
const existing=window.sharafWorldData;if(Array.isArray(existing)){countries=existing;ready()}else wait();
})();
