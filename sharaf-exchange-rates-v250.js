/* Sharaf Exchange Rates v250
 * Reliable multi-source refresh with explicit source labels and offline fallback.
 * Liraty's Homs page states that the Homs figure is based on the Damascus market;
 * this fallback is therefore labelled as a Damascus reference, never as a local Homs quote.
 */
(() => {
  'use strict';

  const CACHE_KEY = 'sharaf_lirascope_rates_v91';
  const LIRASCOPE_URL = 'https://lirascope.syria-cloud.sy/api/v1/rates/latest?currencies=USD,EUR,GBP,JPY,CNY,TRY,SAR,QAR,AED,KWD,BHD,OMR,JOD,EGP,CHF,CAD,DKK,SEK,NOK,AUD,RUB,IQD,BRL,DZD,LYD,MAD,MYR,NZD,SGD,TND,ZAR&lang=ar';
  const LIRATY_URL = 'https://liraty.com/api/v1/latest?city=damascus';
  const OLD_POUND_FACTOR_V250 = 100;
  const MAX_FRESH_AGE_MS = 48 * 60 * 60 * 1000;
  const $v250 = id => document.getElementById(id);

  const currencyNames = {
    USD: 'الدولار الأمريكي', EUR: 'اليورو', GBP: 'الجنيه الإسترليني', JPY: 'الين الياباني',
    CNY: 'اليوان الصيني', TRY: 'الليرة التركية', SAR: 'الريال السعودي', QAR: 'الريال القطري',
    AED: 'الدرهم الإماراتي', KWD: 'الدينار الكويتي', BHD: 'الدينار البحريني', OMR: 'الريال العُماني',
    JOD: 'الدينار الأردني', EGP: 'الجنيه المصري', CHF: 'الفرنك السويسري', CAD: 'الدولار الكندي',
    DKK: 'الكرونة الدنماركية', SEK: 'الكرونة السويدية', NOK: 'الكرونة النرويجية', AUD: 'الدولار الأسترالي',
    RUB: 'الروبل الروسي', IQD: 'الدينار العراقي', BRL: 'الريال البرازيلي', DZD: 'الدينار الجزائري',
    LYD: 'الدينار الليبي', MAD: 'الدرهم المغربي', MYR: 'الرينغيت الماليزي', NZD: 'الدولار النيوزيلندي',
    SGD: 'الدولار السنغافوري', TND: 'الدينار التونسي', ZAR: 'الراند الجنوب أفريقي', LBP: 'الليرة اللبنانية'
  };

  const number = value => Number(value);
  const validRate = row => !!row && number(row.buy) > 0 && number(row.sell) > 0;
  const parseTime = value => {
    const time = Date.parse(value || '');
    return Number.isFinite(time) ? time : 0;
  };
  const freshRate = row => {
    if (!validRate(row)) return false;
    const stamp = parseTime(row.timestampUtc || row.updated_at);
    const age = Date.now() - stamp;
    return !!stamp && age >= -5 * 60 * 1000 && age <= MAX_FRESH_AGE_MS;
  };
  const fmtV250 = (value, max = 3) => number(value).toLocaleString('en-US', { maximumFractionDigits: max });
  const stampText = value => {
    const time = parseTime(value);
    return time ? new Date(time).toLocaleString('ar-SY') : 'وقت التحديث غير متاح';
  };

  async function fetchJson(url, timeoutMs = 12000) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, {
        method: 'GET', cache: 'no-store', signal: controller.signal,
        headers: { Accept: 'application/json' }
      });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return await response.json();
    } catch (error) {
      if (error && error.name === 'AbortError') throw new Error('انتهت مهلة الاتصال بعد ' + Math.round(timeoutMs / 1000) + ' ثانية');
      throw error;
    } finally { clearTimeout(timeout); }
  }

  function loadCache() {
    try {
      const saved = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      return saved && saved.data ? saved.data : saved;
    } catch (_) { return null; }
  }
  function saveCache(data) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify({ data, updatedAt: new Date().toISOString() })); }
    catch (_) { /* Keep the live result visible if local storage is unavailable. */ }
  }
  function getMarketRows(data) {
    const base = Array.isArray(data && data.marketRates) ? data.marketRates : [];
    const effective = Array.isArray(data && data.effectiveRates) ? data.effectiveRates : [];
    const byCurrency = new Map();
    base.forEach(row => { if (row && row.currency) byCurrency.set(row.currency, row); });
    effective.forEach(row => { if (row && row.currency) byCurrency.set(row.currency, row); });
    return [...byCurrency.values()];
  }

  async function fetchLiraScope() {
    const data = await fetchJson(LIRASCOPE_URL);
    const marketRows = getMarketRows(data)
      .filter(row => row && row.currency && validRate(row))
      .map(row => ({ ...row, timestampUtc: row.timestampUtc || data.timestampUtc || '' }));
    const usd = marketRows.find(row => row.currency === 'USD');
    if (!freshRate(usd)) throw new Error('وصل رد LiraScope لكن سعر الدولار لا يحمل وقت تحديث صالحاً وحديثاً');
    const officialRows = (Array.isArray(data.cbsRates) ? data.cbsRates : []).filter(row => row && row.currency && validRate(row));
    return { marketRows, marketUsd: usd, officialRows, source: 'LiraScope — أسعار السوق السورية العامة', marketTimestamp: usd.timestampUtc || data.timestampUtc || '' };
  }

  async function fetchLiratyFallback() {
    const data = await fetchJson(LIRATY_URL);
    const timestamp = data.updated_at || '';
    if (!parseTime(timestamp) || !Array.isArray(data.rates)) throw new Error('استجابة Liraty لا تحتوي أسعاراً أو وقت تحديث صالحاً');
    const marketRows = data.rates.filter(row => row && row.code && validRate(row)).map(row => ({
      currency: row.code, buy: number(row.buy), sell: number(row.sell),
      mid: (number(row.buy) + number(row.sell)) / 2, timestampUtc: timestamp, source: 'Liraty'
    }));
    const usd = marketRows.find(row => row.currency === 'USD');
    if (!freshRate(usd)) throw new Error('سعر Liraty قديم أو غير مكتمل');
    const official = data.official && validRate(data.official) ? [{
      currency: 'USD', buy: number(data.official.buy), sell: number(data.official.sell),
      mid: (number(data.official.buy) + number(data.official.sell)) / 2,
      timestampUtc: data.official.updated_at || timestamp, source: 'Liraty / النشرة الرسمية'
    }] : [];
    return {
      marketRows, marketUsd: usd, officialRows: official,
      source: 'Liraty — سوق دمشق كمرجع عام؛ لا توجد قراءة مستقلة موثقة لحمص',
      marketTimestamp: timestamp
    };
  }

  async function fetchOfficialFallback() {
    const data = await fetchJson('https://liraty.com/api/v1/official', 10000);
    if (data.code !== 'USD' || !validRate(data) || !parseTime(data.updated_at)) throw new Error('بيانات النشرة الرسمية من Liraty غير مكتملة');
    return {
      currency: 'USD', buy: number(data.buy), sell: number(data.sell),
      mid: (number(data.buy) + number(data.sell)) / 2,
      timestampUtc: data.updated_at, source: 'Liraty / النشرة الرسمية'
    };
  }

  function renderTable(data, fromCache) {
    const body = $v250('liveCurrencyRows');
    if (!body) return;
    const official = Array.isArray(data.cbsRates) ? data.cbsRates : [];
    const market = getMarketRows(data);
    const codes = [...new Set([...official, ...market].map(row => row && row.currency).filter(Boolean))];
    if (!codes.length) {
      body.innerHTML = '<tr><td colspan="3">لا توجد أسعار متاحة حالياً. احتفظنا بسعر الحساب اليدوي دون تغييره.</td></tr>';
      return;
    }
    const ordered = Object.keys(currencyNames).filter(code => codes.includes(code)).concat(codes.filter(code => !currencyNames[code]));
    const pair = row => !validRate(row) ? '—' : fmtV250(row.buy) + ' / ' + fmtV250(row.sell) + ' جديدة<br><small>' + fmtV250(number(row.buy) * 100, 0) + ' / ' + fmtV250(number(row.sell) * 100, 0) + ' قديمة</small>';
    body.innerHTML = ordered.map(code => {
      const officialRow = official.find(row => row.currency === code);
      const marketRow = market.find(row => row.currency === code);
      return '<tr><td><b>' + (currencyNames[code] || code) + '</b><br><small>' + code + '</small></td><td>' + pair(officialRow) + '</td><td>' + pair(marketRow) + '</td></tr>';
    }).join('');
    const status = $v250('liveRatesStatus');
    if (status && fromCache) status.textContent = 'آخر بيانات محفوظة — ' + stampText(data.timestampUtc) + ' — الأسعار ليست قراءة مباشرة.';
  }

  async function refreshLiveRatesV250() {
    const status = $v250('liveRatesStatus');
    const network = $v250('networkState');
    const button = $v250('refreshLiveRates');
    if (!status) return;
    const cached = loadCache();
    status.textContent = 'جارٍ فحص مصدرين للأسعار؛ لن نخلط سعر دمشق مع سعر حمص المحلي…';
    if (network) network.textContent = status.textContent;
    if (button) button.disabled = true;
    let live = null;
    const errors = [];
    try {
      // Probe both providers together. The first valid response wins, so a
      // stalled primary does not add another full timeout before fallback.
      let pending = 2;
      live = await new Promise(resolve => {
        let settled = false;
        const finish = result => {
          if (settled) return;
          if (result) {
            settled = true;
            resolve(result);
            return;
          }
          pending -= 1;
          if (pending === 0) resolve(null);
        };
        fetchLiraScope()
          .then(finish)
          .catch(error => { errors.push('LiraScope: ' + (error.message || 'تعذر الاتصال')); finish(null); });
        fetchLiratyFallback()
          .then(finish)
          .catch(error => { errors.push('Liraty: ' + (error.message || 'تعذر الاتصال')); finish(null); });
      });
      const cachedOfficialRows = Array.isArray(cached && cached.cbsRates) ? cached.cbsRates : [];
      let officialRows = live && Array.isArray(live.officialRows) ? live.officialRows.slice() : cachedOfficialRows.slice();
      let official = officialRows.find(row => row.currency === 'USD' && validRate(row));
      if (!official) {
        try {
          official = await fetchOfficialFallback();
          officialRows = officialRows.filter(row => row.currency !== 'USD').concat(official);
        } catch (error) { errors.push('النشرة الرسمية: ' + (error.message || 'تعذر الاتصال')); }
      }
      const cachedMarketRows = getMarketRows(cached || {});
      const cachedUsd = cachedMarketRows.find(row => row.currency === 'USD' && validRate(row));
      const liveUsd = live && live.marketUsd;
      const selectedMarket = liveUsd || cachedUsd || null;
      const selectedRows = live ? live.marketRows : cachedMarketRows;
      const source = live ? live.source : (cached ? 'آخر سعر سوق محفوظ' : 'لا يوجد مصدر سوق متاح');
      const timestamp = live ? live.marketTimestamp : (cachedUsd && (cachedUsd.timestampUtc || cached.timestampUtc)) || '';
      const displayData = {
        cbsRates: officialRows, marketRates: selectedRows, effectiveRates: selectedRows,
        timestampUtc: timestamp || (cached && cached.timestampUtc) || '', source
      };
      if (live && liveUsd) saveCache(displayData);
      if (live || cached) renderTable(displayData, !live); else renderTable(displayData, false);

      // No valid market observation? Keep the manually stored rate and local products untouched.
      if (selectedMarket && validRate(selectedMarket) && typeof settings !== 'undefined') {
        const oldBuy = number(settings.parallelBuyRate || 0);
        const oldSell = number(settings.parallelSellRate || 0);
        settings.parallelBuyRate = number(selectedMarket.buy) * OLD_POUND_FACTOR_V250;
        settings.parallelSellRate = number(selectedMarket.sell) * OLD_POUND_FACTOR_V250;
        settings.rateSource = live ? source : 'آخر سعر سوق محفوظ';
        if (live) settings.lastRateUpdate = timestamp;
        if (official && validRate(official)) {
          settings.officialBuyRate = number(official.buy) * OLD_POUND_FACTOR_V250;
          settings.officialSellRate = number(official.sell) * OLD_POUND_FACTOR_V250;
        }
        if (typeof normalizeRateSettings === 'function') normalizeRateSettings();
        try { localStorage.setItem('daftar_settings', JSON.stringify(settings)); } catch (_) {}
        const changed = Math.abs(oldBuy - settings.parallelBuyRate) > 0.001 || Math.abs(oldSell - settings.parallelSellRate) > 0.001;
        if (changed && typeof repriceProducts === 'function') await repriceProducts();
        else if (typeof updateRateUI === 'function') updateRateUI();
      } else if (official && validRate(official) && typeof settings !== 'undefined') {
        settings.officialBuyRate = number(official.buy) * OLD_POUND_FACTOR_V250;
        settings.officialSellRate = number(official.sell) * OLD_POUND_FACTOR_V250;
        try { localStorage.setItem('daftar_settings', JSON.stringify(settings)); } catch (_) {}
        if (typeof updateRateUI === 'function') updateRateUI();
      }

      let message;
      if (live) {
        message = 'تم تحديث الأسعار مباشرة من ' + source + ' — شراء الدولار ' + fmtV250(liveUsd.buy) + ' ومبيعه ' + fmtV250(liveUsd.sell) + ' ليرة جديدة — ' + stampText(timestamp) + '. ' +
          (live.source.startsWith('Liraty') ? 'تنبيه: مصدر Liraty يصف سعر حمص بأنه مرجع مبني على دمشق، وليس رصداً مستقلاً لحمص.' : 'السعر مرجع عام لسوريا وليس تسعيراً مستقلاً لحمص.');
      } else if (selectedMarket) {
        message = 'تعذر جلب سعر مباشر؛ نعرض آخر سعر محفوظ من ' + source + ' — شراء ' + fmtV250(selectedMarket.buy) + ' ومبيع ' + fmtV250(selectedMarket.sell) + ' ليرة جديدة — ' + stampText(timestamp) + '.';
      } else {
        message = 'تعذر جلب أسعار السوق ولا توجد قراءة محفوظة. لم نغيّر السعر اليدوي أو بيانات المواد. ' + errors.join(' | ');
      }
      if (errors.length && live) message += ' — ملاحظة: ' + errors.join(' | ');
      status.textContent = message;
      if (network) network.textContent = message;
      const rateStatus = $v250('rateStatus');
      if (rateStatus && selectedMarket) rateStatus.textContent = 'مصدر سعر السوق: ' + (live ? source : 'آخر سعر محفوظ') + ' — ' + stampText(timestamp) + ' — تم الحفاظ على فواتير الشراء الأصلية.';
    } catch (error) {
      const marketRows = getMarketRows(cached || {});
      const old = marketRows.find(row => row.currency === 'USD' && validRate(row));
      if (cached) renderTable(cached, true);
      const message = old ? 'حدث خطأ أثناء التحديث؛ بقي آخر سعر محفوظ دون فقد بياناتك. ' + (error.message || '') : 'تعذر تحديث أسعار الصرف. لم نغيّر السعر اليدوي أو المنتجات. ' + (error.message || '');
      status.textContent = message;
      if (network) network.textContent = message;
    } finally { if (button) button.disabled = false; }
  }

  const oldButton = $v250('refreshLiveRates');
  if (oldButton && oldButton.parentNode) {
    const cleanButton = oldButton.cloneNode(true);
    oldButton.parentNode.replaceChild(cleanButton, oldButton);
    cleanButton.addEventListener('click', refreshLiveRatesV250);
  }
  const refreshInfo = $v250('refreshInfo');
  if (refreshInfo) refreshInfo.onclick = refreshLiveRatesV250;
  window.refreshLiveRates = refreshLiveRatesV250;
  window.refreshRates = refreshLiveRatesV250;
  window.addEventListener('online', () => {
    if (document.visibilityState === 'visible') setTimeout(refreshLiveRatesV250, 1500);
  });
  try {
    const cached = loadCache();
    if (cached) renderTable(cached, true);
    else {
      const body = $v250('liveCurrencyRows');
      if (body) body.innerHTML = '<tr><td colspan="3">بانتظار أول تحديث مباشر لأسعار العملات.</td></tr>';
    }
  } catch (_) {
    const body = $v250('liveCurrencyRows');
    if (body) body.innerHTML = '<tr><td colspan="3">يتعذر قراءة الذاكرة المؤقتة؛ اضغط تحديث السعر المباشر.</td></tr>';
  }
})();
