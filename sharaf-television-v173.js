/* Sharaf Television v173 — standalone live-TV panel, independent from Sharaf Cinema. */
(() => {
  'use strict';
  if (window.__SHARAF_TELEVISION_V173__) return;
  window.__SHARAF_TELEVISION_V173__ = true;

  const CHANNELS = [
    {id:'fr24-ar-live',name:'فرانس 24 العربية',group:'أخبار',lang:'العربية',url:'https://static.france24.com/live/F24_AR_HI_HLS/live_tv.m3u8',kind:'stream'},
    {id:'dw-ar-live',name:'DW عربية',group:'أخبار',lang:'العربية',url:'https://dwamdstream103.akamaized.net/hls/live/2015526/dwstream103/master.m3u8',kind:'stream'},
    {id:'aj-ar',name:'الجزيرة',group:'أخبار',lang:'العربية',url:'https://www.aljazeera.net/live',kind:'site'},
    {id:'aj-en',name:'Al Jazeera English',group:'أخبار',lang:'English',url:'https://www.aljazeera.com/video/live/',kind:'site'},
    {id:'aj-mub',name:'الجزيرة مباشر',group:'أخبار',lang:'العربية',url:'https://mubasher.aljazeera.net/livestream',kind:'site'},
    {id:'fr24-site',name:'فرانس 24 — الموقع الرسمي',group:'أخبار',lang:'العربية',url:'https://www.france24.com/ar/live',kind:'site'},
    {id:'dw-site',name:'DW — البث الرسمي',group:'أخبار',lang:'العربية',url:'https://www.dw.com/ar/live-tv/s-100825',kind:'site'},
    {id:'sky-ar',name:'سكاي نيوز عربية',group:'أخبار',lang:'العربية',url:'https://www.skynewsarabia.com/live',kind:'site'},
    {id:'trt-ar',name:'TRT عربي',group:'أخبار',lang:'العربية',url:'https://www.trtarabi.com/live',kind:'site'},
    {id:'aj-doc',name:'الجزيرة الوثائقية',group:'وثائقي',lang:'العربية',url:'https://doc.aljazeera.net/',kind:'site'}
  ];
  const STORE = 'sharafTelevisionCustomChannelsV173';
  const FAVS = 'sharafTelevisionFavoritesV173';
  let custom = [], favorites = [], activeFilter = 'الكل', hls = null;

  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[ch]));
  const safeUrl = value => {
    try { const url = new URL(String(value).trim()); return url.protocol === 'https:' ? url : null; }
    catch { return null; }
  };
  function loadSaved() {
    try { const v = JSON.parse(localStorage.getItem(STORE) || '[]'); custom = Array.isArray(v) ? v : []; } catch { custom = []; }
    try { const v = JSON.parse(localStorage.getItem(FAVS) || '[]'); favorites = Array.isArray(v) ? v : []; } catch { favorites = []; }
  }
  function status(message, error = false) {
    const node = $('sharafTvStatus');
    if (node) { node.textContent = message; node.classList.toggle('is-error', error); }
  }
  function stopPlayer() {
    if (hls) { try { hls.destroy(); } catch {} hls = null; }
    const video = $('sharafTvVideo');
    if (video) { video.pause(); video.removeAttribute('src'); video.load(); }
    const frame = $('sharafTvFrame');
    if (frame) frame.src = 'about:blank';
    const stage = $('sharafTvStage');
    if (stage) stage.dataset.mode = 'empty';
  }
  function renderChannels() {
    const host = $('sharafTvChannels');
    if (!host) return;
    const query = ($('sharafTvSearch')?.value || '').trim().toLowerCase();
    const all = CHANNELS.concat(custom);
    const list = all.filter(channel =>
      (activeFilter === 'المفضلة' ? favorites.includes(channel.id) :
       activeFilter === 'الكل' || channel.group === activeFilter) &&
      (!query || (channel.name + ' ' + channel.group + ' ' + channel.lang).toLowerCase().includes(query))
    );
    host.innerHTML = list.map(channel =>
      '<article class="sh-tv-channel">' +
      '<button type="button" class="sh-tv-fav" data-tv-fav="' + esc(channel.id) + '" aria-label="إضافة إلى المفضلة">' + (favorites.includes(channel.id) ? '♥' : '♡') + '</button>' +
      '<button type="button" class="sh-tv-channel-main" data-tv-play="' + esc(channel.id) + '">' +
      '<span class="sh-tv-channel-logo">▶</span><strong>' + esc(channel.name) + '</strong>' +
      '<small>' + esc(channel.lang) + ' · ' + esc(channel.group) + '</small>' +
      '<em>' + (channel.kind === 'stream' ? 'بث مباشر داخل المشغل' : 'مصدر رسمي') + '</em></button></article>'
    ).join('') || '<p class="sh-tv-empty">لا توجد قنوات مطابقة لهذا البحث.</p>';

    host.querySelectorAll('[data-tv-play]').forEach(button =>
      button.addEventListener('click', () => playChannel(all.find(channel => channel.id === button.dataset.tvPlay)))
    );
    host.querySelectorAll('[data-tv-fav]').forEach(button =>
      button.addEventListener('click', () => {
        const id = button.dataset.tvFav;
        favorites = favorites.includes(id) ? favorites.filter(item => item !== id) : favorites.concat(id);
        try { localStorage.setItem(FAVS, JSON.stringify(favorites)); } catch {}
        renderChannels();
      })
    );
  }
  async function loadHls() {
    if (window.Hls) return window.Hls;
    await new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/hls.js@1.5.20/dist/hls.min.js';
      script.onload = resolve; script.onerror = reject;
      document.head.appendChild(script);
    });
    return window.Hls;
  }
  async function playStream(value, title) {
    const url = safeUrl(value);
    if (!url) { status('رابط البث غير صالح؛ يجب أن يبدأ بـ HTTPS.', true); return; }
    stopPlayer();
    $('sharafTvNowTitle').textContent = title || 'بث مباشر';
    $('sharafTvNowMeta').textContent = 'مصدر البث المحدد';
    $('sharafTvOfficial').href = url.href;
    $('sharafTvOfficial').hidden = false;
    const video = $('sharafTvVideo');
    const stage = $('sharafTvStage');
    if (/\.m3u8(?:$|[?#])/i.test(url.href)) {
      try {
        const Hls = await loadHls();
        if (video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = url.href; video.load();
        } else if (Hls && Hls.isSupported()) {
          hls = new Hls({ enableWorker: true, lowLatencyMode: false });
          hls.loadSource(url.href); hls.attachMedia(video);
        } else throw new Error('هذا الجهاز لا يدعم تشغيل HLS.');
      } catch (error) { stage.dataset.mode = 'empty'; status('تعذر تحميل البث: ' + (error.message || 'قد يمنع المصدر التشغيل.'), true); return; }
    } else if (/\.(mp4|webm|ogv)(?:$|[?#])/i.test(url.href)) {
      video.src = url.href; video.load();
    } else {
      stage.dataset.mode = 'empty'; status('صيغة البث غير مدعومة. استخدم HLS أو MP4 أو WebM.', true); return;
    }
    stage.dataset.mode = 'video';
    video.onerror = () => status('تعذر التشغيل. قد يكون البث متوقفاً أو يمنع المصدر الاتصال من هذا التطبيق.', true);
    video.play().then(() => status('بدأ تشغيل البث داخل تلفزيون شرف.')).catch(() => status('تم تحميل البث؛ اضغط تشغيل داخل المشغل.'));
  }
  function youtubeId(value) {
    try {
      const url = new URL(value);
      if (['youtu.be','youtube.com','www.youtube.com','m.youtube.com'].includes(url.hostname.toLowerCase())) {
        if (url.hostname === 'youtu.be') return url.pathname.slice(1).split('/')[0];
        if (url.searchParams.get('v')) return url.searchParams.get('v');
        return url.pathname.match(/\/embed\/([^/]+)/)?.[1] || '';
      }
    } catch {}
    return '';
  }
  function playChannel(channel) {
    if (!channel) return;
    const url = safeUrl(channel.url);
    if (!url) { status('رابط القناة غير صالح.', true); return; }
    if (channel.kind === 'stream' || /\.(m3u8|mp4|webm|ogv)(?:$|[?#])/i.test(url.href)) {
      playStream(url.href, channel.name); return;
    }
    stopPlayer();
    $('sharafTvNowTitle').textContent = channel.name;
    $('sharafTvNowMeta').textContent = channel.lang + ' · ' + channel.group;
    $('sharafTvOfficial').href = url.href;
    $('sharafTvOfficial').hidden = false;
    const id = youtubeId(url.href);
    if (id) {
      $('sharafTvFrame').src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0';
      $('sharafTvStage').dataset.mode = 'frame';
      status('تم فتح مشغل YouTube الرسمي داخل القسم إذا كان التضمين متاحاً.');
    } else {
      status('هذا الناشر لا يتيح مشغلاً مضمّناً مؤكداً لهذه الصفحة. لم نفتح موقعاً خارجياً تلقائياً؛ يمكنك استخدام زر المصدر الرسمي.');
    }
  }
  function mount() {
    const host = $('sharafTelevisionMount');
    if (!host || host.dataset.ready === 'yes') return;
    host.dataset.ready = 'yes';
    loadSaved();
    host.innerHTML =
      '<div class="sh-tv-panel">' +
      '<div class="sh-tv-heading"><div><span>SHARAF TELEVISION</span><h2>تلفزيون شرف</h2><p>قنوات ومصادر بث رسمية في قسم مستقل، مع مشغل داخلي للمصادر التي تسمح بالتشغيل.</p></div><b>● LIVE</b></div>' +
      '<div class="sh-tv-layout"><div class="sh-tv-screen-card"><div class="sh-tv-stage" id="sharafTvStage" data-mode="empty"><video id="sharafTvVideo" controls playsinline preload="none"></video><iframe id="sharafTvFrame" title="مشغل القناة المضمّن" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" src="about:blank"></iframe><div class="sh-tv-placeholder"><span>▶</span><strong>اختر قناة للبدء</strong><small>سيظهر البث هنا إذا كان المصدر يسمح بالتضمين</small></div></div><div class="sh-tv-now"><div><strong id="sharafTvNowTitle">لم يتم اختيار قناة</strong><small id="sharafTvNowMeta">اختر قناة من الدليل</small></div><a id="sharafTvOfficial" href="#" target="_blank" rel="noopener noreferrer" hidden>المصدر الرسمي ↗</a></div><p id="sharafTvStatus" class="sh-tv-status" aria-live="polite">اختر قناة. قد تمنع بعض الجهات تضمين البث داخل التطبيقات.</p></div>' +
      '<aside class="sh-tv-guide"><div class="sh-tv-guide-head"><strong>دليل القنوات</strong><span>قنوات ومصادر رسمية</span></div><input id="sharafTvSearch" type="search" placeholder="ابحث عن قناة…" autocomplete="off"><div class="sh-tv-filters"><button type="button" class="active" data-tv-filter="الكل">الكل</button><button type="button" data-tv-filter="أخبار">أخبار</button><button type="button" data-tv-filter="وثائقي">وثائقي</button><button type="button" data-tv-filter="رياضة">رياضة</button><button type="button" data-tv-filter="المفضلة">♥ المفضلة</button></div><div id="sharafTvChannels" class="sh-tv-channel-grid"></div></aside></div>' +
      '<details class="sh-tv-add"><summary>＋ إضافة قناة من مصدر تملكه أو يسمح بإعادة بثه</summary><div class="sh-tv-add-fields"><input id="sharafTvCustomName" placeholder="اسم القناة"><input id="sharafTvCustomUrl" type="url" inputmode="url" placeholder="رابط HTTPS مباشر: m3u8 أو mp4 أو WebM"><button type="button" id="sharafTvPlayDirect">تشغيل داخل المشغل</button><button type="button" id="sharafTvSaveChannel" class="secondary">حفظ القناة</button></div><small>لا تُدخل روابط اشتراكات خاصة أو بثاً محمياً أو روابط لا تملك حق استخدامها.</small></details>' +
      '<p class="sh-tv-legal-note">لا يمكن ضمان تشغيل كل قناة داخل التطبيق؛ بعض الناشرين يمنعون التضمين أو يقيّدون البث جغرافياً. لا نتجاوز DRM أو قيود الناشر.</p>' +
      '</div>';

    $('sharafTvSearch').addEventListener('input', renderChannels);
    host.querySelectorAll('[data-tv-filter]').forEach(button => button.addEventListener('click', () => {
      activeFilter = button.dataset.tvFilter;
      host.querySelectorAll('[data-tv-filter]').forEach(item => item.classList.toggle('active', item === button));
      renderChannels();
    }));
    $('sharafTvPlayDirect').addEventListener('click', () => {
      const name = $('sharafTvCustomName').value.trim();
      const url = safeUrl($('sharafTvCustomUrl').value);
      if (!url) { status('أدخل رابط بث HTTPS صالحاً.', true); return; }
      playStream(url.href, name || 'قناة مضافة');
    });
    $('sharafTvSaveChannel').addEventListener('click', () => {
      const name = $('sharafTvCustomName').value.trim();
      const url = safeUrl($('sharafTvCustomUrl').value);
      if (!name || !url) { status('أدخل اسم القناة ورابط HTTPS صالحاً.', true); return; }
      custom.push({ id: 'custom-' + Date.now(), name, group: 'قنواتي', lang: 'حسب المصدر', url: url.href, kind: 'stream' });
      try { localStorage.setItem(STORE, JSON.stringify(custom)); } catch {}
      activeFilter = 'الكل';
      host.querySelectorAll('[data-tv-filter]').forEach(item => item.classList.toggle('active', item.dataset.tvFilter === 'الكل'));
      renderChannels(); status('تم حفظ القناة على هذا الجهاز.');
    });
    renderChannels();
    status('تم تحميل دليل القنوات. القنوات ذات البث المباشر تظهر داخل المشغل إذا سمح المصدر.');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
  window.addEventListener('pageshow', mount);
})();
