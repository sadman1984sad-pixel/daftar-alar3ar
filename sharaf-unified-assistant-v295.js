/* Sharaf Unified Assistant v295 — content search, historical day, sports-to-TV handoff. */
(()=>{'use strict';
if(window.__sharafUnifiedAssistantV295)return;window.__sharafUnifiedAssistantV295=true;
const $=id=>document.getElementById(id),norm=s=>String(s||'').toLocaleLowerCase('ar').normalize('NFD').replace(/[\u064b-\u065f\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[ؤئ]/g,'ء').replace(/ة/g,'ه').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim(),wait=ms=>new Promise(r=>setTimeout(r,ms));
const cleanQuery=q=>norm(q).replace(/^(يا )?(مساعد شرف|يا شرف|شرف) /,'').replace(/^(اعطني|اعطيني|اعطني لي|اريد|بدي|ما هي|ما هو|ابحث عن|ابحث|فتش عن|فتش|ما قصة|قصة|احكي لي قصة|حدثني عن|حدثني|احكي لي|من هو|من هي) /,'').replace(/^(اعطني|اعطيني|اريد|بدي|قصة|قصه|النبي|الرسول|الشيخ|السيد) /,'').replace(/^(النبي|الرسول|الشيخ|السيد) /,'').replace(/(من فضلك|لو سمحت|في المنصة|في كل المنصة)$/,'').trim();
function matchingText(root,query){
 const q=norm(query),tokens=q.split(' ').filter(x=>x.length>1);if(!tokens.length)return [];
 const candidates=[...root.querySelectorAll('article,li,.history-event,.history-card,.religion-card,.religion-result,.culture-card,.card,[data-history-query]')],out=[];
 for(const el of candidates){const txt=norm(el.innerText||el.textContent||'');if(!txt)continue;const hits=tokens.filter(t=>txt.includes(t)).length,score=hits/tokens.length;if(score>=.7)out.push({el,score,text:(el.innerText||el.textContent||'').replace(/\s+/g,' ').trim()});}
 return out.sort((a,b)=>b.score-a.score||a.text.length-b.text.length).slice(0,8);
}
async function searchContent(q,ctx){
 const term=cleanQuery(q),n=norm(q),story=/(قصه|احكي|حدثني|من هو|من هي)/.test(n);if(!term)return null;
 const hi=$('historySearch'),ri=$('religionSearch');if(hi){hi.value=term;hi.dispatchEvent(new Event('input',{bubbles:true}));}if(ri){ri.value=term;ri.dispatchEvent(new Event('input',{bubbles:true}));}await wait(450);
 const hh=matchingText($('humanhistory')||document,term),rh=matchingText($('religionshistory')||document,term),global=[];
 for(const p of document.querySelectorAll('main>.panel')){const hits=matchingText(p,term);if(hits.length)global.push({id:p.id,label:p.querySelector('h1,h2,h3')?.textContent?.trim()||p.id,hits:hits.slice(0,3)});}
 const target=story?(rh.length?'religionshistory':hh.length?'humanhistory':global[0]?.id):hh.length?'humanhistory':rh.length?'religionshistory':global[0]?.id;
 if(!target&&!global.length)return 'لم أجد محتوى مطابقاً لعبارة «'+term+'» في المحتوى المحمّل. جرّب اسماً أو عبارة أخرى.';
 const section=target||global[0].id;await ctx.go(section);await wait(220);
 const chosen=section==='humanhistory'?hh:section==='religionshistory'?rh:[],best=chosen[0];
 if(best){best.el.scrollIntoView({behavior:'smooth',block:'center'});best.el.style.outline='2px solid #45c7ff';best.el.style.outlineOffset='3px';setTimeout(()=>{best.el.style.outline='';best.el.style.outlineOffset=''},4500);}
 const result=best?(story?'وجدت محتوى مرتبطاً بـ «'+term+'» في '+(section==='humanhistory'?'موسوعة التاريخ':'موسوعة الأديان والأنبياء')+'. ':'وجدت نتيجة عن «'+term+'». ')+best.text.slice(0,850):'وجدت إشارات إلى «'+term+'» في أقسام: '+global.slice(0,5).map(x=>x.label).join('، ')+'. فتحت القسم الأقرب؛ راجع النتائج المعروضة فيه.';
 ctx.showQuickResult?.(result.slice(0,1000));return result.slice(0,1000);
}
async function historicalToday(ctx){
 const parts=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Damascus',month:'2-digit',day:'2-digit'}).formatToParts(new Date()),m=parts.find(x=>x.type==='month')?.value,d=parts.find(x=>x.type==='day')?.value;
 if(!m||!d)return 'تعذر تحديد تاريخ اليوم بتوقيت سوريا.';
 if(!navigator.onLine){await ctx.go('humanhistory');return 'عرض أحداث هذا اليوم يحتاج إلى اتصال بالإنترنت. فتحت موسوعة التاريخ للمحتوى المحفوظ.';}
 let data=null,lang='ar';
 for(const url of [`https://ar.wikipedia.org/api/rest_v1/feed/onthisday/events/${m}/${d}`,`https://en.wikipedia.org/api/rest_v1/feed/onthisday/events/${m}/${d}`]){try{const c=new AbortController(),t=setTimeout(()=>c.abort(),9000),r=await fetch(url,{signal:c.signal,cache:'no-store'});clearTimeout(t);if(r.ok){data=await r.json();lang=url.includes('ar.wikipedia')?'ar':'en';if(data.events?.length)break;}}catch(e){}}
 await ctx.go('humanhistory');if(!data?.events?.length)return 'فتحت موسوعة التاريخ، لكن خدمة أحداث هذا اليوم لم تُرجع بيانات حالياً. حاول لاحقاً.';
 const ev=data.events.slice(0,6).map(e=>e.year+'م: '+(e.text||e.pages?.[0]?.titles?.normalized||'حدث تاريخي'));
 const result='أحداث وقعت في مثل هذا اليوم، '+d+'/'+m+': '+ev.join('؛ ')+(lang==='en'?' (المصدر المتاح باللغة الإنجليزية)':'')+'. المصدر: ويكيبيديا، صفحة أحداث اليوم.';
 ctx.showQuickResult?.(result.slice(0,1300));return result.slice(0,1300);
}
async function sportsAndChannels(q,ctx){
 const summary=await ctx.sportsCommand(q),cards=[...($('matchList')?.querySelectorAll('.match-card')||[])];
 if(!cards.length)return summary+' لم تظهر مباريات في الجدول الحالي، لذلك لم أفتح قائمة قنوات غير مرتبطة بمباراة.';
 const b=cards[0].querySelector('[data-watch-match]');if(!b)return summary;
 const detail={home:b.dataset.home||'',away:b.dataset.away||'',league:b.dataset.league||''};
 if(typeof window.showSharafPanel==='function')await window.showSharafPanel('television');
 if(typeof window.sharafLoadSectionAssets==='function')await window.sharafLoadSectionAssets('television');
 window.dispatchEvent(new CustomEvent('sharaf:find-match-channels',{detail}));await wait(900);
 const names=[...($('stv2-channel-list')?.querySelectorAll('[data-channel-card] .stv2-channel-info strong')||[])].slice(0,10).map(x=>x.textContent.trim()).filter(Boolean);
 return summary+' المباراة الأولى: '+detail.home+' × '+detail.away+' ('+detail.league+'). فتحت تلفزيون شرف وعرضت القنوات الرياضية المتاحة في مكتبتك'+(names.length?': '+names.join('، '):'.')+' تنبيه: هذه خيارات قنوات رياضية متاحة وليست تأكيداً لامتلاكها حقوق نقل هذه المباراة تحديداً.';
}
async function handle(q,ctx){
 const n=norm(q);
 if(/(ماذا حدث اليوم|شو صار اليوم|ماذا جرى اليوم|احداث اليوم|اليوم في التاريخ|في مثل هذا اليوم)/.test(n))return historicalToday(ctx);
 if(/(القنوات الناقله|قنوات ناقله|القنوات الناقله للمباريات)/.test(n))return sportsAndChannels(q,ctx);
 if(/(مباريات اليوم|المباريات اليوم|ما مباريات اليوم|جدول مباريات اليوم)/.test(n))return ctx.sportsCommand(q);
 if(/(قصة|قصه|احكي لي|حدثني عن|من هو|من هي|ابحث عن|ابحث|فتش عن|فتش)/.test(n)||/^(موسى|النبي موسى|الدوله العثمانيه|الامبراطوريه العثمانيه)$/.test(n))return searchContent(q,ctx);
 return null;
}
window.SharafUnifiedAssistant={version:'v295',handle};
})();