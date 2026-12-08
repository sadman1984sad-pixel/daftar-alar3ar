/* Sharaf v257 — reliable local alerts */
(()=>{'use strict';
const RK='sharaf.notificationRules.v254',IK='sharaf.notifications.v254', $=id=>document.getElementById(id);
const load=k=>{try{let a=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(a)?a:[]}catch(_){return []}};
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(_){return false}};
let rules=load(RK),items=load(IK);
const names={parallel:'السوق الموازية',official:'السعر الرسمي'};
const fmt=n=>Number(n).toLocaleString('en-US');
const msg=t=>{const e=$('shNotifStatus');if(e)e.textContent=t;};
function paint(){
 const r=$('shNotifRules'),l=$('shNotifList'),c=$('shNotifCount');
 if(r)r.innerHTML=rules.length?'<h3>التنبيهات المحفوظة</h3>'+rules.map(x=>'<article class="sy-result" style="margin:7px 0"><strong>'+names[x.rate]+' — '+(x.direction==='above'?'أعلى من':'أقل من')+' '+fmt(x.threshold)+' ل.س</strong><p class="hint">'+(x.active?'نشط':'تم تفعيله')+'</p><button type="button" class="secondary" data-sh257-del="'+x.id+'">إلغاء</button></article>').join(''):'<p class="hint">لا توجد تنبيهات أسعار محفوظة. أضف تنبيهاً من النموذج أعلاه.</p>';
 if(l)l.innerHTML=items.length?items.map(x=>'<article class="sy-result"><strong>'+String(x.title||'تنبيه').replace(/[<>]/g,'')+'</strong><p>'+String(x.body||'').replace(/[<>]/g,'')+'</p><small>'+new Date(x.at||Date.now()).toLocaleString('ar-SY')+'</small></article>').join(''):'<div class="notification-empty"><strong>لا توجد إشعارات متحققة بعد</strong><p class="hint">ستظهر هنا عندما يتحقق شرط أحد التنبيهات.</p></div>';
 if(c)c.textContent='سجل الإشعارات ('+items.length+')';
}
function currentRate(rate){
 const candidates=rate==='parallel'?['homeParallelValue','homeParallelRate','parallelRate','parallelSellRate']:['homeOfficialValue','homeOfficialRate','officialRate','officialSellRate'];
 for(const id of candidates){const e=$(id);if(!e)continue;const t=String(e.value??e.textContent??'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[^0-9.]/g,'');const n=Number(t);if(n>0)return n;}
 return 0;
}
function evaluate(){
 let dirty=false;
 rules.forEach(x=>{if(!x.active)return;const n=currentRate(x.rate);if(!n)return;const hit=x.direction==='above'?n>=x.threshold:n<=x.threshold;if(hit){x.active=false;items.unshift({id:Date.now(),title:'تحقق تنبيه سعر الصرف',body:names[x.rate]+' وصل إلى '+fmt(n)+' ل.س، والحد الذي حددته '+fmt(x.threshold)+' ل.س.',at:new Date().toISOString()});dirty=true;}});
 if(dirty){items=items.slice(0,100);store(RK,rules);store(IK,items);}paint();
}
document.addEventListener('click',e=>{
 const add=e.target.closest('#shNotifAdd');if(add){e.preventDefault();e.stopImmediatePropagation();const n=Number($('shNotifThreshold')?.value),rate=$('shNotifRate')?.value||'parallel',direction=$('shNotifDirection')?.value||'above';if(!Number.isFinite(n)||n<=0){msg('أدخل سعراً صحيحاً أكبر من صفر.');return;}const next=[{id:Date.now(),rate,direction,threshold:n,active:true,createdAt:new Date().toISOString()},...rules];if(!store(RK,next)){msg('تعذر الحفظ في ذاكرة الهاتف. تحقق من مساحة التخزين أو إعدادات المتصفح.');return;}rules=next;$('shNotifThreshold').value='';msg('تم حفظ التنبيه بنجاح على هذا الجهاز.');paint();evaluate();return;}
 const del=e.target.closest('[data-sh257-del]');if(del){rules=rules.filter(x=>String(x.id)!==del.dataset.sh257Del);store(RK,rules);paint();return;}
 const clear=e.target.closest('#shNotifClear');if(clear){items=[];store(IK,items);paint();msg('تم مسح سجل الإشعارات.');}
},true);
function init(){paint();evaluate();['homeParallelValue','homeOfficialValue','homeParallelRate','homeOfficialRate'].forEach(id=>{const e=$(id);if(e)new MutationObserver(evaluate).observe(e,{childList:true,subtree:true,characterData:true});});document.addEventListener('visibilitychange',()=>{if(!document.hidden)evaluate()});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.SharafNotifications=Object.freeze({add:(title,body)=>{items.unshift({id:Date.now(),title:String(title),body:String(body||''),at:new Date().toISOString()});items=items.slice(0,100);store(IK,items);paint();},list:()=>items.slice()});
})();