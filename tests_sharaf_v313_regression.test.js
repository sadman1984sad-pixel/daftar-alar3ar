'use strict';
const fs=require('node:fs');
const js=fs.readFileSync('sharaf-cinema-v3.js','utf8');
const css=fs.readFileSync('sharaf-cinema-v3.css','utf8');
const html=fs.readFileSync('index.html','utf8');
const sw=fs.readFileSync('service-worker.js','utf8');
if(!/function play\(x(?:,preferredIndex=0)?\)/.test(js)) throw Error('Cinema v3 play signature is missing');
for(const token of ['sharafCinemaV4','v3-cinemeta.strem.io','function validMeta(x)','function renderDetails(x)','renderGenreButtons','shcGenreBar','Hls','shaka','mpegts','archiveVariants','SHARAF CINEMA']) if(!js.includes(token)) throw Error('Cinema v3 missing '+token);
for(const token of ['.shc-hero','.shc-detail','.shc-player','.shc-card']) if(!css.includes(token)) throw Error('Cinema v3 stylesheet missing '+token);
if(!html.includes('sharaf-cinema-v3.js?v=15')||!html.includes('sharaf-cinema-v3.css?v=10')) throw Error('Cinema v3 assets are not mounted');
if(!html.includes('sharaf-cinema-m3u.js?v=5')||!html.includes('sharaf-cinema-m3u.css?v=4')) throw Error('Cinema M3U assets are not mounted');
if(!sw.includes('sharaf-platform-v452-cinema-playback-session-guards')) throw Error('Cinema Arabic/player cache key is missing');
if(/sharaf-cinema-(global-v1|v2)\.(js|css)/.test(html+sw)) throw Error('Legacy cinema asset is still linked');
if(!js.includes('fallbackNode')||!js.includes('img.onerror')) throw Error('Poster fallback is missing');
if(!css.includes('.shc-poster-frame .shc-poster-placeholder')) throw Error('Cinema cards must never have an empty poster while artwork is loading');
if(js.includes('clearTimer();if(!img.isConnected)return;')) throw Error('Poster requests must start while cards are being assembled off-DOM');

const cinemaCardSource=js.match(/function card\(x,translateTitle=false\)\{[\s\S]*?\n\}/)?.[0]||'';
if(!cinemaCardSource.includes("$('article','shc-card')")||!cinemaCardSource.includes('shc-card-play-action')||!cinemaCardSource.includes("'▶ تشغيل داخل سينما شرف'")||!cinemaCardSource.includes('play(x,0)')||!cinemaCardSource.includes('event.stopPropagation()')||!cinemaCardSource.includes('shc-card-details')||!cinemaCardSource.includes('detailButton.onclick=()=>details(x)')) throw Error('Every playable M3U card must show a direct in-flow play button and a separate details button');
for(const token of ['.shc-card-play-action','display:flex!important','visibility:visible!important','.shc-card-details']) if(!css.includes(token)) throw Error('Cinema card play action style missing '+token);

if(!js.includes('/__ia_thumb.jpg')||!js.includes("img.referrerPolicy='no-referrer'")||!js.includes("img.loading='eager'")||!js.includes('5000')||!js.includes('shc-poster-frame')||!js.includes('shc-poster-placeholder')) throw Error('Cinema Archive thumbnail fallback and bounded image loading are missing');
if(!js.includes('بقي المصدر عند 0:00')||!js.includes('armProgressWatch')) throw Error('Cinema must recover from a stalled 0:00 stream and retry alternate sources');
for(const token of ['shcPlaybackRate','shcVolume','shcBrightness','shc-extra-controls','نافذة عائمة','لقطة شاشة']) if(!js.includes(token)) throw Error('Cinema player control missing '+token);
if(!js.includes('api.mymemory.translated.net/get')||!js.includes('findCinemetaMetadata')||!js.includes('imageCandidates')) throw Error('Arabic titles, M3U metadata enrichment and alternate poster loading are missing');
if(!js.includes('metaLookupTried')||!js.includes('findCinemetaMetadata(x).then(meta=>')) throw Error('Failed M3U posters must try matching metadata artwork before using a placeholder');
if(!js.includes('function suitablePoster(img)')||!js.includes('ratio>=0.7&&ratio<=2.2')) throw Error('Landscape Archive preview images must not be accepted as movie posters');
if(!js.includes('sourceTitle.replace(/\\s*[\\[(](?:18|19|20)\\d{2}[\\])]\\s*$/')||!js.includes('sameReleaseYear(sourceTitle,m.year)')||!js.includes("+requestedYear")) throw Error('Bracketed release years must be stripped and kept separate for accurate Cinemeta poster metadata matching');
if(!js.includes('const armZeroStart=token=>')||!js.includes('v.onplay=()=>{if(isActiveAttempt(token))armZeroStart(token)}')) throw Error('Cinema must retry a source when playback remains at 0:00 after a user play action');
if(!js.includes('const session=state.playbackSession')||!js.includes('state.cancelPlayback=clearTimers')||!js.includes('const isActiveAttempt=token=>isCurrent(token)&&activeSourceMatches()')||!js.includes('safeUrl(v.currentSrc)===expectedSource')) throw Error('Cinema must isolate playback sessions and reject stale media events from previous sources');
if(!js.includes('app.append(top,search,hero,tabs,genreBar,st,spotlight,player,main,footer)')) throw Error('Cinema category navigation must appear before detail and playback content');
if(!css.includes('grid-template-columns:82px minmax(0,1fr) 82px')) throw Error('Cinema mobile pager buttons must have fixed readable widths');

if(html.includes('sharaf-cinema-live.js')) throw Error('Cinema must use one VOD player; live channels belong to Television');
if(!js.includes('m3u8')||!js.includes('mpegts')||!js.includes('shaka')||!js.includes('الفيديو يعمل الآن داخل سينما شرف')||!js.includes('تعذر فك ترميز الفيديو')) throw Error('Android MP4-first playback or in-player media diagnostics are missing');
if(!js.includes('function playbackRank(item)')||!js.includes('sampleVerified:!!v.sampleVerified')||!js.includes('.sort((a,b)=>playbackRank(a)-playbackRank(b))')) throw Error('Cinema must prioritise previously verified sources, then MP4, before less compatible video formats');
if(!js.includes('window.SharafCinemaPlayM3U=')||!js.includes('state.nodes.player.scrollIntoView')) throw Error('M3U selections must use the single main Cinema player and scroll directly to it');
if(!js.includes("'أفلام من ملفات M3U فقط'")) throw Error('Home catalogue must be limited to M3U titles');

const m3uRefresh=fs.readFileSync('scripts/refresh-cinema-m3u.mjs','utf8');
if(!m3uRefresh.includes('https://theitguyglobal.github.io/legalFreeIPTVplaylist/movies.m3u')) throw Error('Cinema VOD source must use the transferred Legal Free IPTV publisher URL');
if(!m3uRefresh.includes('imdb_id:meta.imdbId||')||!m3uRefresh.includes('poster:meta.logo||')) throw Error('M3U movie artwork and IMDb metadata must be retained in the refreshed catalogue');
const m3uJs=fs.readFileSync('sharaf-cinema-m3u.js','utf8');
if(m3uJs.includes('shcM3UPlayer')||m3uJs.includes('shcM3UVideo')||m3uJs.includes('shc-m3u-player')) throw Error('Duplicate M3U video player must not be present');
if(!m3uJs.includes('window.SharafCinemaPlayM3U')) throw Error('M3U catalogue must delegate playback to the main Cinema player');
if(!m3uJs.includes("'2020-2026'")||!m3uJs.includes("'2010-2019'")||!m3uJs.includes("'2000-2009'")||!m3uJs.includes("'classic'")||!m3uJs.includes("'unknown'")) throw Error('Agreed release-year groups are missing');


if(!js.includes('أفلام من ملفات M3U فقط')||!js.includes('state.all=[]')||!js.includes('function itemId(x)')||js.includes('أفلام حديثة خارج M3U')) throw Error('Cinema must display only M3U items, with no non-M3U discovery section');
if(js.includes('watch.plex.tv/search')||js.includes('tubitv.com/search')||js.includes('pluto.tv/search')) throw Error('Misleading generic provider search buttons remain');
if(!js.includes('async function attach(')) throw Error('Cinema source attachment flow is missing');

if(!js.includes("['series','مسلسلات M3U']")||!js.includes("['movies','أفلام M3U']")) throw Error('M3U movies and series must be separate tabs');
if(js.includes("['recent','أفلام حديثة خارج M3U']")) throw Error('Non-M3U recent discovery tab must stay removed');
if(!js.includes('shc-library-pager')||!js.includes('shown.slice(first,first+10)')) throw Error('Cinema library must paginate 10 titles per page');
if(!js.includes('2020–2026')||!js.includes('2010–2019')||!js.includes('2000–2009')||!js.includes('كلاسيكيات قبل 2000')) throw Error('Cinema year group navigation is missing');
if(!js.includes('renderGenreButtons();renderCollection()')||js.includes('state.nodes.genreBar.replaceChildren();const isSeries=')) throw Error('Cinema genre filters must remain visible after tab selection and filtering');
if(!js.includes("function showTab(tab){if(tab==='home'){home();return}" )||!js.includes('direct.forEach(x=>directGrid.append(card(x,true)))')) throw Error('Cinema home and Arabic search-result navigation must remain functional');
if(!js.includes("function home(){state.tab='home';")||!js.includes("b.dataset.tab==='movies'")) throw Error('Cinema home-back and category-active navigation must remain aligned');
if(!m3uJs.includes('main Cinema V3 interface owns all M3U browsing')) throw Error('Duplicate M3U catalogue panel must remain disabled');
console.log('Sharaf Cinema v3 structural checks passed');
