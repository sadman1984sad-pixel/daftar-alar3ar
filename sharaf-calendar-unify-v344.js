/* Sharaf Calendar v344 — single-view guard and reliable dual-date rendering */
(()=>{'use strict';
const shell=document.querySelector('.sharaf-calendar-shell');
if(!shell||shell.dataset.calendarUnify344)return;
const layout=shell.querySelector('.sgc-v343');
if(!layout)return;
shell.dataset.calendarUnify344='1';
const $=id=>document.getElementById(id);
const validISO=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s+'T12:00:00Z'));
const todayISO=()=>{try{const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Damascus',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()),v=k=>p.find(x=>x.type===k)?.value;return v('year')+'-'+v('month')+'-'+v('day')}catch(e){return new Date().toISOString().slice(0,10)}};
const dateISO=()=>{const selected=window.SharafCalendarController?.getSelectedDate?.();return validISO(selected)?selected:todayISO()};
const format=(iso,locale,options)=>{try{return new Intl.DateTimeFormat(locale,options).format(new Date(iso+'T12:00:00Z'))}catch(e){return '—'}};
function renderSingleDate(){
 const iso=dateISO();
 const greg=format(iso,'ar-SY',{timeZone:'Asia/Damascus',weekday:'long',day:'numeric',month:'long',year:'numeric'});
 const hijri=format(iso,'ar-SA-u-ca-islamic-umalqura',{timeZone:'Asia/Damascus',weekday:'long',day:'numeric',month:'long',year:'numeric'});
 const weekday=format(iso,'ar-SY',{timeZone:'Asia/Damascus',weekday:'long'});
 const day=format(iso,'en-US',{timeZone:'Asia/Damascus',day:'numeric'});
 const set=(id,value)=>{const el=$(id);if(el)el.textContent=value&&value!=='null'&&value!=='undefined'?value:'—'};
 set('gregorianDate',greg);set('hijriDate',hijri);set('calendarDayName',weekday);set('calendarDayNumber',day);
 set('calendarAlmanacDate',greg+' · '+hijri);
 const dateInput=$('sgcDate');if(dateInput&&dateInput.value!==iso)dateInput.value=iso;
 window.SharafGlobalCalendar342?.renderDate?.();
}
function removeDuplicateViews(){
 document.querySelectorAll('.sharaf-global-calendar').forEach(node=>{if(!layout.contains(node))node.remove()});
 shell.querySelectorAll('.sharaf-day-almanac').forEach(node=>{if(!layout.contains(node))node.remove()});
 shell.querySelectorAll('.calendar-month-heading,.sharaf-month-grid,.calendar-selected-day').forEach(node=>{if(!layout.contains(node))node.remove()});
 const wisdom=shell.parentElement?.querySelector(':scope > .card:not(.sharaf-calendar-shell)');
 if(wisdom)wisdom.hidden=true;
}
removeDuplicateViews();
renderSingleDate();
$('calendarMonthGrid')?.addEventListener('click',()=>setTimeout(renderSingleDate,0));
['calendarPrev','calendarNext','calendarToday','refreshCalendar'].forEach(id=>$(id)?.addEventListener('click',()=>setTimeout(renderSingleDate,0)));
document.querySelectorAll('[data-cal-mode]').forEach(b=>b.addEventListener('click',()=>setTimeout(renderSingleDate,0)));
$('sgcDate')?.addEventListener('change',()=>setTimeout(renderSingleDate,0));
const observer=new MutationObserver(()=>{const ids=['gregorianDate','hijriDate','calendarDayName','calendarDayNumber'];if(ids.some(id=>$(id)?.textContent==='null'||$(id)?.textContent==='undefined'))renderSingleDate()});
['gregorianDate','hijriDate','calendarDayName','calendarDayNumber'].forEach(id=>{const el=$(id);if(el)observer.observe(el,{childList:true,characterData:true,subtree:true})});
const style=document.createElement('style');style.id='sharaf-calendar-unify-v344-style';style.textContent='.sharaf-calendar-shell>.sgc-v343{display:block!important}.sharaf-calendar-shell>.sharaf-day-almanac,.sharaf-calendar-shell>.sharaf-global-calendar{display:none!important}.sgc-v343 .sgc-date-triptych>*{min-width:0;overflow-wrap:anywhere}.sgc-v343 .sgc-date-triptych strong{display:block}.sgc-v343 .sgc-center{width:100%;min-width:0}.sgc-v343 .sgc-threecol{min-width:0}@media(max-width:760px){.sgc-v343 .sgc-threecol{display:flex;flex-direction:column}.sgc-v343 .sgc-center,.sgc-v343 .sgc-left,.sgc-v343 .sgc-right{width:100%;max-width:100%}.sgc-v343 .sgc-left{order:2}.sgc-v343 .sgc-right{order:3}.sgc-v343 .sgc-center{order:1}}';
document.head.append(style);
})();