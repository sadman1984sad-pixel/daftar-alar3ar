'use strict';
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
const displayCleaner = fs.readFileSync(path.join(root, 'sharaf-display-clean-v322.js'), 'utf8');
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
assert.ok(serviceWorker.includes('sharaf-platform-v330-1') && serviceWorker.includes('sharaf-display-clean-v322.js?v=322'), 'service worker v325 cache includes the display cleaner');
assert.ok(html.includes('sharaf-display-clean-v322.js?v=322'), 'reader display cleaner is loaded');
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
assert.ok(serviceWorker.includes('sharaf-matches-scroll-v328.css?v=328') && serviceWorker.includes('sharaf-tv-dramalive-v233.js?v=329'), 'v328 scrolling and TV handoff fixes are cached for offline startup');
console.log('Sharaf v328 regression checks passed: Matches vertical scrolling, bottom navigation clearance, and expanded M3U channel matching.');

assert.ok(tvSource.includes("'tod':/(^|\\s)tod($|\\s)|be\\s*in|bein|بي\\s*ان|بين\\s*سبورت/i"), 'TOD provider searches matching beIN channel names in M3U playlists');
assert.ok(tvSource.includes('const sportsRx=/(sport|sports|football|soccer|match|bein|\\bssc\\b|\\bsky\\b') , 'sports provider regex uses word boundaries correctly');
console.log('Sharaf v329 provider matching regression checks passed.');

const matchStateMatch = html.match(/function matchElapsedMinutes\(g,now=Date\.now\(\)\)\{[^\n]+\}\nfunction matchIsLikelyLive\(g,now=Date\.now\(\)\)\{[^\n]+\}\nfunction matchState\(g,now=Date\.now\(\)\)\{[^\n]+\}/);
assert.ok(matchStateMatch, 'v330 scheduled-start fallback exists for stale pre-match statuses');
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
