'use strict';
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');

const root = path.resolve(process.cwd());
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'cinema', 'm3u-catalog.json'), 'utf8'));
const cinemaSource = fs.readFileSync(path.join(root, 'sharaf-cinema-v3.js'), 'utf8');
if (!cinemaSource.includes('timer=null,finalFallback=false') ||
    !cinemaSource.includes('finalFallback=true') ||
    !cinemaSource.includes('img.onload=()=>{clearTimer();if(finalFallback)return;imageAttempts.push') ||
    !cinemaSource.includes('img.onerror=()=>{imageAttempts.push({url:candidate,error:true});if(!finalFallback)tryCandidate()}')) {
  throw new Error('Cinema poster fallback is not protected from late image-load events.');
}
const movies = (catalog.items || []).filter(item => item.type === 'movie' && Array.isArray(item.variants));
const isMp4 = value => /[.]mp4(?:$|[?#])/i.test(value || '');
const targets = movies.filter(item => /the dead creeper|infection.*2004|film grozy dla dzieci/i.test(item.title));
const candidates = [];
const seenTitles = new Set();
for (const movie of targets.slice(0, 3)) {
  const key = String(movie.title || '').toLocaleLowerCase();
  if (key && !seenTitles.has(key)) { seenTitles.add(key); candidates.push(movie); }
}
const verifiedMp4Movies = movies.filter(item => item.variants.some(v =>
  isMp4(v.url) && (v.sampleVerified || /HTTP range or static manifest/i.test(v.verification || ''))
));
for (const movie of verifiedMp4Movies) {
  const key = String(movie.title || '').toLocaleLowerCase();
  if (!key || seenTitles.has(key)) continue;
  seenTitles.add(key);
  candidates.push(movie);
  if (candidates.length >= 16) break;
}
if (candidates.length < 8) throw new Error('Fewer than eight distinct M3U movies with verified MP4 variants are available.');

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml'
};
const testHtml = `<!doctype html>
<html lang="ar" dir="rtl">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="/sharaf-cinema-v3.css?v=9"></head>
<body><section id="cinema" aria-label="سينما شرف"></section>
<script src="/sharaf-cinema-v3.js?v=12"></script></body></html>`;

function startServer() {
  const server = http.createServer((req, res) => {
    let pathname;
    try { pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname); }
    catch { res.writeHead(400).end('Bad URL'); return; }
    if (pathname === '/cinema-test.html' || pathname === '/') {
      fs.readFile(path.join(root, 'index.html'), (error, body) => {
        if (error) { res.writeHead(500).end('Unable to load real app shell'); return; }
        res.writeHead(200, { 'content-type': mime['.html'], 'cache-control': 'no-store' });
        res.end(body);
      });
      return;
    }
    const target = path.resolve(root, '.' + pathname);
    if (!target.startsWith(root + path.sep)) {
      res.writeHead(403).end('Forbidden');
      return;
    }
    fs.readFile(target, (error, body) => {
      if (error) { res.writeHead(404).end('Not found'); return; }
      res.writeHead(200, {
        'content-type': mime[path.extname(target).toLowerCase()] || 'application/octet-stream',
        'cache-control': 'no-store',
        'access-control-allow-origin': '*'
      });
      res.end(body);
    });
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

async function playThroughSharafPlayer(page, movie, variant) {
  const payload = {
    id: movie.id || movie.title,
    title: movie.title,
    url: variant.url,
    source: variant.sourceName || variant.label || 'M3U'
  };
  return page.evaluate(async data => {
    const video = document.querySelector('#shcPlayer video');
    if (!video || typeof window.SharafCinemaPlayM3U !== 'function') {
      return { ok: false, reason: 'Sharaf player bridge is not mounted' };
    }
    video.muted = true;
    return new Promise(resolve => {
      let complete = false;
      let progressTimer = null;
      const finish = result => {
        if (complete) return;
        complete = true;
        clearTimeout(timeout);
        if (progressTimer) clearInterval(progressTimer);
        video.removeEventListener('error', onError);
        video.removeEventListener('playing', onPlaying);
        resolve({
          ...result,
          currentTime: video.currentTime,
          readyState: video.readyState,
          networkState: video.networkState,
          errorCode: video.error?.code || null,
          status: document.querySelector('#shcPlayerStatus')?.textContent || ''
        });
      };
      const timeout = setTimeout(() => finish({ ok: false, reason: 'timeout waiting for real app player playback' }), 18500);
      const onError = () => finish({ ok: false, reason: 'media error' });
      const onPlaying = () => {
        const started = performance.now();
        const initial = video.currentTime;
        progressTimer = setInterval(() => {
          if (video.currentTime >= initial + 0.5) finish({ ok: true, duration: video.duration });
          else if (performance.now() - started > 9000) finish({ ok: false, reason: 'video started but time did not advance' });
        }, 200);
      };
      video.addEventListener('error', onError, { once: true });
      video.addEventListener('playing', onPlaying, { once: true });
      window.SharafCinemaPlayM3U(data);
    });
  }, payload);
}

async function playThroughCinemaCard(page, movie) {
  const search = page.locator('#cinema input[type="search"]');
  await search.fill(movie.title);
  await page.locator('#cinema .shc-search').evaluate(form => form.requestSubmit());
  await page.waitForFunction(title =>
    [...document.querySelectorAll('#cinema .shc-card')].some(card => card.dataset.movieTitle === title),
    movie.title,
    { timeout: 12000 }
  );
  const cardState = await page.evaluate(title => {
    const card = [...document.querySelectorAll('#cinema .shc-card')].find(node => node.dataset.movieTitle === title);
    const button = card?.querySelector('.shc-card-play-overlay');
    if (!card || !button) return { found: !!card, playButton: false, visible: false };
    const rect = button.getBoundingClientRect();
    return { found: true, playButton: true, visible: rect.width >= 80 && rect.height >= 30 && getComputedStyle(button).visibility !== 'hidden' && Number(getComputedStyle(button).opacity) > 0 };
  }, movie.title);
  if (!cardState.playButton || !cardState.visible) return { ok: false, reason: 'visible in-card play button is missing', ...cardState };
  const cardIndex = await page.evaluate(title =>
    [...document.querySelectorAll('#cinema .shc-card')].findIndex(card => card.dataset.movieTitle === title),
    movie.title
  );
  if (cardIndex < 0) return { ok: false, reason: 'exact M3U card disappeared before click' };
  const button = page.locator('#cinema .shc-card').nth(cardIndex).locator('.shc-card-play-overlay');
  await button.click({ timeout: 5000 });
  try {
    await page.waitForFunction(() => {
      const player = document.querySelector('#shcPlayer');
      const video = player?.querySelector('video');
      return !!player && !player.classList.contains('shc-hidden') && !!video && video.currentTime >= 0.5;
    }, null, { timeout: 25000 });
    return await page.evaluate(() => {
      const video = document.querySelector('#shcPlayer video');
      return {
        ok: !!video && video.currentTime >= 0.5,
        currentTime: video?.currentTime || 0,
        readyState: video?.readyState || 0,
        errorCode: video?.error?.code || null,
        status: document.querySelector('#shcPlayerStatus')?.textContent || ''
      };
    });
  } catch {
    return await page.evaluate(() => {
      const video = document.querySelector('#shcPlayer video');
      return {
        ok: false,
        reason: 'card play button did not advance the main player',
        currentTime: video?.currentTime || 0,
        readyState: video?.readyState || 0,
        errorCode: video?.error?.code || null,
        status: document.querySelector('#shcPlayerStatus')?.textContent || ''
      };
    });
  }
}

(async () => {
  const server = await startServer();
  const address = server.address();
  const origin = `http://127.0.0.1:${address.port}`;
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--autoplay-policy=no-user-gesture-required']
  });
  const passed = [];
  const failed = [];
  const targetedResults = [];
  let posterSummary = null;
  const pageErrors = [];
  const imageResponses = [];
  const imageFailures = [];
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await page.addInitScript(() => {
      try { localStorage.setItem('sharaf_last_open_panel', 'cinema'); } catch {}
    });
    page.on('pageerror', error => pageErrors.push(error.message));
    page.on('response', response => {
      if (response.request().resourceType() === 'image' && imageResponses.length < 60) {
        imageResponses.push({ status: response.status(), url: response.url(), type: response.headers()['content-type'] || '' });
      }
    });
    page.on('requestfailed', request => {
      if (request.resourceType() === 'image' && imageFailures.length < 60) {
        imageFailures.push({ url: request.url(), error: request.failure()?.errorText || 'request failed' });
      }
    });
    await page.goto(origin + '/cinema-test.html', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => {
      const text = document.querySelector('#shcStatus')?.textContent || '';
      return text.includes('تم تحميل مكتبة M3U فقط') || text.includes('تعذر تحميل فهرس M3U');
    }, null, { timeout: 30000 });
    const loadStatus = await page.locator('#shcStatus').textContent();
    if (!loadStatus.includes('تم تحميل مكتبة M3U فقط')) throw new Error('Actual Sharaf Cinema UI could not load its M3U catalogue: ' + loadStatus);
    await page.waitForFunction(() => document.querySelectorAll('#cinema .shc-card').length > 0, null, { timeout: 15000 });

    const controls = await page.evaluate(() => ({
      quality: !!document.querySelector('#shcQuality'),
      subtitles: !!document.querySelector('#shcSubtitle'),
      speed: !!document.querySelector('#shcPlaybackRate'),
      volume: !!document.querySelector('#shcVolume'),
      brightness: !!document.querySelector('#shcBrightness'),
      floatingWindow: !!document.querySelector('#cinema .shc-extra-controls')
    }));
    if (Object.values(controls).some(value => !value)) throw new Error('One or more expected Cinema player controls are missing.');

    await page.waitForTimeout(12000);
    posterSummary = await page.evaluate(() => {
      const imgs = [...document.querySelectorAll('#cinema img.shc-poster')];
      return {
        requested: imgs.length,
        loaded: imgs.filter(img => img.complete && img.naturalWidth >= 120 && img.naturalHeight >= 120 && img.naturalHeight / img.naturalWidth >= 0.7 && img.naturalHeight / img.naturalWidth <= 2.2).length,
        unresolved: imgs.filter(img => !img.complete || img.naturalWidth < 120 || img.naturalHeight < 120 || img.naturalHeight / img.naturalWidth < 0.7 || img.naturalHeight / img.naturalWidth > 2.2).length,
        titleFallbacks: document.querySelectorAll('#cinema .shc-poster-placeholder').length,
        visiblePlaceholders: [...document.querySelectorAll('#cinema .shc-poster-placeholder')].filter(n => !n.hidden).length,
        blankSlots: [...document.querySelectorAll('#cinema .shc-poster-frame')].filter(frame => {
          const img = frame.querySelector('img.shc-poster');
          const placeholder = frame.querySelector('.shc-poster-placeholder');
          const usable = img && img.complete && img.naturalWidth >= 120 && img.naturalHeight >= 120 && img.naturalHeight / img.naturalWidth >= 0.7 && img.naturalHeight / img.naturalWidth <= 2.2;
          const fallbackVisible = placeholder && !placeholder.hidden && placeholder.getBoundingClientRect().width > 0 && placeholder.getBoundingClientRect().height > 0;
          return !usable && !fallbackVisible;
        }).length,
        sample: imgs.slice(0, 8).map(img => ({ title: img.alt, loaded: img.complete && img.naturalWidth >= 120 && img.naturalHeight >= 120 && img.naturalHeight / img.naturalWidth >= 0.7 && img.naturalHeight/img.naturalWidth <= 2.2, width: img.naturalWidth, height: img.naturalHeight }))
      };
    });
    console.log('SHARAF_CINEMA_POSTER_SUMMARY', JSON.stringify(posterSummary));

    const posterTargetResults = [];
    for (const movie of targets.slice(0, 3)) {
      const search = page.locator('#cinema input[type="search"]');
      await search.fill(movie.title);
      await page.locator('#cinema .shc-search').evaluate(form => form.requestSubmit());
      await page.waitForFunction(title =>
        [...document.querySelectorAll('#cinema .shc-card')].some(card => card.getAttribute('aria-label') === 'تفاصيل ' + title),
        movie.title,
        { timeout: 12000 }
      );
      await page.waitForTimeout(10000);
      const result = await page.evaluate(title => {
        const card = [...document.querySelectorAll('#cinema .shc-card')].find(node => node.getAttribute('aria-label') === 'تفاصيل ' + title);
        const image = card?.querySelector('img.shc-poster');
        const playButton = card?.querySelector('.shc-card-play-overlay');
        const playRect = playButton?.getBoundingClientRect();
        return {
          title,
          loaded: !!image && image.complete && image.naturalWidth >= 120 && image.naturalHeight >= 120 && image.naturalHeight / image.naturalWidth >= 0.7 && image.naturalHeight / image.naturalWidth <= 2.2,
          width: image?.naturalWidth || 0,
          height: image?.naturalHeight || 0,
          fallbackVisible: !!card?.querySelector(".shc-poster-placeholder:not([hidden])"),
          fallback: !!card?.querySelector('.shc-poster-fallback'),
          playButtonVisible: !!playButton && playRect.width >= 80 && playRect.height >= 30 && getComputedStyle(playButton).visibility !== 'hidden' && Number(getComputedStyle(playButton).opacity) > 0,
          imageUrl: image?.currentSrc || ''
        };
      }, movie.title);
      posterTargetResults.push(result);
    }
    console.log('SHARAF_CINEMA_TARGET_POSTERS', JSON.stringify(posterTargetResults));
    const targetPosterCount = posterTargetResults.filter(item => item.loaded).length;


    for (const movie of candidates) {
      const variants = movie.variants.filter(v => /^https:\/\//i.test(v.url || '') && isMp4(v.url) && v.evidence).slice(0, 2);
      for (const variant of variants) {
        const result = await playThroughSharafPlayer(page, movie, variant);
        const row = { title: movie.title, source: variant.sourceName || variant.label, ...result };
        if (targets.includes(movie)) targetedResults.push(row);
        if (result.ok) {
          if (!passed.some(item => item.title === movie.title)) passed.push(row);
          console.log('SHARAF APP PLAYER PLAYBACK OK:', movie.title, JSON.stringify(result));
          break;
        }
        failed.push(row);
        console.log('SHARAF APP PLAYER PLAYBACK FAILED:', movie.title, JSON.stringify(result));
      }
      if (passed.length >= 8) break;
    }

    const overlayPlaybackResults = [];
    for (const movie of targets.slice(0, 3)) {
      const result = await playThroughCinemaCard(page, movie);
      overlayPlaybackResults.push({ title: movie.title, ...result });
      console.log(result.ok ? 'SHARAF CINEMA CARD PLAY OK:' : 'SHARAF CINEMA CARD PLAY FAILED:', movie.title, JSON.stringify(result));
    }

    const summary = {
      catalogueMovies: movies.length,
      targetedMovies: targetedResults,
      cardOverlayPlayback: overlayPlaybackResults,
      testedVariants: passed.length + failed.length,
      playableMovies: passed.length,
      failedAttempts: failed.length,
      samples: passed,
      posters: posterSummary,
      targetedPosters: posterTargetResults,
      pageErrors,
      imageResponses,
      imageFailures
    };
    console.log('SHARAF_APP_M3U_PLAYBACK_SUMMARY', JSON.stringify(summary));
    if (pageErrors.length) throw new Error('Sharaf Cinema raised browser errors: ' + pageErrors.join(' | '));
    if (posterSummary.loaded < Math.min(8,posterSummary.requested) || posterSummary.blankSlots > 0 || posterTargetResults.length !== Math.min(3,targets.length) || posterTargetResults.some(item=>!item.loaded || !item.playButtonVisible)) throw new Error('Cinema poster/card-action acceptance failed: loaded=' + posterSummary.loaded + '/' + posterSummary.requested + ', blank slots=' + posterSummary.blankSlots + ', target posters=' + targetPosterCount + '/' + posterTargetResults.length + ', target fallbacks=' + posterTargetResults.filter(item=>item.fallbackVisible).length + ', image failures=' + JSON.stringify(imageFailures.slice(0,12)) + ', responses=' + JSON.stringify(imageResponses.slice(0,12)));

    await page.locator('#cinema .shc-tabs button[data-tab="movies"]').click();
    await page.waitForFunction(() => !!document.querySelector('#cinema .shc-library-pager'), null, { timeout: 12000 });
    const layout = await page.evaluate(() => {
      const rect = selector => {
        const node = document.querySelector(selector);
        if (!node) return null;
        const r = node.getBoundingClientRect();
        return { top:r.top,bottom:r.bottom,left:r.left,right:r.right,width:r.width,height:r.height };
      };
      const pagerButtons = [...document.querySelectorAll('#cinema .shc-library-pager button')].map(node => {
        const r=node.getBoundingClientRect();
        return {width:r.width,height:r.height,scrollWidth:node.scrollWidth,clientWidth:node.clientWidth,text:node.textContent};
      });
      return {
        viewportWidth: window.innerWidth,
        cinemaWidth: document.querySelector('#cinema')?.clientWidth || 0,
        cinemaScrollWidth: document.querySelector('#cinema')?.scrollWidth || 0,
        tabs: rect('#cinema .shc-tabs'),
        genres: rect('#cinema .shc-genrebar'),
        status: rect('#cinema #shcStatus'),
        pager: rect('#cinema .shc-library-pager'),
        pagerButtons
      };
    });
    if (layout.cinemaScrollWidth > layout.cinemaWidth + 2) throw new Error('Cinema causes horizontal page overflow: ' + JSON.stringify(layout));
    if (layout.tabs && layout.genres && layout.tabs.bottom > layout.genres.top + 2) throw new Error('Cinema tabs overlap the genre bar: ' + JSON.stringify(layout));
    if (layout.genres && layout.status && layout.genres.bottom > layout.status.top + 2) throw new Error('Cinema genre bar overlaps the loading status: ' + JSON.stringify(layout));
    if (layout.pagerButtons.length!==2 || layout.pagerButtons.some(b=>b.width<80||b.height>60||b.scrollWidth>b.clientWidth+2)) throw new Error('Cinema pager buttons are too narrow or wrap vertically: ' + JSON.stringify(layout.pagerButtons));

    await page.locator('#cinema #shcMain .shc-card-details').first().click();
    await page.waitForFunction(() => !!document.querySelector('#cinema .shc-detail'), null, { timeout: 15000 });
    const detailLayout = await page.evaluate(() => {
      const detail = document.querySelector('#cinema .shc-detail')?.getBoundingClientRect();
      const tabs = document.querySelector('#cinema .shc-tabs')?.getBoundingClientRect();
      const genres = document.querySelector('#cinema .shc-genrebar')?.getBoundingClientRect();
      const actions = document.querySelector('#cinema .shc-actions')?.getBoundingClientRect();
      const spotlight = document.querySelector('#cinema .shc-spotlight');
      const player = document.querySelector('#cinema .shc-player');
      const playerFollowsDetail = !!(spotlight && player &&
        (spotlight.compareDocumentPosition(player) & Node.DOCUMENT_POSITION_FOLLOWING));
      return {
        detail: detail ? {top:detail.top,bottom:detail.bottom,left:detail.left,right:detail.right} : null,
        tabs: tabs ? {top:tabs.top,bottom:tabs.bottom} : null,
        genres: genres ? {top:genres.top,bottom:genres.bottom} : null,
        actions: actions ? {top:actions.top,bottom:actions.bottom} : null,
        playerFollowsDetail
      };
    });
    if (!detailLayout.detail || !detailLayout.tabs || detailLayout.tabs.bottom > detailLayout.detail.top + 2) throw new Error('Cinema navigation overlaps detail content: ' + JSON.stringify(detailLayout));
    if (detailLayout.genres && detailLayout.genres.bottom > detailLayout.detail.top + 2) throw new Error('Cinema genres overlap detail content: ' + JSON.stringify(detailLayout));
    if (detailLayout.actions && (detailLayout.actions.top < detailLayout.detail.top || detailLayout.actions.bottom > detailLayout.detail.bottom + 2)) throw new Error('Cinema favorite/action buttons escape the detail card: ' + JSON.stringify(detailLayout));
    if (!detailLayout.playerFollowsDetail) throw new Error('Cinema player must follow the details section in normal document flow: ' + JSON.stringify(detailLayout));
    if (targetedResults.filter(item => item.ok && item.currentTime >= 0.5).length < Math.min(3, targets.length)) throw new Error('Target movies did not all advance currentTime: ' + JSON.stringify(targetedResults));
    if (overlayPlaybackResults.length !== Math.min(3, targets.length) || overlayPlaybackResults.some(item => !item.ok || item.currentTime < 0.5)) throw new Error('In-card play button failed on one or more target films: ' + JSON.stringify(overlayPlaybackResults));
    if (passed.length < 8) throw new Error('The actual Sharaf Cinema player could not play and advance at least eight distinct M3U movies: ' + JSON.stringify({passed:passed.length,failed}));
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => {
  console.error('SHARAF CINEMA APP PLAYBACK GATE FAILED:', error);
  process.exitCode = 1;
});
