/* Sharaf Cinema v173 — cinema-only navigation; TV lives in its own panel. */
(() => {
  'use strict';
  function mount() {
    const panel = document.getElementById('cinema');
    if (!panel || panel.dataset.sharafCinemaNav173 === 'ready') return;
    const hero = panel.querySelector('.cinema-hero');
    if (!hero) return;
    panel.dataset.sharafCinemaNav173 = 'ready';

    const nav = document.createElement('nav');
    nav.className = 'sh-cinema-tabs';
    nav.setAttribute('aria-label', 'أقسام سينما شرف');
    nav.innerHTML =
      '<button type="button" data-cinema-view="home" class="active">الرئيسية</button>' +
      '<button type="button" data-cinema-view="movies">🎬 الأفلام</button>' +
      '<button type="button" data-cinema-view="series">📺 المسلسلات</button>' +
      '<button type="button" data-cinema-view="sources">🌐 مصادر المشاهدة</button>';
    hero.insertAdjacentElement('afterend', nav);

    const sources = document.createElement('section');
    sources.id = 'cinemaWatchSources';
    sources.className = 'sh-tv-sources';
    sources.hidden = true;
    sources.innerHTML =
      '<div class="sh-tv-heading"><div><span>WATCH LEGALLY</span><h2>مصادر الأفلام والمشاهدة</h2><p>دليل للمكتبات المفتوحة والجهات الرسمية؛ توفر العناوين يختلف حسب البلد.</p></div></div>' +
      '<div class="sh-tv-source-grid">' +
      '<a href="https://archive.org/details/movies" target="_blank" rel="noopener noreferrer"><b>Internet Archive</b><small>أفلام ومحتوى أرشيفي مفتوح</small></a>' +
      '<a href="https://commons.wikimedia.org/wiki/Category:Films" target="_blank" rel="noopener noreferrer"><b>Wikimedia Commons</b><small>ملفات فيديو بتراخيص مفتوحة</small></a>' +
      '<a href="https://www.loc.gov/film-and-videos/" target="_blank" rel="noopener noreferrer"><b>Library of Congress</b><small>أرشيف أفلام ومقاطع</small></a>' +
      '<a href="https://www.youtube.com/" target="_blank" rel="noopener noreferrer"><b>YouTube</b><small>القنوات والناشرون الرسميون</small></a>' +
      '<a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer"><b>JustWatch</b><small>اعرف أين يتوفر الفيلم قانونياً</small></a>' +
      '<a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer"><b>TMDB</b><small>بيانات الأعمال والملصقات</small></a></div>' +
      '<p class="sh-tv-legal-note">لا يمكن تشغيل كل فيلم تجاري من كل موقع داخل مشغل واحد؛ بعض الخدمات تشترط تطبيقها أو اشتراكاً أو تمنع التضمين. سينما شرف لا تتجاوز DRM أو قيود البث.</p>';
    panel.appendChild(sources);

    const discovery = panel.querySelector('.cinema-discovery-card');
    const player = panel.querySelector('.cinema-player');
    const archive = panel.querySelector('#sharafArchiveCinema171');
    function show(view) {
      const showSources = view === 'sources';
      [discovery, player, panel.querySelector('#sharafArchiveCinema171')].forEach(node => {
        if (node) node.hidden = showSources;
      });
      sources.hidden = !showSources;
      nav.querySelectorAll('[data-cinema-view]').forEach(button =>
        button.classList.toggle('active', button.dataset.cinemaView === view)
      );
      if (view === 'movies') panel.querySelector('[data-cinema-type="movie"]')?.click();
      if (view === 'series') panel.querySelector('[data-cinema-type="series"]')?.click();
      if (showSources) sources.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    nav.addEventListener('click', event => {
      const button = event.target.closest('[data-cinema-view]');
      if (button) show(button.dataset.cinemaView);
    });
    // Keep existing cinema catalogue, player, favorites and archive modules intact.
    void archive;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
  window.addEventListener('pageshow', mount);
})();
