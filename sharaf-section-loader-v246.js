/* Sharaf Platform v246 — load heavy section assets only when the section is opened. */
(()=> {
 'use strict';
 const groups={
  radio:{css:['./sharaf-radio-v232.css?v=232','./sharaf-radio-v233.css?v=233','./sharaf-radio-v234.css?v=234','./sharaf-radio-v235.css?v=235','./sharaf-radio-v236.css?v=236','./sharaf-radio-v237.css?v=237'],js:['./sharaf-radio-v234.js?v=234']},
  television:{css:['./sharaf-television-v180.css?v=182','./sharaf-television-global-v183.css?v=184','./sharaf-television-satellite-v186.css?v=187','./sharaf-television-global-v185.css?v=185','./sharaf-tv-dramalive-v200.css?v=202','./sharaf-tv-dramalive-v210.css?v=219','./sharaf-tv-player-v219.css?v=219','./sharaf-tv-player-v220.css?v=224'],js:['./sharaf-television-v180.js?v=192','./sharaf-television-global-v185.js?v=185','./sharaf-television-satellite-v186.js?v=193','./sharaf-tv-dramalive-v228.js?v=228','./sharaf-tv-player-v219.js?v=222','./sharaf-tv-player-v224.js?v=224']}
 };
 const cssPromises=new Map(),jsPromises=new Map(),sectionPromises=new Map();
 function loadCss(url){if(cssPromises.has(url))return cssPromises.get(url);const p=new Promise((resolve,reject)=>{const link=document.createElement('link');link.rel='stylesheet';link.href=url;link.onload=resolve;link.onerror=()=>{link.remove();reject(new Error('تعذر تحميل تنسيق '+url))};document.head.appendChild(link)});cssPromises.set(url,p);return p}
 function loadJs(url){if(jsPromises.has(url))return jsPromises.get(url);const p=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=url;script.async=false;script.onload=resolve;script.onerror=()=>{script.remove();reject(new Error('تعذر تحميل ملف القسم '+url))};document.body.appendChild(script)});jsPromises.set(url,p);return p}
 function loadSectionAssets(section){const group=groups[section];if(!group)return Promise.resolve();if(sectionPromises.has(section))return sectionPromises.get(section);const task=(async()=>{await Promise.all(group.css.map(loadCss));for(const url of group.js)await loadJs(url)})().catch(error=>{sectionPromises.delete(section);console.error('[Sharaf lazy loader]',error);throw error});sectionPromises.set(section,task);return task}
 window.sharafLoadSectionAssets=loadSectionAssets;
 const original=window.showSharafPanel;
 if(typeof original==='function'){let latestRequest=0;window.showSharafPanel=function(target){const request=++latestRequest;return loadSectionAssets(target).catch(()=>{}).then(()=>{if(request===latestRequest)return original(target)})}}
 const initiallyOpen=document.querySelector('main>.panel.active')?.id;if(initiallyOpen&&groups[initiallyOpen])loadSectionAssets(initiallyOpen).catch(()=>{});
})();