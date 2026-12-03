
// SHARAF v61 — Arabic voice lookup for locally saved item prices.
(function(){
  const $v=id=>document.getElementById(id);
  const normalize=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u064B-\u065F\u0670ـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
  const stop=new Set(['كم','سعر','اسعار','السعر','اريد','اعرض','اعطني','ما','هو','هي','ثمن','ماده','الماده','من','فضلك','لو','سمحت','يا','شرف']);
  const aliases={'سكر':'سكر','السكر':'سكر','شاي':'شاي','الشاي':'شاي','رز':'ارز','الرز':'ارز','ارز':'ارز','زيت':'زيت','الزيت':'زيت','طحين':'طحين','الطحين':'طحين'};
  function queryTerms(q){return normalize(q).split(' ').filter(w=>w&&!stop.has(w)).map(w=>aliases[w]||w)}
  function search(){
    const input=$v('voicePriceQuery'),status=$v('voicePriceStatus'),box=$v('voicePriceResults');if(!input||!box)return;
    const raw=input.value.trim();if(!raw){status.textContent='اكتب اسم المادة أو تحدث للبحث عن سعرها.';box.innerHTML='';return}
    const terms=queryTerms(raw);if(!terms.length)terms.push(normalize(raw));
    const all=Array.isArray(products)?products:[];
    const ranked=all.map(p=>{const n=normalize(p.name),score=terms.reduce((a,t)=>a+(n===t?5:n.includes(t)?3:t.includes(n)&&n?1:0),0);return {p,score}}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,8);
    if(!ranked.length){status.textContent='لم أعثر على مادة مطابقة في قائمة أسعارك المحفوظة.';box.innerHTML='<div class="hint">أضف المادة أولاً من نموذج «إضافة مادة جديدة»، أو جرّب اسماً أقصر. لا يتم اختراع سعر عند عدم وجود سجل.</div>';return}
    status.textContent='نتائج البحث من قائمة أسعارك المحفوظة على هذا الجهاز:';
    box.innerHTML=ranked.map(({p})=>{const retail=Number(p.retailSyp||0),usd=Number(p.retailUsd||0),cost=Number(p.purchaseSyp||0),wholesale=Number(p.wholesaleSyp||0);return `<article class="assistant-search-hit"><strong>${safe(p.name)}</strong><div>سعر المبيع: <b>${retail>0?fmtPrice(retail)+' ل.س':'غير محدد'}</b>${usd>0?' · '+fmtPrice(usd)+' $':''}</div><div>سعر الشراء: ${cost>0?fmtPrice(cost)+' ل.س':'غير محدد'}${wholesale>0?' · سعر الجملة: '+fmtPrice(wholesale)+' ل.س':''}</div><small>القسم: ${safe(p.category||'عام')} ${p.notes?' · '+safe(p.notes):''}</small></article>`}).join('');
  }
  function safe(x){return String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function fmtPrice(n){return Number(n).toLocaleString('ar-SY',{maximumFractionDigits:2})}
  function startVoice(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition,status=$v('voicePriceStatus');if(!SR){status.textContent='ميزة التعرف الصوتي غير مدعومة في هذا المتصفح. استخدم البحث الكتابي أو افتح المنصة بمتصفح يدعم Speech Recognition.';return}const rec=new SR();rec.lang='ar-SY';rec.interimResults=false;rec.maxAlternatives=3;status.textContent='أستمع الآن… قل اسم المادة أو اسأل عن سعرها.';rec.onresult=e=>{const phrase=e.results?.[0]?.[0]?.transcript||'';$v('voicePriceQuery').value=phrase;search()};rec.onerror=e=>{status.textContent=e.error==='not-allowed'?'لم يُسمح باستخدام الميكروفون. فعّل إذن الميكروفون من إعدادات المتصفح.':'تعذر التقاط الصوت. حاول مجدداً أو استخدم الكتابة.'};rec.onend=()=>{if(status.textContent.includes('أستمع'))status.textContent='انتهى الاستماع. يمكنك إعادة المحاولة.'};try{rec.start()}catch(e){status.textContent='تعذر تشغيل الميكروفون حالياً.'}}
  document.addEventListener('DOMContentLoaded',()=>{
    $v('voicePriceSearch')?.addEventListener('click',search);
    $v('voicePriceMic')?.addEventListener('click',startVoice);
    $v('voicePriceQuery')?.addEventListener('keydown',e=>{if(e.key==='Enter')search()});
  });
})();
