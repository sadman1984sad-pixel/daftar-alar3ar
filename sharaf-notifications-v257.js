/* Sharaf notifications v257 — resilient save binding for dynamically shown panels */
(()=>{'use strict';
const KEY='sharaf.notificationRules.v254',LOG='sharaf.notifications.v254';
const $=id=>document.getElementById(id);
const read=k=>{try{const a=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(a)?a:[]}catch(_){return []}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(_){return false}};
let rules=read(KEY),logs=read(LOG),bound=new WeakSet();
const fmt=n=>Number(n).toLocaleString('en-US');
function status(t){const e=$('shNotifStatus');if(e)e.textContent=t;}
function render(){
 const box=$('shNotifRules'),log=$('shNotifList'),count=$('shNotifCount');
 if(box)box.innerHTML=rules.length?'<h3>التنبيهات المحفوظة</h3>'+rules.map(r=>'<article class="sy-result" style="margin:7px 0"><strong>'+(r.rate==='official'?'السعر الرسمي':'السوق الموازية')+' — '+(r.direction==='above'?'أعلى من':'أقل من')+' '+fmt(r.threshold)+' ل.س</strong><p class="hint">'+(r.active?'تنبيه نشط':'تم تفعيله')+'</p><button type="button" class="secondary" data-sh257-delete="'+r.id+'">إلغاء التنبيه</button></article>').join(''):'<p class="hint">لا توجد تنبيهات أسعار محفوظة. أضف تنبيهاً من النموذج أعلاه.</p>';
 if(log)log.innerHTML=logs.length?logs.map(x=>'<article class="sy-result"><strong>'+x.title+'</strong><p>'+x.body+'</p></article>').join(''):'<div class="notification-empty"><strong>لا توجد إشعارات متحققة بعد.</strong></div>';
 if(count)count.textContent='سجل الإشعارات ('+logs.length+')';
}
function add(){
 const input=$('shNotifThreshold'),threshold=Number(input?.value),rate=$('shNotifRate')?.value||'parallel',direction=$('shNotifDirection')?.value||'above';
 if(!Number.isFinite(threshold)||threshold<=0){status('أدخل سعراً صحيحاً أكبر من الصفر.');input?.focus();return;}
 const row={id:Date.now(),rate,direction,threshold,active:true,createdAt:new Date().toISOString()};
 const next=[row,...rules];
 if(!write(KEY,next)){status('تعذر الحفظ في تخزين الهاتف. تحقق من إعدادات الموقع ومساحة التخزين.');return;}
 rules=next;if(input)input.value='';status('تم حفظ التنبيه بنجاح. ستجده الآن في قائمة التنبيهات المحفوظة.');render();
}
function bind(){
 const btn=$('shNotifAdd');
 if(btn&&!bound.has(btn)){bound.add(btn);btn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();add();},true);}
 const clear=$('shNotifClear');
 if(clear&&!bound.has(clear)){bound.add(clear);clear.addEventListener('click',()=>{logs=[];write(LOG,logs);render();},true);}
}
document.addEventListener('click',e=>{
 const del=e.target.closest('[data-sh257-delete]');if(del){rules=rules.filter(r=>String(r.id)!==del.dataset.sh257Delete);write(KEY,rules);render();}
},true);
function init(){bind();render();new MutationObserver(bind).observe(document.documentElement,{childList:true,subtree:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.addEventListener('pageshow',()=>{rules=read(KEY);logs=read(LOG);bind();render();});
})();