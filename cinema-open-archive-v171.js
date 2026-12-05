/* Sharaf Cinema v171 — searchable public-domain movie library with direct playback.
   Results are limited to Internet Archive items explicitly marked public domain. */
(()=>{'use strict';
if(window.__SHARAF_ARCHIVE_CINEMA_V171__)return;
window.__SHARAF_ARCHIVE_CINEMA_V171__=true;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
const endpoint='https://archive.org/advancedsearch.php';
function mount(){
 const cinema=$('cinema'),player=cinema?.querySelector('.cinema-player');
 if(!cinema||!player||$('sharafArchiveCinema171'))return false;
 const panel=document.createElement('section');panel.id='sharafArchiveCinema171';panel.className='shac-panel';
 panel.innerHTML='<div class="shac-head"><div><span>SHARAF OPEN CINEMA</span><h3>أفلام مجانية مرخّصة قابلة للتشغيل</h3><p>بحث مباشر في Internet Archive عن أفلام موسومة بترخيص الملكية العامة، مع فتح ملف الفيديو نفسه داخل مشغل شرف.</p></div></div><div class="shac-search"><input id="shacQuery" type="search" placeholder="ابحث عن فيلم… (مثال: Nosferatu)" autocomplete="off"><button id="shacSearch" type="button">بحث</button></div><p id="shacStatus" role="status" aria-live="polite">اضغط بحث لعرض الأفلام المتاحة.</p><div id="shacResults" class="shac-results"></div><div class="shac-player"><video id="shacVideo" controls playsinline preload="metadata"></video><p id="shacNow">اختر فيلماً من النتائج لتشغيله هنا.</p><small>يُعرض فقط المحتوى الموسوم بترخيص الملكية العامة في فهرس المصدر؛ تحقق من صفحة الترخيص قبل أي إعادة استخدام.</small></div><div class="shac-links"><a href="https://archive.org/details/feature_films" target="_blank" rel="noopener noreferrer">مجموعة الأفلام الروائية في Internet Archive</a><a href="https://archive.org/details/prelinger" target="_blank" rel="noopener noreferrer">أرشيف Prelinger</a></div>';
 player.insertAdjacentElement('afterend',panel);
 $('shacSearch').addEventListener('click',()=>search());
 $('shacQuery').addEventListener('keydown',e=>{if(e.key==='Enter')search()});
 $('shacResults').addEventListener('click',e=>{const b=e.target.closest('[data-ia-id]');if(b)play(b.dataset.iaId,b.dataset.title)});
 return true;
}
async function search(){
 const q=$('shacQuery').value.trim(),status=$('shacStatus'),results=$('shacResults');
 status.textContent='جارٍ البحث في مكتبة الأفلام المرخّصة…';results.innerHTML='';
 const clauses=['mediatype:movies','licenseurl:*publicdomain*'];
 if(q)clauses.push('title:('+q.replace(/[^a-zA-Z0-9\u0600-\u06FF\s]/g,' ').trim().split(/\s+/).filter(Boolean).map(x=>'"'+x+'"').join(' AND ')+')');
 const params=new URLSearchParams();params.set('q',clauses.join(' AND '));
 ['identifier','title','year','licenseurl','description'].forEach(f=>params.append('fl[]',f));
 params.set('rows','30');params.set('page','1');params.set('output','json');
 try{
  const res=await fetch(endpoint+'?'+params.toString(),{headers:{Accept:'application/json'},cache:'no-store'});
  if(!res.ok)throw new Error('HTTP '+res.status);
  const data=await res.json(),docs=(data.response?.docs||[]).filter(x=>x.identifier&&String(x.licenseurl||'').toLowerCase().includes('publicdomain'));
  if(!docs.length){status.textContent='لم يعثر المصدر على أفلام مطابقة موسومة بترخيص الملكية العامة. جرّب عنواناً آخر أو اترك البحث فارغاً.';return}
  results.innerHTML=docs.map(x=>'<article class="shac-card"><img loading="lazy" src="https://archive.org/services/img/'+encodeURIComponent(x.identifier)+'" alt=""><strong>'+esc(x.title||x.identifier)+'</strong><small>'+(x.year?esc(x.year):'السنة غير متاحة')+' · ملكية عامة وفق بيانات المصدر</small><button type="button" data-ia-id="'+esc(x.identifier)+'" data-title="'+esc(x.title||x.identifier)+'">تشغيل داخل سينما شرف</button><a href="https://archive.org/details/'+encodeURIComponent(x.identifier)+'" target="_blank" rel="noopener noreferrer">تفاصيل الترخيص والملفات</a></article>').join('');
  status.textContent='عُثر على '+docs.length+' نتيجة مرخّصة في فهرس Internet Archive.';
 }catch(err){status.textContent='تعذر الاتصال بمكتبة Internet Archive. تحقق من الإنترنت ثم أعد المحاولة.';console.warn('Sharaf open cinema:',err)}
}
async function play(id,title){
 const status=$('shacStatus'),video=$('shacVideo');
 status.textContent='جارٍ فحص ملفات الفيديو والترخيص…';
 try{
  const res=await fetch('https://archive.org/metadata/'+encodeURIComponent(id),{cache:'no-store'});
  if(!res.ok)throw new Error('metadata '+res.status);
  const meta=await res.json(),license=String(meta.metadata?.licenseurl||'').toLowerCase();
  if(!license.includes('publicdomain'))throw new Error('لم يؤكد المصدر ترخيص الملكية العامة لهذا العمل.');
  const files=(meta.files||[]).filter(f=>f.name&&String(f.name).toLowerCase().endsWith('.mp4')&&!/_(thumb|sample|preview)|metadata|subtitles/i.test(f.name)&&Number(f.size||0)>1000000);
  files.sort((a,b)=>{
   const score=f=>((/720p|512kb|h264/i.test(f.name)?4:0)+(/mp4/i.test(f.format||'')?2:0)-(/original|highres/i.test(f.name)?1:0));
   return score(b)-score(a);
  });
  if(!files.length)throw new Error('لا يوجد ملف MP4 مناسب للتشغيل المباشر لهذا العمل.');
  const file=files[0],url='https://archive.org/download/'+encodeURIComponent(id)+'/'+file.name.split('/').map(encodeURIComponent).join('/');
  video.pause();video.src=url;video.load();
  $('shacNow').textContent='الآن: '+title+' · ترخيص ملكية عامة حسب بيانات المصدر';
  status.textContent='تم تجهيز الفيديو. اضغط تشغيل في المشغل.';
  video.scrollIntoView({behavior:'smooth',block:'center'});
  const p=video.play();if(p&&p.catch)p.catch(()=>{status.textContent='تم تحميل ملف الفيديو. اضغط زر التشغيل يدوياً إذا منع المتصفح التشغيل التلقائي.'});
 }catch(err){status.textContent=err.message||'تعذر تشغيل هذا الملف. افتح صفحة المصدر للتحقق من الملفات.';console.warn('Sharaf archive player:',err)}
}
let tries=0;const timer=setInterval(()=>{if(mount()||++tries>80)clearInterval(timer)},250);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();