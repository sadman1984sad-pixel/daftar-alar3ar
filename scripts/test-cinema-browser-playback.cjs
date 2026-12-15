'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const catalog = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'cinema', 'catalog.json'), 'utf8'));
const candidates = (catalog.movies || []).filter(movie =>
  Array.isArray(movie.archiveVariants) &&
  movie.archiveVariants.some(v => /\.mp4$/i.test(v.url || '') && /h[\s.-]*264/i.test(v.type || ''))
).slice(0, 10);
if (!candidates.length) throw new Error('No H.264 MP4 candidates exist for browser playback verification.');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
  const passed = [];
  const failed = [];
  try {
    for (const movie of candidates) {
      const variant = movie.archiveVariants.find(v => /\.mp4$/i.test(v.url || '') && /h[\s.-]*264/i.test(v.type || ''));
      const page = await browser.newPage();
      try {
        await page.setContent('<!doctype html><meta charset="utf-8"><video id="v" muted playsinline preload="auto" controls></video>');
        const result = await page.evaluate(async (url) => {
          const video = document.getElementById('v');
          return await new Promise(resolve => {
            let finished = false;
            const end = value => { if (finished) return; finished = true; clearTimeout(timer); resolve(value); };
            const timer = setTimeout(() => end({
              ok: false, reason: 'timeout', readyState: video.readyState,
              networkState: video.networkState, duration: video.duration,
              currentTime: video.currentTime, errorCode: video.error?.code || null
            }), 18000);
            video.addEventListener('error', () => end({
              ok: false, reason: video.error?.message || 'media error',
              errorCode: video.error?.code || null, readyState: video.readyState,
              networkState: video.networkState
            }), { once: true });
            video.addEventListener('playing', () => {
              const started = performance.now();
              const tick = () => {
                if (video.currentTime >= 0.5) end({ ok: true, duration: video.duration, currentTime: video.currentTime });
                else if (performance.now() - started > 10000) end({ ok: false, reason: 'time did not advance', currentTime: video.currentTime });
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
          passed.push({ title: movie.title, duration: result.duration, currentTime: result.currentTime });
          console.log('PLAYBACK OK:', movie.title, JSON.stringify(result));
        } else {
          failed.push({ title: movie.title, ...result });
          console.log('PLAYBACK FAILED:', movie.title, JSON.stringify(result));
        }
      } catch (error) {
        failed.push({ title: movie.title, reason: error.message });
        console.log('PLAYBACK EXCEPTION:', movie.title, error.message);
      } finally {
        await page.close().catch(() => {});
      }
      if (passed.length >= 3) break;
    }
  } finally {
    await browser.close();
  }
  console.log('CHROME_PLAYBACK_SUMMARY', JSON.stringify({ tested: passed.length + failed.length, passed: passed.length, failed: failed.length, examples: passed }));
  if (passed.length < 3) throw new Error('Fewer than three actual H.264 MP4 files played and advanced in Chrome.');
})().catch(error => { console.error(error); process.exitCode = 1; });
