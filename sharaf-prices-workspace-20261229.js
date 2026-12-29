/* Sharaf prices workspace refresh — 2026-12-29 */
(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt=n=>typeof window.fmt==='function'?window.fmt(n):Number(n||0).toLocaleString('ar-SY',{maximumFractionDigits:2});
  function pricesPanel(){return $('products')||$('prices')||null;}
  function prepare(){
    const panel=pricesPanel(); if(!panel)return;
    // The voice lookup input and the table search field were stealing focus on entry.
    ['voicePriceQuery','search'].forEach(id=>{
      const el=$(id); if(!el)return;
      el.removeAttribute('autofocus'); el.blur();
      el.setAttribute('tabindex','-1');
      el.setAttribute('aria-hidden','true');
      el.style.display='none';
    });
    const voice=$('voicePriceQuery')?.closest('.card');
    if(voice){voice.querySelector('h2')?.remove();voice.querySelector('p')?.remove();$('voicePriceSearch')?.remove();$('voicePriceQuery')?.remove();$('voicePriceStatus')?.remove();$('voicePriceResults')?.remove();if(!$('voicePriceMic'))voice.remove();else{const mic=$('voicePriceMic');mic.textContent='🎙️ البحث الصوتي';voice.replaceChildren(mic);}}
    const table=panel.querySelector('#productRows')?.closest('table');
    if(table&&!$('pricesWorkspaceTools')){
      const tools=document.createElement('div');tools.id='pricesWorkspaceTools';tools.className='prices-workspace-tools no-print';
      tools.innerHTML='<button type="button" id="pricesExportCsv" class="secondary">تصدير Excel / CSV</button><button type="button" id="pricesPrint" class="secondary">طباعة</button>';
      table.parentElement.parentElement.insertBefore(tools,table.parentElement);
      $('pricesPrint').addEventListener('click',()=>window.print());
      $('pricesExportCsv').addEventListener('click',exportCsv);
    }
    reorderTable();
  }
  function reorderTable(){
    const table=pricesPanel()?.querySelector('#productRows')?.closest('table');
    if(!table)return;
    const head=table.tHead?.rows?.[0],body=table.tBodies?.[0]; if(!head||!body)return;
    const headers=['سعر المبيع / ل.س','تكلفة الشراء الحالية / ل.س','النوع','ملاحظات','سعر الفاتورة الأصلي / ل.س','سعر الدولار وقت الشراء / ل.س','قيمة الشراء الحالية / $','نسبة الربح','قيمة الربح / ل.س','سعر المبيع / $','جملة الطرد / ل.س','جملة الطرد / $','كمية الطرد','سعر القطعة من الطرد / ل.س','إجراءات','القسم','الرقم'];
    const old=[...head.cells];
    const rowOrder=[8,3,-1,14,2,4,5,6,7,9,10,11,12,13,15,0,-2];
    head.replaceChildren(...headers.map(h=>{const th=document.createElement('th');th.textContent=h;return th;}));
    [...body.rows].forEach((tr,i)=>{
      const action=tr.querySelector('[onclick*=editProduct]')?.getAttribute('onclick')||'';\n      const id=Number(action.match(/editProduct\\((\\d+)\\)/)?.[1]||0);\n      const source=typeof products!=='undefined'?products:[];\n      const p=source.find(x=>Number(x.id)===id); if(!p)return;
      const cells=[...tr.cells];
      const type=p.type||p.unit||'—';
      const values=rowOrder.map(idx=>{
        if(idx===-1)return '<span>'+esc(type)+'</span>';
        if(idx===-2)return '<span>'+String(i+1)+'</span>';
        const c=cells[idx];return c?c.innerHTML:'—';
      });
      tr.replaceChildren(...values.map((v,j)=>{const td=document.createElement('td');td.innerHTML=v;if(j===14)td.className='no-print';return td;}));
    });
    table.dataset.sharafReordered='1';
  }
  function exportCsv(){
    const rows=[...pricesPanel().querySelectorAll('#productRows tr')];
    const head=[...pricesPanel().querySelector('table thead tr').cells].map(x=>x.textContent.trim());
    const lines=[head,...rows.map(r=>[...r.cells].map(c=>c.innerText.trim()))];
    const csv='\uFEFF'+lines.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n');
    const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Sharaf-Prices.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  // Render remains responsible for dashboard/history; table ordering is a cheap DOM pass afterwards.
  if(typeof window.render==='function'){
    const original=window.render;
    window.render=function(){const result=original.apply(this,arguments);requestAnimationFrame(reorderTable);return result;};
  }
  document.addEventListener('DOMContentLoaded',prepare);
  if(document.readyState!=='loading')prepare();
  // Prevent an accidental keyboard pop-up when the prices section is opened.
  document.addEventListener('click',e=>{if(e.target.closest('[data-tab],button')){setTimeout(()=>{const active=pricesPanel();if(active?.classList.contains('active'))document.activeElement?.blur?.();},0);}});
})();
