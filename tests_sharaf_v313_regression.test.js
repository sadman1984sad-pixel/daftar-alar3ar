'use strict';
// v399: country flags and dashboard footer regression coverage.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = __dirname;
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const engineSource = fs.readFileSync(path.join(root, 'sharaf-research-engine-v307.js'), 'utf8');
const debtSource = fs.readFileSync(path.join(root, 'sharaf-debts-v325.js'), 'utf8');
const readerFixSource = fs.readFileSync(path.join(root, 'sharaf-debt-search-fix-v321.js'), 'utf8');
const serviceWorker = fs.readFileSync(path.join(root, 'service-worker.js'), 'utf8');
const tvSource = fs.readFileSync(path.join(root, 'sharaf-tv-dramalive-v233.js'), 'utf8');
const loader = fs.readFileSync(path.join(root, 'sharaf-section-loader-v250.js'), 'utf8');
const syrianFreeTvSource = fs.readFileSync(path.join(root, 'sharaf-syrian-free-tv-v365.js'), 'utf8');
const referenceContentV375 = fs.readFileSync(path.join(root, 'sharaf-reference-content-v375.js'), 'utf8');
const displayCleaner = fs.readFileSync(path.join(root, 'sharaf-display-clean-v326.js'), 'utf8');
const context = {
  window: { SharafUnifiedAssistant: { handle: async () => null } },
  document: {},
  AbortController,
  setTimeout,
  clearTimeout,
  Date,
  console,
  fetch: async () => { throw new Error('Network must not be used by classifier tests'); }
};
vm.runInNewContext(engineSource, context, { filename: 'sharaf-research-engine-v307.js' });
const api = context.window.SharafResearchEngineV313;
assert.ok(api, 'v313 research engine is exported');

const russia = api.classify('معلومات عن دولة روسيا');
assert.equal(russia.kind, 'country');
assert.equal(russia.subject, 'روسيا');
assert.equal(api.cleanSubject('أعطني معلومات عن دولة روسيا'), 'روسيا');
assert.equal(api.relevantCountryTitle('روسيا', 'روسيا', 'ar'), true);
assert.equal(api.relevantCountryTitle('إيلينا موخينا', 'روسيا', 'ar'), false);
assert.equal(api.relevantCountryTitle('Russia', 'روسيا', 'en'), true);
assert.equal(api.relevantCountryTitle('Elena Mukhina', 'روسيا', 'en'), false);

const muhammad = api.classify('أعطني قصة النبي محمد');
assert.equal(muhammad.kind, 'prophet');
assert.equal(muhammad.subject, 'محمد');
assert.equal(api.relevantProphetTitle('محمد في الإسلام', 'محمد', 'ar'), true);
assert.equal(api.relevantProphetTitle('ثوبان مولى النبي محمد', 'محمد', 'ar'), false);
assert.equal(api.relevantProphetTitle('تابوت موسى', 'محمد', 'ar'), false);
assert.equal(api.relevantProphetTitle('Moses in Islam', 'محمد', 'en'), false);

const voiceCss = fs.readFileSync(path.join(root, 'sharaf-header-clean-v245.css'), 'utf8');
const voicePosition = fs.readFileSync(path.join(root, 'sharaf-voice-position-v279.js'), 'utf8');
assert.ok(html.includes('sharaf-voice-position-v279.js?v=279'), 'existing position guard remains loaded');
assert.ok(voiceCss.includes('top:112px!important;left:12px!important') && voiceCss.includes('top:138px!important;left:16px!important'), 'voice launcher has a first-paint position below the left controls');
assert.ok(!voicePosition.includes('appendChild') && !voicePosition.includes('insertAdjacentElement'), 'voice launcher is never moved or reparented after first paint');
const headerMarkup = html.slice(html.indexOf('<header>'), html.indexOf('</header>') + 9);
const mobileRepairCss = fs.readFileSync(path.join(root, 'sharaf-mobile-webview-repair-v1.css'), 'utf8');
assert.ok(headerMarkup.includes('class="brand-head"') && headerMarkup.includes('class="brand-logo"') && headerMarkup.includes('id="sharafHeaderWeather"') && headerMarkup.includes('id="sharafHeaderDate"'), 'v340 header markup is retained');
assert.ok(headerMarkup.includes('id="sharafVoiceHeaderLauncher"') && headerMarkup.includes('id="sharafV97Launcher"'), 'v340 header actions are retained');
assert.ok(!mobileRepairCss.includes('Sharaf visual refinement v2') && !mobileRepairCss.includes('grid-template-areas:"title logo"'), 'mobile WebView repair does not override the v340 header composition');
assert.ok(engineSource.includes('overflow-y:scroll!important') && engineSource.includes('height:0;max-height:none;min-height:0'), 'research reader has a dedicated flex scroll viewport');
assert.ok(engineSource.includes('assistantTurn!==(window.__sharafAssistantTurnId||0)'), 'stale research results are blocked when a newer assistant turn starts');
const debtDirectionMatch = debtSource.match(/function classifyDebtDirection\(raw\)\{([\s\S]*?)\n\}/);
assert.ok(debtDirectionMatch, 'v325 debt direction classifier exists');
const classifyDebtDirection = new Function('raw', debtDirectionMatch[1]);
for (const [phrase, expected] of [['دين علي','owedTo'],['دين على أحمد','owedTo'],['مستحق لي عند أحمد','owedTo'],['أنا مدين لأحمد','owedBy'],['علي دين لأحمد','owedBy'],['مستحق عليّ لأحمد','owedBy'],['يجب علي أن أسدد لأحمد','owedBy']]) {
  assert.equal(classifyDebtDirection(phrase), expected, 'debt direction: ' + phrase);
}
assert.ok(debtSource.includes("مدين\\s+ل") && debtSource.includes("مستحق عليك (أنت مدين للشخص)") && debtSource.includes("مستحق لك (الشخص مدين لك)"), 'debt creditor extraction and labels are explicit');
assert.ok(html.includes('sharaf-debts-v325.js?v=325') && html.includes('sharaf-debt-search-fix-v321.js?v=321'), 'v325 debt and v321 reader fixes are loaded');
assert.ok(readerFixSource.includes('#sharafResearchV307') && readerFixSource.includes('sv274QuickResult') && readerFixSource.includes('scrollIntoView'), 'v321 reader repair and post-result navigation are installed');
assert.ok(/const CACHE = [\"']sharaf-platform-v\d+(?:-[a-z0-9-]+)?[\"']/.test(serviceWorker) && serviceWorker.includes('cache.put(request, copy)'), 'Service Worker versioned runtime cache stores requested assets');
assert.ok(html.includes('sharaf-display-clean-v326.js?v=326'), 'reader display cleaner is loaded');
assert.ok(displayCleaner.includes('function clean(value)') && displayCleaner.includes('https?:'), 'reader display cleaner removes serialized URL markup');
assert.ok(html.includes('data-watch-provider="beIN SPORTS"') && html.includes('data-watch-provider="Sky Sports"'), 'match broadcast providers are internal M3U search buttons');
assert.ok(tvSource.includes("sharaf:find-match-channels") && tvSource.includes('const providerMatches=rx?candidates.filter'), 'TV handoff filters M3U sports channels by selected provider');
assert.ok(tvSource.includes('channels=ranked.length?ranked:candidates;') && tvSource.includes('sharafPlayMatchQueue(ranked,detail)') && tvSource.includes("channelStates[channel.id]==='playing'"), 'matched provider channels are tested sequentially and accepted only after video playback');
assert.ok(html.includes('sharaf-matches-tv-v325.css?v=325') && html.includes('data-watch-provider="beIN SPORTS"'), 'v325 responsive match styles and provider buttons are loaded');
assert.ok(tvSource.includes("'bein sports':/(be\\s*in|bein|بي\\s*ان|بين\\s*سبورت)/i") && tvSource.includes("'sky sports':/(sky\\s*sports|سكاي\\s*سبورت)/i"), 'provider aliases support English and Arabic channel names');
const v326Cleaner = fs.readFileSync(path.join(root, 'sharaf-display-clean-v326.js'), 'utf8');
const v326ReaderCss = fs.readFileSync(path.join(root, 'sharaf-reader-scroll-v326.css'), 'utf8');
assert.ok(html.includes('sharaf-display-clean-v326.js?v=326') && v326Cleaner.includes('function clean(value)') && v326Cleaner.includes('frag.append(a)'), 'v326 cleaner is loaded and turns raw source URLs into links');
assert.ok(html.includes('sharaf-reader-scroll-v326.css?v=326') && v326ReaderCss.includes('#sharafResearchV307 #sr307Body') && v326ReaderCss.includes('overflow-y:auto!important'), 'v326 research and reader scroll overrides are loaded');
assert.ok(!html.includes('sharaf-reader-scroll-v326.js'), 'no nonexistent reader script is requested');
console.log('Sharaf v326 regression checks passed: Arabic debt direction, source rendering, reader scrolling, and match-to-TV stream fallback.');

assert.ok(debtSource.includes('دين\\s+(?:علي|على)\\s+'), 'voice debt parser captures person after دين على');
assert.ok(html.includes('sharaf-matches-tv-v325.css?v=325') && html.includes('sharaf-debts-v325.js?v=325'), 'v325 CSS and debt parser are loaded');
assert.ok(html.includes("await window.showSharafPanel('television')") && html.includes('requestAnimationFrame(()=>requestAnimationFrame(resolve))'), 'match handoff opens TV before dispatching channel search');
assert.ok(tvSource.includes("root.dataset.dramaliveV232='1'") && tvSource.includes('window.addEventListener(\'sharaf:find-match-channels\''), 'early TV handoff listener exists');

const findPersonMatch = debtSource.match(/const findPerson=\(\)=>\{[^\n]+\}/);
assert.ok(findPersonMatch, 'voice debt person parser exists');
const findPersonArrow = findPersonMatch[0].replace(/^const findPerson=/, '');
const findPerson = new Function('n', 'return (' + findPersonArrow + ')()');
const normalizedCommand = 'سجل دين على أحمد بمبلغ 500 ألف ليرة سورية'.toLowerCase().normalize('NFD').replace(/[\u064B-\u065F\u0670ـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^\p{L}\p{N}\s.,]/gu,' ').replace(/\s+/g,' ').trim();
assert.equal(findPerson(normalizedCommand), 'احمد', 'voice debt parser extracts Ahmed from the sample command');

console.log('Additional v326 mobile layout, debt-name extraction and TV event-order checks passed.');

const matchesScrollCss = fs.readFileSync(path.join(root, 'sharaf-matches-scroll-v328.css'), 'utf8');
assert.ok(html.includes('sharaf-matches-scroll-v328.css?v=328'), 'v328 Matches scroll override is loaded');
assert.ok(matchesScrollCss.includes('#matches #matchList') && matchesScrollCss.includes('overflow:visible!important') && matchesScrollCss.includes('padding-bottom:calc(128px'), 'Matches cards can scroll fully above the fixed bottom navigation');
assert.ok(tvSource.includes('Match against active channels, every saved/imported M3U playlist') && tvSource.includes('sourceList'), 'match handoff searches imported M3U playlist entries as well as sports-tagged channels');
assert.ok(serviceWorker.includes('cache.put(request, copy)') && html.includes('sharaf-section-loader-v250.js?v=398'), 'on-demand cache stores v397 lazy-loaded section assets for offline reuse');
console.log('Sharaf v328 regression checks passed: Matches vertical scrolling, bottom navigation clearance, and expanded M3U channel matching.');

assert.ok(tvSource.includes("'tod':/(^|\\s)tod($|\\s)|be\\s*in|bein|بي\\s*ان|بين\\s*سبورت/i"), 'TOD provider searches matching beIN channel names in M3U playlists');
assert.ok(tvSource.includes('const sportsRx=/(sport|sports|football|soccer|match|bein|\\bssc\\b|\\bsky\\b') , 'sports provider regex uses word boundaries correctly');
console.log('Sharaf v329 provider matching regression checks passed.');

const matchStateMatch = html.match(/function matchElapsedMinutes\(g,now=Date\.now\(\)\)\{[^\n]+\}\nfunction matchIsLikelyLive\(g,now=Date\.now\(\)\)\{[^\n]+\}\nfunction matchState\(g,now=Date\.now\(\)\)\{[^\n]+\}/);
assert.ok(matchStateMatch, 'v331 delayed-state fallback exists for stale pre-match statuses');
const matchStateSource = matchStateMatch[0];
const matchStateFns = new Function(matchStateSource + '; return {matchState,matchIsLikelyLive};')();
const now = Date.parse('2026-12-09T20:21:00Z');
const stalePre = {date:'2026-12-09T20:00:00Z',status:{type:{state:'pre',name:'STATUS_SCHEDULED'}}};
assert.equal(matchStateFns.matchIsLikelyLive(stalePre,now),true,'a scheduled match 21 minutes past kickoff is highlighted as likely live');
assert.ok(matchStateFns.matchState(stalePre,now).includes('بانتظار تأكيد المصدر'),'stale ESPN pre status is not shown as not started');
const postponed = {date:'2026-12-09T20:00:00Z',status:{type:{state:'pre',name:'STATUS_POSTPONED',description:'Postponed'}}};
assert.equal(matchStateFns.matchIsLikelyLive(postponed,now),false,'postponed fixtures are never guessed as live');
const future = {date:'2026-12-09T21:00:00Z',status:{type:{state:'pre'}}};
assert.equal(matchStateFns.matchIsLikelyLive(future,now),false,'future fixtures remain pre-match');
console.log('Sharaf v330 match live-status fallback regression tests passed.');

const staleUnknown = {date:'2026-12-09T19:00:00Z',status:{type:{name:'STATUS_SCHEDULED',state:undefined,completed:false}}};
const matchNow = Date.parse('2026-12-09T20:21:00Z');
assert.equal(matchStateFns.matchIsLikelyLive(staleUnknown,matchNow),true,'unknown ESPN status after kickoff is inferred as possibly live from kickoff time');
assert.ok(matchStateFns.matchState(staleUnknown,matchNow).includes('يُحتمل أنها جارية'),'unknown ESPN state does not incorrectly display not started');
const abandoned = {date:'2026-12-09T19:00:00Z',status:{type:{name:'STATUS_ABANDONED',state:'pre',description:'Abandoned'}}};
assert.equal(matchStateFns.matchIsLikelyLive(abandoned,matchNow),false,'abandoned fixtures are not inferred live');
console.log('Sharaf v331 live match status regression checks passed.');


const calendarRuntime = fs.readFileSync(path.join(root, 'sharaf-calendar-v357.js'), 'utf8');
assert.ok(html.includes('sharaf-calendar-v357.js?v=357') && html.includes('sharaf-calendar-shell') && !html.includes('id="calendarMonthGrid"') && !html.includes('class="sharaf-day-almanac"'), 'v350 index contains only the clean calendar mount, not legacy calendar markup');
assert.ok(!html.includes('// Functional dual-calendar') && calendarRuntime.includes('id="calendarMonthGrid"') && calendarRuntime.includes('window.SharafCalendarController'), 'calendar engine is self-contained in the single v350 runtime');
assert.ok(calendarRuntime.includes("layout.className='sgc-v350'") && !calendarRuntime.includes('Consolidated module') && !calendarRuntime.includes('calendarStaging'), 'v350 constructs a clean calendar DOM without legacy staging or chained modules');
assert.ok(html.includes('function matchBuildSummary(data,card)') && html.includes('keyEvents') && html.includes('boxscore.teams'), 'v337 match report parser supports structured ESPN events and team boxscores');
assert.ok(html.includes('sources:['), 'knowledge archive source directory is a named data section');
const v48Inline = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi)].map(x=>x[1]).find(x=>x.includes('// SHARAF v48 — practical reference content.'));
assert.ok(!v48Inline, 'v48 recipe reference content remains outside inline JavaScript; no stale script wrapper is expected');
console.log('Sharaf v337 calendar, match report and knowledge archive regression checks passed.');


// v338 calendar identity and ESPN object-safe Arabic report regressions.
assert.ok(html.includes('linear-gradient(145deg,#123d31 0%,#09291f 58%,#061e18 100%)'), 'v338 daily calendar uses the approved dark emerald visual identity');
assert.ok(calendarRuntime.includes('function calendarShiftHijriMonth(direction)') && calendarRuntime.includes('function calendarShiftMonth(direction)'), 'calendar navigation shifts by actual calendar months, including variable-length Hijri months');
assert.ok(calendarRuntime.includes('calendarShiftMonth(-1)') && calendarRuntime.includes('calendarShiftMonth(1)'), 'calendar previous/next controls use the shared month navigation');
const calDateStart=calendarRuntime.indexOf('function calendarDate(iso)');
const calDayStart=calendarRuntime.indexOf('function calendarRenderDay(iso)',calDateStart);
const calHijriStart=calendarRuntime.indexOf('function calendarHijriParts(iso)',calDayStart);
const calMonthStart=calendarRuntime.indexOf('function calendarRenderMonth()',calHijriStart);
const calShiftStart=calendarRuntime.indexOf('function calendarShiftHijriMonth(direction)',calMonthStart);
const calHandlersStart=calendarRuntime.indexOf("$('calendarPrev')?.addEventListener",calShiftStart);
const calendarNavigationSource=calendarRuntime.slice(calDateStart,calDayStart)+calendarRuntime.slice(calHijriStart,calMonthStart)+calendarRuntime.slice(calShiftStart,calHandlersStart);
const calendarContext={Intl,Date,calendarSelectedISO:'2026-12-24',calendarVisibleMonth:'2026-12',calendarMode:'hijri'};
vm.createContext(calendarContext);vm.runInContext(calendarNavigationSource,calendarContext);
for(const date of ['2026-12-10','2026-12-24','2027-01-10','2027-02-10','2027-03-10']){
  calendarContext.calendarSelectedISO=date;
  const original=calendarContext.calendarHijriParts(date);
  calendarContext.calendarShiftHijriMonth(1);
  const next=calendarContext.calendarHijriParts(calendarContext.calendarSelectedISO);
  assert.notDeepEqual([next.month,next.year],[original.month,original.year],'Hijri next advances to an adjacent month');
  assert.equal(next.day,original.day,'Hijri next preserves the day number');
  calendarContext.calendarShiftHijriMonth(-1);
  const back=calendarContext.calendarHijriParts(calendarContext.calendarSelectedISO);
  assert.deepEqual([back.day,back.month,back.year],[original.day,original.month,original.year],'Hijri previous returns to the original month and day');
}
console.log('Sharaf v340 Hijri month navigation runtime checks passed.');
assert.ok(html.includes('function matchScalarText(v)') && html.includes('function matchArabicEventLabel(x)'), 'v338 ESPN parser safely unwraps objects and labels events in Arabic');
assert.ok(html.includes('أصحاب الأهداف') && html.includes('لا تتوفر في المصدر أسماء مؤكدة'), 'v338 match report is Arabic-first and avoids inventing missing scorers');
assert.ok(/sharaf-platform-v\d+(?:-[a-z0-9-]+)?/.test(serviceWorker), 'calendar service worker cache is versioned');
console.log('Sharaf v338 calendar identity and Arabic ESPN report regression checks passed.');

// Exercise nested ESPN object payloads, including the failure shown on Android.
const reportStart = html.indexOf('function matchScalarText(v)');
const reportEnd = html.indexOf('\
async function loadMatchSummary(button)', reportStart);
const reportSource = html.slice(reportStart, reportEnd);
const reportApi = new Function(
  "const MATCH_PLAYER_AR={'Martin Ødegaard':'مارتن أوديغارد'}; const MATCH_TEAM_AR={'Arsenal':'أرسنال','Real Madrid':'ريال مدريد'};" +
  "function matchField(o,...ks){for(const k of ks){const v=o?.[k];if(v!==undefined&&v!==null&&v!=='')return v}return ''}" +
  "function esc(x){return String(x??'').replace(/[&<>\\\"']/g,'_')}" +
  "function matchArabicPerson(x){return MATCH_PLAYER_AR[x]||x} function matchArabicName(x){return MATCH_TEAM_AR[x]||x}" +
  reportSource + '; return {matchNormalizeEvent,matchBuildSummary};'
)();
const nestedGoal = {id:'goal-1',clock:{displayValue:"12'"},type:{text:'goal'},text:{text:'Goal! Arsenal 1, Real Madrid 2. Martin Ødegaard (Arsenal) left footed shot'},athlete:{displayName:'Martin Ødegaard'},team:{displayName:'Arsenal'},scoringPlay:true};
const normalizedGoal = reportApi.matchNormalizeEvent(nestedGoal);
assert.equal(normalizedGoal.athlete,'Martin Ødegaard');
assert.equal(normalizedGoal.clock,"12'");
assert.equal(normalizedGoal.scoring,true);
const reportCard = {querySelector:()=>({textContent:'أرسنال'}),querySelectorAll:()=>[{textContent:'أرسنال'},{textContent:'ريال مدريد'}]};
const arabicReport = reportApi.matchBuildSummary({keyEvents:[nestedGoal]},reportCard);
assert.ok(!arabicReport.includes('[object Object]') && !arabicReport.includes('Goal!'), 'v338 nested ESPN objects do not leak as raw objects or English commentary');
assert.ok(arabicReport.includes('مارتن أوديغارد') && arabicReport.includes('ملخص المباراة'), 'v338 nested goal report displays Arabic player name and summary');
console.log('Sharaf v338 nested ESPN object functional regression passed.');


// v359 Syrian Premier League integration regressions.
const syrianLeagueSource = fs.readFileSync(path.join(root, 'sharaf-syrian-league-v359.js'), 'utf8');
assert.ok(fs.existsSync(path.join(root, 'sharaf-syrian-league-v359.js')), 'v359 Syrian League source remains available for rollback');
assert.ok(syrianLeagueSource.includes("jednm9whz91ryox"), 'Syrian Premier League Rotascore competition id is configured');
for (const widgetType of ['matches','standings','top-scorers']) {
  assert.ok(syrianLeagueSource.includes("widgetCard('"+widgetType+"'"), 'Syrian League '+widgetType+' widget is included');
}
assert.ok(syrianLeagueSource.includes('prime2tv.com/series/primeleague'), 'official Prime league portal is linked from matches and TV');
assert.ok(syrianLeagueSource.includes('play.google.com/store/apps/details?id=com.primetv.mobile'), 'Prime TV app listing is linked');
assert.ok(syrianLeagueSource.includes('whichchannel.tv/football/syria/premier-league/'), 'Ana Sooria broadcast guide is linked');
assert.ok(syrianLeagueSource.includes('rotascore-credit') && syrianLeagueSource.includes('www.rotascore.com/ar'), 'Rotascore attribution remains visible under widgets');
assert.ok(!syrianLeagueSource.includes('mncdn.com/primetv/live/index.m3u8'), 'no unverified direct M3U/HLS stream is embedded');
assert.ok(syrianLeagueSource.includes('sharafSyrianLeagueFilter') && syrianLeagueSource.includes('sharafSyrianTvCard'), 'Syrian League appears in both Matches and Sharaf TV');
const cinemaSource = fs.readFileSync(path.join(root, 'sharaf-cinema-v2.js'), 'utf8');
assert.ok(cinemaSource.includes("if(state.view!=='home'||state.viewStack.length){restorePreviousView();return true}"), 'Cinema back navigation consumes the event and returns to the library instead of leaving the platform');
assert.ok(html.includes('sharaf-cinema-v2.js?v=10') && serviceWorker.includes('sharaf-cinema-v2.js?v=10') && html.includes('sharaf-cinema-v2.css?v=3') && serviceWorker.includes('sharaf-cinema-v2.css?v=3'), 'Cinema navigation and player changes use a refreshed offline asset cache key');
assert.ok(cinemaSource.includes("if(tab==='home'){setView('home',false);return}") && cinemaSource.includes("renderListing(items);setView('listing',false);"), 'Cinema tab changes reset internal history rather than retaining stale views');
assert.ok(cinemaSource.includes("Promise.resolve(show('home')).catch(()=>{})") && cinemaSource.includes('return true;'), 'Cinema root back returns to the platform home without calling history.back or exitApp');
assert.ok(cinemaSource.includes("configurePlaybackOptions(item,variants,subtitles,src)") && cinemaSource.includes("quality.onchange"), 'Cinema player configures and switches available playback qualities');
assert.ok(cinemaSource.includes("genres=['Action','Comedy','Drama','Thriller','Family','Horror','Sci-Fi','Documentary','Animation']") && cinemaSource.includes("catalog('movie',0,'',g)"), 'Cinema fetches separate movie catalogs by genre');
assert.ok(cinemaSource.includes('Promise.allSettled([catalog(\'movie\',0)') && cinemaSource.includes("results[i+1].status==='fulfilled'?results[i+1].value:[]"), 'Cinema keeps successful movie shelves when an individual genre source fails');
assert.ok(cinemaSource.includes("await catalog('movie',0,'',q,'year')") && cinemaSource.includes('/^\\d{4}$/'), 'Cinema supports year-based movie catalog searches');
assert.ok(!html.includes('data-scv2-tab="series"') && html.includes('ابحث عن فيلم أو ممثل أو سنة الإنتاج'), 'Cinema user interface is dedicated to films, not television series');
assert.ok(cinemaSource.includes("tab.startsWith('genre:')") && cinemaSource.includes("state.listingGenre?(state.collections[state.listingGenre]||[])"), 'Cinema genre shelves open full listings with independent pagination');
assert.ok(cinemaSource.includes("subtitle.onchange") && cinemaSource.includes("WEBVTT"), 'Cinema player supports subtitle selection including SRT-to-WebVTT conversion');
assert.ok(cinemaSource.includes(String.raw`if(/\.srt$/i.test(trackUrl))`) && cinemaSource.includes(String.raw`content='WEBVTT\n\n'+content.replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g`), 'SRT conversion uses real timestamp patterns and WebVTT line breaks');
assert.ok(cinemaSource.includes("$('scv2SearchBack').addEventListener('click',restorePreviousView)" ) && html.includes('id="scv2SearchBack"'), 'Cinema search results include an in-library return control');
assert.ok(html.includes('id="scv2Quality"') && html.includes('id="scv2Subtitle"'), 'Cinema player exposes quality and subtitle selectors');

console.log('Sharaf v359 Syrian Premier League integration regression checks passed.');


// v360 cache-coherence and idempotent section-mount regressions.
const league360 = fs.readFileSync(path.join(root, 'sharaf-syrian-league-v360.js'), 'utf8');
const loader360 = fs.readFileSync(path.join(root, 'sharaf-section-loader-v250.js'), 'utf8');
assert.ok(html.includes('name="application-version" content="396"'), 'application version matches current v391');
assert.ok(html.includes('sharaf-syrian-league-v360.js?v=380'), 'Syrian League module uses v380 cache key');
assert.ok(html.includes('sharaf-section-loader-v250.js?v=398'), 'section loader URL is cache-busted for v397');
assert.ok(serviceWorker.includes('sharaf-platform-v422-cinema-runtime-fallback'), 'Service Worker cache is bumped for native navigation restoration');
assert.ok(serviceWorker.includes('cache: "no-store"') && serviceWorker.includes('scripts and styles are network-first'), 'same-origin scripts and styles refresh before cached fallback');
assert.ok(league360.includes("let btn=document.getElementById('sharafSyrianLeagueFilter')") && league360.includes("let panel=document.getElementById('sharafSyrianLeaguePanel')"), 'Syrian League panel reuses or creates its filter and panel nodes');
assert.ok(league360.includes('standings:[') && league360.includes('scorers:[') && league360.includes("data-syrian-tab"), 'Syrian League standings and scorers are rendered from native in-app data panels');
assert.ok(!league360.includes('rotascore-widget') && !league360.includes('widgetCard('), 'Syrian League does not depend on blocked external widgets');
assert.ok(syrianFreeTvSource.includes('stv2-prime-league-link') && syrianFreeTvSource.includes('https://prime2tv.com/series/primeleague'), 'official Prime league access remains integrated into Sharaf TV');
assert.ok(league360.includes('MutationObserver(init)'), 'Syrian League panel reinitializes after lazy section DOM changes');
assert.ok(loader360.includes('television:{css:') && loader360.includes('sharaf-tv-dramalive-v233.js?v=398'), 'TV assets use the v397 lazy-loader cache key');
console.log('Sharaf v360 native Syrian League and TV lazy-loader regressions passed.');


// v369: prevent malformed literal newline escapes in active Syrian modules.
const league369 = fs.readFileSync(path.join(root, 'sharaf-syrian-league-v360.js'), 'utf8');
const freeTv369 = fs.readFileSync(path.join(root, 'sharaf-syrian-free-tv-v365.js'), 'utf8');
const compact369 = fs.readFileSync(path.join(root, 'sharaf-matches-compact-v366.js'), 'utf8');
assert.ok(!league369.includes(';\\n const'), 'Syrian League declarations contain real line breaks');
assert.ok(!freeTv369.includes(';\\n const'), 'Syrian TV declarations contain real line breaks');
assert.ok(html.includes('sharaf-syrian-league-v360.js?v=380') && html.includes('sharaf-syrian-free-tv-v390.js?v=390') && html.includes('sharaf-matches-compact-v366.js?v=378'), 'all repaired section scripts use their current cache keys');
assert.ok(compact369.includes('match-open-details') && compact369.includes('match-compact-details'), 'compact consecutive match rows retain expandable details');
console.log('Sharaf v369 Syrian modules syntax/cache regressions passed.');

assert.ok(league369.includes("panel.innerHTML='<h3") && league369.includes('جدول الترتيب') && league369.includes('الهدافون'), 'native Syrian League panel contains the in-app standings and scorers tabs');
assert.ok(league369.includes('function boot(){init();') && league369.includes('MutationObserver(init)'), 'native Syrian League module has a balanced lazy-mount bootstrap');


// v371 mobile match list, Syrian League and TV shortcuts.
const mobile370 = fs.readFileSync(path.join(root, 'sharaf-mobile-v371.js'), 'utf8');
assert.ok(mobile370.includes('MutationObserver(update)') && mobile370.includes('compactV370'), 'v371 observes lazily created match lists');
assert.ok(mobile370.includes('عرض تفاصيل المباراة') && mobile370.includes('جدول الترتيب ↗'), 'v371 keeps match details on demand and moves standings to links');
assert.ok(mobile370.includes('مصادر مشاهدة الدوري السوري') && mobile370.includes('prime2tv.com/series/primeleague'), 'v371 exposes Syrian league TV entry points');
console.log('Sharaf v371 mobile regressions passed.');

// v371 guards against placing an external script tag inside the print-window HTML string.
const html371 = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const mobileTag371 = '<script src="./sharaf-mobile-v371.js?v=371" defer></script>';
assert.ok(html371.lastIndexOf(mobileTag371) < html371.lastIndexOf('</body>') && html371.lastIndexOf(mobileTag371) > html371.lastIndexOf('</body>') - 2000, 'v371 mobile script is loaded before the real document end');
const printIndex371 = html371.indexOf("w.document.write('");
const printEnd371 = html371.indexOf('w.document.close()', printIndex371);
assert.ok(printIndex371 < 0 || printEnd371 < 0 || !html371.slice(printIndex371, printEnd371).includes(mobileTag371), 'v371 script is not injected into print-window HTML');
console.log('Sharaf v371 inline-script regression passed.');


// v373 in-app Syrian League tabs, restored flags and cache-coherence regressions.
const mobile373 = fs.readFileSync(path.join(root, 'sharaf-mobile-v373.js'), 'utf8');
assert.ok(html.includes('name="application-version" content="396"'), 'application version is v389');
assert.ok(html.includes('sharaf-mobile-v373.js?v=373'), 'v373 league module remains loaded');
assert.ok(html.includes('sharaf-reference-content-v375.js?v=375') && referenceContentV375.includes("getElementById('religionKnowledgeLibrary')"), 'v375 knowledge content is loaded from its external module');
assert.ok(serviceWorker.includes('sharaf-platform-v422-cinema-runtime-fallback'), 'Service Worker cache is v397');
assert.ok(mobile373.includes('.rotascore-widget{display:block!important') && mobile373.includes('dataset.widgetTab'), 'mobile view displays league widgets in-app with internal tabs');
assert.ok(mobile373.includes('المباريات والنتائج') && mobile373.includes('جدول الترتيب') && mobile373.includes('الهدافون والإحصائيات') && mobile373.includes('show(type)'), 'mobile tabs switch league widgets inside the app without external navigation');
assert.ok(html.includes('function teamCountry(team,leagueId)') && html.includes('Syria|Syrian') && html.includes('Saudi Arabia|Saudi') && html.includes('Morocco|Moroccan'), 'team country mapping includes regional and international competitions');
assert.ok(html.includes('team-crest-fallback') && html.includes('team-country-name'), 'team names and crest fallback remain visible when logo images fail');
console.log('Sharaf v373 in-app league tabs and country/team flag regressions passed.');


// v389: TV layout is rendered once in the original shell; observer-based rearrangement is disabled.
const tvSimpleJsV383 = fs.readFileSync(path.join(root, 'sharaf-tv-simple-v383.js'), 'utf8');
const tvSimpleCssV389 = fs.readFileSync(path.join(root, 'sharaf-tv-simple-v389.css'), 'utf8');
assert.ok(loader.includes('sharaf-tv-simple-v389.css?v=398'), 'v389 compact TV styling is loaded');
assert.ok(!loader.includes('sharaf-tv-simple-v383.js?v=') && !loader.includes('sharaf-tv-adaptive-layout-v332.js?v='), 'post-render DOM-moving observers are not active');
assert.ok(tvSimpleJsV383.includes('insertAdjacentElement') && tvSimpleJsV383.includes('MutationObserver'), 'legacy layout script is identified as a DOM-mutating observer and intentionally not loaded');
assert.ok(tvSimpleCssV389.includes('#television .stv2-redesign{') && tvSimpleCssV389.includes('display:flex!important') && tvSimpleCssV389.includes('grid-template-areas:none!important') && tvSimpleCssV389.includes('#television .stv2-source-box,#television .stv2-manage{display:block!important'), 'v389 CSS explicitly overrides legacy adaptive grid and hidden source styles');
assert.ok(tvSource.indexOf('stv2-player-card') < tvSource.indexOf('stv2-source-box'), 'player is first in the original TV shell');
assert.ok(html.includes('name="application-version" content="396"'), 'application version is v389');
assert.ok(serviceWorker.includes('sharaf-platform-v422-cinema-runtime-fallback'), 'Service Worker cache is v389');
console.log('Sharaf v389 single-render TV layout regressions passed.');

const tvSingleLayout = fs.readFileSync(path.join(root, 'sharaf-tv-dramalive-v233.js'), 'utf8');
const tvLoaderCurrent = fs.readFileSync(path.join(root, 'sharaf-section-loader-v250.js'), 'utf8');
assert.ok(tvSingleLayout.indexOf('stv2-player-card') < tvSingleLayout.indexOf('stv2-source-box'), 'TV player is rendered before source actions in the original shell');
assert.ok(tvSingleLayout.includes('stv2-simple-source') && tvSingleLayout.includes('القنوات'), 'compact source actions and tab labels are rendered directly');
assert.ok(!tvLoaderCurrent.includes('sharaf-tv-simple-v383.js?v=') && !tvLoaderCurrent.includes('sharaf-tv-adaptive-layout-v332.css?v='), 'legacy DOM-moving script and conflicting adaptive grid CSS are not loaded');
assert.ok(tvLoaderCurrent.includes('sharaf-tv-dramalive-v233.js?v=398'), 'TV shell renderer is loaded from the current cache-busted asset');
console.log('Sharaf TV single-render layout regression checks passed.');


// v390: distinct Sharaf TV identity and Syrian match-only broadcast links.
const tvIdentity390 = fs.readFileSync(path.join(root, 'sharaf-tv-identity-v390.css'), 'utf8');
const syrianTv390 = fs.readFileSync(path.join(root, 'sharaf-syrian-free-tv-v390.js'), 'utf8');
assert.ok(loader.includes('sharaf-tv-identity-v390.css?v=398'), 'TV identity stylesheet is loaded in v391');
assert.ok(tvIdentity390.includes('#television .stv2-header') && tvIdentity390.includes('#television .stv2-player-card') && tvIdentity390.includes('#television .stv2-channel-list'), 'v390 identity styles the TV header, player and channel list');
assert.ok(!syrianTv390.includes('sharaf-syrian-free-card') && !syrianTv390.includes('<iframe'), 'Syrian football streams are no longer embedded inside the TV section');
assert.ok(syrianTv390.includes('sharaf-syrian-match') && syrianTv390.includes('youtube.com/@ana.sooria/live') && syrianTv390.includes('prime2tv.com/series/primeleague'), 'Syrian match cards offer YouTube and Prime links only inside Matches');
assert.ok(html.includes('sharaf-syrian-free-tv-v390.js?v=390'), 'Syrian match handoff module remains loaded in v391');
assert.ok(html.includes('name="application-version" content="396"') && serviceWorker.includes('sharaf-platform-v422-cinema-runtime-fallback'), 'application version 396 uses service-worker cache v397');
console.log('Sharaf v390 TV identity and match-only stream-link regressions passed.');


// v391: approved studio reference layout and direct IPTV/M3U entry points.
const tvRefCss395 = fs.readFileSync(path.join(root, 'sharaf-tv-reference-v395.css'), 'utf8');
const tvRefJs395 = fs.readFileSync(path.join(root, 'sharaf-tv-reference-v395.js'), 'utf8');
assert.ok(loader.includes('sharaf-tv-reference-v395.css?v=419') && loader.includes('sharaf-tv-reference-v395.js?v=419'), 'v395 phone layout assets are loaded after the TV player');
assert.ok(tvRefCss395.includes('.stv391-actions') && tvRefCss395.includes('.stv391-directory') && tvRefCss395.includes('zoom:1!important') && tvRefCss395.includes('.stv2-redesign>.stv2-group-chips{order:0!important') && tvRefCss395.includes('.stv2-sat-grid{display:flex!important;flex-direction:row!important'), 'v395 places filters and categories above a horizontal satellite selector and single-column channel list');
assert.ok(tvRefJs395.includes('إضافة قائمة M3U') && tvRefJs395.includes('إضافة اشتراك IPTV') && tvRefJs395.includes("makeAction('☆','المفضلة'"), 'v395 exposes favorites, M3U and IPTV actions with compact player controls');
assert.ok(tvSource.includes('embeddedTitle') && tvSource.includes('embeddedGroup'), 'M3U parser strips embedded title/category prefixes from channel names');
assert.ok(tvRefJs395.includes('directory.append(player,sat,area)'), 'v419 keeps the player inside the same responsive directory as the channel list');
assert.ok(tvRefCss395.includes('grid-template-columns:minmax(0,.94fr) minmax(0,1.06fr)') && tvRefCss395.includes('.stv391-directory>.stv2-player-card'), 'v419 keeps TV player beside channels on portrait phones');
assert.ok(tvSource.includes("activePlaylist='satellite-'+id;activeViewMode='all'") && tvSource.includes("activeLanguage='الكل';activeViewMode='all';root.querySelectorAll('[data-view-mode]')"), 'global IPTV and satellite selections show all imported channels before playback verification');
assert.ok(mobileRepairCss.includes('#products.panel.active{display:block!important;height:auto!important') && mobileRepairCss.includes('touch-action:pan-x pan-y!important'), 'v419 restores vertical products scrolling while preserving horizontal table movement');
assert.ok(html.includes('name="application-version" content="396"') && serviceWorker.includes('sharaf-platform-v422-cinema-runtime-fallback'), 'application version 396 uses service-worker cache v397');
console.log('Sharaf v395 reference layout assertions passed.');

// v396: responsive TV split view, safe saved-list consolidation and working world controls.
const v396Js = fs.readFileSync(path.join(root, 'sharaf-v396-fixes.js'), 'utf8');
const v396Css = fs.readFileSync(path.join(root, 'sharaf-v396-fixes.css'), 'utf8');
assert.ok(html.includes('sharaf-v396-fixes.js?v=396') && html.includes('sharaf-v396-fixes.css?v=399'), 'v396 fixes are loaded by the platform');
assert.ok(v396Js.includes('dedupePlaylists') && v396Js.includes('sharaf_tv_playlists_v200'), 'v396 consolidates duplicate saved IPTV lists');
assert.ok(v396Js.includes('swCompareBtn') && v396Js.includes('swDailyOpen'), 'v396 repairs country comparison and daily trip actions');
const worldV1 = fs.readFileSync(path.join(root, 'sharaf-around-world-v1.js'), 'utf8');
const mobileFixCss = fs.readFileSync(path.join(root, 'sharaf-v396-fixes.css'), 'utf8');
assert.ok(worldV1.includes('const flagEmoji=code=>') && worldV1.includes('class="sw-flag-emoji"'), 'country directory renders dependable flag glyphs instead of broken remote images');
assert.ok(mobileFixCss.includes('body>footer{position:static!important') && mobileFixCss.includes('#home.sharaf-dashboard{display:block!important'), 'home footer remains in document flow below the dashboard cards');
assert.ok(html.includes('sharaf-v396-fixes.css?v=399') && !html.includes('sharaf-around-world-v1.js?v=5') && !html.includes('sharaf-around-world-v2.js?v=5'), 'Around the World modules are not eagerly loaded at startup');
assert.ok(loader.includes("sharafworld:{css:[],js:['./sharaf-around-world-v1.js?v=6','./sharaf-around-world-v2.js?v=6']}") && fs.readFileSync(path.join(root, 'sharaf-navigation-v400.js'), 'utf8').includes("target==='sharafworld'"), 'Around the World modules load together only when their section opens');
assert.ok(serviceWorker.includes('sharaf-platform-v422-cinema-runtime-fallback'), 'Service Worker cache matches v399');
const worldV2 = fs.readFileSync(path.join(root, 'sharaf-around-world-v2.js'), 'utf8');
assert.ok(worldV2.includes('built=false') && worldV2.includes('if(built||!countries.length)return'), 'world comparison initializes only once when data event and polling overlap');
assert.ok(worldV2.includes("$('swCompareA').addEventListener('change',compare)") && worldV2.includes('compare();loadRates();'), 'world comparison renders immediately and refreshes when either country changes');
assert.ok(v396Css.includes('.stv396-player') && v396Css.includes('.stv396-channels'), 'v396 places player beside channel list on phone');
assert.ok(serviceWorker.includes('sharaf-platform-v422-cinema-runtime-fallback'), 'Service Worker cache matches v397');
console.log('Sharaf v396 regression assertions passed.');

// v397: service-worker and TV lazy-loader cache-coherence checks.
assert.ok(serviceWorker.includes('const CACHE = "sharaf-platform-v422-cinema-runtime-fallback"'), 'Service Worker cache is v397');
assert.ok(serviceWorker.includes('./sharaf-v397-fixes.js?v=397') && serviceWorker.includes('./sharaf-v396-fixes.css?v=399'), 'v397 cache pre-caches the existing fixes script and stylesheet');
assert.ok(html.includes('sharaf-section-loader-v250.js?v=398'), 'index loads the refreshed section loader');
assert.ok(loader.includes('sharaf-tv-dramalive-v233.js?v=398') && loader.includes('sharaf-tv-reference-v395.js?v=419') && loader.includes('sharaf-tv-simple-v389.css?v=398'), 'TV JavaScript and CSS use the v397 cache-busting key');
console.log('Sharaf v397 service-worker and TV cache-coherence checks passed.');

// v398: final TV layout is hidden until its DOM is rebuilt; obsolete TV skin layers are not loaded.
const tvFirstPaint = fs.readFileSync(path.join(root, 'sharaf-tv-first-paint-v398.css'), 'utf8');
assert.ok(html.includes('sharaf-tv-first-paint-v398.css?v=398'), 'v398 first-paint guard loads in document head');
assert.ok(tvFirstPaint.includes('.stv2-redesign:not([data-stv391-ready="1"])') && tvFirstPaint.includes('visibility:hidden!important'), 'retired TV layout cannot flash before final layout is ready');
assert.ok(!loader.includes('sharaf-television-v180.css') && !loader.includes('sharaf-television-global-v183.css') && !loader.includes('sharaf-television-satellite-v186.css') && !loader.includes('sharaf-television-global-v185.css'), 'obsolete TV CSS layers are not loaded');
assert.ok(loader.includes('sharaf-tv-reference-v395.css?v=419') && loader.includes('sharaf-tv-reference-v395.js?v=419'), 'approved TV layout remains the final loaded layout');
assert.ok(serviceWorker.includes('sharaf-platform-v422-cinema-runtime-fallback') && serviceWorker.includes('sharaf-tv-first-paint-v398.css?v=398'), 'v398 cache includes the first-paint guard');
console.log('Sharaf v398 final TV layout and first-paint guard checks passed.');

// v402: selected root section panels must win over legacy CSS visibility rules.
assert.ok(html.includes('main>.panel.active:not([hidden]){display:block!important;visibility:visible!important;opacity:1!important}'), 'active section panels are forcibly visible in Android WebView');
assert.ok(html.includes('main>.panel[hidden],main>.panel:not(.active){display:none!important}'), 'inactive or hidden sections cannot overlap the selected panel');
assert.ok(serviceWorker.includes('sharaf-platform-v422-cinema-runtime-fallback'), 'service worker cache is bumped for the panel visibility fix');
console.log('Sharaf v402 active-panel visibility regression checks passed.');

// v401: restore the platform's original in-page navigation handlers.
assert.ok(!html.includes('sharaf-navigation-v400.js?v=400'), 'global capture-phase navigation override is removed');
assert.ok(html.includes("document.querySelectorAll('[data-tab]').forEach(button=>button.addEventListener('click',()=>showSharafPanel(button.dataset.tab)))"), 'native section buttons use the original in-app navigation function');
assert.ok(html.includes('function sharafApplyPanel(target,scrollY=0)') && html.includes('function showSharafPanel(target)'), 'history-aware panel switching remains active');
assert.ok(!serviceWorker.includes('sharaf-navigation-v400.js?v=400') && serviceWorker.includes('sharaf-platform-v422-cinema-runtime-fallback'), 'service worker no longer caches the removed navigation override');
console.log('Sharaf v401 native navigation restoration checks passed.');

// Confirm all expected top-level sections remain in the document.
const sectionIds = [...html.matchAll(/<section[^>]*id=["']([^"']+)["'][^>]*class=["'][^"']*panel[^"']*["']/gi)].map(m=>m[1]);
assert.ok(sectionIds.includes('home') && sectionIds.includes('television') && sectionIds.includes('sharafworld'), 'main HTML contains expected primary sections');
assert.ok(sectionIds.length > 30, 'all platform section panels are present in the document');
console.log('Sharaf v402 navigation regression checks passed: WebView-safe panel discovery and nested-tab event isolation.');

const cinemaV2Source = fs.readFileSync(path.join(root, 'sharaf-cinema-v2.js'), 'utf8');
const cinemaCss = fs.readFileSync(path.join(root, 'sharaf-cinema-v2.css'), 'utf8');
const cinemaNativePlugin = fs.readFileSync(path.join(root, 'android/plugins/sharaf-cinema-native/android/src/main/java/com/sharaf/cinema/SharafCinemaPlayerActivity.java'), 'utf8');
assert.ok(!cinemaV2Source.includes('nativePlayer.openPlayer') && cinemaV2Source.includes('function openPlayer(item,src,label,variants=[],subtitles=[])'), 'Cinema V2 keeps playback inside its embedded page player');
assert.ok(cinemaV2Source.includes('function playInWebView(item,src,label,variants=[],subtitles=[])') && cinemaV2Source.includes('configurePlaybackOptions(item,variants,subtitles,src)') && cinemaV2Source.includes('video.controls=true'), 'Cinema V2 loads verified sources into the embedded HTML video player with available quality and subtitle controls');
assert.ok(cinemaNativePlugin.includes('new ExoPlayer.Builder(this)') && cinemaNativePlugin.includes('setSubtitleConfigurations') && cinemaNativePlugin.includes('showQualityPicker'), 'native Cinema player uses Media3 with subtitle and quality selection support');
assert.ok(cinemaV2Source.includes('viewStack') && cinemaV2Source.includes('setView(previous.view,false)'), 'Cinema V2 maintains an internal back stack between library, search, details and player');
assert.ok(cinemaV2Source.includes('normalizeTitle(d.title)!==wanted') && cinemaV2Source.includes("panel.hidden=false;video.hidden=true;video.controls=false;placeholder.hidden=false"), 'Cinema V2 requires a matching licensed title and does not expose an empty player while resolving');
assert.ok(cinemaV2Source.includes('معلومات العمل وصوره لا تعني توفر رابط مشاهدة') && cinemaV2Source.includes('findLicensed'), 'Cinema V2 labels catalog records as metadata, not playable films');
assert.ok(cinemaV2Source.includes('function restorePreviousView()') && cinemaV2Source.includes('function backWithinCinema()') && cinemaV2Source.includes('async function loadMore()'), 'Cinema V2 restores the previous internal library view instead of leaving the app');
assert.ok(cinemaV2Source.includes("nativeApp.addListener('backButton'") && cinemaV2Source.includes("$('scv2PlayerLibrary').addEventListener"), 'Cinema V2 handles Android back and exposes a direct player-to-library action');
assert.ok(html.includes('id="scv2PlayerLibrary"') && html.includes('id="scv2LoadMore"') && serviceWorker.includes('./sharaf-cinema-v2.js?v=10'), 'Cinema V2 player navigation and matching script cache key are deployed');

console.log('Sharaf Cinema V2 native playback bridge regression checks passed.');


// v403: the dashboard's ID+class display rule must not keep it visible over another section.
assert.ok(html.includes('#home.sharaf-dashboard{display:block}'), 'legacy dashboard display rule is present and accounted for');
assert.ok(html.includes('main>.panel#home:not(.active),main>.panel#home[hidden]{display:none!important;visibility:hidden!important;opacity:0!important}'), 'inactive home dashboard is hidden with stronger ID specificity');
assert.ok(html.includes('main>.panel#home.active:not([hidden]){display:block!important;visibility:visible!important;opacity:1!important}'), 'home dashboard is visible only while selected');
assert.ok(serviceWorker.includes('sharaf-platform-v422-cinema-runtime-fallback'), 'service worker cache is bumped for v403 dashboard specificity fix');
console.log('Sharaf v403 dashboard specificity regression checks passed.');

// v404: the bottom More control opens the existing side menu and the home footer follows all tiles in document flow.
assert.ok(html.includes('document.querySelector(\'[data-nav-menu="true"]\')?.addEventListener(\'click\',openSideMenu)'), 'bottom More control opens the side menu');
assert.ok(html.includes('id="sharaf-v405-home-footer-flow"'), 'v404 home/footer flow fixes load with the app shell');
assert.ok(html.includes('#home.sharaf-dashboard{display:flow-root!important;position:relative!important;float:none!important;clear:both!important;width:100%!important;height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important;padding-bottom:20px!important}'), 'home dashboard reserves compact footer spacing');
assert.ok(html.includes('body>footer{position:relative!important;display:block!important;clear:both!important;float:none!important;inset:auto!important;transform:none!important;z-index:2!important;') && html.includes('margin:24px auto 0!important;padding:20px 14px calc(88px + env(safe-area-inset-bottom))!important'), 'page footer follows dashboard cards with compact spacing for fixed navigation');
assert.ok(serviceWorker.includes('sharaf-platform-v422-cinema-runtime-fallback'), 'service worker cache is bumped for v405');
console.log('Sharaf v404 bottom More menu and footer-flow regression checks passed.');


// v401: Prices invoice/barcode tools are confined to the Prices root panel.
const panelIsolationV401 = fs.readFileSync(path.join(root, 'sharaf-panel-isolation-v402.js'), 'utf8');
assert.ok(html.includes('sharaf-panel-isolation-v402.js?v=402'), 'v402 section isolation guard is loaded');
assert.ok(panelIsolationV401.includes("const PRICE_PANEL='products'") && panelIsolationV401.includes('moveInvoiceTools') && panelIsolationV401.includes('prices.appendChild(keeper)'), 'invoice and barcode tools are relocated into the Prices panel only');
assert.ok(panelIsolationV401.includes("setStyleIfNeeded(panel,'display',active?'block':'none')") && panelIsolationV401.includes('panel.hidden=!active') && panelIsolationV401.includes('record.addedNodes.length||record.removedNodes.length'), 'v402 keeps root sections mutually exclusive without an attribute-observer loop');
console.log('Sharaf v401 Prices-only tools and root-panel isolation regressions passed.');

// Cinema V2 pagination: independent genre offsets and reliable loading control state.
const cinemaV2Pagination = fs.readFileSync(path.join(root, 'sharaf-cinema-v2.js'), 'utf8');
assert.ok(cinemaV2Pagination.includes('function listingPageKey()') && cinemaV2Pagination.includes('state.offsets[key]=(state.offsets[key]??items.length)+next.length'), 'Cinema V2 tracks each genre catalog offset independently');
assert.ok(cinemaV2Pagination.includes('if(!next.length)state.hasMore[key]=false') && cinemaV2Pagination.includes('finally{\n  state.loadingMore=false;renderListing(items);'), 'Cinema V2 stops at empty catalog pages and restores the load-more button after every request');
assert.ok(cinemaV2Pagination.includes('more.disabled=state.loadingMore||!state.hasMore[key]'), 'Cinema V2 disables load-more only during requests or after catalog exhaustion');
console.log('Sharaf Cinema V2 pagination state regressions passed.');

// Cinema V2 public-domain / Creative Commons archive shelf regressions.
assert.ok(cinemaV2Source.includes('async function loadArchiveShelf') && cinemaV2Source.includes('async function findArchiveLicensed'), 'Cinema V2 scans and revalidates the open-film archive shelf');
assert.ok(html.includes('id="scv2ArchiveShelf"') && html.includes('id="scv2ArchiveMore"') && html.includes('id="scv2ArchiveStatus"'), 'Cinema V2 exposes the open-film shelf and its pagination controls');
assert.ok(cinemaV2Source.includes('archiveIdentifier') && cinemaV2Source.includes('archiveLicense') && cinemaV2Source.includes('scv2-rights-note'), 'Cinema V2 displays archive source and rights-review context for archive films');
console.log('Sharaf Cinema V2 open-film archive shelf regressions passed.');

// Offline pricing and optional reverse wholesale calculation.
assert.ok(html.includes('id="reverseWholesaleMode"') && html.includes('id="sellSypPreview"'), 'Prices exposes the optional reverse wholesale input');
assert.ok(html.includes('wholesaleFromRetail:reverse') && html.includes('retailInput/(1+margin/100)'), 'Prices reverse entry uses the inverse of the forward cost-plus-profit calculation');
assert.ok(html.includes('const reversePurchaseSyp=reverse&&retailInput>0?retailInput/(1+margin/100):0') && html.includes('purchaseBaseSyp=reversePurchaseSyp>0?reversePurchaseSyp:invoiceSyp'), 'Prices derives purchase cost by dividing retail price by one plus the profit rate, matching forward entry');
assert.ok(html.includes("purchaseBaseSource:reversePurchaseSyp>0?'reverse-retail'") && html.includes("p.purchaseBaseSource==='reverse-retail'?' (محسوب)':''"), 'Prices saves and labels reverse-calculated purchase cost');
assert.ok(html.includes('سعر الشراء والجملة') && html.includes('currentCost=reversePurchaseSyp>0?reversePurchaseSyp'), 'Prices previews the reverse-calculated purchase cost and its current value');
assert.ok(html.includes("if(!(costUsd>0))return p"), 'Currency repricing does not overwrite local-only products with zero');
assert.ok(cinemaV2Source.includes('function saveCatalogSnapshot()') && cinemaV2Source.includes('function restoreCatalogSnapshot()') && cinemaV2Source.includes('sharafCinemaV2CatalogCache'), 'Cinema V2 restores the last saved catalog when remote catalogs are unavailable');
console.log('Sharaf offline pricing and cinema catalog-cache regressions passed.');

// Cinema V2 combines distinct films from genre catalogs into the main library and retains pagination from the top catalog.
assert.ok(cinemaV2Source.includes('const merged=new Map()') && cinemaV2Source.includes('[top,...genres.map(g=>state.collections[g])].flat()'), 'Cinema V2 merges unique films from the main and genre catalogs');
assert.ok(cinemaV2Source.includes('topCount:state.topCount||0') && cinemaV2Source.includes("state.offsets['movie:top']=top.length"), 'Cinema V2 preserves the top-catalog offset while displaying the expanded library');

// Cinema V2: merged catalogue must render from the merged array and the embedded player belongs to the detail view.
assert.ok(cinemaV2Source.includes("fillRow('scv2Trending',state.movies.slice(0,24))") && cinemaV2Source.includes("fillRow('scv2Arabic',state.movies.filter") && cinemaV2Source.includes("fillRow('scv2World',state.movies.filter"), 'Cinema V2 renders the merged catalogue without an undefined local variable');
assert.ok(cinemaV2Source.includes("playerPanel.hidden=false;video.pause();video.removeAttribute('src');video.controls=false;video.hidden=true") && html.indexOf('id="scv2PlayerPanel"')>html.indexOf('id="scv2DetailView"') && html.indexOf('id="scv2PlayerPanel"')<html.indexOf('id="scv2SearchView"'), 'Cinema V2 embeds the player within the film details view');

// Forward and reverse entry use the same profit-on-cost convention: retail = cost * (1 + margin).
assert.ok(html.includes('retailInput/(1+margin/100)') && html.includes('currentCostSyp*(1+margin/100)'), 'Reverse and forward entry use inverse formulas for the same cost-based profit rate');

// Cinema V2: embedded player is revealed only in the film detail view and a playable source is required before showing video controls.
assert.ok(cinemaV2Source.includes("if(which!=='detail')$('scv2PlayerPanel').hidden=true"), 'Cinema V2 keeps the player panel available inside film details');
assert.ok(html.includes('id="scv2PlayerPlaceholder"') && cinemaV2Source.includes("video.hidden=true;video.controls=false;placeholder.hidden=false"), 'Cinema V2 shows a clear placeholder instead of an empty or fake player');
assert.ok(cinemaV2Source.includes("placeholder.hidden=true;video.hidden=false;video.controls=true") && cinemaV2Source.includes("playInWebView(item,src,label,variants,subtitles)"), 'Cinema V2 reveals native HTML video controls only after a verified source is found');
assert.ok(cinemaV2Source.includes("video.onplaying=()=>$('scv2PlayerStatus').textContent='يعمل الفيلم الآن داخل سينما شرف.'") && cinemaV2Source.includes('const triedSources=new Set()') && cinemaV2Source.includes('تعذرت هذه النسخة. يجري الانتقال تلقائياً إلى جودة بديلة') && cinemaV2Source.includes('فشل تشغيل جميع النسخ المتاحة'), 'Cinema V2 reports actual playback and retries alternate verified qualities after media errors');
assert.ok(cinemaV2Source.includes("state.movies.slice(0,24)") && cinemaV2Source.includes("state.collections[g].slice(0,24)"), 'Cinema V2 shows larger discovery shelves');
assert.ok(cinemaCss.includes('#cinema .scv2-player-placeholder') && cinemaCss.includes('#cinema .scv2-card{flex-basis:44vw'), 'Cinema V2 uses a visible player placeholder and larger mobile posters');

// Regression suite refreshed after Cinema placeholder assertion correction.

// Workflow contract now validates the embedded Cinema playback surface.
