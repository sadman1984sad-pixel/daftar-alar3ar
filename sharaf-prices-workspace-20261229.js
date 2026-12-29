/* Sharaf prices workspace refresh — 2026-12-29 */
(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function panel(){return $('products')||$('prices');}
 function prepare(){
  const root=panel();if(!root)return;
  ['voicePriceQuery','search'].forEach(id=>{const el=$(id);if(el){el.removeAttribute('autofocus');el.blur();el.style.display='none';el.setAttribute('aria-hidden','true');}});
  const voice=$('voicePriceQuery')?.closest('.card');
  if(voice){voice.remove();}
  // Coalesce repeated preview calculations while the user is typing.
  ['purchaseSyp','profitPercent','wholesaleUsd','sellSypPreview'].forEach(id=>{
   const field=$(id),handler=field?.oninput;if(!field||typeof handler!=='function')return;
   field.oninput=null;let pending;
   field.addEventListener('input',()=>{clearTimeout(pending);pending=setTimeout(()=>handler.call(field),90);});
  });
  const table=root.querySelector('#productRows')?.closest('table');
  if(table&&!$('pricesWorkspaceTools')){
   const tools=document.createElement('div');tools.id='pricesWorkspaceTools';tools.className='prices-workspace-tools no-print';
   tools.innerHTML='<button type="button" id="pricesExportCsv" class="secondary">تصدير Excel / CSV</button><button type="button" id="pricesPrint" class="secondary">طباعة</button>';
   table.parentElement.parentElement.insertBefore(tools,table.parentElement);
   $('pricesPrint').addEventListener('click',()=>window.print());
   $('pricesExportCsv').addEventListener('click',exportCsv);
  }
  reorder();
 }
 function reorder(){
  const table=panel()?.querySelector('#productRows')?.closest('table');if(!table)return;
  const head=table.tHead?.rows?.[0],body=table.tBodies?.[0];if(!head||!body)return;
  const headers=['سعر المبيع / ل.س','سعر الشراء الحالي / ل.س','النوع','اسم المادة','الملاحظات','سعر الفاتورة الأصلي / ل.س','سعر الدولار وقت الشراء / ل.س','قيمة الشراء الحالية / $','نسبة الربح','قيمة الربح / ل.س','سعر المبيع / $','جملة الطرد / ل.س','جملة الطرد / $','كمية الطرد','سعر القطعة من الطرد / ل.س','إجراءات','القسم','الرقم'];
  const order=[8,3,-1,1,14,2,4,5,6,7,9,10,11,12,13,15,0,-2];
  head.replaceChildren(...headers.map(label=>{const th=document.createElement('th');th.textContent=label;return th;}));
  [...body.rows].forEach((tr,i)=>{
   const action=tr.querySelector('[onclick*=editProduct]')?.getAttribute('onclick')||'';
   const match=action.match(/editProduct\((\d+)\)/);
   const source=typeof products!=='undefined'?products:[];
   const p=source.find(x=>Number(x.id)===Number(match?.[1]));
   if(!p)return;
   const cells=[...tr.cells],type=p.type||p.unit||'—';
   const vals=order.map(idx=>idx===-1?esc(type):idx===-2?String(i+1):(cells[idx]?.innerHTML??'—'));
   tr.replaceChildren(...vals.map((value,j)=>{const td=document.createElement('td');td.innerHTML=value;if(j===14)td.className='no-print';return td;}));
  });
 }
 function exportCsv(){
  const root=panel(),table=root?.querySelector('#productRows')?.closest('table');if(!table)return;
  const rows=[...table.querySelectorAll('thead tr,tbody tr')].map(row=>[...row.cells].map(c=>c.innerText.trim()));
  const csv='\uFEFF'+rows.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join(String.fromCharCode(13,10));
  const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='Sharaf-Prices.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 if(typeof window.render==='function'){const original=window.render;window.render=function(){const result=original.apply(this,arguments);requestAnimationFrame(reorder);return result;};}
 document.addEventListener('DOMContentLoaded',prepare);if(document.readyState!=='loading')prepare();
 document.addEventListener('click',e=>{if(e.target.closest('[data-tab]'))setTimeout(()=>{if(panel()?.classList.contains('active'))document.activeElement?.blur?.();},0);});
})();
