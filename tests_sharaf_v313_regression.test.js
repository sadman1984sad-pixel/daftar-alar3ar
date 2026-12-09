'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = __dirname;
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const engineSource = fs.readFileSync(path.join(root, 'sharaf-research-engine-v307.js'), 'utf8');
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
assert.ok(fs.readFileSync(path.join(root, 'service-worker.js'), 'utf8').includes('sharaf-platform-v319-1'), 'service worker cache is bumped');
console.log('Sharaf v319 regression checks passed: country relevance, prophet isolation, stable voice launcher, and reader scrolling.');
