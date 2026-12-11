/* Sharaf Platform v360 — Syrian Premier League integration.
 * Scores, standings and scorers are embedded from Rotascore's public widgets.
 * Official digital viewing remains with Prime; television coverage is listed by Ana Sooria.
 * No unofficial or unverified M3U/HLS stream is added.
 */
(()=> {
 'use strict';
 const LEAGUE_ID='jednm9whz91ryox';
 const ROTASCORE_URL='https://www.rotascore.com/ar/league/syrian-premier-league/'+LEAGUE_ID;
 const PRIME_LEAGUE_URL='https://prime2tv.com/series/primeleague';
 const PRIME_APP_URL='https://play.google.com/store/apps/details?id=com.primetv.mobile';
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
 #matches .sharaf-syrian-widget-card .rotascore-widget{min-height:160px;min-width:0;width:100%}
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
  return '<section class="sharaf-syrian-widget-card"><h4>'+safe(title)+'</h4><p class="sharaf-syrian-meta">'+safe(description)+'</p><div class="rotascore-widget" data-type="'+safe(type)+'" data-leagues="'+LEAGUE_ID+'" data-locale="ar" data-theme="dark"></div><p class="rotascore-credit"><a href="https://www.rotascore.com/ar" target="_blank" rel="noopener noreferrer">Rotascore</a></p></section>';
 }
 function loadWidgets(){
  if(widgetPromise)return widgetPromise;
  widgetPromise=new Promise((resolve,reject)=>{
   const existing=document.querySelector('script[data-sharaf-rotascore="1"]');
   if(existing){if(existing.dataset.loaded==='1'){resolve();return;}existing.addEventListener('load',resolve,{once:true});existing.addEventListener('error',()=>reject(new Error('تعذر تحميل مزود الإحصائيات')), {once:true});return;}
   const script=document.createElement('script');script.src=WIDGET_SCRIPT;script.async=true;script.dataset.sharafRotascore='1';
   script.onload=()=>{script.dataset.loaded='1';resolve();};
   script.onerror=()=>{widgetPromise=null;reject(new Error('تعذر تحميل ودجات النتائج من Rotascore. استخدم الروابط البديلة أدناه.'));};
   document.body.appendChild(script);
  });
  return widgetPromise;
 }
 function buildMatchPanel(){
  const section=document.getElementById('matches'),card=section?.querySelector(':scope > .card'),filters=document.getElementById('matchFilters');
  if(!section||!card||!filters)return;
  let button=document.getElementById('sharafSyrianLeagueFilter');
  if(!button){
   button=document.createElement('button');button.type='button';button.id='sharafSyrianLeagueFilter';button.textContent='الدوري السوري';button.setAttribute('aria-pressed','false');
  }
  if(button.parentElement!==filters)filters.appendChild(button);
  let panel=document.getElementById('sharafSyrianLeaguePanel');
  if(!panel){
   panel=document.createElement('section');panel.id='sharafSyrianLeaguePanel';panel.className='sharaf-syrian-panel';panel.setAttribute('aria-label','الدوري السوري الممتاز');
   panel.innerHTML='<div class="sharaf-syrian-head"><h3>الدوري السوري الممتاز</h3><span class="sharaf-syrian-meta">موسم 2026 / 2027 · دوري برايم للمحترفين</span></div><p class="sharaf-syrian-meta">نتائج ومواعيد وترتيب وهدافو الدوري من ودجات Rotascore المحدثة. قد تختلف التغطية التفصيلية بحسب ما يتيحه مزود البيانات.</p><div class="sharaf-syrian-widgets">'+widgetCard('matches','المباريات والنتائج','المواعيد والنتائج وحالة المباريات')+widgetCard('standings','جدول الترتيب','النقاط والمباريات وفارق الأهداف')+widgetCard('top-scorers','الهدافون والإحصائيات','الهدافون وصناع الأهداف والبطاقات')+'</div><p class="sharaf-syrian-status" id="sharafSyrianWidgetStatus" role="status">اضغط على الدوري السوري لتحميل بيانات البطولة. يتطلب تحديث البيانات اتصالاً بالإنترنت.</p><div class="sharaf-syrian-links"><a href="'+ROTASCORE_URL+'" target="_blank" rel="noopener noreferrer">التفاصيل الكاملة للدوري ↗</a><a href="'+PRIME_LEAGUE_URL+'" target="_blank" rel="noopener noreferrer">ملخصات ومحتوى دوري برايم ↗</a></div>';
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
   try{await loadWidgets();if(note)note.textContent='تم تحميل ودجات الدوري. يقوم مزود Rotascore بتحديث المباريات المباشرة والأحداث تلقائياً عند توفرها.';}
   catch(error){if(note)note.textContent=(error?.message||'تعذر تحميل البيانات')+' يمكنك فتح صفحة الدوري مباشرة من الروابط أعلاه.';}
  };
  if(active){panel.classList.add('is-active');button.classList.add('active');button.setAttribute('aria-pressed','true');}
  if(button.dataset.sharafBound!=='1'){button.addEventListener('click',selectSyrian);button.dataset.sharafBound='1';}
  if(filters.dataset.sharafSyrianBound!=='1'){
   filters.addEventListener('click',event=>{if(event.target.closest('[data-league]')&&active){active=false;document.getElementById('sharafSyrianLeaguePanel')?.classList.remove('is-active');const liveButton=document.getElementById('sharafSyrianLeagueFilter');liveButton?.classList.remove('active');liveButton?.setAttribute('aria-pressed','false');toggleNative(false);}});
   filters.dataset.sharafSyrianBound='1';
  }
 }
 function buildTvCard(){
  const section=document.getElementById('television'),mount=document.getElementById('sharafTelevisionMount');
  if(!section||!mount)return;
  let card=document.getElementById('sharafSyrianTvCard');
  if(!card){
   card=document.createElement('section');card.id='sharafSyrianTvCard';card.className='sharaf-syrian-tv-card';card.setAttribute('aria-label','مشاهدة الدوري السوري');
   card.innerHTML='<h3>🏆 الرياضة السورية · دوري برايم للمحترفين</h3><p>للمشاهدة، افتح منصة برايم التي تعلن أنها الناقل الرقمي الحصري للدوري، أو راجع صفحة المحتوى الرسمية. النقل التلفزيوني للدوري مرتبط بقناة أنا سوريا. لا نضع رابط M3U أو HLS غير موثّق ولا نتجاوز اشتراك أو حماية المصدر.</p><div class="sharaf-syrian-links"><a href="'+PRIME_LEAGUE_URL+'" target="_blank" rel="noopener noreferrer">افتح دوري برايم للمشاهدة ↗</a><a href="'+PRIME_APP_URL+'" target="_blank" rel="noopener noreferrer">تطبيق Prime TV على Google Play ↗</a><a href="'+ANA_SOORIA_GUIDE+'" target="_blank" rel="noopener noreferrer">دليل قناة أنا سوريا ↗</a></div><p>قد يتطلب تشغيل بعض المحتوى تسجيل الدخول، ويعتمد توفر المباراة على جدول الناقل وحقوق البث والمنطقة.</p>';
  }
  if(card.parentElement!==section||card.previousElementSibling!==mount)mount.insertAdjacentElement('afterend',card);
 }
 let domObserver=null;
 function init(){
  buildMatchPanel();buildTvCard();
  // Observe the document, not only the initial section nodes: section modules may
  // rebuild their mount points when loaded lazily or after app navigation.
  if(!domObserver&&document.body){
   domObserver=new MutationObserver(()=>{
    buildMatchPanel();
    buildTvCard();
   });
   domObserver.observe(document.body,{childList:true,subtree:true});
  }
 }

 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
 window.SharafSyrianLeague={leagueId:LEAGUE_ID,rotascoreUrl:ROTASCORE_URL,primeLeagueUrl:PRIME_LEAGUE_URL,loadWidgets};
})();