/* Sharaf Platform v254 — on-device exchange-rate alerts and notification center */
(()=> {
 'use strict';
 const KEY='sharaf.notifications.v254';
 const RULES='sharaf.notificationRules.v254';
 const $=id=>document.getElementById(id);
 const safeRead=(key,fallback)=>{try{const v=JSON.parse(localStorage.getItem(key));return Array.isArray(v)?v:fallback}catch(_){return fallback}};
 const save=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch(_){return false}};
 let items=safeRead(KEY,[]),rules=safeRead(RULES,[]);
 const names={parallel:'السوق الموازية',official:'السعر الرسمي'};
 const digits=s=>String(s??'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
 const readRate=id=>{const el=$(id);if(!el)return NaN;const raw=digits(el.textContent).replace(/[^0-9.,-]/g,'').replace(/,/g,'');return Number(raw)};
 const fmt=n=>Number(n).toLocaleString('en-US');
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function addItem(title,body,type='info'){
  items.unshift({id:Date.now()+Math.random(),title,body,type,at:new Date().toISOString(),read:false});
  items=items.slice(0,100);save(KEY,items);render();
  window.dispatchEvent(new CustomEvent('sharaf:notification-added',{detail:items[0]}));
 }
 function render(){
  const list=$('shNotifList'),count=$('shNotifCount'),rulesBox=$('shNotifRules');
  if(list){list.innerHTML=items.length?items.map(x=>'<article class="sy-result" style="margin:7px 0"><strong>'+escape(x.title)+'</strong><p>'+escape(x.body)+'</p><small>'+new Date(x.at).toLocaleString('ar-SY')+'</small><button type="button" class="secondary" data-sh-notif-delete="'+x.id+'" style="margin-top:8px">حذف</button></article>').join(''):'<div class="notification-empty"><span>🔔</span><strong>لا توجد إشعارات بعد</strong><p class="hint">ستظهر هنا التنبيهات عند تحقق شروط الأسعار.</p></div>';}
  if(count)count.textContent='سجل التنبيهات ('+items.length+')';
  if(rulesBox){rulesBox.innerHTML=rules.length?'<h3>التنبيهات المحفوظة</h3>'+rules.map(r=>'<article class="sy-result" style="margin:7px 0"><strong>'+escape(names[r.rate])+' — '+(r.direction==='above'?'أعلى من':'أقل من')+' '+fmt(r.threshold)+' ل.س</strong><p class="hint">الحالة: '+(r.active?'نشط':'تم تفعيله')+'</p><button type="button" class="secondary" data-sh-rule-delete="'+r.id+'">إلغاء التنبيه</button></article>').join(''):'<p class="hint">لم تحفظ أي تنبيهات سعر بعد.</p>';}
 }
 function check(){
  for(const r of rules){if(!r.active)continue;
   const current=readRate(r.rate==='parallel'?'homeParallelValue':'homeOfficialValue');
   if(!Number.isFinite(current)||current<=0)continue;
   const hit=r.direction==='above'?current>=r.threshold:current<=r.threshold;
   if(hit){r.active=false;addItem('تحقق تنبيه سعر الصرف',names[r.rate]+' وصل إلى '+fmt(current)+' ليرة سورية، والشرط الذي حددته هو '+(r.direction==='above'?'الوصول إلى أو تجاوز ':'الانخفاض إلى أو دون ')+fmt(r.threshold)+' ل.س.');}
  }
  save(RULES,rules);render();
 }
 function init(){
  if(!$('notifications'))return;
  $('shNotifAdd')?.addEventListener('click',()=>{
   const rate=$('shNotifRate')?.value||'parallel',direction=$('shNotifDirection')?.value||'above',threshold=Number($('shNotifThreshold')?.value);
   const status=$('shNotifStatus');
   if(!Number.isFinite(threshold)||threshold<=0){if(status)status.textContent='أدخل سعراً صحيحاً أكبر من الصفر.';return}
   rules.unshift({id:Date.now(),rate,direction,threshold,active:true,createdAt:new Date().toISOString()});
   if(!save(RULES,rules)){rules.shift();if(status)status.textContent='تعذر الحفظ على هذا الجهاز. تحقق من مساحة التخزين.';return}
   if(status)status.textContent='تم حفظ التنبيه على هذا الجهاز. سيُفحص عند تحديث السعر داخل المنصة.';
   $('shNotifThreshold').value='';render();check();
  });
  $('shNotifClear')?.addEventListener('click',()=>{items=[];save(KEY,items);render()});
  $('shNotifList')?.addEventListener('click',e=>{const b=e.target.closest('[data-sh-notif-delete]');if(!b)return;items=items.filter(x=>String(x.id)!==b.dataset.shNotifDelete);save(KEY,items);render()});
  $('shNotifRules')?.addEventListener('click',e=>{const b=e.target.closest('[data-sh-rule-delete]');if(!b)return;rules=rules.filter(x=>String(x.id)!==b.dataset.shRuleDelete);save(RULES,rules);render()});
  render();
  ['homeParallelValue','homeOfficialValue'].forEach(id=>{const el=$(id);if(el)new MutationObserver(check).observe(el,{childList:true,subtree:true,characterData:true})});
  window.addEventListener('sharaf:notification',e=>{const d=e.detail||{};if(d.title)addItem(d.title,d.body||'',d.type||'info')});
  window.SharafNotifications=Object.freeze({add:(title,body,type)=>{if(title)addItem(title,body||'',type||'info')},list:()=>items.slice()});
  check();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();