/* Sharaf Platform v360 — Syrian Premier League integration.
 * Scores, standings and scorers are embedded from Rotascore's public widgets.
 * Official digital viewing remains with Prime; television coverage is listed by Ana Sooria.
 * No unofficial or unverified M3U/HLS stream is added.
 */
(()=> {
 'use strict';
 const LEAGUE_ID='jednm9whz91ryox';
 const ROTASCORE_URL='https://www.rotascore.com/ar/league/syrian-premier-league/'+LEAGUE_ID;\n const ROTASCORE_MATCHES_URL=ROTASCORE_URL+'/matches';\n const ROTASCORE_STANDINGS_URL=ROTASCORE_URL+'/standings';\n const ROTASCORE_STATS_URL=ROTASCORE_URL+'/statistics';
 const ANA_SOORIA_GUIDE='https://whichchannel.tv/football/syria/premier-league/';
 const WIDGET_SCRIPT='https://www.rotascore.com/embed/v1.js';
 let widgetPromise=null,active=false;
 const safe=(value)=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const style=document.createElement('style');
 style.id='sharafSyrianLeagueStyles';
 style.textContent=`
 #matches .sharaf-syrian-panel{display:none;margin:14px 0;padding:14px;border:1px solid #238c5a;border-radius:18px;background:linear-gradient(145deg,#0c2d21,#071b16);color:#f1fff5;box-shadow:0 8px 22px #0003}
 #matches .sharaf-syrian-panel.is-active{display:block}
 #matches .sharaf-syrian-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:12px}
 #matches .sharaf-syrian-head h3{margin:0;color:#b8f27b;font-size:clamp(18px,4.5vw,24px)}
 #matches .sharaf-syrian-meta{font-size:12px;color:#b7d5c5;line-height:1.8}
 #matches .sharaf-syrian-widgets{display:grid;grid-template-columns:minmax(0,1fr);gap:13px}
 #matches .sharaf-syrian-widget-card{min-width:0;padding:12px;border:1px solid #286b4b;border-radius:14px;background:#0b241b}
 #matches .sharaf-syrian-widget-card h4{margin:0 0 9px;color:#d8ff9d;font-size:16px}
 #matches .sharaf-syrian-widget-card .rotascore-widget{min-height:0;min-width:0;width:100%;overflow:hidden}
 #matches .sharaf-syrian-widget-card .rotascore-widget{position:relative;display:block;max-width:100%;overflow:auto!important;overscroll-behavior:contain;isolation:isolate}
 #matches .sharaf-syrian-widget-card .rotascore-widget iframe{position:relative!important;inset:auto!important;left:auto!important;top:auto!important;right:auto!important;bottom:auto!important;display:block!important;float:none!important;transform:none!important;width:100%!important;max-width:100%!important;min-width:0!important;height:clamp(300px,58vh,560px)!important;margin:0!important;border:0!important}
 #matches .sharaf-syrian-widget-card .rotascore-widget table{max-width:100%!important}
 #matches .sharaf-syrian-widget-card{overflow:hidden;contain:layout paint}#matches .sharaf-syrian-widget-card .rotascore-widget:empty{display:none}#matches .sharaf-syrian-widget-card.is-unavailable{min-height:0}#matches .sharaf-syrian-widget-fallback{margin:8px 0 0;padding:10px;border:1px dashed #547b65;border-radius:10px;background:#0a2019;color:#c7ddce;font-size:12px;line-height:1.8}#matches .sharaf-syrian-widget-fallback a{color:#b8f27b;font-weight:800}
 #matches .rotascore-credit{display:block!important;margin:6px 0 0!important;font-size:11px!important;text-align:left!important}
 #matches .rotascore-credit a{color:#b9e9c9!important}
 #matches .sharaf-syrian-links,#television .sharaf-syrian-links{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
 #matches .sharaf-syrian-links a,#television .sharaf-syrian-links a{display:inline-flex;align-items:center;justify-content:center;min-height:42px;padding:9px 13px;border:1px solid #4b9e65;border-radius:11px;background:linear-gradient(130deg,#247b3d,#12502c);color:#fff;text-decoration:none;font-weight:800;font-size:13px}
 #matches .sharaf-syrian-status{margin:8px 0;color:#c6ddce;font-size:12px;line-height:1.8}
 #television .sharaf-syrian-tv-card{margin:14px 0;padding:16px;border:1px solid #1aa6bb;border-radius:18px;background:linear-gradient(145deg,#082d3d,#071b2a);color:#effbff;box-shadow:0 8px 24px #0004}
 #television .sharaf-syrian-tv-card h3{margin:0 0 8px;color:#7cecff;font-size:20px}
 #television .sharaf-syrian-tv-card p{margin:7px 0;color:#c2dce7;font-size:12px;line-height:1.9}
 #television .sharaf-syrian-tv-card .sharaf-syrian-links a{border-color:#287c9a;background:linear-gradient(130deg,#087a9b,#0b4567)}
 @media(min-width:760px){#matches .sharaf-syrian-widgets{grid-template-columns:repeat(2,minmax(0,1fr))}#matches .sharaf-syrian-widget-card:first-child{grid-column:1/-1}}
 `;
 if(!document.getElementById(style.id))document.head.appendChild(style);
 function widgetCard(type,title,description){
  const leagueAttribute=type==='matches'?'data-leagues="'+LEAGUE_ID+'"':'data-id="'+LEAGUE_ID+'"';
  return '<section class="sharaf-syrian-widget-card"><h4>'+safe(title)+'</h4><p class="sharaf-syrian-meta">'+safe(description)+'</p><div class="rotascore-widget" data-type="'+safe(type)+'" '+leagueAttribute+' data-locale="ar" data-theme="dark"><noscript><a href="'+ROTASCORE_URL+'">الدوري السوري الممتاز · Rotascore</a></noscript></div><p class="rotascore-credit"><a href="https://www.rotascore.com/ar" target="_blank" rel="noopener noreferrer">Rotascore</a></p></section>';
 }
 function loadWidgets(){
  if(widgetPromise)return widgetPromise;
  widgetPromise=new Promise((resolve,reject)=>{
   const finish=(ok,error)=>{clearTimeout(timer);if(ok)resolve();else{widgetPromise=null;reject(error||new Error('تعذر تحميل مزود الإحصائيات'));}};
   const timer=setTimeout(()=>finish(false,new Error('انتهت مهلة تحميل بيانات الدوري السوري من Rotascore. لا توجد بيانات مؤكدة لعرضها حالياً.')),10000);
   const existing=document.querySelector('script[data-sharaf-rotascore="1"]');
   if(existing){
    if(existing.dataset.loaded==='1'){finish(true);return;}
    existing.addEventListener('load',()=>finish(true),{once:true});
    existing.addEventListener('error',()=>finish(false,new Error('تعذر تحميل مزود الإحصائيات')),{once:true});
    return;
   }
   const script=document.createElement('script');script.src=WIDGET_SCRIPT;script.async=true;script.dataset.sharafRotascore='1';
   script.onload=()=>{script.dataset.loaded='1';finish(true);};
   script.onerror=()=>finish(false,new Error('تعذر الاتصال بمزود Rotascore. تحقق من الاتصال أو افتح المصدر الرسمي.'));
   document.body.appendChild(script);
  });
  return widgetPromise;
 }
 function showWidgetFallback(message){
  document.querySelectorAll('#sharafSyrianLeaguePanel .sharaf-syrian-widget-card').forEach(card=>{
   card.classList.add('is-unavailable');
   let note=card.querySelector('.sharaf-syrian-widget-fallback');
   if(!note){note=document.createElement('p');note.className='sharaf-syrian-widget-fallback';card.appendChild(note);}
   note.innerHTML=message+' — لم نعرض أرقاماً أو نتائج غير موثقة.<br><a href=\"'+ROTASCORE_MATCHES_URL+'\" target=\"_blank\" rel=\"noopener noreferrer\">المباريات والنتائج</a> · <a href=\"'+ROTASCORE_STANDINGS_URL+'\" target=\"_blank\" rel=\"noopener noreferrer\">جدول الترتيب</a> · <a href=\"'+ROTASCORE_STATS_URL+'\" target=\"_blank\" rel=\"noopener noreferrer\">الإحصائيات</a> · <a href=\"'+ROTASCORE_URL+'\" target=\"_blank\" rel=\"noopener noreferrer\">صفحة الدوري</a>;
  });
 }
 }
 function buildMatchPanel(){
  const section=document.getElementById('matches'),card=section&&(section.querySelector(':scope > .card')||section.querySelector('.card')),filters=document.getElementById('matchFilters');
  if(!section||!card||!filters)return;
  let button=document.getElementById('sharafSyrianLeagueFilter');
  if(!button){
   button=document.createElement('button');button.type='button';button.id='sharafSyrianLeagueFilter';button.textContent='الدوري السوري';button.setAttribute('aria-pressed','false');
  }
  if(button.parentElement!==filters)filters.appendChild(button);
  let panel=document.getElementById('sharafSyrianLeaguePanel');
  if(!panel){
   panel=document.createElement('section');panel.id='sharafSyrianLeaguePanel';panel.className='sharaf-syrian-panel';panel.setAttribute('aria-label','الدوري السوري الممتاز');
   panel.innerHTML='<div class="sharaf-syrian-head"><h3>الدوري السوري الممتاز</h3><span class="sharaf-syrian-meta">موسم 2026 / 2027 · دوري برايم للمحترفين</span></div><p class="sharaf-syrian-meta">نتائج ومواعيد وترتيب وهدافو الدوري من ودجات Rotascore المحدثة. قد تختلف التغطية التفصيلية بحسب ما يتيحه مزود البيانات.</p><div class="sharaf-syrian-widgets">'+widgetCard('matches','المباريات والنتائج','المواعيد والنتائج وحالة المباريات')+widgetCard('standings','جدول الترتيب','النقاط والمباريات وفارق الأهداف')+widgetCard('top-scorers','الهدافون والإحصائيات','الهدافون وصناع الأهداف والبطاقات')+'</div><p class="sharaf-syrian-status" id="sharafSyrianWidgetStatus" role="status">اضغط على الدوري السوري لتحميل بيانات البطولة. يتطلب تحديث البيانات اتصالاً بالإنترنت.</p><div class="sharaf-syrian-links"><a href="'+ROTASCORE_URL+'" target="_blank" rel="noopener noreferrer">التفاصيل الكاملة للدوري ↗</a></div>';
  }
  if(panel.previousElementSibling!==filters)filters.insertAdjacentElement('afterend',panel);
  const dateRow=section.querySelector('#matchDate')?.closest('.row'),quickDays=document.getElementById('matchQuickDays'),reminders=section.querySelector('.match-reminder-settings'),status=document.getElementById('matchStatus'),list=document.getElementById('matchList');
  const toggleNative=hidden=>{[dateRow,quickDays,reminders,status,list].forEach(el=>{if(el)el.hidden=hidden;});};
  const selectSyrian=async()=>{
   const livePanel=document.getElementById('sharafSyrianLeaguePanel'),liveButton=document.getElementById('sharafSyrianLeagueFilter');
   if(!livePanel||!liveButton)return;
   active=!active;livePanel.classList.toggle('is-active',active);liveButton.classList.toggle('active',active);liveButton.setAttribute('aria-pressed',String(active));toggleNative(active);
   if(!active)return;
   filters.querySelectorAll('[data-league]').forEach(x=>x.classList.remove('active'));
   const note=document.getElementById('sharafSyrianWidgetStatus');
   if(note)note.textContent='جارٍ تحميل المباريات والترتيب والهدافين من مزود البيانات…';
   try{await loadWidgets();if(note)note.textContent='تم تحميل مكتبة مزود البيانات. نتحقق من ظهور المحتوى داخل البطاقات…';setTimeout(()=>{const cards=[...document.querySelectorAll('#sharafSyrianLeaguePanel .sharaf-syrian-widget-card')];const visible=cards.some(card=>{const w=card.querySelector('.rotascore-widget');return w&&(w.querySelector('iframe,table,[class*=match],[class*=event]')||w.textContent.trim().length>30)});if(!visible){showWidgetFallback('لم يُرجع مزود البيانات محتوى قابلاً للعرض داخل التطبيق');if(note)note.textContent='تعذر عرض بيانات الدوري داخل التطبيق حالياً. يمكنك مراجعة المصدر الرسمي من الرابط أدناه.';}},12000);}
   catch(error){showWidgetFallback(error?.message||'تعذر تحميل البيانات');if(note)note.textContent=(error?.message||'تعذر تحميل البيانات')+' يمكنك مراجعة المصدر الرسمي من الرابط أدناه.';}
  };
  if(active){panel.classList.add('is-active');button.classList.add('active');button.setAttribute('aria-pressed','true');}
  if(button.dataset.sharafBound!=='1'){button.addEventListener('click',selectSyrian);button.dataset.sharafBound='1';}
  if(filters.dataset.sharafSyrianBound!=='1'){
   filters.addEventListener('click',event=>{if(event.target.closest('[data-league]')&&active){active=false;document.getElementById('sharafSyrianLeaguePanel')?.classList.remove('is-active');const liveButton=document.getElementById('sharafSyrianLeagueFilter');liveButton?.classList.remove('active');liveButton?.setAttribute('aria-pressed','false');toggleNative(false);}});
   filters.dataset.sharafSyrianBound='1';
  }
 }
 let domObserver=null;
 function init(){
  buildMatchPanel();
  // Observe the document, not only the initial section nodes: section modules may
  // rebuild their mount points when loaded lazily or after app navigation.
  if(!domObserver&&document.body){
   domObserver=new MutationObserver(()=>{
    buildMatchPanel();
   });
   domObserver.observe(document.body,{childList:true,subtree:true});
  }
 }

 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
 window.SharafSyrianLeague={leagueId:LEAGUE_ID,rotascoreUrl:ROTASCORE_URL,loadWidgets};
})();