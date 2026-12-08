/* Sharaf v256: robust delegated notification handlers */
(()=>{'use strict';
const RULES='sharaf.notificationRules.v254', ITEMS='sharaf.notifications.v254';
const $=id=>document.getElementById(id);
const read=k=>{try{const x=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(x)?x:[]}catch(_){return []}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
let rules=read(RULES),items=read(ITEMS);
const names={parallel:'السوق الموازية',official:'السعر الرسمي'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Number(n).toLocaleString('en-US');
function render(){
 const rb=$('shNotifRules'),lb=$('shNotifList'),cb=$('shNotifCount');
 if(rb)rb.innerHTML=rules.length?'<h3>التنبيهات المحفوظة</h3>'+rules.map(r=>'<article class="sy-result" style="margin:7px 0"><strong>'+esc(names[r.rate]||'سعر الصرف')+' — '+(r.direction==='above'?'أعلى من':'أقل من')+' '+fmt(r.threshold)+' ل.س</strong><p class="hint">'+(r.active?'تنبيه نشط':'تم تفعيل التنبيه')+'</p><button type="button" class="secondary" data-sh-rule-delete="'+r.id+'">إلغاء التنبيه</button></article>').join(''):'<p class="hint">لم تحفظ أي تنبيهات سعر بعد.</p>';
 if(lb)lb.innerHTML=items.length?items.map(x=>'<article class="sy-result" style="margin:7px 0"><strong>'+esc(x.title)+'</strong><p>'+esc(x.body)+'</p><small>'+new Date(x.at).toLocaleString('ar-SY')+'</small></article>').join(''):'<div class="notification-empty"><span>🔔</span><strong>لا توجد إشعارات بعد</strong><p class="hint">ستظهر هنا التنبيهات عند تحقق شروط الأسعار.</p></div>';
 if(cb)cb.textContent='سجل التنبيهات ('+items.length+')';
}
function status(msg){const el=$('shNotifStatus');if(el)el.textContent=msg;}
function check(){
 let changed=false;
 for(const r of rules){if(!r.active)continue;
  const id=r.rate==='parallel'?'homeParallelValue':'homeOfficialValue',el=$(id);
  if(!el)continue;
  const val=String(el.textContent||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[^0-9.]/g,'');
  const current=Number(val);if(!Number.isFinite(current)||current<=0)continue;
  const hit=r.direction==='above'?current>=r.threshold:current<=r.threshold;
  if(hit){r.active=false;items.unshift({id:Date.now(),title:'تحقق تنبيه سعر الصرف',body:(names[r.rate]||'سعر الصرف')+' وصل إلى '+fmt(current)+' ليرة سورية، والحد الذي حددته '+fmt(r.threshold)+' ل.س.',at:new Date().toISOString()});changed=true;}
 }
 if(changed){items=items.slice(0,100);write(ITEMS,items);write(RULES,rules);}render();
}
document.addEventListener('click',e=>{
 const add=e.target.closest('#shNotifAdd');
 if(add){
  e.preventDefault();
  const input=$('shNotifThreshold'),threshold=Number(input?.value),rate=$('shNotifRate')?.value||'parallel',direction=$('shNotifDirection')?.value||'above';
  if(!Number.isFinite(threshold)||threshold<=0){status('أدخل سعراً صحيحاً أكبر من الصفر.');return;}
  const rule={id:Date.now(),rate,direction,threshold,active:true,createdAt:new Date().toISOString()};
  const next=[rule,...rules];
  if(!write(RULES,next)){status('تعذر الحفظ في مساحة التخزين على هذا الجهاز.');return;}
  rules=next;if(input)input.value='';
  status('تم حفظ التنبيه بنجاح على هذا الجهاز.');
  render();check();return;
 }
 const del=e.target.closest('[data-sh-rule-delete]');
 if(del){rules=rules.filter(r=>String(r.id)!==del.dataset.shRuleDelete);write(RULES,rules);render();return;}
 const clear=e.target.closest('#shNotifClear');
 if(clear){items=[];write(ITEMS,items);render();status('تم مسح سجل الإشعارات.');}
});
function init(){render();check();['homeParallelValue','homeOfficialValue'].forEach(id=>{const el=$(id);if(el)new MutationObserver(check).observe(el,{childList:true,subtree:true,characterData:true});});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.SharafNotifications=Object.freeze({add:(title,body)=>{items.unshift({id:Date.now(),title:String(title),body:String(body||''),at:new Date().toISOString()});items=items.slice(0,100);write(ITEMS,items);render();},list:()=>items.slice()});
})();