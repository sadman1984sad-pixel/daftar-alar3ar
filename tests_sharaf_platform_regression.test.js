'use strict';
const fs = require('node:fs');
const html = fs.readFileSync('index.html', 'utf8');
const sw = fs.readFileSync('service-worker.js', 'utf8');
const version = fs.readFileSync('VERSION.txt', 'utf8').trim();
const mobileCss = fs.readFileSync('sharaf-mobile-webview-repair-v1.css', 'utf8');

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

assert(/<html\\s+lang=["']ar["']\\s+dir=["']rtl["']/.test(html), 'Arabic RTL document metadata is missing');
assert(html.includes('rel="manifest"'), 'PWA manifest is not linked');
assert(/^\\d+$/.test(version), 'VERSION.txt must contain a numeric app version');
assert(html.includes(`name="application-version" content="${version}"`), 'HTML version must match VERSION.txt');

for (const id of ['home', 'products', 'television', 'sharafTelevisionMount', 'sharafWorldApp', 'swMap']) {
  assert(html.includes(`id="${id}"`), 'Required platform area is missing: ' + id);
}
for (const id of ['purchaseSyp', 'profitPercent', 'reverseWholesaleMode', 'sellSypPreview']) {
  assert(html.includes(`id="${id}"`), 'Price-management control is missing: ' + id);
}

assert(html.includes('id="sideMenu"') && html.includes('id="sideMenuToggle"'), 'Platform side menu is incomplete');
assert(html.includes('data-nav-menu="true"') && html.includes('class="bottom-nav'), 'Platform navigation controls are missing');
assert(html.includes('sharaf-section-loader-v250.js?v=398'), 'Platform section loader is not linked');
assert(html.includes('sharaf-panel-isolation-v402.js?v=402'), 'Root-panel isolation module is not linked');
assert(html.includes('sharaf-v397-fixes.js?v=397'), 'Current platform layout fixes are not linked');
assert(html.includes('sharaf-mobile-webview-repair-v1.css?v=2'), 'Mobile WebView repair stylesheet is not linked');
assert(mobileCss.includes('#products.panel') && mobileCss.includes('overscroll-behavior-y:auto!important'), 'Materials page vertical scrolling repair is missing');

assert(html.includes('photon.komoot.io/api/'), 'World-map geocoding service is not configured');
assert(html.includes('routing.openstreetmap.de'), 'World-map route service is not configured');
assert((html.match(/<section id="television"/g) || []).length === 1, 'Television section must exist exactly once');

assert(!/<section\\b[^>]*id=["']cinema["']/i.test(html), 'Independent Cinema section must not be embedded in the Sharaf Platform');
assert(!/sharaf-cinema-(?:v3|m3u)\\.(?:js|css)/i.test(html), 'Independent Cinema player assets must not be loaded by the platform');
const coreStart = sw.indexOf('const CORE = [');
const coreEnd = sw.indexOf('];', coreStart);
assert(coreStart >= 0 && coreEnd > coreStart, 'Service worker CORE asset list is missing');
const core = sw.slice(coreStart, coreEnd);
assert(!/sharaf-cinema-(?:v3|m3u)\\.(?:js|css)/i.test(core), 'Service worker must not precache independent Cinema player assets');

console.log('Sharaf Platform regression checks passed: PWA, navigation, pricing, TV, map, mobile scroll and repository separation.');
