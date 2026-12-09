/* Sharaf Debt Ledger v325 — corrected receivable/payable voice direction. */
(()=>{'use strict';
const KEY='sharaf.debts.v285', $=id=>document.getElementById(id);
const read=()=>{try{const a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a:[]}catch(_){return[]}};
const write=a=>{try{localStorage.setItem(KEY,JSON.stringify(a));return true}catch(e){status('تعذر الحفظ. قد تكون مساحة التخزين ممتلئة.');return false}};
let debts=read();
const currencies={SYP:'ل.س',USD:'$',EUR:'€',SAR:'ر.س',TRY:'₺',AED:'د.إ',LBP:'ل.ل',JOD:'د.أ'};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(n,c)=>Number(n||0).toLocaleString('ar-SY',{maximumFractionDigits:2})+' '+(currencies[c]||c);
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const status=s=>{const e=$('debtStatus');if(e)e.textContent=s};
function classifyDebtDirection(raw){
 const s=String(raw||'').normalize('NFD').replace(/[\u064B-\u065F\u0670ـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase().replace(/\s+/g,' ').trim();
 // Only explicit first-person liability phrases mean that the user owes the other person.
 // "دين علي" / "دين على أحمد" mean a debt owed TO the user.
 const owesBy=/(^|\s)(انا|اني)\s+(مدين|مديونه|مديون|مطالب|ملزم)/.test(s)
  ||/(^|\s)(علي|على)\s+دين\s+(?:ل(?:دى)?|عند)/.test(s)
  ||/(مستحق\s+علي)(\s|$)/.test(s)
  ||/(في\s+ذمتي)/.test(s)
  ||/(يجب|لازم|يتوجب)\s+علي\s+(ان\s+)?(اسدد|ادفع|اعيد|ارجع)/.test(s);
 return owesBy?'owedBy':'owedTo';
}
window.sharafClassifyDebtDirection=classifyDebtDirection;
const dayStart=s=>new Date((s||'')+'T00:00:00');
function addDays(s,n){const d=dayStart(s);d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function totals(){const sum=type=>{const map={};debts.filter(x=>x.type===type&&!x.deleted).forEach(x=>map[x.currency]=(map[x.currency]||0)+Math.max(0,x.amount-x.paid));return Object.entries(map).map(([c,v])=>fmt(v,c)).join(' + ')||'0'};
$('debtOwedToTotal').textContent=sum('owedTo');$('debtOwedByTotal').textContent=sum('owedBy');
$('debtDueToday').textContent=debts.filter(x=>!x.deleted&&x.amount>x.paid&&x.dueDate===today()).length;
$('debtOverdue').textContent=debts.filter(x=>!x.deleted&&x.amount>x.paid&&x.dueDate&&x.dueDate<today()).length;
}
function render(){totals();const q=($('debtSearch')?.value||'').trim().toLowerCase(),f=$('debtFilter')?.value||'all',box=$('debtRecords');if(!box)return;
const rows=debts.filter(x=>!x.deleted).filter(x=>(!q||(x.name+' '+x.currency+' '+(x.note||'')).toLowerCase().includes(q))).filter(x=>f==='all'||(f==='open'?x.amount>x.paid:f==='paid'?x.amount<=x.paid:f==='overdue'?x.amount>x.paid&&x.dueDate&&x.dueDate<today():x.type===f));
box.innerHTML=rows.length?rows.map(x=>{const remain=Math.max(0,x.amount-x.paid),late=remain>0&&x.dueDate&&x.dueDate<today();return '<article class="debt-record '+(late?'is-overdue':'')+'"><div class="debt-record-head"><strong>'+esc(x.name)+'</strong><span class="debt-pill">'+(x.type==='owedTo'?'مستحق لك · الشخص مدين لك':'مستحق عليك · أنت مدين للشخص')+'</span></div><div class="debt-amount">'+fmt(remain,x.currency)+' <small>متبقٍ من '+fmt(x.amount,x.currency)+'</small></div><div class="hint">تاريخ التسجيل: '+esc(x.date||'—')+' · موعد السداد: '+esc(x.dueDate||'غير محدد')+' '+esc(x.dueTime||'')+'</div>'+(x.note?'<p>'+esc(x.note)+'</p>':'')+(late?'<strong class="debt-late-label">متأخر عن موعد السداد</strong>':'')+'<div class="debt-actions"><button type="button" data-debt-pay="'+x.id+'" class="secondary">تسجيل دفعة</button><button type="button" data-debt-delete="'+x.id+'" class="secondary">حذف السجل</button></div><small>المدفوع: '+fmt(x.paid,x.currency)+' · التذكير: '+(x.reminder==='none'?'متوقف':x.reminder==='daybefore'?'قبل الموعد وعنده':'عند الموعد')+'</small></article>'}).join(''):'<p class="hint">لا توجد سجلات مطابقة.</p>';
}
function addDebt(data){if(!data.name||!(Number(data.amount)>0))return 'أحتاج اسم الشخص ومبلغاً صحيحاً لتسجيل الدين.';const item={id:Date.now().toString(36)+Math.random().toString(36).slice(2,7),name:data.name.trim(),amount:Number(data.amount),paid:0,currency:data.currency||'SYP',type:data.type||'owedTo',date:data.date||today(),dueDate:data.dueDate||'',dueTime:data.dueTime||'09:00',reminder:data.reminder||'ontime',note:data.note||'',createdAt:new Date().toISOString(),reminded:{}};debts.unshift(item);if(!write(debts))return 'تعذر حفظ الدين على هذا الجهاز.';render();return item.type==='owedBy'?'تم تسجيل دين مستحق عليك لصالح '+item.name+' بقيمة '+fmt(item.amount,item.currency)+(item.dueDate?' وموعد سداده '+item.dueDate:'')+'.':'تم تسجيل مبلغ مستحق لك على '+item.name+' بقيمة '+fmt(item.amount,item.currency)+(item.dueDate?' وموعد سداده '+item.dueDate:'')+'.'}
function dueMessage(x,when){return 'موعد سداد دين '+x.name+' بقيمة '+fmt(x.amount-x.paid,x.currency)+(when==='before'?' غداً.':' اليوم.') }
async function notify(title,body){try{if(!('Notification'in window)){status('هذا المتصفح لا يدعم إشعارات النظام.');return false}if(Notification.permission==='default'){const p=await Notification.requestPermission();if(p!=='granted')return false}if(Notification.permission!=='granted')return false;
 if('serviceWorker'in navigator){const reg=await navigator.serviceWorker.getRegistration();if(reg?.showNotification){await reg.showNotification(title,{body,icon:'./icon-sharaf-192.png',tag:'sharaf-debt-'+Date.now(),data:{url:'./'}});return true}}
 new Notification(title,{body,icon:'./icon-sharaf-192.png'});return true}catch(e){return false}}
async function checkReminders(){const now=new Date(),date=today(),time=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');let changed=false;
 for(const x of debts){if(x.amount<=x.paid||!x.dueDate||x.reminder==='none')continue;
  const targets=[];if(x.reminder==='daybefore'&&x.dueDate===addDays(date,1))targets.push(['before',date]);if(x.dueDate===date)targets.push(['today',date]);
  for(const [kind,day] of targets){const key=kind+'-'+day;if(x.reminded?.[key]||time<(x.dueTime||'09:00'))continue;const ok=await notify('تذكير سداد من منصة شرف',dueMessage(x,kind==='before'?'before':'today'));if(ok){x.reminded=x.reminded||{};x.reminded[key]=new Date().toISOString();changed=true;status('تم إرسال تنبيه السداد: '+x.name)}else status('موعد سداد '+x.name+' مستحق الآن. اسمح بإشعارات المنصة لظهور تنبيه أندرويد.');}
 }
 if(changed)write(debts);
}
$('addDebt')?.addEventListener('click',async()=>{const name=$('debtName').value.trim(),amount=Number($('debtAmount').value);if(!name||!Number.isFinite(amount)||amount<=0)return status('أدخل اسم الشخص والمبلغ أولاً.');
 const msg=await window.sharafDebtConfirmAdd({name,amount,currency:$('debtCurrency').value,type:$('debtType').value,date:$('debtDate').value||today(),dueDate:$('debtDueDate').value,dueTime:$('debtDueTime').value,reminder:$('debtReminder').value,note:$('debtNote').value.trim(),source:'manual'});status(msg);if(msg.startsWith('تم تسجيل')){['debtName','debtAmount','debtDueDate','debtNote'].forEach(id=>$(id).value='');$('debtDate').value=today();}});
$('debtEnableNotifications')?.addEventListener('click',async()=>{if(!('Notification'in window))return status('المتصفح لا يدعم إشعارات النظام.');const p=await Notification.requestPermission();status(p==='granted'?'تم السماح بالإشعارات. ستظهر التذكيرات عند تشغيل المنصة، وقد يقيّد أندرويد عملها بعد إغلاقها.':'لم يتم السماح بالإشعارات. يمكنك تفعيلها من إعدادات الموقع في المتصفح.')});
$('debtSearch')?.addEventListener('input',render);$('debtFilter')?.addEventListener('change',render);
$('debtRecords')?.addEventListener('click',e=>{const del=e.target.closest('[data-debt-delete]'),pay=e.target.closest('[data-debt-pay]');if(del){const x=debts.find(z=>z.id===del.dataset.debtDelete);if(!x)return;if(!confirm('تأكيد حذف دين '+x.name+' بقيمة '+fmt(x.amount-x.paid,x.currency)+'؟'))return;debts=debts.filter(z=>z.id!==x.id);write(debts);render();status('تم حذف السجل.')}if(pay){const x=debts.find(z=>z.id===pay.dataset.debtPay);if(!x)return;const raw=prompt('أدخل قيمة الدفعة بعملة '+x.currency+'. المتبقي '+fmt(x.amount-x.paid,x.currency));if(raw===null)return;const n=Number(raw.replace(',','.'));if(!Number.isFinite(n)||n<=0)return alert('أدخل مبلغاً صحيحاً.');x.paid=Math.min(x.amount,x.paid+n);write(debts);render();status(x.amount===x.paid?'تم تسديد الدين بالكامل.':'تم تسجيل الدفعة الجزئية.');}});
window.sharafDebtVoiceCommand=async function(q){
 const raw=String(q||'').trim();
 const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u064B-\u065F\u0670ـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^\p{L}\p{N}\s.,]/gu,' ').replace(/\s+/g,' ').trim();
 const n=norm(raw);
 const open=debts.filter(x=>!x.deleted&&x.amount>x.paid);
 const parsePerson=(pattern)=>{const m=raw.match(pattern);return m?.[1]?.trim().replace(/[،,.]+$/,'').trim()||''};
 const findPerson=()=>{let m=n.match(/دين\s+(?:علي|على)\s+(.+?)(?=\s+(?:بمبلغ|بقيمة|بقيمه|مبلغ|قدر|موعد|يسدد|يوم|غدا|بالدولار|بالليرة)|\s+\d|$)/);if(!m)m=n.match(/(?:لي\s+عند|مدين\s+ل|مستحق\s+ل|دين\s+ل|اسدد\s+ل|ادفع\s+ل|علي\s+ل)\s*(.+?)(?=\s+(?:بمبلغ|بقيمة|مبلغ|قدر|موعد|يسدد|يوم|غدا)|\s+\d|$)/);if(!m)m=n.match(/(?:علي|على)\s+دين\s+(?:ل|لدى|عند)\s*(.+?)(?=\s+(?:بمبلغ|بقيمة|مبلغ|قدر|موعد|يسدد|يوم|غدا)|\s+\d|$)/);if(!m)m=n.match(/(?:على|علي|لدى|باسم|اسم|اسمه)\s+(.+?)(?=\s+(?:بمبلغ|بقيمة|بقيمه|مبلغ|قدر|موعد|يسدد|يوم|غدا|بالدولار|بالليرة)|\s+\d|$)/);return m?.[1]?.trim().replace(/[،,.]+$/,'')||'';}
 const wordValues={'واحد':1,'واحدة':1,'اثنان':2,'اثنين':2,'ثلاثة':3,'ثلاث':3,'اربعة':4,'أربعة':4,'خمسة':5,'ستة':6,'سبعة':7,'ثمانية':8,'تسعة':9,'عشرة':10,'عشرين':20,'ثلاثين':30,'اربعين':40,'أربعين':40,'خمسين':50,'ستين':60,'سبعين':70,'ثمانين':80,'تسعين':90,'مئة':100,'مائة':100,'مئتين':200,'مائتين':200,'ثلاثمئة':300,'أربعمئة':400,'خمسمئة':500,'ستمئة':600,'سبعمئة':700,'ثمانمئة':800,'تسعمئة':900};
 const amountMatch=raw.match(/([0-9٠-٩۰-۹]+(?:[.,٫][0-9٠-٩۰-۹]+)?\s*(?:مليون|ملايين|الف|الاف|آلاف|ألف)?)/);
 const wordAmount=(()=>{const s=n.replace(/(سجل|سجّل|لي|دين|على|علي|لدى|بمبلغ|بقيمة|مبلغ|قدر|مقدار|ليرة|سورية|سوري|ليره)/g,' ').replace(/\s+/g,' ').trim();const m=s.match(/(?:واحد|واحدة|اثنان|اثنين|ثلاثة|ثلاث|اربعة|أربعة|خمسة|ستة|سبعة|ثمانية|تسعة|عشرة|عشرين|ثلاثين|اربعين|أربعين|خمسين|ستين|سبعين|ثمانين|تسعين|مئة|مائة|مئتين|مائتين|ثلاثمئة|أربعمئة|خمسمئة|ستمئة|سبعمئة|ثمانمئة|تسعمئة|ألف|الف|الاف|آلاف|مليون|ملايين)(?:\s+و?\s*)+/);if(!m)return 0;let total=0,part=0;for(const t of m[0].trim().split(/\s+/)){if(['ألف','الف','الاف','آلاف'].includes(t)){total+=(part||1)*1000;part=0}else if(['مليون','ملايين'].includes(t)){total+=(part||1)*1000000;part=0}else part+=wordValues[t]||0}return total+part})();
 const toNumber=s=>{let x=String(s).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/\s/g,'');if(/[,.]\d{3}$/.test(x))x=x.replace(/[,.]/g,'');else x=x.replace(',','.');return Number(x);};
 const person=findPerson();
 if(/(كم|ما|اعرض|اعرضلي|اعطني|اعطيني|شو عندي).*(ديون|دين|مستحقات)/.test(n)||/(ديوني|الديون المستحقه اليوم|ما الديون المستحقه)/.test(n)){
  await window.showSharafPanel?.('debts');
  const selected=person?open.filter(x=>norm(x.name).includes(norm(person))):open;
  return selected.length?selected.slice(0,15).map(x=>x.name+'، المتبقي '+fmt(x.amount-x.paid,x.currency)+(x.dueDate?'، موعد السداد '+x.dueDate:'')).join('؛ '):'لا توجد ديون مفتوحة'+(person?' باسم '+person:'')+'.';
 }
 if(/(احذف|امسح|الغ).*(دين|ديون|سجل)/.test(n)){
  const who=person||parsePerson(/(?:دين|سجل)\s+(?:على\s+)?([\p{L}][\p{L}\s-]{0,35})$/u);
  if(!who)return 'اذكر اسم الشخص، مثلاً: احذف دين أحمد.';
  await window.showSharafPanel?.('debts');
  const found=debts.filter(x=>norm(x.name)===norm(who)&&x.amount>x.paid);
  if(found.length!==1)return found.length?'لدى '+who+' أكثر من دين مفتوح. افتح دفتر الديون واختر السجل المطلوب.':'لا يوجد دين مفتوح باسم '+who+'.';
  return await window.sharafDebtConfirmDelete(raw);
 }
 if(/(سجل|اضف|أضف|اكتب|احفظ).*(دين|مستحق)/.test(n)||/(دين|مستحق).*(على|لدى)/.test(n)){
  if(!person)return 'لم أتعرف إلى اسم الشخص. قل: سجل دين على أحمد بمبلغ 500 ألف ليرة سورية.';
  if(!amountMatch&&!wordAmount)return 'عرفت الاسم '+person+'. قل المبلغ أيضاً، مثلاً: سجل دين على '+person+' بمبلغ 500 دولار.';
  let amount=amountMatch?toNumber(amountMatch[1].replace(/مليون|ملايين|الف|الاف|آلاف|ألف/g,'')):wordAmount;if(amountMatch&&/مليون|ملايين/.test(amountMatch[1]))amount*=1e6;else if(amountMatch&&/الف|الاف|آلاف|ألف/.test(amountMatch[1]))amount*=1e3;
  const currency=/دولار|امريكي/.test(n)?'USD':/يورو/.test(n)?'EUR':/ريال سعودي/.test(n)?'SAR':/تركي/.test(n)?'TRY':/درهم/.test(n)?'AED':/لبناني/.test(n)?'LBP':/دينار اردني/.test(n)?'JOD':'SYP';
  await window.showSharafPanel?.('debts');
  return await window.sharafDebtConfirmAdd({name:person,amount,currency,type:classifyDebtDirection(raw),dueDate:'',reminder:'none',source:'voice'});
 }
 if(/(موعد|متى).*(سداد|دين)/.test(n)){await window.showSharafPanel?.('debts');return open.filter(x=>!person||norm(x.name).includes(norm(person))).map(x=>x.name+' موعده '+(x.dueDate||'غير محدد')).join('؛ ')||'لا توجد مواعيد مسجلة.';}
 return null;
};


window.sharafDebtConfirmAdd=async function(data){
 const item={...data,name:String(data?.name||'').trim()};
 if(!item.name||!(Number(item.amount)>0))return 'أحتاج اسم الشخص ومبلغاً صحيحاً لتسجيل الدين.';
 await window.showSharafPanel?.('debts');
 return await new Promise(resolve=>{
  const old=document.getElementById('sharafDebtAddConfirm');if(old)old.remove();
  const dialog=document.createElement('div');dialog.id='sharafDebtAddConfirm';
  dialog.style.cssText='position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.76);overflow-y:auto';
  const card=document.createElement('section');card.setAttribute('role','alertdialog');card.setAttribute('aria-modal','true');card.setAttribute('aria-labelledby','sharafDebtAddTitle');
  card.style.cssText='width:min(440px,100%);max-height:92vh;overflow:auto;background:#092640;color:#fff;border:1px solid #65d8f2;border-radius:16px;padding:20px;box-shadow:0 18px 60px #0009;text-align:right;font-family:inherit';
  const title=document.createElement('h2');title.id='sharafDebtAddTitle';title.textContent='مراجعة بيانات الدين قبل التسجيل';title.style.cssText='font-size:20px;margin:0 0 8px;text-align:center';
  const hint=document.createElement('p');hint.textContent='تحقق من الاسم كما سمعه المساعد. يمكنك تصحيحه قبل الحفظ.';hint.style.cssText='line-height:1.7;margin:0 0 12px;text-align:center;color:#ccebf5';
  const nameLabel=document.createElement('label');nameLabel.textContent='اسم الشخص';nameLabel.style.cssText='display:block;margin:10px 0 6px;font-weight:700';
  const nameInput=document.createElement('input');nameInput.type='text';nameInput.value=item.name;nameInput.autocomplete='off';nameInput.setAttribute('aria-label','اسم الشخص لتسجيل الدين');nameInput.style.cssText='box-sizing:border-box;width:100%;padding:12px;border:1px solid #78cce5;border-radius:9px;background:#fff;color:#102536;font:inherit;font-size:17px;direction:rtl';
  const details=document.createElement('p');details.textContent='المبلغ: '+fmt(item.amount,item.currency||'SYP')+' · '+(item.type==='owedBy'?'مستحق عليك (أنت مدين للشخص)':'مستحق لك (الشخص مدين لك)')+(item.dueDate?' · موعد السداد: '+item.dueDate:'');details.style.cssText='line-height:1.9;margin:12px 0;padding:10px;background:#123b57;border-radius:9px';
  const note=document.createElement('p');note.textContent=item.note?'ملاحظات: '+item.note:'لا توجد ملاحظات إضافية.';note.style.cssText='line-height:1.7;margin:0 0 14px;color:#d7eaf2;overflow-wrap:anywhere';
  const actions=document.createElement('div');actions.style.cssText='display:flex;gap:10px;justify-content:center;flex-wrap:wrap';
  const yes=document.createElement('button');yes.type='button';yes.textContent='تأكيد وإضافة الدين';yes.style.cssText='background:#087b62;color:white;border:0;border-radius:10px;padding:12px 16px;font:inherit;font-weight:700;cursor:pointer';
  const no=document.createElement('button');no.type='button';no.textContent='إلغاء';no.style.cssText='background:#174d70;color:white;border:1px solid #78cce5;border-radius:10px;padding:12px 18px;font:inherit;cursor:pointer';
  const finish=result=>{dialog.remove();resolve(result)};
  yes.addEventListener('click',()=>{const corrected=nameInput.value.trim();if(!corrected){nameInput.focus();nameInput.style.borderColor='#ff8585';return}const result=addDebt({...item,name:corrected});if(result.startsWith('تم تسجيل'))status(result);finish(result);});
  no.addEventListener('click',()=>finish('تم إلغاء تسجيل الدين. لم يُحفظ أي سجل.'));
  nameInput.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();yes.click()}if(e.key==='Escape')no.click()});
  actions.append(yes,no);card.append(title,hint,nameLabel,nameInput,details,note,actions);dialog.append(card);document.body.append(dialog);nameInput.focus();nameInput.select();
 });
};

window.sharafDebtConfirmDelete=async function(q){
 const raw=String(q||'').trim();
 const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[ً-ٰٟـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^\p{L}\p{N}\s.,]/gu,' ').replace(/\s+/g,' ').trim();
 const n=norm(raw);
 const m=n.match(/(?:دين|سجل)\s+(?:على\s+)?([\p{L}][\p{L}\s-]{0,35})$/u);
 const who=m?.[1]?.trim().replace(/[،,.]+$/,'')||'';
 if(!who)return 'اذكر اسم الشخص، مثلاً: احذف دين أحمد.';
 await window.showSharafPanel?.('debts');
 const found=debts.filter(x=>!x.deleted&&norm(x.name)===norm(who)&&x.amount>x.paid);
 if(found.length!==1)return found.length?'لدى '+who+' أكثر من دين مفتوح. افتح دفتر الديون واختر السجل المطلوب.':'لا يوجد دين مفتوح باسم '+who+'.';
 const x=found[0];
 return await new Promise(resolve=>{
  let dialog=document.getElementById('sharafDebtVoiceConfirm');
  if(dialog)dialog.remove();
  dialog=document.createElement('div');dialog.id='sharafDebtVoiceConfirm';
  dialog.style.cssText='position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(0,0,0,.72)';
  const card=document.createElement('section');
  card.setAttribute('role','alertdialog');card.setAttribute('aria-modal','true');card.setAttribute('aria-labelledby','sharafDebtConfirmTitle');
  card.style.cssText='width:min(420px,100%);background:#092640;color:#fff;border:1px solid #65d8f2;border-radius:16px;padding:20px;box-shadow:0 18px 60px #0009;text-align:center;font-family:inherit';
  const title=document.createElement('h2');title.id='sharafDebtConfirmTitle';title.textContent='تأكيد حذف الدين';title.style.cssText='font-size:21px;margin:0 0 12px';
  const msg=document.createElement('p');msg.textContent='هل أنت متأكد أنك تريد حذف دين '+x.name+' بقيمة '+fmt(x.amount-x.paid,x.currency)+'؟';msg.style.cssText='line-height:1.9;margin:0 0 18px';
  const actions=document.createElement('div');actions.style.cssText='display:flex;gap:10px;justify-content:center;flex-wrap:wrap';
  const yes=document.createElement('button');yes.type='button';yes.textContent='نعم، احذف الدين';yes.style.cssText='background:#b42332;color:white;border:0;border-radius:10px;padding:11px 18px;font:inherit;cursor:pointer';
  const no=document.createElement('button');no.type='button';no.textContent='لا، إلغاء';no.style.cssText='background:#174d70;color:white;border:1px solid #78cce5;border-radius:10px;padding:11px 18px;font:inherit;cursor:pointer';
  const finish=result=>{dialog.remove();resolve(result);};
  yes.addEventListener('click',()=>{const current=debts.find(z=>z.id===x.id);if(!current)return finish('لم يتم الحذف؛ السجل لم يعد موجوداً.');debts=debts.filter(z=>z.id!==x.id);if(!write(debts))return finish('تعذر حفظ التغيير، لم يكتمل حذف الدين.');render();status('تم حذف السجل.');finish('تم حذف دين '+x.name+' بنجاح.');});
  no.addEventListener('click',()=>finish('تم إلغاء حذف دين '+x.name+'. لم يتم إجراء أي تغيير.'));
  actions.append(yes,no);card.append(title,msg,actions);dialog.append(card);document.body.append(dialog);no.focus();
 });
};

window.sharafDebtList=()=>debts.slice();
if($('debtDate'))$('debtDate').value=today();
render();checkReminders();setInterval(checkReminders,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden){checkReminders();render()}});
window.addEventListener('sharaf:debt-refresh',render);
})();