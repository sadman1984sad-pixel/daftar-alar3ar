/* Sharaf — immersive price ledger; reads existing local product records only. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const notes=['كيلو','طرد','ممتاز','عبوة','علبة','كرتونة'],collator=new Intl.Collator('ar',{numeric:true,sensitivity:'base'});
const cols=[
 ['retailSyp','سعر المبيع / ل.س',p=>p.retailSyp],
 ['purchaseSyp','سعر الشراء الحالي / ل.س',p=>p.purchaseSyp],
 ['index','#',(p,i)=>i+1],
 ['category','القسم',p=>p.category||'عام'],
 ['name','اسم المادة',p=>p.name],
 ['invoicePurchaseSyp','فاتورة الشراء الأصلية / ل.س',p=>p.invoicePurchaseSyp??p.purchaseSyp],
 ['purchaseRateAtEntry','سعر الدولار وقت الشراء / ل.س',p=>p.purchaseRateAtEntry],
 ['purchaseUsdCurrent','قيمة الشراء الحالية / $',p=>purchaseUsd(p)],
 ['profitPercent','نسبة الربح',p=>Number(p.profitPercent??10).toLocaleString('ar-SY')+'%'],
 ['profitSyp','قيمة الربح / ل.س',p=>Number(p.retailSyp||0)-Number(p.purchaseSyp||0)],
 ['retailUsd','سعر المبيع / $',p=>p.retailUsd],
 ['wholesaleSyp','جملة الطرد / ل.س',p=>p.wholesaleSyp],
 ['wholesaleUsd','جملة الطرد / $',p=>p.wholesaleUsd],
 ['packQty','كمية الطرد',p=>p.packQty],
 ['packPiece','سعر القطعة من الطرد / ل.س',p=>Number(p.packQty)>0?Number(p.wholesaleSyp||0)/Number(p.packQty):'—'],
 ['notes','النوع / الملاحظات',p=>p.notes||'—']
];
let modal=null,opener=null,opened=false,full=false;
function all(){try{return Array.isArray(products)?products:[]}catch(e){return []}}
function money(v){const n=Number(v);return Number.isFinite(n)&&n!==0?n.toLocaleString('ar-SY',{maximumFractionDigits:2}):'—'}
function purchaseUsd(p){const fx=typeof rate==='function'?Number(rate()||0):0;return fx>0?Number(p.purchaseSyp||0)/fx:Number(p.purchaseUsd||0)}
function rows(){
 const q=$('mlSearch')?.value.trim().toLocaleLowerCase('ar')||'',cat=$('mlCategory')?.value||'',type=$('mlType')?.value||'',letter=$('mlLetter')?.value||'';
 const a=all().filter(p=>{const n=String(p.name||''),c=String(p.category||'عام'),t=String(p.notes||'');return(!q||[n,c,t].join(' ').toLocaleLowerCase('ar').includes(q))&&(!cat||cat===c)&&(!type||type===t)&&(!letter||Array.from(n.trim())[0]===letter)});
 const sort=$('mlSort')?.value||'name-asc';
 if(sort==='name-asc')a.sort((x,y)=>collator.compare(x.name||'',y.name||''));
 if(sort==='name-desc')a.sort((x,y)=>collator.compare(y.name||'',x.name||''));
 if(sort==='sale-desc')a.sort((x,y)=>Number(y.retailSyp||0)-Number(x.retailSyp||0));
 if(sort==='sale-asc')a.sort((x,y)=>Number(x.retailSyp||0)-Number(y.retailSyp||0));
 return a;
}
function fill(id,items,label,selected){const e=$(id);if(!e)return;e.replaceChildren();const o=document.createElement('option');o.value='';o.textContent=label;e.append(o);items.forEach(v=>{const x=document.createElement('option');x.value=v;x.textContent=v;e.append(x)});e.value=items.includes(selected)?selected:''}
function filters(){
 const a=all(),u=x=>[...new Set(x.filter(Boolean))].sort((x,y)=>collator.compare(x,y));
 const c=$('mlCategory').value,t=$('mlType').value,l=$('mlLetter').value;
 fill('mlCategory',u(a.map(p=>String(p.category||'عام'))),'كل الأقسام',c);
 fill('mlType',u(a.map(p=>String(p.notes||''))),'كل الأنواع',t);
 fill('mlLetter',u(a.map(p=>Array.from(String(p.name||'').trim())[0]||'')),'كل الحروف',l);
}
function render(){
 if(!modal)return;filters();const a=all(),list=rows();
 $('mlHead').innerHTML='<tr>'+cols.map(c=>'<th>'+esc(c[1])+'</th>').join('')+'<th>إجراءات</th></tr>';
 $('mlRows').innerHTML=list.length?list.map((p,i)=>'<tr>'+cols.map(c=>{const v=c[2](p,i);return '<td>'+esc(typeof v==='number'?money(v):v??'—')+'</td>'}).join('')+'<td class="ml-actions"><button type="button" data-edit="'+esc(p.id)+'">تعديل</button><button type="button" data-delete="'+esc(p.id)+'">حذف</button></td></tr>').join(''):'<tr><td class="ml-empty" colspan="'+(cols.length+1)+'">'+(a.length?'لا توجد نتائج مطابقة.':'لا توجد مواد محفوظة بعد.')+'</td></tr>';
 $('mlSummary').textContent='عدد المواد: '+a.length+' · النتائج المعروضة: '+list.length;
 if(opener)opener.textContent='📋 لائحة المواد والأسعار · '+a.length+' مادة';
}
function styles(){
 const s=document.createElement('style');s.id='materialsLedgerStyles';
 s.textContent=[
 '#count[hidden]{display:none!important}',
 '#openMaterialsLedger{display:block;width:100%;margin:8px 0 14px;padding:12px;border:1px solid #079e69;border-radius:12px;background:#07583b;color:#effff6;font-weight:800;font-size:15px}',
 '#products #notes{min-height:48px;width:100%;max-width:100%;box-sizing:border-box}',
 'body.materials-ledger-open{overflow:hidden!important}',
 '#materialsLedgerModal[hidden]{display:none!important}',
 '#materialsLedgerModal{position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;width:100vw;height:100vh;height:100dvh;max-height:100dvh;overflow:hidden;box-sizing:border-box;padding:env(safe-area-inset-top,0px) 8px env(safe-area-inset-bottom,0px);background:linear-gradient(160deg,#073b2a,#01140e);color:#effff6;direction:rtl;font-family:inherit}',
 '#materialsLedgerModal *{box-sizing:border-box}',
 '#materialsLedgerModal .ml-header{flex:0 0 auto;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:6px;align-items:center;padding:8px 0;border-bottom:1px solid #078958}',
 '#materialsLedgerModal h1{margin:0;text-align:center;font-size:clamp(16px,4.2vw,24px)}',
 '#materialsLedgerModal button{cursor:pointer;font:inherit;font-weight:800}',
 '#materialsLedgerModal .ml-nav{min-height:42px;padding:6px 9px;border:1px solid #08ac70;border-radius:11px;background:#064630;color:#fff;white-space:nowrap;font-size:13px}',
 '#materialsLedgerModal .ml-controls{flex:0 0 auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:9px 0}',
 '#materialsLedgerModal input,#materialsLedgerModal select{min-width:0;width:100%;height:42px;padding:6px;border:1px solid #087f55;border-radius:9px;background:#03271c;color:#fff;font:inherit;font-size:12px}',
 '#materialsLedgerModal input{grid-column:1/-1}',
 '#materialsLedgerModal .ml-filterbar{display:flex;gap:6px;padding-bottom:7px}',
 '#materialsLedgerModal .ml-filterbar button{padding:7px 12px;border:1px solid #0b9762;border-radius:9px;background:#074b35;color:#fff}',
 '#materialsLedgerModal .ml-summary{flex:0 0 auto;font-size:12px;color:#a8e8c8;padding:0 2px 7px}',
 '#materialsLedgerModal .ml-table-wrap{flex:1 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y;border:1px solid #078958;border-radius:10px;background:#001a12}',
 '#materialsLedgerModal table{width:max-content;min-width:1500px;border-collapse:separate;border-spacing:0;font-size:13px}',
 '#materialsLedgerModal th,#materialsLedgerModal td{padding:10px;border-left:1px solid #087a51;border-bottom:1px solid #087a51;text-align:center;white-space:nowrap}',
 '#materialsLedgerModal th{position:sticky;top:0;z-index:1;background:#07583b;color:#effff6;font-size:12px}',
 '#materialsLedgerModal td:nth-child(1),#materialsLedgerModal td:nth-child(2){font-weight:900;color:#b8ffda}',
 '#materialsLedgerModal tbody tr:nth-child(even){background:rgba(7,92,60,.23)}',
 '#materialsLedgerModal .ml-actions{display:flex;gap:5px}',
 '#materialsLedgerModal .ml-actions button{padding:6px 8px;border:1px solid #138c68;border-radius:7px;background:#063d2c;color:#fff;font-size:12px}',
 '#materialsLedgerModal .ml-actions button[data-delete]{border-color:#d94b61;background:#481923}',
 '#materialsLedgerModal .ml-empty{text-align:center;padding:25px}',
 '#materialsLedgerModal .ml-hint{flex:0 0 auto;text-align:center;font-size:11px;color:#9bdcba;padding:5px 0}',
 '#materialsLedgerModal .ml-actionsbar{flex:0 0 auto;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;padding:6px 0 max(7px,env(safe-area-inset-bottom,0px))}',
 '#materialsLedgerModal .ml-actionsbar button{min-width:0;padding:10px 3px;border:1px solid #08a86d;border-radius:9px;background:#064a34;color:#fff;font-size:clamp(10px,2.9vw,14px)}',
 '#materialsLedgerModal .ml-actionsbar [data-add]{background:#087747;border-color:#1ce59b}',
 '@media(max-width:420px){#materialsLedgerModal .ml-nav{padding:6px;font-size:11px}#materialsLedgerModal .ml-controls{gap:4px}#materialsLedgerModal select{font-size:10px;padding:4px}#materialsLedgerModal .ml-actionsbar{gap:4px}}',
 '@media print{@page{size:landscape;margin:7mm}body.materials-ledger-open>*:not(#materialsLedgerModal){display:none!important}#materialsLedgerModal{position:static!important;height:auto!important;max-height:none!important;overflow:visible!important;background:#fff!important;color:#000!important}#materialsLedgerModal .ml-header,#materialsLedgerModal .ml-controls,#materialsLedgerModal .ml-filterbar,#materialsLedgerModal .ml-hint,#materialsLedgerModal .ml-actionsbar{display:none!important}#materialsLedgerModal .ml-table-wrap{overflow:visible!important}#materialsLedgerModal table{min-width:0!important;width:100%!important;font-size:6pt}#materialsLedgerModal th,#materialsLedgerModal td{white-space:normal!important;color:#000!important;background:#fff!important;padding:3px!important}#materialsLedgerModal .ml-actions{display:none!important}}'
 ].join('\n');document.head.append(s);
}
function create(){
 if(modal)return;styles();modal=document.createElement('section');modal.id='materialsLedgerModal';modal.hidden=true;modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');
 modal.innerHTML='<header class="ml-header"><button class="ml-nav" type="button" data-home>⌂ الرئيسية</button><h1>لائحة المواد والأسعار</h1><button class="ml-nav" type="button" data-back>↩ رجوع</button></header>'+
 '<div class="ml-controls"><input id="mlSearch" type="search" placeholder="ابحث عن مادة..." aria-label="بحث"><select id="mlCategory" aria-label="القسم"><option value="">كل الأقسام</option></select><select id="mlType" aria-label="النوع"><option value="">كل الأنواع</option></select><select id="mlLetter" aria-label="الحرف"><option value="">كل الحروف</option></select><select id="mlSort" aria-label="ترتيب"><option value="name-asc">الاسم أ–ي</option><option value="name-desc">الاسم ي–أ</option><option value="sale-desc">الأعلى مبيعاً</option><option value="sale-asc">الأقل مبيعاً</option></select></div>'+
 '<div class="ml-filterbar"><button type="button" data-reset>إعادة ضبط</button></div><div class="ml-summary" id="mlSummary" aria-live="polite"></div>'+
 '<div class="ml-table-wrap" tabindex="0" aria-label="جدول قابل للتمرير أفقياً"><table><thead id="mlHead"></thead><tbody id="mlRows"></tbody></table></div><div class="ml-hint">اسحب الجدول أفقياً لبقية الأعمدة؛ سعر المبيع ثم سعر الشراء أولاً.</div>'+
 '<footer class="ml-actionsbar"><button type="button" data-print>▣ طباعة</button><button type="button" data-export>▤ تصدير Excel</button><button type="button" data-share>↗ مشاركة</button><button type="button" data-add>＋ إضافة مادة</button></footer>';
 document.body.append(modal);modal.addEventListener('click',click);
 $('mlSearch').addEventListener('input',render);['mlCategory','mlType','mlLetter','mlSort'].forEach(id=>$(id).addEventListener('change',render));
}
function notesSelect(){
 let field=$('notes');
 if(field&&field.tagName!=='SELECT'){
  const select=document.createElement('select');select.id='notes';select.setAttribute('aria-label','النوع أو الملاحظات');
  const ph=document.createElement('option');ph.value='';ph.textContent='اختر النوع أو الوحدة';select.append(ph);
  notes.forEach(v=>{const o=document.createElement('option');o.value=v;o.textContent=v;select.append(o)});
  field.replaceWith(select);
 }
 field=$('notes');const label=field?.closest('div')?.querySelector('label');if(label)label.textContent='النوع / الملاحظات';
 if(typeof window.editProduct==='function'&&!window.editProduct.__ledgerWrapped){
  const original=window.editProduct;const wrapped=function(id){
   const p=all().find(x=>String(x.id)===String(id));
   if(p?.notes){const e=$('notes');if(e&&!Array.from(e.options).some(o=>o.value===String(p.notes))){const o=document.createElement('option');o.value=String(p.notes);o.textContent=String(p.notes);e.append(o)}}
   return original.apply(this,arguments);
  };wrapped.__ledgerWrapped=true;window.editProduct=wrapped;
 }
}
function csvCell(v){let s=String(v??'');if(/^[\s]*[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
function exportList(){
 const a=rows(),data=[cols.map(c=>c[1]),...a.map((p,i)=>cols.map(c=>c[2](p,i)))],csv='\uFEFF'+data.map(r=>r.map(csvCell).join(',')).join('\r\n');
 const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),ael=document.createElement('a');ael.href=url;ael.download='لائحة-المواد-والأسعار.csv';document.body.append(ael);ael.click();ael.remove();setTimeout(()=>URL.revokeObjectURL(url),1200);
}
async function shareList(){
 const a=rows(),text='لائحة المواد والأسعار من منصة شرف\n'+a.slice(0,80).map(p=>String(p.name||'')+': مبيع '+money(p.retailSyp)+' ل.س، شراء '+money(p.purchaseSyp)+' ل.س').join('\n')+(a.length>80?'\n(تم عرض أول 80 مادة فقط)':'');
 try{if(navigator.share){await navigator.share({title:'لائحة المواد والأسعار',text});return}if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);alert('تم نسخ ملخص اللائحة.');return}window.prompt('انسخ النص لمشاركته:',text)}catch(e){if(e?.name!=='AbortError')alert('تعذرت المشاركة من هذا الجهاز.')}
}
function open(){
 create();opened=true;modal.hidden=false;document.body.classList.add('materials-ledger-open');render();
 if(document.fullscreenEnabled&&document.documentElement.requestFullscreen&&!document.fullscreenElement){
  try{const p=document.documentElement.requestFullscreen({navigationUI:'hide'});if(p&&typeof p.then==='function')p.then(()=>{full=!!document.fullscreenElement}).catch(()=>{full=false})}catch(e){full=false}
 }
 $('mlSearch').focus({preventScroll:true});
}
function close(){
 if(!opened)return;const exit=full&&!!document.fullscreenElement;opened=false;full=false;modal.hidden=true;document.body.classList.remove('materials-ledger-open');
 if(exit&&document.exitFullscreen){try{const p=document.exitFullscreen();if(p?.catch)p.catch(()=>{})}catch(e){}}
 if(opener)opener.focus({preventScroll:true});
}
function click(e){
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-back')){close();return}
 if(b.hasAttribute('data-home')){close();if(typeof window.showSharafPanel==='function')window.showSharafPanel('home');else document.querySelector('[data-tab="home"]')?.click();return}
 if(b.hasAttribute('data-reset')){$('mlSearch').value='';$('mlCategory').value='';$('mlType').value='';$('mlLetter').value='';$('mlSort').value='name-asc';render();return}
 if(b.hasAttribute('data-add')){close();$('products')?.scrollIntoView({behavior:'smooth',block:'start'});$('name')?.focus({preventScroll:true});return}
 if(b.hasAttribute('data-print')){window.print();return}
 if(b.hasAttribute('data-export')){exportList();return}
 if(b.hasAttribute('data-share')){shareList();return}
 if(b.hasAttribute('data-edit')){const id=Number(b.getAttribute('data-edit'));close();window.editProduct?.(id);$('products')?.scrollIntoView({behavior:'smooth',block:'start'});$('name')?.focus({preventScroll:true});return}
 if(b.hasAttribute('data-delete')){const id=Number(b.getAttribute('data-delete'));Promise.resolve(window.removeProduct?.(id)).then(render);return}
}
function init(){
 const section=$('products'),count=$('count');if(!section||!count)return;notesSelect();
 opener=document.createElement('button');opener.id='openMaterialsLedger';opener.type='button';opener.className='no-print';opener.textContent='📋 فتح اللائحة بملء الشاشة';opener.setAttribute('aria-haspopup','dialog');
 count.hidden=true;count.after(opener);opener.addEventListener('click',open);create();render();
 const watch=new MutationObserver(()=>{opener.textContent='📋 لائحة المواد والأسعار · '+all().length+' مادة';if(opened)render()});watch.observe(count,{childList:true,characterData:true,subtree:true});
 const body=$('productRows');if(body)new MutationObserver(()=>{if(opened)render()}).observe(body,{childList:true,subtree:true});
 document.addEventListener('keydown',e=>{if(opened&&e.key==='Escape')close()});
 document.addEventListener('fullscreenchange',()=>{if(opened&&full&&!document.fullscreenElement)close()});
 window.addEventListener('popstate',()=>{if(opened)close()});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.SharafMaterialsLedger={open,close,render};
})();