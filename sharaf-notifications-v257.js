/* Sharaf v257 — reliable local alert rule saving and checks */
(()=>{'use strict';
const RULES='sharaf.notificationRules.v254',ITEMS='sharaf.notifications.v254';
const $=id=>document.getElementById(id);
const read=k=>{try{const a=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(a)?a:[]}catch{return []}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
let rules=read(RULES),items=read(ITEMS);
const names={parallel:'السوق الموازية',official:'السعر الرسمي'};
const fmt=n=>Number(n).toLocaleString('en-US');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function status(s){const el=$('shNotifStatus');if(el)el.textContent=s;}
function render(){
 const rb=$('shNotifRules'),lb=$('shNotifList'),cb=$('shNotifCount');
 if(rb)rb.innerHTML=rules.length?'<h3>التنبيهات المحفوظة ('+rules.length+')</h3>'+rules.map(r=>'<article class="sy-result" style="margin:7px 0"><strong>'+esc(names[r.rate]||'سعر الصرف')+' — '+(r.direction==='above'?'أعلى من':'أقل من')+' '+fmt(r.threshold)+' ل.س</strong><p class="hint">'+(r.active?'نشط':'تم تفعيله')+'</p><button type="button" class="secondary" data-sh-rule-delete="'+r.id+'">إلغاء التنبيه</button></article>').join(''):'<p class="hint">لا توجد شروط أسعار محفوظة بعد.</p>';
 if(lb)lb.innerHTML=items.length?items.map(x=>'<article class="sy-result" style="margin:7px 0"><strong>'+esc(x.title)+'</strong><p>'+esc(x.body)+'</p><small>'+new Date(x.at).toLocaleString('ar-SY')+'</small></article>').join(''):'<div class="notification-empty"><strong>لا توجد إشعارات متحققة بعد</strong><p class="hint">سيظهر التنبيه هنا بعد تحقق شرط السعر.</p></div>';
 if(cb)cb.textContent='سجل الإشعارات ('+items.length+')';
}
function addRule(){
 const input=$('shNotifThreshold'),threshold=Number(String(input?.value||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
 const rate=$('shNotifRate')?.value||'parallel',direction=$('shNotifDirection')?.value||'above';
 if(!Number.isFinite(threshold)||threshold<=0){status('أدخل سعراً صحيحاً أكبر من الصفر.');return;}
 const rule={id:Date.now()+'-'+Math.random().toString(36).slice(2,7),rate,direction,threshold,active:true,createdAt:new Date().toISOString()};
 const next=[rule,...rules];
 if(!write(RULES,next)){status('تعذر الحفظ في ذاكرة الهاتف. تحقق من مساحة التخزين أو إعدادات المتصفح.');return;}
 rules=next;if(input)input.value='';render();status('تم حفظ التنبيه بنجاح. ستجده الآن في قائمة التنبيهات المحفوظة.');
}
function deleteRule(id){rules=rules.filter(r=>String(r.id)!==String(id));write(RULES,rules);render();}
function check(){
 let changed=false;
 rules.forEach(r=>{if(!r.active)return;const el=$(r.rate==='parallel'?'homeParallelValue':'homeOfficialValue');if(!el)return;
 const raw=String(el.textContent||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[^0-9.]/g,'');const current=Number(raw);if(!Number.isFinite(current)||current<=0)return;
 const hit=r.direction==='above'?current>=r.threshold:current<=r.threshold;if(hit){r.active=false;items.unshift({id:Date.now(),title:'تحقق تنبيه سعر الصرف',body:(names[r.rate]||'سعر الصرف')+' وصل إلى '+fmt(current)+' ل.س، والحد المحدد '+fmt(r.threshold)+' ل.س.',at:new Date().toISOString(),read:false});changed=true;}
 });
 if(changed){items=items.slice(0,100);write(RULES,rules);write(ITEMS,items);window.dispatchEvent(new CustomEvent('sharaf:notification-added',{detail:items[0]}));}render();
}
function bind(){
 const add=$('shNotifAdd');
 if(add&&!add.dataset.sh257Bound){add.dataset.sh257Bound='1';add.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();addRule();});}
 const clear=$('shNotifClear');
 if(clear&&!clear.dataset.sh257Bound){clear.dataset.sh257Bound='1';clear.addEventListener('click',()=>{items=[];write(ITEMS,items);render();status('تم مسح سجل الإشعارات.');});}
 const rb=$('shNotifRules');
 if(rb&&!rb.dataset.sh257Bound){rb.dataset.sh257Bound='1';rb.addEventListener('click',e=>{const b=e.target.closest('[data-sh-rule-delete]');if(b)deleteRule(b.dataset.shRuleDelete);});}
}
function init(){bind();render();check();['homeParallelValue','homeOfficialValue'].forEach(id=>{const el=$(id);if(el)new MutationObserver(check).observe(el,{childList:true,subtree:true,characterData:true});});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.addEventListener('pageshow',()=>{bind();render();check();});
window.SharafNotifications=Object.freeze({add:(title,body)=>{items.unshift({id:Date.now(),title:String(title),body:String(body||''),at:new Date().toISOString(),read:false});items=items.slice(0,100);write(ITEMS,items);render();},list:()=>items.slice()});
})();