/* Sharaf Cinema v171 — verified HLS live channels */
(() => {
  'use strict';
  let CHANNELS = [
    {id:'aj-ar',name:'الجزيرة',group:'أخبار',lang:'العربية',url:'https://www.aljazeera.net/live'},
    {id:'aj-en',name:'Al Jazeera English',group:'أخبار',lang:'English',url:'https://www.aljazeera.com/video/live/'},
    {id:'aj-mub',name:'الجزيرة مباشر',group:'أخبار',lang:'العربية',url:'https://mubasher.aljazeera.net/livestream'},
    {id:'fr24-ar',name:'فرانس 24',group:'أخبار',lang:'العربية',url:'https://www.france24.com/ar/'},
    {id:'dw-ar',name:'DW عربية',group:'أخبار',lang:'العربية',url:'https://www.dw.com/ar/live-tv/s-100825'},
    {id:'sky-ar',name:'سكاي نيوز عربية',group:'أخبار',lang:'العربية',url:'https://www.skynewsarabia.com/live'},
    {id:'trt-ar',name:'TRT عربي',group:'أخبار',lang:'العربية',url:'https://www.trtarabi.com/live'},
    {id:'lc-doc',name:'الوثائقية - الجزيرة',group:'وثائقي',lang:'العربية',url:'https://www.aljazeera.net/video'},
    {id:'aj-doc',name:'Al Jazeera Documentary',group:'وثائقي',lang:'العربية',url:'https://doc.aljazeera.net/'},
    {id:'fr24-ar-live',name:'فرانس 24 العربية — بث مباشر',group:'أخبار',lang:'العربية',url:'https://live.france24.com/hls/live/2037222-b/F24_AR_HI_HLS/master_5000.m3u8'},
    {id:'dw-ar-live',name:'DW عربية — بث مباشر',group:'أخبار',lang:'العربية',url:'https://dwamdstream103.akamaized.net/hls/live/2015526/dwstream103/master.m3u8'}
  ];
  const $ = id => document.getElementById(id);
  const safeUrl = value => { try { const u=new URL(String(value).trim()); return u.protocol==='https:'?u:null; } catch { return null; } };
  const STORE='sharafCinemaCustomChannelsV168', FAVS='sharafCinemaChannelFavoritesV168';
  let hls=null, custom=[], favorites=[], activeFilter='الكل';
  function loadStore(){try{custom=JSON.parse(localStorage.getItem(STORE)||'[]');if(!Array.isArray(custom))custom=[];}catch{custom=[];}try{favorites=JSON.parse(localStorage.getItem(FAVS)||'[]');if(!Array.isArray(favorites))favorites=[];}catch{favorites=[];}}
  function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function status(msg,bad=false){const n=$('cinemaTVStatus');if(n){n.textContent=msg;n.classList.toggle('is-error',!!bad);}}
  function stopPlayer(){if(hls){try{hls.destroy();}catch{}hls=null;}const v=$('cinemaTVVideo');if(v){v.pause();v.removeAttribute('src');v.load();}const f=$('cinemaTVFrame');if(f)f.src='about:blank';const st=$('cinemaTVStage');if(st)st.dataset.mode='empty';}
  function renderChannels(){
    const host=$('cinemaTVChannels');if(!host)return;const all=CHANNELS.concat(custom),q=($('cinemaTVSearch')?.value||'').trim().toLowerCase();
    const list=all.filter(c=>(activeFilter==='المفضلة'?favorites.includes(c.id):activeFilter==='الكل'||c.group===activeFilter)&&(!q||(c.name+' '+c.group+' '+c.lang).toLowerCase().includes(q)));
    host.innerHTML=list.map(c=>'<article class="sh-tv-channel"><button type="button" class="sh-tv-fav" data-tv-fav="'+c.id+'">'+(favorites.includes(c.id)?'♥':'♡')+'</button><button type="button" class="sh-tv-channel-main" data-tv-play="'+c.id+'"><span class="sh-tv-channel-logo">▶</span><strong>'+escapeHtml(c.name)+'</strong><small>'+escapeHtml(c.lang)+' · '+escapeHtml(c.group)+'</small><em>فتح البث الرسمي ↗</em></button></article>').join('')||'<p class="sh-tv-empty">لا توجد قنوات مطابقة. جرّب تصنيفاً آخر أو أضف رابط قناة رسمياً.</p>';
    host.querySelectorAll('[data-tv-play]').forEach(b=>b.addEventListener('click',()=>playChannel(all.find(c=>c.id===b.dataset.tvPlay))));
    host.querySelectorAll('[data-tv-fav]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.tvFav;favorites=favorites.includes(id)?favorites.filter(x=>x!==id):favorites.concat(id);try{localStorage.setItem(FAVS,JSON.stringify(favorites));}catch{}renderChannels();}));
  }
  async function loadOfficialPlaylist(){
    try{
      const response=await fetch('https://broadcastatlas.com/official.m3u',{cache:'no-store'});
      if(!response.ok)throw new Error('HTTP '+response.status);
      const playlist=await response.text(),lines=playlist.split(String.fromCharCode(10)),parsed=[];
      let meta='';
      const category=value=>{
        const x=String(value||'').toLowerCase();
        if(/news|current affairs/.test(x))return 'أخبار';
        if(/document/.test(x))return 'وثائقي';
        if(/sport/.test(x))return 'رياضة';
        if(/movie|film|cinema/.test(x))return 'أفلام';
        if(/kids|children|cartoon/.test(x))return 'أطفال';
        return 'عام';
      };
      for(const line of lines){
        if(line.startsWith('#EXTINF')){meta=line;continue;}
        const url=line.trim();
        if(!url||url.startsWith('#')||!url.toLowerCase().startsWith('https://')||!meta)continue;
        const name=(meta.split(',').slice(1).join(',').trim()||'قناة مباشرة');
        const attr=(key)=>{const m=meta.match(new RegExp(key+'="([^"]*)"','i'));return m?m[1]:'';};
        const id=attr('tvg-id')||('official-'+parsed.length);
        parsed.push({id:'official-'+id,name,group:category(attr('group-title')),lang:attr('tvg-language')||'متعدد اللغات',url,logo:attr('tvg-logo')});
        meta='';
        if(parsed.length>=180)break;
      }
      if(!parsed.length)throw new Error('No official HTTPS channels found');
      CHANNELS=parsed;
      renderChannels();
      status('تم تحميل '+parsed.length+' قناة مجانية من دليل البث الرسمي. القنوات التي لا تسمح بالتضمين تفتح من موقع الناشر.');
    }catch(error){
      status('تعذر تحديث دليل القنوات التلقائي؛ بقيت القنوات الأساسية. يمكنك إعادة المحاولة لاحقاً أو فتح المصدر الرسمي.',true);
    }
  }
  function youtubeId(url){try{const u=new URL(url);const hosts=['youtu.be','youtube.com','www.youtube.com','m.youtube.com','youtube-nocookie.com','www.youtube-nocookie.com'];if(!hosts.includes(u.hostname.toLowerCase()))return '';if(u.hostname==='youtu.be')return u.pathname.slice(1).split('/')[0];if(u.searchParams.get('v'))return u.searchParams.get('v');const m=u.pathname.match(/\/embed\/([^/]+)/);return m?m[1]:'';}catch{return '';}}
  function playChannel(c){
    if(!c)return;stopPlayer();$('cinemaTVNowTitle').textContent=c.name;$('cinemaTVNowMeta').textContent=c.lang+' · '+c.group;
    const u=safeUrl(c.url);if(!u){status('رابط القناة غير صالح.',true);return;}
    const frame=$('cinemaTVFrame'),stage=$('cinemaTVStage'),open=$('cinemaTVOpenOfficial');open.href=u.href;open.hidden=false;
    if(/\.(m3u8|mp4|webm|ogv)(?:$|[?#])/i.test(u.href)){ $('cinemaTVUrl').value=u.href; $('cinemaTVCustomName').value=c.name; playDirect(); return; }
    const id=youtubeId(u.href);
    if(id){frame.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id)+'?autoplay=1&rel=0';stage.dataset.mode='frame';status('مشغل YouTube الرسمي داخل القسم إذا كان التضمين متاحاً.');return;}
    stage.dataset.mode='empty';status('هذا الناشر لا يسمح بتضمين البث داخل شرف. جارٍ فتح صفحة البث الرسمية خارج المشغل.');try{const win=window.open(u.href,'_blank','noopener,noreferrer');if(!win)status('منع المتصفح فتح نافذة جديدة. استخدم زر «فتح المصدر الرسمي» أسفل اسم القناة.',true);}catch{status('استخدم زر «فتح المصدر الرسمي» لفتح البث لدى الناشر.',true);}
  }
  async function loadHls(){if(window.Hls)return window.Hls;await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/hls.js@1.7.4/dist/hls.min.js';s.onload=resolve;s.onerror=reject;document.head.appendChild(s);});return window.Hls;}
  async function playDirect(){
    const u=safeUrl($('cinemaTVUrl')?.value||'');
    if(!u){status('أدخل رابط بث HTTPS من الناشر أو مالك القناة.',true);return;}
    stopPlayer();
    const v=$('cinemaTVVideo'),stage=$('cinemaTVStage');
    $('cinemaTVNowTitle').textContent=$('cinemaTVCustomName')?.value.trim()||'بث مباشر';
    $('cinemaTVNowMeta').textContent='مصدر أضافه المستخدم';
    $('cinemaTVOpenOfficial').href=u.href;
    $('cinemaTVOpenOfficial').hidden=false;
    stage.dataset.mode='video';
    v.onerror=()=>status('تعذر التشغيل. قد يكون المصدر متوقفاً أو يمنع CORS أو لا يدعم المتصفح صيغته.',true);
    const requestPlay=()=>v.play().then(()=>status('بدأ تشغيل البث داخل مشغل سينما شرف.')).catch(()=>status('تم تحميل مصدر البث. اضغط زر التشغيل داخل الفيديو لبدء المشاهدة.'));
    if(/\.m3u8(?:$|[?#])/i.test(u.href)){
      try{
        let Hls=window.Hls;
        if(!Hls){try{Hls=await loadHls();}catch(error){if(v.canPlayType('application/vnd.apple.mpegurl')){v.src=u.href;v.load();requestPlay();return;}throw error;}}
        if(Hls&&Hls.isSupported()){
          hls=new Hls({enableWorker:true,lowLatencyMode:false,capLevelToPlayerSize:true});
          hls.on(Hls.Events.MANIFEST_PARSED,()=>{status('تم تحميل قائمة البث. اضغط تشغيل إذا لم يبدأ الفيديو تلقائياً.');requestPlay();});
          hls.on(Hls.Events.ERROR,(_event,data)=>{if(data&&data.fatal)status('تعذر تحميل البث من المصدر ('+(data.details||data.type||'خطأ غير معروف')+'). جرّب فتح المصدر الرسمي أو قناة أخرى.',true);});
          hls.loadSource(u.href);
          hls.attachMedia(v);
          return;
        }
        if(v.canPlayType('application/vnd.apple.mpegurl')){v.src=u.href;v.load();requestPlay();return;}
        throw new Error('هذا الجهاز لا يدعم تشغيل HLS داخل المتصفح.');
      }catch(e){status('تعذر تشغيل HLS: '+(e.message||'قد يمنع المصدر التشغيل داخل المتصفح.'),true);}
      return;
    }
    if(/\.(mp4|webm|ogv)(?:$|[?#])/i.test(u.href)){v.src=u.href;v.load();requestPlay();return;}
    const id=youtubeId(u.href);
    if(id){$('cinemaTVFrame').src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id)+'?autoplay=1';stage.dataset.mode='frame';status('تم فتح مشغل YouTube الرسمي إذا كان التضمين متاحاً.');return;}
    stage.dataset.mode='empty';
    status('الصيغة غير معروفة. استخدم MP4 أو WebM أو HLS أو رابط YouTube.',true);
  }
  function switchTab(tab){
    const discovery=document.querySelector('#cinema .cinema-discovery-card'),oldPlayer=document.querySelector('#cinema .cinema-player'),tv=$('cinemaLiveTV'),sources=$('cinemaTVSources'),openFilms=$('sharafArchiveCinema171');
    if(discovery)discovery.hidden=tab==='live'||tab==='sources';if(oldPlayer)oldPlayer.hidden=tab==='live'||tab==='sources';if(openFilms)openFilms.hidden=tab==='live'||tab==='sources';if(tv)tv.hidden=tab!=='live';if(sources)sources.hidden=tab!=='sources';
    document.querySelectorAll('[data-sharaf-cinema-tab]').forEach(b=>b.classList.toggle('active',b.dataset.sharafCinemaTab===tab));
    (tab==='live'?tv:tab==='sources'?sources:discovery)?.scrollIntoView({behavior:'smooth',block:'start'});
  }
  function mount(){
    const cinema=$('cinema');if(!cinema||$('cinemaLiveTV'))return;loadStore();const hero=cinema.querySelector('.cinema-hero')||cinema.firstElementChild;if(!hero)return;
    const nav=document.createElement('nav');nav.className='sh-cinema-tabs';nav.setAttribute('aria-label','أقسام سينما شرف');
    nav.innerHTML='<button type="button" data-sharaf-cinema-tab="home" class="active">الرئيسية</button><button type="button" data-sharaf-cinema-tab="movies">🎬 الأفلام</button><button type="button" data-sharaf-cinema-tab="series">📺 المسلسلات</button><button type="button" data-sharaf-cinema-tab="live">🔴 القنوات المباشرة</button><button type="button" data-sharaf-cinema-tab="sources">🌐 مصادر المشاهدة</button>';
    hero.insertAdjacentElement('afterend',nav);
    const tv=document.createElement('section');tv.id='cinemaLiveTV';tv.className='sh-tv-panel';tv.hidden=true;
    tv.innerHTML='<div class="sh-tv-heading"><div><span>SHARAF LIVE</span><h2>مشغل القنوات المباشرة</h2><p>قنوات من مصادرها الرسمية، مع مشغل داخلي للقنوات التي تسمح بالتضمين.</p></div><b>● LIVE</b></div><div class="sh-tv-layout"><div class="sh-tv-screen-card"><div class="sh-tv-stage" id="cinemaTVStage" data-mode="empty"><video id="cinemaTVVideo" controls playsinline preload="none"></video><iframe id="cinemaTVFrame" title="مشغل القناة الرسمي" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" src="about:blank"></iframe><div class="sh-tv-placeholder"><span>▶</span><strong>اختر قناة للبدء</strong><small>يظهر البث هنا إذا سمح الناشر بالتضمين</small></div></div><div class="sh-tv-now"><div><strong id="cinemaTVNowTitle">لم يتم اختيار قناة</strong><small id="cinemaTVNowMeta">اختر قناة من القائمة</small></div><a id="cinemaTVOpenOfficial" href="#" target="_blank" rel="noopener noreferrer" hidden>فتح المصدر الرسمي ↗</a></div><p id="cinemaTVStatus" class="sh-tv-status" aria-live="polite">اختر قناة من الدليل. قد تفرض بعض القنوات فتح موقعها الرسمي بدلاً من التضمين.</p></div><aside class="sh-tv-guide"><div class="sh-tv-guide-head"><strong>دليل القنوات</strong><span>مصادر رسمية</span></div><input id="cinemaTVSearch" type="search" placeholder="ابحث عن قناة…"><div class="sh-tv-filters"><button type="button" class="active" data-tv-filter="الكل">الكل</button><button type="button" data-tv-filter="أخبار">أخبار</button><button type="button" data-tv-filter="وثائقي">وثائقي</button><button type="button" data-tv-filter="رياضة">رياضة</button><button type="button" data-tv-filter="أفلام">أفلام</button><button type="button" data-tv-filter="أطفال">أطفال</button><button type="button" data-tv-filter="المفضلة">♥</button></div><div id="cinemaTVChannels" class="sh-tv-channel-grid"></div></aside></div><details class="sh-tv-add"><summary>＋ إضافة قناة من مصدر تملكه أو يسمح بإعادة بثه</summary><div class="sh-tv-add-fields"><input id="cinemaTVCustomName" placeholder="اسم القناة"><input id="cinemaTVUrl" type="url" inputmode="url" placeholder="رابط HTTPS مباشر: m3u8 أو mp4 أو WebM أو YouTube"><button type="button" id="cinemaTVPlayDirect">تشغيل داخل المشغل</button><button type="button" id="cinemaTVSaveChannel" class="secondary">حفظ في قنواتي</button></div><small>لا تُدخل روابط اشتراكات خاصة أو بثاً محمياً أو روابط لا تملك حق استخدامها.</small></details>';
    nav.insertAdjacentElement('afterend',tv);
    const sources=document.createElement('section');sources.id='cinemaTVSources';sources.className='sh-tv-sources';sources.hidden=true;
    sources.innerHTML='<div class="sh-tv-heading"><div><span>WATCH LEGALLY</span><h2>مصادر الأفلام والمشاهدة</h2><p>دليل بحث ومشاهدة من الجهات الرسمية والمكتبات المفتوحة؛ توفر العناوين يختلف حسب البلد.</p></div></div><div class="sh-tv-source-grid"><a href="https://archive.org/details/movies" target="_blank" rel="noopener noreferrer"><b>Internet Archive</b><small>أفلام ومحتوى أرشيفي مفتوح</small></a><a href="https://commons.wikimedia.org/wiki/Category:Films" target="_blank" rel="noopener noreferrer"><b>Wikimedia Commons</b><small>ملفات فيديو بتراخيص مفتوحة</small></a><a href="https://www.loc.gov/film-and-videos/" target="_blank" rel="noopener noreferrer"><b>Library of Congress</b><small>أرشيف أفلام ومقاطع</small></a><a href="https://www.youtube.com/" target="_blank" rel="noopener noreferrer"><b>YouTube</b><small>القنوات والناشرون الرسميون</small></a><a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer"><b>JustWatch</b><small>اعرف أين يتوفر الفيلم قانونياً</small></a><a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer"><b>TMDB</b><small>بيانات الأعمال والملصقات</small></a></div><p class="sh-tv-legal-note">لا يمكن تشغيل كل فيلم تجاري من كل موقع داخل مشغل واحد؛ بعض الخدمات تشترط تطبيقها أو اشتراكاً أو تمنع التضمين. سينما شرف لا تتجاوز DRM أو قيود البث.</p>';
    tv.insertAdjacentElement('afterend',sources);
    nav.querySelectorAll('[data-sharaf-cinema-tab]').forEach(b=>b.addEventListener('click',()=>{const tab=b.dataset.sharafCinemaTab;if(tab==='movies'||tab==='series'){document.querySelector('#cinema [data-cinema-type="'+(tab==='movies'?'movie':'series')+'"]')?.click();switchTab('home');}else switchTab(tab);}));
    $('cinemaTVSearch').addEventListener('input',renderChannels);
    document.querySelectorAll('[data-tv-filter]').forEach(b=>b.addEventListener('click',()=>{activeFilter=b.dataset.tvFilter;document.querySelectorAll('[data-tv-filter]').forEach(x=>x.classList.toggle('active',x===b));renderChannels();}));
    $('cinemaTVPlayDirect').addEventListener('click',playDirect);
    $('cinemaTVSaveChannel').addEventListener('click',()=>{const name=$('cinemaTVCustomName').value.trim(),url=safeUrl($('cinemaTVUrl').value);if(!name||!url){status('أدخل اسم القناة ورابط HTTPS صالحاً.',true);return;}custom.push({id:'custom-'+Date.now(),name,url:url.href,group:'قنواتي',lang:'حسب المصدر'});try{localStorage.setItem(STORE,JSON.stringify(custom));}catch{}activeFilter='الكل';renderChannels();status('حُفظت القناة على هذا الجهاز. اخترها من دليل القنوات.');});
    renderChannels();
    status('القنوات المباشرة الجاهزة: فرانس 24 العربية وDW عربية. اختر قناة لبدء البث.');
  }
  function safeMount(){try{mount();}catch(error){console.error('Sharaf Cinema v160 mount error:',error);const panel=$('cinema');if(panel&&!$('cinemaLiveTV')){const note=document.createElement('p');note.className='sh-tv-status is-error';note.textContent='تعذر تحميل واجهة القنوات. أعد تحميل الصفحة مرة واحدة.';panel.prepend(note);}}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{safeMount();window.setTimeout(safeMount,500);},{once:true});
  else {safeMount();window.setTimeout(safeMount,500);}
  window.addEventListener('pageshow',safeMount);
})();