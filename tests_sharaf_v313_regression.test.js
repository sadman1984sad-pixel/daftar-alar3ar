'use strict';
const fs=require('node:fs');
const js=fs.readFileSync('sharaf-cinema-v3.js','utf8');
const css=fs.readFileSync('sharaf-cinema-v3.css','utf8');
const html=fs.readFileSync('index.html','utf8');
const sw=fs.readFileSync('service-worker.js','utf8');
if(!/function play\(x(?:,preferredIndex=0)?\)/.test(js)) throw Error('Cinema v3 play signature is missing');
for(const token of ['sharafCinemaV4','v3-cinemeta.strem.io','function validMeta(x)','function renderDetails(x)','renderGenreButtons','shcGenreBar','Hls','shaka','mpegts','archiveVariants','SHARAF CINEMA']) if(!js.includes(token)) throw Error('Cinema v3 missing '+token);
for(const token of ['.shc-hero','.shc-detail','.shc-player','.shc-card']) if(!css.includes(token)) throw Error('Cinema v3 stylesheet missing '+token);
if(!html.includes('sharaf-cinema-v3.js?v=9')||!html.includes('sharaf-cinema-v3.css?v=6')) throw Error('Cinema v3 assets are not mounted');
if(!html.includes('sharaf-cinema-m3u.js?v=5')||!html.includes('sharaf-cinema-m3u.css?v=4')) throw Error('Cinema M3U assets are not mounted');
if(!sw.includes('sharaf-platform-v447-cinema-arabic-player')) throw Error('Cinema Arabic/player cache key is missing');
if(/sharaf-cinema-(global-v1|v2)\.(js|css)/.test(html+sw)) throw Error('Legacy cinema asset is still linked');
if(!js.includes('fallbackNode')||!js.includes('img.onerror')) throw Error('Poster fallback is missing');
if(!js.includes('api.mymemory.translated.net/get')||!js.includes('findCinemetaMetadata')||!js.includes('imageCandidates')) throw Error('Arabic titles, M3U metadata enrichment and alternate poster loading are missing');
if(html.includes('sharaf-cinema-live.js')) throw Error('Cinema must use one VOD player; live channels belong to Television');
if(!js.includes('m3u8')||!js.includes('mpegts')||!js.includes('shaka')||!js.includes('الفيديو يعمل الآن داخل سينما شرف')||!js.includes('تعذر فك ترميز الفيديو')) throw Error('Android MP4-first playback or in-player media diagnostics are missing');
if(!js.includes('window.SharafCinemaPlayM3U=')||!js.includes('state.nodes.player.scrollIntoView')) throw Error('M3U selections must use the single main Cinema player and scroll directly to it');
if(!js.includes("['recent','أفلام حديثة خارج M3U']")) throw Error('Separate recent non-M3U tab is missing');
if(!js.includes("'أفلام من ملفات M3U فقط'")) throw Error('Home catalogue must be limited to M3U titles');
if(!js.includes('y>=2020&&y<=2026&&!m3uNameKey.has(key)')) throw Error('Recent metadata-only tab must exclude M3U titles and only show recent years');
if(!js.includes("const archive=[];")) throw Error('Non-M3U archive sources must not enter the M3U playable catalogue');

const m3uJs=fs.readFileSync('sharaf-cinema-m3u.js','utf8');
if(m3uJs.includes('shcM3UPlayer')||m3uJs.includes('shcM3UVideo')||m3uJs.includes('shc-m3u-player')) throw Error('Duplicate M3U video player must not be present');
if(!m3uJs.includes('window.SharafCinemaPlayM3U')) throw Error('M3U catalogue must delegate playback to the main Cinema player');
if(!m3uJs.includes("'2020-2026'")||!m3uJs.includes("'2010-2019'")||!m3uJs.includes("'2000-2009'")||!m3uJs.includes("'classic'")||!m3uJs.includes("'unknown'")) throw Error('Agreed release-year groups are missing');


if(!js.includes('أفلام من ملفات M3U فقط')||!js.includes('دليل معلوماتي فقط')||!js.includes('function itemId(x)')) throw Error('M3U-only playable library and separate metadata-only titles are missing');
if(js.includes('watch.plex.tv/search')||js.includes('tubitv.com/search')||js.includes('pluto.tv/search')) throw Error('Misleading generic provider search buttons remain');
if(!js.includes('async function attach(')) throw Error('Cinema source attachment flow is missing');

if(!js.includes("['series','مسلسلات M3U']")||!js.includes("['movies','أفلام M3U']")) throw Error('M3U movies and series must be separate tabs');
if(!js.includes("['recent','أفلام حديثة خارج M3U']")) throw Error('Recent non-M3U titles tab is missing');
if(!js.includes('shc-library-pager')||!js.includes('shown.slice(first,first+10)')) throw Error('Cinema library must paginate 10 titles per page');
if(!js.includes('2020–2026')||!js.includes('2010–2019')||!js.includes('2000–2009')||!js.includes('كلاسيكيات قبل 2000')) throw Error('Cinema year group navigation is missing');
if(!m3uJs.includes('main Cinema V3 interface owns all M3U browsing')) throw Error('Duplicate M3U catalogue panel must remain disabled');
console.log('Sharaf Cinema v3 structural checks passed');
