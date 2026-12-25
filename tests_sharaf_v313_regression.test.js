'use strict';
const fs = require('node:fs');
const html = fs.readFileSync('index.html','utf8');
const sw = fs.readFileSync('service-worker.js','utf8');
const loader = fs.readFileSync('sharaf-section-loader-v250.js','utf8');
const tv = fs.readFileSync('sharaf-tv-dramalive-v233.js','utf8');
const mobileCss = fs.readFileSync('sharaf-mobile-webview-repair-v1.css','utf8');
const playlist = fs.readFileSync('sharaf-tv-verified.m3u','utf8');
const version = fs.readFileSync('VERSION.txt','utf8').trim();

if (!/^\d+$/.test(version) || !html.includes('name="application-version" content="'+version+'"')) {
  throw new Error('Platform version metadata does not match VERSION.txt');
}
const televisionSections = html.match(/<section\b(?=[^>]*\bid=["']television["'])/gi) || [];
if (televisionSections.length !== 1) throw new Error('Sharaf TV section must exist exactly once');
if (!/\bid=["']products["']/.test(html)) throw new Error('Products section is missing');
if (/\bid=["']cinema["']|sharaf-cinema-(?:v3|m3u|live)\.(?:js|css)/i.test(html)) {
  throw new Error('Standalone Cinema must remain outside Sharaf Platform');
}
if (/\.\/sharaf-cinema-|cinema\/(?:m3u-catalog|live-movie-channels)/i.test(sw)) {
  throw new Error('Service worker must not cache standalone Cinema assets');
}
if (!html.includes('sharaf-mobile-webview-repair-v1.css') ||
    !mobileCss.includes('#products.panel') ||
    !mobileCss.includes('#products .tablewrap')) {
  throw new Error('Products mobile scrolling repair is not mounted');
}
if (!html.includes('reverseWholesaleMode') ||
    !html.includes('wholesaleFromRetail') ||
    !html.includes('currentCostSyp=ex>0&&purchaseUsd>0')) {
  throw new Error('Reverse wholesale and offline price fallback must remain available');
}
if (!html.includes('photon.komoot.io') || !html.includes('routing.openstreetmap.de')) {
  throw new Error('Sharaf Map geocoding/routing integration is missing');
}
if (!tv.includes('data-channel-card') ||
    !tv.includes('channelCard.dataset.channelCard') ||
    !tv.includes('playChannel(c)')) {
  throw new Error('TV channel cards must retain tap-to-play behaviour');
}
if (!loader.includes('sharaf-tv-dramalive-v233.js') ||
    !loader.includes('sharaf-tv-reference-v395.js')) {
  throw new Error('Sharaf TV modules are not registered in the section loader');
}
if (!sw.includes('sharaf-platform-v441-tv-catalogue-refresh') ||
    !sw.includes('./sharaf-tv-verified.m3u')) {
  throw new Error('Service worker cache/precache is not aligned with the refreshed TV catalogue');
}
const lines = playlist.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
if (lines[0] !== '#EXTM3U') throw new Error('TV M3U playlist header is missing');
const extinf = lines.filter(x=>x.startsWith('#EXTINF:')).length;
const urls = lines.filter(x=>/^https?:\/\//i.test(x)).length;
for (let i=0;i<lines.length;i++) {
  if (/^https?:\/\//i.test(lines[i])) {
    let j=i-1;
    while (j>=0 && !lines[j]) j--;
    if (j<0 || !lines[j].startsWith('#EXTINF:')) {
      throw new Error('TV playlist has a URL without matching EXTINF metadata at line '+(i+1));
    }
  }
}
if (extinf < 500 || extinf !== urls) {
  throw new Error('TV playlist entry mismatch: EXTINF='+extinf+', URLs='+urls);
}
console.log('Sharaf Platform checks passed: TV, Products, Map, pricing, offline cache, and '+extinf+' TV playlist entries.');
