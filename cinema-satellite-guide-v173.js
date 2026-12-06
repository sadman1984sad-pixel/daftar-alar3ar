/* Sharaf Cinema v173 — satellite FTA directory (frequency guide, not a tuner). */
(() => {
  'use strict';
  if (window.__SHARAF_SATELLITE_GUIDE_V173__) return;
  window.__SHARAF_SATELLITE_GUIDE_V173__ = true;
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const sources = {
    nilesat: 'https://en.kingofsat.net/tv.php?aff=list&filtre=Clear&lim=230&ordre=freq&pos=7W&standard=All',
    badr: 'https://en.kingofsat.net/freqs.php?aff=list&cl=ara&filtre=Clear&ordre=nom_ch&pos=26E'
  };
  function mount() {
    const root = $('#cinema'), nav = $('#cinema .sh-cinema-tabs');
    if (!root || !nav || $('#sharafSatelliteGuide173')) return false;
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.sharafCinemaTab = 'satellite';
    button.textContent = '📡 دليل الأقمار';
    nav.append(button);
    const panel = document.createElement('section');
    panel.id = 'sharafSatelliteGuide173';
    panel.className = 'sh-sat-panel';
    panel.hidden = true;
    panel.innerHTML = `
      <header class="sh-sat-head">
        <span>SHARAF SATELLITE DIRECTORY</span>
        <h2>دليل القنوات الفضائية المجانية</h2>
        <p>قوائم ترددات القنوات المفتوحة على الأقمار، مع روابط مصادر تحديث الترددات. هذا الدليل لا يحوّل الهاتف إلى جهاز استقبال فضائي.</p>
      </header>
      <div class="sh-sat-cards">
        <article class="sh-sat-card">
          <div class="sh-sat-orbit">7°W</div>
          <div><h3>نايل سات ومجموعة 7 غرب</h3><p>قنوات مفتوحة عربية وعالمية، أخبار، ترفيه، وثائقيات وقنوات عامة.</p>
          <a href="${sources.nilesat}" target="_blank" rel="noopener noreferrer">عرض قائمة القنوات المفتوحة والترددات المحدثة ↗</a></div>
        </article>
        <article class="sh-sat-card">
          <div class="sh-sat-orbit">26°E</div>
          <div><h3>عرب سات – بدر</h3><p>قنوات عربية وخليجية ومجانية، مع بيانات التردد والاستقطاب ومعدل الترميز.</p>
          <a href="${sources.badr}" target="_blank" rel="noopener noreferrer">عرض قائمة القنوات المفتوحة والترددات المحدثة ↗</a></div>
        </article>
      </div>
      <h3 class="sh-sat-subtitle">أمثلة ترددات مفتوحة موثقة على بدر 8</h3>
      <div class="sh-sat-table-wrap"><table class="sh-sat-table">
        <thead><tr><th>التردد</th><th>الاستقطاب</th><th>النظام</th><th>معدل الترميز</th><th>أمثلة قنوات</th></tr></thead>
        <tbody>
          <tr><td>11747.6 MHz</td><td>عمودي V</td><td>DVB-S / QPSK</td><td>27495 · 3/4</td><td>الكوثر، أطفال ومواهب، iFilm</td></tr>
          <tr><td>11861.6 MHz</td><td>عمودي V</td><td>DVB-S</td><td>27500 · 3/4</td><td>MBC العراق، تلفزيون الشارقة</td></tr>
        </tbody>
      </table></div>
      <p class="sh-sat-note">قد تتغير الترددات أو حالة التشفير؛ تحقق من المصدر قبل ضبط جهاز الاستقبال. استقبال القمر فعلياً يحتاج طبقاً وجهاز استقبال متوافقاً. أما المشاهدة داخل مشغل شرف فتحتاج رابط بث إنترنت رسمي ومتاحاً للتضمين.</p>
      <div class="sh-sat-online"><h3>مشاهدة القنوات المجانية عبر الإنترنت</h3><p>انتقل إلى تبويب القنوات المباشرة لمشاهدة البث الرسمي المتاح عبر الإنترنت داخل المشغل أو فتح صفحة الناشر عند منع التضمين.</p><button type="button" data-go-live>فتح القنوات المباشرة</button></div>
      <small class="sh-sat-source">مصادر بيانات الترددات: KingOfSat، قوائم Free To Air على 7°W و26°E. آخر مراجعة للمصادر: 6 ديسمبر 2026.</small>`;
    const sourcesPanel = $('#cinemaTVSources');
    (sourcesPanel || nav).insertAdjacentElement('afterend', panel);
    nav.addEventListener('click', e => {
      const target = e.target.closest('[data-sharaf-cinema-tab]');
      if (!target) return;
      if (target.dataset.sharafCinemaTab === 'satellite') {
        e.preventDefault(); e.stopImmediatePropagation();
        showSatellite();
      } else {
        panel.hidden = true;
      }
    }, true);
    panel.querySelector('[data-go-live]').addEventListener('click', () => {
      panel.hidden = true;
      const live = nav.querySelector('[data-sharaf-cinema-tab="live"]');
      live?.click();
    });
    return true;
  }
  function showSatellite() {
    const root = $('#cinema'), panel = $('#sharafSatelliteGuide173');
    if (!root || !panel) return;
    ['.cinema-discovery-card','.cinema-player','#sharafGlobalCinemaCatalog','#sharafArchiveCinema171','#cinemaLiveTV','#cinemaTVSources'].forEach(sel => {
      const el = $(sel, root); if (el) el.hidden = true;
    });
    panel.hidden = false;
    $$('#cinema [data-sharaf-cinema-tab]').forEach(b => b.classList.toggle('active', b.dataset.sharafCinemaTab === 'satellite'));
    panel.scrollIntoView({behavior:'smooth', block:'start'});
  }
  let tries = 0;
  const timer = setInterval(() => { if (mount() || ++tries > 80) clearInterval(timer); }, 200);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, {once:true});
  else mount();
})();
