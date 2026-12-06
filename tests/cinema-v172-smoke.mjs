import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const browser = await chromium.launch({
  headless: true,
  args: ['--autoplay-policy=no-user-gesture-required']
});
const page = await browser.newPage({ viewport: { width: 412, height: 915 } });
const pageErrors = [];
const popups = [];
page.on('pageerror', error => pageErrors.push(error.message));
page.on('popup', popup => popups.push(popup.url()));

try {
  await page.goto('http://127.0.0.1:4173/index.html', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.locator('.dashboard-tile[data-tab="cinema"]').click();
  await page.waitForSelector('#cinema .sh-cinema-tabs', { state: 'visible', timeout: 10000 });

  await page.waitForFunction(() => {
    const grid = document.querySelector('#cinemaResults');
    return grid && !grid.hidden && grid.querySelectorAll('.cinema-card').length >= 5;
  }, undefined, { timeout: 20000 });
  assert.equal(await page.locator('#cinemaResults').isVisible(), true, 'movie shelf is hidden');
  assert.equal(await page.locator('#cinemaResults .cinema-card').first().isVisible(), true, 'first movie card is not visible');
  const filmCards = await page.locator('#cinemaResults .cinema-card').count();
  assert.ok(filmCards >= 5, `expected at least 5 initial cinema cards, got ${filmCards}`);

  const playerReady = await page.evaluate(() => {
    const player = window.SharafCinemaPlayer;
    return !!player?.play && player.play('https://archive.org/download/ElephantsDream/ed_1024_512kb.mp4', 'Elephants Dream — browser smoke test');
  });
  assert.ok(playerReady, 'Cinema player API did not accept the MP4 test source');
  await page.waitForFunction(() => {
    const video = document.querySelector('#cinemaVideo');
    return video && video.readyState >= 2 && video.currentTime > 0;
  }, undefined, { timeout: 30000 });
  const moviePlayback = await page.locator('#cinemaPlayerStatus').textContent().catch(() => 'video playback started');

  await page.locator('#cinema [data-sharaf-cinema-tab="live"]').click();
  await page.waitForSelector('#cinemaTVChannels [data-tv-play="fr24-ar-live"]', { timeout: 10000 });

  // Exercise the same in-app HLS player with a stable public HLS test fixture.
  const addChannel = page.locator('#cinemaLiveTV details.sh-tv-add');
  await addChannel.locator('summary').click();
  await page.locator('#cinemaTVCustomName').fill('HLS playback smoke test');
  await page.locator('#cinemaTVUrl').fill('https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8');
  await page.locator('#cinemaTVPlayDirect').click();
  await page.waitForFunction(() => {
    const video = document.querySelector('#cinemaTVVideo');
    return (video && video.readyState >= 2 && video.currentTime > 0) ||
      (document.querySelector('#cinemaTVStatus')?.textContent || '').startsWith('تعذر');
  }, undefined, { timeout: 45000 });
  const hlsStatus = await page.locator('#cinemaTVStatus').textContent();
  const hlsVideo = await page.locator('#cinemaTVVideo').evaluate(v => ({
    readyState: v.readyState,
    currentTime: v.currentTime,
    error: v.error?.message || null
  }));
  assert.ok(hlsVideo.readyState >= 2 && hlsVideo.currentTime > 0,
    `HLS fixture did not start: ${hlsStatus}; video=${JSON.stringify(hlsVideo)}`);

  // Confirm the real France 24 channel is present and routes into the in-app player.
  // Its external CDN may reject CI-region requests, so playback is verified on-device.
  await page.locator('#cinemaTVChannels [data-tv-play="fr24-ar-live"]').click();
  assert.deepEqual(popups, [], `channel click opened an external page: ${popups.join(', ')}`);
  const france24 = await page.evaluate(() => ({
    url: document.querySelector('#cinemaTVUrl')?.value || '',
    title: document.querySelector('#cinemaTVNowTitle')?.textContent || '',
    mode: document.querySelector('#cinemaTVStage')?.dataset.mode || ''
  }));
  assert.equal(france24.url, 'https://live.france24.com/hls/live/2037222-b/F24_AR_HI_HLS/master_5000.m3u8');
  assert.equal(france24.title, 'فرانس 24 العربية — بث مباشر');
  assert.equal(france24.mode, 'video');
  assert.equal(await page.locator('#cinemaTVOpenOfficial').isVisible(), false, 'external source link should stay hidden in in-app playback mode');

  // Verify the in-app satellite FTA directory is reachable and renders its frequency guide.
  await page.locator('#cinema [data-sharaf-cinema-tab="satellite"]').click();
  await page.waitForSelector('#sharafSatelliteGuide173:not([hidden])', { timeout: 10000 });
  const satelliteGuide = await page.locator('#sharafSatelliteGuide173').evaluate(el => ({
    visible: !el.hidden,
    links: el.querySelectorAll('a[href*="kingofsat"]').length,
    transponders: el.querySelectorAll('tbody tr').length
  }));
  assert.ok(satelliteGuide.visible && satelliteGuide.links >= 2 && satelliteGuide.transponders >= 2,
    `satellite FTA guide did not render: ${JSON.stringify(satelliteGuide)}`);

  assert.deepEqual(pageErrors, [], `browser page errors: ${pageErrors.join(' | ')}`);
  console.log(JSON.stringify({ filmCards, movieShelfVisible: true, moviePlayback, hlsStatus, hlsVideo, france24, popups, pageErrors }, null, 2));
} finally {
  await browser.close();
}
