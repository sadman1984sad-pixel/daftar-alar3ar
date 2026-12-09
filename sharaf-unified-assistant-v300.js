/* Sharaf Unified Assistant v300 — contextual weather, place and map follow-ups. */
(()=>{'use strict';
if(window.__sharafUnifiedAssistantV298)return;window.__sharafUnifiedAssistantV298=true;
const $=id=>document.getElementById(id),norm=s=>String(s||'').toLocaleLowerCase('ar').normalize('NFD').replace(/[\u064b-\u065f\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[ؤئ]/g,'ء').replace(/ة/g,'ه').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim(),wait=ms=>new Promise(r=>setTimeout(r,ms));
const cleanQuery=q=>norm(q).replace(/^(يا )?(مساعد شرف|يا شرف|شرف) /,'').replace(/^(اعطني|اعطيني|اعطني لي|اريد|بدي|ما هي|ما هو|ابحث عن|ابحث|فتش عن|فتش|ما قصة|قصة|احكي لي قصة|حدثني عن|حدثني|احكي لي|من هو|من هي) /,'').replace(/^(النبي|الرسول|الشيخ|السيد) /,'').replace(/(من فضلك|لو سمحت|في المنصة|في كل المنصة)$/,'').trim();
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
 // Load today's fixtures first, then select the named match rather than blindly choosing the first card.
 const summary=await ctx.sportsCommand(q);
 const cards=[...($('matchList')?.querySelectorAll('.match-card')||[])];
 if(!cards.length)return summary+' لم يظهر لقاء مطابق في جدول المباريات الحالي، لذلك لم أخترع قناة ناقلة.';
 const n=norm(q);
 const teams=n.replace(/(ما هي|ماهي|ما|هي|القنوات|الناقله|الناقل|الناقلة|قنوات|ناقل|تنقل|تنقلها|للمباريات|المباريات|اليوم|اعطني|اعطيني|اريد|بدي|مباراه|مباراة|مباريات|شاهد|مشاهده|مشاهدة|على|في|من|فضلك|لو سمحت)/g,' ').replace(/\s+/g,' ').trim();
 const words=teams.split(' ').filter(w=>w.length>2);
 const ranked=cards.map(card=>{
  const text=norm(card.innerText||'');
  const home=norm(card.querySelector('[data-home]')?.dataset.home||card.dataset.home||'');
  const away=norm(card.querySelector('[data-away]')?.dataset.away||card.dataset.away||'');
  const hay=text+' '+home+' '+away;
  const hits=words.filter(w=>hay.includes(w)).length;
  return {card,home,away,hits,text};
 }).sort((a,b)=>b.hits-a.hits);
 const chosen=ranked[0];
 if(words.length&&chosen.hits===0)return summary+' لم أجد المباراة التي ذكرتها ضمن النتائج الظاهرة، لذلك لم أنتقل إلى مباراة أخرى بالخطأ. جرّب كتابة اسمي الفريقين.';
 const b=chosen.card.querySelector('[data-watch-match]');
 const detail={
  home:b?.dataset.home||chosen.card.dataset.home||chosen.home,
  away:b?.dataset.away||chosen.card.dataset.away||chosen.away,
  league:b?.dataset.league||chosen.card.dataset.league||''
 };
 if(!detail.home&&!detail.away)return summary+' لم أستطع قراءة اسمي الفريقين من بطاقة المباراة.';
 // Open the TV section and ask its channel directory to find sports channels for this fixture.
 const opened=ctx.go?await ctx.go('television'):false;
 if(!opened&&typeof window.showSharafPanel==='function')await window.showSharafPanel('television');
 if(typeof window.sharafLoadSectionAssets==='function')await window.sharafLoadSectionAssets('television');
 for(let i=0;i<30&&!$('stv2-channel-list');i++)await wait(200);
 window.dispatchEvent(new CustomEvent('sharaf:find-match-channels',{detail}));
 await wait(1200);
 const names=[...($('stv2-channel-list')?.querySelectorAll('[data-channel-card] .stv2-channel-info strong')||[])].slice(0,12).map(x=>x.textContent.trim()).filter(Boolean);
 const result='المباراة المحددة: '+(detail.home||'الفريق الأول')+' × '+(detail.away||'الفريق الثاني')+(detail.league?' ('+detail.league+')':'')+'. انتقلت إلى تلفزيون شرف وبحثت عن القنوات الرياضية المرتبطة بالمباراة'+(names.length?': '+names.join('، '):'، لكن لم تظهر قناة مطابقة في مكتبة القنوات الحالية')+'. القنوات المتاحة لا تعني بالضرورة امتلاك حقوق نقل المباراة؛ اختر قناة متاحة من القائمة لبدء التشغيل.';
 ctx.showQuickResult?.(result.slice(0,1100));
 return result.slice(0,1100);
}
async function handle(q,ctx){
 const n=norm(q);
 // Unified intent router: execute existing section capabilities before generic content search.
 if(/(المسافه بين|المسافة بين|المسافه من|المسافة من|كم تبعد|كم المسافه|كم المسافة|المسافه الجويه|المسافة الجوية|ارسم طريق|طريق الى|خريطه|خريطة)/.test(n)&&ctx.mapCommand)return ctx.mapCommand(q);\
 if(/(طقس|الطقس|حالة الجو|درجه الحراره|درجة الحرارة|توقعات الجو|النشرة الجوية)/.test(n)&&ctx.weatherCommand)return ctx.weatherCommand(q);\
 if(conversationTopic?.kind==='weather'&&/(معلومات عنها|معلومات عنه|تفاصيل عنها|تفاصيل عنه|اخبرني عنها|حدثني عنها|كيف الطقس|كيف الجو)/.test(n)&&ctx.weatherCommand)return ctx.weatherCommand('طقس '+conversationTopic.city+' معلومات تفصيلية');
 if(/(سجل|سجّل|اضف|أضف|ضيف|دين على|دين ل|سجل دين|تسجيل دين|اعرض ديوني|اعرض الديون|كم ديوني|احذف دين|امسح دين|مستحقات|موعد سداد)/.test(n)&&ctx.debtCommand)return ctx.debtCommand(q);
 if(/(شغل|شغّل|افتح|استمع).*(اذاعه|اذاعة|محطه|محطة|الراديو|القرآن|القران|عبدالباسط|عبد الباسط)/.test(n)&&ctx.radioCommand)return ctx.radioCommand(q);
 if(/(شغل|شغّل|افتح).*(قناه|قناة|التلفزيون|التلفاز)/.test(n)&&ctx.televisionCommand)return ctx.televisionCommand(q);
 if(/(ابحث|فتش).*(قناه|قناة)/.test(n)&&ctx.findTelevisionChannel)return ctx.findTelevisionChannel(q);
 if(/(سعر|ثمن|اسعار|الاسعار|كم سعر|اعطني سعر|اعطيني سعر|بكم|تكلفه|تكلفة)/.test(n)){
   if(ctx.priceCommand)return ctx.priceCommand(q);
   if(ctx.quickMaterialPrice){const hit=await ctx.quickMaterialPrice(q);if(hit)return hit;}
 }
 // A bare material name is a valid price-search request (e.g. "سكر").
 if(n.split(' ').length<=3&&!/(افتح|شغل|شغ ل|اذهب|انتقل|طقس|اخبار|مباريات|الراديو|التلفزيون|قناة|احسب|دين|خريطه|المسافه|المسافة|مرحبا|السلام|مساعده)/.test(n)&&ctx.quickMaterialPrice){
   const hit=await ctx.quickMaterialPrice(q);if(hit)return hit;
 }
 if(/^(افتح|اذهب الى|انتقل الى|روح على) /.test(n)&&ctx.sectionCommand){const id=ctx.sectionCommand(q);if(id)return (await ctx.go(id))?'فتحت قسم '+id+'.':'تعذر فتح القسم المطلوب.';}
 if(/(ماذا حدث اليوم|شو صار اليوم|ماذا جرى اليوم|احداث اليوم|اليوم في التاريخ|في مثل هذا اليوم)/.test(n))return historicalToday(ctx);
 if(/(القنوات الناقله|قنوات ناقله|القنوات الناقله للمباريات|القنوات التي تنقل|ما هي القنوات|ماهي القنوات|اي قناه تنقل|اي قناة تنقل|على اي قناه|على أي قناة|ناقل للمباراه|ناقل للمباراة)/.test(n))return sportsAndChannels(q,ctx);
 // A named fixture is also a request to locate its broadcast options in Sharaf TV.
 if(/(مباراه|مباراة|يلعب|تلعب|ضد|مواجهه|مواجهة|لقاء|متى يلعب|متى تلعب)/.test(n)&&/(ريال|برشلونه|برشلونة|ليفربول|مانشستر|ارسنال|أرسنال|تشيلسي|بايرن|دورتموند|باريس|ميلان|انتر|يوفنتوس|روما|اتلتيكو|اتليتكو|الهلال|النصر|الاتحاد|الاهلي|الزمالك|المنتخب|سوريا|مصر|الارجنتين|البرازيل|فرنسا|انجلترا|اسبانيا|المانيا)/.test(n))return sportsAndChannels(q,ctx);
 if(/(مباريات اليوم|المباريات اليوم|ما مباريات اليوم|جدول مباريات اليوم)/.test(n))return ctx.sportsCommand(q);
 if(/(قصة|قصه|احكي لي|حدثني عن|من هو|من هي|ما هو|ما هي|اشرح|فسر|معلومات عن|ابحث عن|ابحث|فتش عن|فتش|اين اجد|وين الاقي)/.test(n)||/^(موسى|النبي موسى|الدوله العثمانيه|الامبراطوريه العثمانيه)$/.test(n))return searchContent(q,ctx);
 return null;
}
// Short follow-up questions inherit the current topic during this session.
let conversationTopic=null;
const baseHandle=handle;
async function conversationalHandle(q,ctx){
 const raw=String(q||'').trim(),n=norm(raw);
 const followup=/(سعره|سعرها|ثمنه|ثمنها|بالدولار|بالليره|بالليرة|وماذا عنه|وماذا عنها|وكم|وكيف|وهل|وما هو|وما هي)/.test(n);
 if(followup&&conversationTopic?.kind==='price'&&ctx.quickMaterialPrice){
  const result=await ctx.quickMaterialPrice('سعر '+conversationTopic.material);
  if(result)return result;
 }
 const result=await baseHandle(raw,ctx);
 if(result){
  if(/(سعر|ثمن|بكم)/.test(n)||((n.split(' ').length<=3)&&!/(افتح|شغل|طقس|اخبار|مباريات|الراديو|التلفزيون|قناة|دين|خريطه|المسافه|مرحبا)/.test(n)&&/سعر/.test(norm(result)))){
   const material=n.replace(/(اعطني|اعطيني|كم|سعر|ثمن|بكم|اليوم|الان|الآن|من فضلك|لو سمحت)/g,' ').replace(/\s+/g,' ').trim()||n;
   if(material)conversationTopic={kind:'price',material:material.split(' ').slice(-3).join(' ')};
  }else if(/(طقس|الطقس|حالة الجو|درجة الحرارة)/.test(n)){const city=raw.match(/(ريف دمشق|دمشق|حمص|حماة|حلب|اللاذقية|طرطوس|إدلب|درعا|السويداء|دير الزور|الرقة|الحسكة|القنيطرة)/)?.[1]||conversationTopic?.city||'دمشق';conversationTopic={kind:'weather',city};}\
  else if(/(المسافه|المسافة|خريطه|خريطة)/.test(n))conversationTopic={kind:'map',query:raw};
  else if(/(دين|سجل|سداد|مستحقات)/.test(n))conversationTopic={kind:'debt',query:raw};
  else if(/(اذاعه|اذاعة|قناه|قناة|شغل)/.test(n))conversationTopic={kind:'media',query:raw};
  else if(/(قصة|قصه|حدثني|اشرح|ما هو|ما هي|من هو|من هي|معلومات عن)/.test(n))conversationTopic={kind:'knowledge',query:raw};
 }
 return result;
}
window.SharafUnifiedAssistant={version:'v300',handle:conversationalHandle};
})();