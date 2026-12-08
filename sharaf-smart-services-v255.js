/* Sharaf Smart Services v255 — local assistant intents, reminders, directory and emergency links. */
(()=> {
 'use strict';
 const $=id=>document.getElementById(id);
 const makeId=()=>window.crypto?.randomUUID?.()||('s255-'+Date.now()+'-'+Math.random().toString(36).slice(2,9));
 const read=(key)=>{try{const value=JSON.parse(localStorage.getItem(key)||'null');return Array.isArray(value)?value:[]}catch{return []}};
 const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch(error){console.warn('[Sharaf v255] local save failed',error);return false}};
 const dateText=value=>{const date=new Date(value);return Number.isNaN(date.getTime())?'موعد غير محدد':date.toLocaleString('ar-SY',{dateStyle:'medium',timeStyle:'short'})};
 // -------- Personal reminders; the existing v254 exchange-rate alert engine remains intact. --------
 const REMINDER_KEY='sharaf.reminders.v255',reminderList=$('s255ReminderList');
 let reminders=read(REMINDER_KEY),reminderFilter='all';
 const reminderTypes={general:'عام',bills:'فواتير ومستحقات',appointments:'مواعيد شخصية',shopping:'شراء ومتابعة',other:'أخرى'};
 function saveReminders(){if(!write(REMINDER_KEY,reminders))reminderStatus('تعذر حفظ التذكير في مساحة التخزين المحلية.');}
 function reminderStatus(text){const el=$('s255ReminderStatus');if(el)el.textContent=text;}
 function allUnread(){
  const appItems=window.SharafNotifications?.list?.()||[];
  return appItems.filter(item=>!item.read).length+reminders.filter(item=>!item.read).length;
 }
 function refreshBadge(){
  const count=allUnread(),button=document.querySelector('.top-icon.notification');
  if(!button)return;
  let badge=button.querySelector('i');
  if(count){if(!badge){badge=document.createElement('i');button.append(badge);}badge.textContent=count>99?'99+':String(count);badge.setAttribute('aria-label',count+' تنبيهات غير مقروءة');}
  else if(badge)badge.remove();
 }
 function renderReminders(){
  if(!reminderList)return;
  const rows=reminders.slice().sort((a,b)=>new Date(a.when)-new Date(b.when)).filter(item=>reminderFilter==='all'||(reminderFilter==='open'?!item.done:!!item.done));
  reminderList.replaceChildren();
  if(!rows.length){const p=document.createElement('p');p.className='hint';p.textContent=reminders.length?'لا توجد تذكيرات ضمن هذا المرشح.':'لا توجد تذكيرات محفوظة بعد.';reminderList.append(p);}
  rows.forEach(item=>{
   const card=document.createElement('article');card.className='s255-reminder-item'+(item.done?' done':'');
   const top=document.createElement('div');top.className='s255-reminder-item-head';
   const title=document.createElement('strong');title.textContent=item.title;
   const state=document.createElement('span');state.className='s255-reminder-state';state.textContent=item.done?'تمت':'قادم';top.append(title,state);
   const meta=document.createElement('p');meta.textContent=(reminderTypes[item.kind]||'عام')+' · '+dateText(item.when);
   const actions=document.createElement('div');actions.className='s255-actions';
   if(!item.done){const done=document.createElement('button');done.type='button';done.className='secondary';done.dataset.s255ReminderAction='done';done.dataset.id=item.id;done.textContent='تعليم كمكتمل';actions.append(done);}
   if(!item.read){const readBtn=document.createElement('button');readBtn.type='button';readBtn.className='secondary';readBtn.dataset.s255ReminderAction='read';readBtn.dataset.id=item.id;readBtn.textContent='تعليم كمقروء';actions.append(readBtn);}
   const del=document.createElement('button');del.type='button';del.className='secondary';del.dataset.s255ReminderAction='delete';del.dataset.id=item.id;del.textContent='حذف';actions.append(del);
   card.append(top,meta,actions);reminderList.append(card);
  });
  const count=$('s255ReminderCount');if(count)count.textContent=reminders.length+' تذكير';
  refreshBadge();
 }
 function showToast(message){
  let toast=$('s255ReminderToast');
  if(!toast){toast=document.createElement('div');toast.id='s255ReminderToast';toast.className='s255-toast';toast.setAttribute('role','status');document.body.append(toast);}
  toast.textContent='🔔 '+message;toast.hidden=false;window.setTimeout(()=>{if(toast)toast.hidden=true},10000);
 }
 function checkReminders(){
  const now=Date.now();let changed=false;
  reminders.forEach(item=>{
   const when=new Date(item.when).getTime();
   if(!item.fired&&Number.isFinite(when)&&when<=now){
    item.fired=true;item.read=false;changed=true;showToast('حان موعد: '+item.title);
    window.SharafNotifications?.add?.('تذكير شخصي من شرف',item.title,'reminder');
    if('Notification' in window&&Notification.permission==='granted'){
     try{new Notification('تذكير من منصة شرف',{body:item.title,tag:item.id})}catch{}
    }
   }
  });
  if(changed){saveReminders();renderReminders();}
 }
 $('s255ReminderAdd')?.addEventListener('click',()=>{
  const title=$('s255ReminderTitle')?.value.trim(),value=$('s255ReminderWhen')?.value,kind=$('s255ReminderKind')?.value||'general';
  if(!title||!value){reminderStatus('أدخل عنوان التذكير والتاريخ والوقت.');return;}
  const when=new Date(value).getTime();
  if(!Number.isFinite(when)){reminderStatus('صيغة التاريخ أو الوقت غير صحيحة.');return;}
  if(when<Date.now()-60000){reminderStatus('اختر موعداً في المستقبل.');return;}
  reminders.push({id:makeId(),title,when:new Date(when).toISOString(),kind,createdAt:new Date().toISOString(),done:false,read:false,fired:false});
  saveReminders();$('s255ReminderTitle').value='';$('s255ReminderWhen').value='';renderReminders();
  reminderStatus('تم حفظ التذكير محلياً على هذا الجهاز.');
 });
 $('s255ReminderPermission')?.addEventListener('click',async()=>{
  if(!('Notification' in window)){reminderStatus('هذا المتصفح لا يدعم إشعارات النظام؛ سيظهر التذكير داخل المنصة.');return;}
  try{const permission=await Notification.requestPermission();reminderStatus(permission==='granted'?'تم السماح بإشعارات المتصفح. ستعمل عند بقاء المنصة مفتوحة.':permission==='denied'?'لم يسمح المتصفح بالإشعارات؛ يمكنك تغيير ذلك من إعدادات الموقع.':'لم يتم منح الإذن.');}
  catch{reminderStatus('تعذر طلب إذن الإشعارات من المتصفح.');}
 });
 reminderList?.addEventListener('click',event=>{
  const button=event.target.closest('[data-s255-reminder-action]');if(!button)return;
  const item=reminders.find(row=>row.id===button.dataset.id);if(!item)return;
  if(button.dataset.s255ReminderAction==='done'){item.done=true;item.read=true;}
  if(button.dataset.s255ReminderAction==='read')item.read=true;
  if(button.dataset.s255ReminderAction==='delete')reminders=reminders.filter(row=>row.id!==item.id);
  saveReminders();renderReminders();
 });
 document.querySelectorAll('[data-s255-filter]').forEach(button=>button.addEventListener('click',()=>{
  reminderFilter=button.dataset.s255Filter;
  document.querySelectorAll('[data-s255-filter]').forEach(item=>item.classList.toggle('active',item===button));
  renderReminders();
 }));
 $('s255ReminderExport')?.addEventListener('click',()=>{
  const blob=new Blob([JSON.stringify({format:'SharafReminders',version:255,exportedAt:new Date().toISOString(),reminders},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Sharaf-reminders-backup.json';document.body.append(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1500);
 });
 renderReminders();checkReminders();window.setInterval(checkReminders,15000);
 window.addEventListener('sharaf:notification-added',refreshBadge);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkReminders();});
 // -------- User-maintained local service directory; entries are never presented as verified. --------
 const DIRECTORY_KEY='sharaf.directory.v255';
 const labels={health:'الصحة والصيدليات',crafts:'الصيانة والحرف',business:'المحال والأسواق',education:'التعليم والتدريب',transport:'النقل والمواصلات',government:'الخدمات الحكومية',community:'الخدمات المجتمعية',other:'أخرى'};
 let directory=read(DIRECTORY_KEY);
 const directoryList=$('s255DirList'),directoryForm=$('s255DirectoryForm');
 function cleanEntry(value){
  if(!value||typeof value!=='object')return null;
  const name=String(value.name||'').trim().slice(0,90),province=String(value.province||'').trim().slice(0,50);
  if(!name||!province)return null;
  const type=Object.prototype.hasOwnProperty.call(labels,value.type)?value.type:'other';
  return {id:String(value.id||makeId()),name,type,province,district:String(value.district||'').slice(0,90),phone:String(value.phone||'').slice(0,30),address:String(value.address||'').slice(0,180),details:String(value.details||'').slice(0,300),createdAt:value.createdAt||new Date().toISOString(),unverified:true};
 }
 directory=directory.map(cleanEntry).filter(Boolean);write(DIRECTORY_KEY,directory);
 function renderDirectory(){
  if(!directoryList)return;
  const query=$('s255DirSearch')?.value.toLocaleLowerCase('ar').trim()||'',province=$('s255DirProvinceFilter')?.value||'',type=$('s255DirTypeFilter')?.value||'';
  const visible=directory.filter(row=>(!province||row.province===province)&&(!type||row.type===type)&&(!query||[row.name,row.province,row.district,row.address,row.details,labels[row.type]].join(' ').toLocaleLowerCase('ar').includes(query)));
  directoryList.replaceChildren();
  const count=$('s255DirCount');if(count)count.textContent='تظهر '+visible.length+' من '+directory.length+' جهة محفوظة محلياً.';
  if(!visible.length){const p=document.createElement('p');p.className='hint';p.textContent=directory.length?'لا توجد نتائج مطابقة.':'لم تضف جهات بعد.';directoryList.append(p);return;}
  visible.forEach(row=>{
   const card=document.createElement('article');card.className='s255-directory-entry';
   const head=document.createElement('div');head.className='s255-entry-head';
   const title=document.createElement('strong');title.textContent=row.name;
   const note=document.createElement('span');note.className='s255-unverified';note.textContent='إضافة شخصية · غير متحقق';head.append(title,note);card.append(head);
   const meta=document.createElement('p');meta.textContent=(labels[row.type]||'أخرى')+' · '+row.province+(row.district?' · '+row.district:'');card.append(meta);
   if(row.address){const p=document.createElement('p');p.textContent='العنوان: '+row.address;card.append(p);}
   if(row.details){const p=document.createElement('p');p.textContent=row.details;card.append(p);}
   const actions=document.createElement('div');actions.className='s255-actions';
   const phone=String(row.phone||'').replace(/[^0-9+]/g,'');
   if(phone){const call=document.createElement('a');call.href='tel:'+phone;call.className='s255-link';call.textContent='اتصال: '+row.phone;actions.append(call);}
   if(row.address||row.district){const map=document.createElement('a');map.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([row.name,row.address,row.district,row.province,'Syria'].filter(Boolean).join(' '));map.target='_blank';map.rel='noopener noreferrer';map.className='s255-link';map.textContent='فتح في الخرائط';actions.append(map);}
   const del=document.createElement('button');del.type='button';del.className='secondary';del.dataset.s255Delete=row.id;del.textContent='حذف';actions.append(del);
   card.append(actions);directoryList.append(card);
  });
 }
 directoryForm?.addEventListener('submit',event=>{
  event.preventDefault();
  const entry=cleanEntry({id:makeId(),name:$('s255DirName').value,type:$('s255DirType').value,province:$('s255DirProvince').value,district:$('s255DirDistrict').value,phone:$('s255DirPhone').value,address:$('s255DirAddress').value,details:$('s255DirDetails').value,createdAt:new Date().toISOString()});
  if(!entry){window.alert('أدخل اسم الجهة واختر المحافظة.');return;}
  directory.push(entry);write(DIRECTORY_KEY,directory);directoryForm.reset();renderDirectory();
 });
 ['s255DirSearch','s255DirProvinceFilter','s255DirTypeFilter'].forEach(field=>$(field)?.addEventListener('input',renderDirectory));
 directoryList?.addEventListener('click',event=>{const button=event.target.closest('[data-s255-delete]');if(!button)return;directory=directory.filter(row=>row.id!==button.dataset.s255Delete);write(DIRECTORY_KEY,directory);renderDirectory();});
 $('s255DirExport')?.addEventListener('click',()=>{
  const blob=new Blob([JSON.stringify({format:'SharafDirectory',version:255,exportedAt:new Date().toISOString(),entries:directory},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Sharaf-directory-backup.json';document.body.append(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1500);
 });
 $('s255DirImport')?.addEventListener('click',()=>$('s255DirImportFile')?.click());
 $('s255DirImportFile')?.addEventListener('change',async event=>{
  const file=event.target.files?.[0];if(!file)return;
  try{
   if(file.size>2*1024*1024)throw new Error('حجم الملف أكبر من 2 ميغابايت.');
   const parsed=JSON.parse(await file.text()),rows=Array.isArray(parsed)?parsed:parsed.entries;
   if(!Array.isArray(rows))throw new Error('الملف لا يحتوي سجلات دليل صالحة.');
   const incoming=rows.slice(0,500).map(cleanEntry).filter(Boolean),combined=new Map(directory.map(row=>[row.id,row]));
   incoming.forEach(row=>combined.set(row.id,row));directory=[...combined.values()];write(DIRECTORY_KEY,directory);renderDirectory();
   const count=$('s255DirCount');if(count)count.textContent='تم استيراد '+incoming.length+' جهة؛ جميع الإدخالات تبقى غير متحققة.';
  }catch(error){window.alert('تعذر استيراد الدليل: '+error.message);}
  event.target.value='';
 });
 renderDirectory();
 // -------- Emergency location lookup: external map results are not verified by Sharaf. --------
 function setMapLinks(){
  const area=$('s255EmergencyArea')?.value.trim(),q=type=>encodeURIComponent(type+(area?' في '+area:' في سوريا'));
  [['s255HospitalsMap','مشافٍ ومراكز إسعاف'],['s255PharmaciesMap','صيدليات'],['s255CivilDefenceMap','الدفاع المدني']].forEach(([id,type])=>{const link=$(id);if(link)link.href='https://www.google.com/maps/search/?api=1&query='+q(type);});
 }
 $('s255EmergencyArea')?.addEventListener('input',setMapLinks);setMapLinks();
})();