
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const panel=$('sharafV97Panel'),body=$('sharafV97Body'),launcher=$('sharafV97Launcher');
 if(!panel||!body||!launcher)return;
 const KEYS={saved:'sharafV97SavedItems',recent:'sharafV97RecentItems',notes:'sharafV97PersonalNotes'};
 const read=(key,fallback)=>{try{const v=JSON.parse(localStorage.getItem(key)||'null');return v??fallback}catch(e){return fallback}};
 const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch(e){return false}};
 let active='search',lastResults=[];
 const clean=s=>(s||'').replace(/\s+/g,' ').trim();
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const sectionFor=el=>el?.closest('section[id]')||el?.closest('main')||null;
 const destination=el=>{
   const tab=el?.closest('[data-tab]');
   if(tab?.dataset?.tab)return {type:'tab',id:tab.dataset.tab};
   const section=sectionFor(el);
   if(section?.id)return {type:'section',id:section.id};
   if(el?.id)return {type:'element',id:el.id};
   return null;
 };
 const titleFor=el=>clean(el?.getAttribute('aria-label')||el?.innerText||el?.textContent).slice(0,180);
 const itemFor=el=>({title:titleFor(el),snippet:clean(el?.innerText||el?.textContent).slice(0,260),dest:destination(el),href:el?.tagName==='A'?el.href:null,at:Date.now()});
 function allSearchable(){
   const selectors='h1,h2,h3,h4,a[href],button,[role="button"],summary';
   const seen=new Set(),items=[];
   document.querySelectorAll(selectors).forEach(el=>{
     if(el.closest('#sharafV97Panel')||el.closest('#sharafV97Launcher')||el.closest('[hidden]'))return;
     const title=titleFor(el); if(title.length<2||title.length>180)return;
     const dest=destination(el); if(!dest&&!el.href)return;
     const key=(dest?.id||el.href||'')+'|'+title;
     if(seen.has(key))return;seen.add(key);
     items.push({title,snippet:clean(el.innerText||el.textContent).slice(0,260),dest,href:el.tagName==='A'?el.href:null});
   });
   return items;
 }
 const norm=s=>clean(s).toLocaleLowerCase('ar').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي');
 function openDestination(item){
   if(item?.dest?.id){
     if(item.dest.type==='tab'||item.dest.type==='section'){
       const trigger=document.querySelector('[data-tab="'+CSS.escape(item.dest.id)+'"]');
       if(trigger){trigger.click();closePanel();return;}
     }
     const target=$(item.dest.id);
     if(target){target.scrollIntoView({behavior:'smooth',block:'start'});closePanel();return;}
   }
   if(item?.href){if(item.href.startsWith(location.origin+'#')){location.hash=item.href.split('#').pop();}else window.open(item.href,'_blank','noopener');closePanel();}
 }
 function addRecent(item){
   if(!item?.title)return;
   let arr=read(KEYS.recent,[]);arr=arr.filter(x=>!(x.title===item.title&&x.dest?.id===item.dest?.id));
   arr.unshift({...item,at:Date.now()});write(KEYS.recent,arr.slice(0,30));
 }
 function saveItem(item){
   if(!item?.title)return;
   let arr=read(KEYS.saved,[]);
   if(arr.some(x=>x.title===item.title&&x.dest?.id===item.dest?.id)){arr=arr.filter(x=>!(x.title===item.title&&x.dest?.id===item.dest?.id));}
   else arr.unshift({...item,at:Date.now()});
   write(KEYS.saved,arr.slice(0,100));
   if(active==='search'){
     const query=$('sharafV97Search')?.value||'';
     render();
     const field=$('sharafV97Search');if(field){field.value=query;renderSearchResults(query);}
   }else render();
 }
 function renderList(kind){
   const arr=read(KEYS[kind],[]);
   if(!arr.length)return '<div class="v97-empty">'+(kind==='saved'?'لم تحفظ عناصر في المفضلة بعد. ابحث عن قسم أو خدمة ثم أضفها للمفضلة.':'لا يوجد سجل زيارات بعد.')+'</div>';
   return '<div class="v97-list">'+arr.map((x,i)=>'<div class="v97-item"><div class="v97-item-title">'+esc(x.title)+'</div><div class="v97-item-meta">'+(x.at?new Date(x.at).toLocaleString('ar-SY'):'')+'</div><div class="v97-item-actions">'+(x.dest||x.href?'<button class="v97-action" data-v97-open="'+kind+'" data-v97-index="'+i+'">فتح</button>':'')+(kind==='saved'?'<button class="v97-action" data-v97-remove="'+i+'">إزالة</button>':'')+'</div></div>').join('')+'</div>';
 }
 function renderSearchResults(q){
   const query=norm(q);
   if(!query){$('sharafV97Results').innerHTML='<div class="v97-empty">اكتب كلمة للبحث في عناوين الأقسام والخدمات والروابط داخل المنصة.</div>';return;}
   const results=allSearchable().filter(x=>norm(x.title+' '+x.snippet).includes(query)).slice(0,35);
   lastResults=results;
   $('sharafV97Results').innerHTML=results.length?'<div class="v97-list">'+results.map((x,i)=>'<div class="v97-item"><div class="v97-item-title">'+esc(x.title)+'</div><div class="v97-item-meta">'+esc(x.snippet.slice(0,125))+'</div><div class="v97-item-actions">'+(x.dest||x.href?'<button class="v97-action" data-v97-result-open="'+i+'">فتح النتيجة</button>':'')+'<button class="v97-action" data-v97-result-save="'+i+'">☆ حفظ</button></div></div>').join('')+'</div>':'<div class="v97-empty">لم نعثر على نتائج مطابقة. جرّب كلمة أخرى.</div>';
 }
 function render(){
   document.querySelectorAll('[data-v97-tab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.v97Tab===active)));
   if(active==='search'){
     body.innerHTML='<input id="sharafV97Search" type="search" placeholder="ابحث عن خبر أو خدمة أو قسم..." autocomplete="off"><div class="v97-hint">بحث داخل عناوين الأقسام والروابط والخدمات المتاحة في الصفحة.</div><div id="sharafV97Results"></div>';
     $('sharafV97Search').addEventListener('input',e=>renderSearchResults(e.target.value));
   }else if(active==='saved')body.innerHTML='<div class="v97-hint">العناصر المحفوظة تبقى على هذا الجهاز.</div>'+renderList('saved');
   else if(active==='recent')body.innerHTML='<div class="v97-hint">آخر 30 عنصراً فتحتها من داخل المنصة.</div>'+renderList('recent');
   else{
     const note=read(KEYS.notes,'');
     body.innerHTML='<div class="v97-hint">ملاحظاتك خاصة بهذا الجهاز ولا تُرسل إلى أي خادم.</div><textarea id="sharafV97Notes" placeholder="اكتب ملاحظاتك أو أفكارك هنا...">'+esc(note)+'</textarea><button class="v97-save" id="sharafV97SaveNotes" type="button">حفظ الملاحظات</button><span id="sharafV97NoteStatus" class="v97-hint" aria-live="polite"></span>';
     let noteTimer=null;
     const noteField=$('sharafV97Notes'),noteStatus=$('sharafV97NoteStatus');
     const saveNote=()=>{const ok=write(KEYS.notes,noteField.value);noteStatus.textContent=ok?'تم حفظ الملاحظات على هذا الجهاز.':'تعذر الحفظ؛ قد تكون مساحة التخزين ممتلئة.';return ok;};
     noteField.addEventListener('input',()=>{noteStatus.textContent='جارٍ حفظ التعديلات…';clearTimeout(noteTimer);noteTimer=setTimeout(saveNote,450);});
     $('sharafV97SaveNotes').addEventListener('click',()=>{clearTimeout(noteTimer);saveNote();});
   }
 }
 function openPanel(){panel.hidden=false;launcher.setAttribute('aria-expanded','true');render();if(active==='search')setTimeout(()=>$('sharafV97Search')?.focus(),40);}
 function closePanel(){panel.hidden=true;launcher.setAttribute('aria-expanded','false');}
 launcher.addEventListener('click',()=>panel.hidden?openPanel():closePanel());
 $('sharafV97Close').addEventListener('click',closePanel);
 document.querySelectorAll('[data-v97-tab]').forEach(b=>b.addEventListener('click',()=>{active=b.dataset.v97Tab;render();}));
 body.addEventListener('click',e=>{
   const open=e.target.closest('[data-v97-result-open]');if(open){openDestination(lastResults[Number(open.dataset.v97ResultOpen)]);return;}
   const save=e.target.closest('[data-v97-result-save]');if(save){saveItem(lastResults[Number(save.dataset.v97ResultSave)]);return;}
   const go=e.target.closest('[data-v97-open]');if(go){const arr=read(KEYS[go.dataset.v97Open],[]);openDestination(arr[Number(go.dataset.v97Index)]);return;}
   const remove=e.target.closest('[data-v97-remove]');if(remove){let arr=read(KEYS.saved,[]);arr.splice(Number(remove.dataset.v97Remove),1);write(KEYS.saved,arr);render();}
 });
 document.addEventListener('click',e=>{
   const el=e.target.closest('a[href],button[data-tab],.side-menu-link[data-tab],.bottom-nav button[data-tab]');
   if(!el||el.closest('#sharafV97Panel')||el.closest('#sharafV97Launcher'))return;
   const title=titleFor(el);if(title)addRecent({...itemFor(el),title});
 },true);
 document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openPanel();active='search';render();$('sharafV97Search')?.focus();}if(e.key==='Escape'&&!panel.hidden)closePanel();});
})();
