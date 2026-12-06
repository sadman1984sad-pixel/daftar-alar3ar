import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const browser = await chromium.launch({
  headless: true,
  args: ['--autoplay-policy=no-user-gesture-required']
});
const page = await browser.newPage({ viewport: { width: 412, height: 915 } });
const pageErrors = [];
page.on('pageerror', error => pageErrors.push(error.message));

try {
  await page.goto('http://127.0.0.1:4173/index.html', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.locator('.dashboard-tile[data-tab="cinema"]').click();
  await page.waitForSelector('#cinema .sh-cinema-tabs', { state: 'visible', timeout: 10000 });

  await page.waitForFunction(() => document.querySelectorAll('#cinemaResults .cinema-card').length >= 5, undefined, { timeout: 20000 });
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
  await page.locator('#cinemaTVChannels [data-tv-play="fr24-ar-live"]').click();
  await page.waitForFunction(() => {
    const video = document.querySelector('#cinemaTVVideo');
    return (video && video.readyState >= 2 && video.currentTime > 0) ||
      (document.querySelector('#cinemaTVStatus')?.textContent || '').startsWith('تعذر');
  }, undefined, { timeout: 30000 });
  const liveStatus = await page.locator('#cinemaTVStatus').textContent();
  const liveVideo = await page.locator('#cinemaTVVideo').evaluate(v => ({
    readyState: v.readyState,
    currentTime: v.currentTime,
    error: v.error?.message || null
  }));
  assert.ok(liveVideo.readyState >= 2 && liveVideo.currentTime > 0,
    `France 24 HLS did not start: ${liveStatus}; video=${JSON.stringify(liveVideo)}`);

  assert.deepEqual(pageErrors, [], `browser page errors: ${pageErrors.join(' | ')}`);
  console.log(JSON.stringify({ filmCards, moviePlayback, liveStatus, liveVideo, pageErrors }, null, 2));
} finally {
  await browser.close();
}
