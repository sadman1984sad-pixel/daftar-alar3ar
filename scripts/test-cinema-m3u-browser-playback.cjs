'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const catalog = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'cinema', 'm3u-catalog.json'), 'utf8'));
const movies = (catalog.items || []).filter(movie => movie.type === 'movie' && Array.isArray(movie.variants) && movie.variants.length);
const priorityTitles = [
  'The Dead Creeper (2009)',
  'Film Grozy Dla Dzieci (horror Film For Kids) (2007)',
  'Infection [2004] (2004)'
];
const byTitle = new Map(movies.map(movie => [movie.title, movie]));
const prioritized = priorityTitles.map(title => byTitle.get(title)).filter(Boolean).map(movie => ({
  title: movie.title, poster: movie.poster || '',
  variants: movie.variants.filter(v => /^https:\/\//i.test(v.url || '') && /\.mp4(?:$|[?#])/i.test(v.url || '') && v.evidence)
})).filter(movie => movie.variants.length);
const remaining = movies.filter(movie => !priorityTitles.includes(movie.title)).map(movie => ({
  title: movie.title, poster: movie.poster || '',
  variants: movie.variants.filter(v => /^https:\/\//i.test(v.url || '') && /\.mp4(?:$|[?#])/i.test(v.url || '') && v.evidence)
})).filter(movie => movie.variants.length);
const candidates = [...prioritized, ...remaining].slice(0, 24);
if (prioritized.length !== priorityTitles.length) throw new Error('A movie shown in the user screenshots is missing from the M3U catalogue.');
if (candidates.length < 3) throw new Error('Fewer than three real M3U MP4 movie candidates exist.');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
  const passed = [];
  const failed = [];
  const posterResults = [];
  const priorityPlayback = [];
  try {
    for (const movie of candidates) {
      if (priorityTitles.includes(movie.title) && movie.poster) {
        const imagePage = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
        try {
          const poster = await imagePage.evaluate(async url => await new Promise(resolve => {
            const img = new Image(); const timer = setTimeout(() => resolve({ ok: false, reason: 'poster timeout' }), 12000);
            img.onload = () => { clearTimeout(timer); resolve({ ok: img.naturalWidth > 0, width: img.naturalWidth, height: img.naturalHeight }); };
            img.onerror = () => { clearTimeout(timer); resolve({ ok: false, reason: 'poster error' }); };
            img.referrerPolicy = 'no-referrer'; img.src = url;
          }), movie.poster);
          posterResults.push({ title: movie.title, ...poster });
          console.log(poster.ok ? 'M3U POSTER OK:' : 'M3U POSTER FAILED:', movie.title, JSON.stringify(poster));
        } finally { await imagePage.close().catch(() => {}); }
      }
      for (const variant of movie.variants.slice(0, 3)) {
        const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
        try {
          await page.setContent('<!doctype html><meta charset="utf-8"><video id="v" muted playsinline preload="auto" controls></video>');
          const result = await page.evaluate(async url => {
            const video = document.getElementById('v');
            return await new Promise(resolve => {
              let finished = false;
              const end = value => { if (finished) return; finished = true; clearTimeout(timer); resolve(value); };
              const timer = setTimeout(() => end({
                ok: false, reason: 'timeout', readyState: video.readyState,
                networkState: video.networkState, duration: video.duration,
                currentTime: video.currentTime, errorCode: video.error?.code || null
              }), 14000);
              video.addEventListener('error', () => end({
                ok: false, reason: video.error?.message || 'media error',
                errorCode: video.error?.code || null, readyState: video.readyState,
                networkState: video.networkState
              }), { once: true });
              video.addEventListener('playing', () => {
                const started = performance.now();
                const tick = () => {
                  if (video.currentTime >= 0.5) end({ ok: true, duration: video.duration, currentTime: video.currentTime });
                  else if (performance.now() - started > 9000) end({ ok: false, reason: 'time did not advance', currentTime: video.currentTime });
                  else setTimeout(tick, 200);
                };
                tick();
              }, { once: true });
              video.src = url;
              video.load();
              video.play().catch(error => end({ ok: false, reason: error.name + ': ' + error.message }));
            });
          }, variant.url);
          if (result.ok) {
            passed.push({ title: movie.title, source: variant.sourceName, duration: result.duration, currentTime: result.currentTime });
            if (priorityTitles.includes(movie.title)) priorityPlayback.push(movie.title);
            console.log('M3U MOVIE PLAYBACK OK:', movie.title, JSON.stringify(result));
            break;
          }
          failed.push({ title: movie.title, source: variant.sourceName, ...result });
          console.log('M3U MOVIE PLAYBACK FAILED:', movie.title, JSON.stringify(result));
        } catch (error) {
          failed.push({ title: movie.title, source: variant.sourceName, reason: error.message });
          console.log('M3U MOVIE PLAYBACK EXCEPTION:', movie.title, error.message);
        } finally {
          await page.close().catch(() => {});
        }
      }
      if (passed.length >= 3) break;
    }
  } finally {
    await browser.close();
  }
  const summary = { catalogueMovies: movies.length, priorityMovies: priorityTitles, priorityPlayback, testedVariants: passed.length + failed.length, playableMovies: passed.length, failedAttempts: failed.length, posters: posterResults, samples: passed };
  console.log('M3U_CHROME_PLAYBACK_SUMMARY', JSON.stringify(summary));
  if (passed.length < 3) throw new Error('M3U playback gate failed: fewer than three actual M3U movies played and advanced in Chrome.');
  if (priorityPlayback.length !== priorityTitles.length) throw new Error('Reported movie playback gate failed: at least one of the three movies shown in the user screenshots did not play.');
  if (posterResults.length !== priorityTitles.length || posterResults.filter(x => x.ok).length < 2) throw new Error('Cinema poster gate failed: fewer than two of the three movies shown in the user screenshots loaded real artwork.');
})().catch(error => { console.error(error); process.exitCode = 1; });
