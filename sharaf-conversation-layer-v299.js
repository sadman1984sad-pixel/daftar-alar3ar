/* Sharaf Conversational Knowledge Layer v299
 * Local-first, grounded search over loaded platform content.
 * No fabricated answers and no client-side API secrets.
 */
(()=>{'use strict';
if(window.__sharafConversationLayerV299)return;
window.__sharafConversationLayerV299=true;
const norm=s=>String(s||'').toLocaleLowerCase('ar').normalize('NFD')
 .replace(/[\u064b-\u065f\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي')
 .replace(/ة/g,'ه').replace(/[ؤئ]/g,'ء').replace(/[^\p{L}\p{N}\s]/gu,' ')
 .replace(/\s+/g,' ').trim();
const STOP=new Set(('يا من فضلك لو سمحت اريد بدي اعطني اعطيني ممكن هل ما ماذا كيف متى اين وين هو هي عن في على الى من هذا هذه ذلك تلك مع او و ثم لي').split(' '));
const tokens=s=>norm(s).split(' ').filter(x=>x.length>1&&!STOP.has(x));
let lastTopic=null;
function candidates(){
 const out=[],seen=new Set();
 document.querySelectorAll('main>.panel').forEach(panel=>{
  const pid=panel.id,section=panel.querySelector('h1,h2,h3')?.textContent?.trim()||pid;
  panel.querySelectorAll('h1,h2,h3,h4,article,li,[data-history-query],.card,.news-item,.directory-entry,.offer-card,.match-card,.sy-result').forEach(el=>{
   if(seen.has(el)||el.closest('[hidden]')||el.offsetParent===null)return;
   seen.add(el);const text=(el.innerText||el.textContent||'').replace(/\s+/g,' ').trim();
   if(text.length<18||text.length>2600)return;
   out.push({el,panel:pid,section,text});
  });
 });
 return out;
}
function search(q){
 const query=tokens(q);if(!query.length)return [];
 const qn=norm(q);
 return candidates().map(item=>{
  const body=norm(item.text),head=norm(item.section),hit=query.filter(t=>body.includes(t)).length;
  const coverage=hit/query.length;
  const density=hit/Math.max(5,Math.min(24,body.split(' ').length));
  const phrase=body.includes(qn)?0.8:0;
  const sectionHit=query.some(t=>head.includes(t))?0.18:0;
  return {...item,score:coverage*.72+density*.10+phrase+sectionHit,hit,coverage};
 }).filter(x=>x.hit>0&&x.coverage>=Math.min(.45,query.length===1?1:.5))
 .sort((a,b)=>b.score-a.score||a.text.length-b.text.length).slice(0,6);
}
function show(ctx,msg){ctx.showQuickResult?.(msg);return msg;}
async function groundedAnswer(q,ctx){
 const follow=/^(و(ماذا|ما|كيف|كم|هل)|وماذا|وكم|اشرح اكثر|المزيد|تابع|اكمل|وضح اكثر|ما قصته|ما قصتها)$/.test(norm(q));
 const query=follow&&lastTopic?lastTopic:q;
 const found=search(query);
 if(!found.length){
  if(follow&&lastTopic)return show(ctx,'لم أجد تفاصيل إضافية عن «'+lastTopic+'» في المحتوى المحمّل حالياً. يمكنك صياغة سؤال أدق أو فتح القسم المرتبط.');
  return null;
 }
 const best=found[0];
 lastTopic=query;
 if(best.panel&&typeof ctx.go==='function')await ctx.go(best.panel);
 await new Promise(r=>setTimeout(r,120));
 best.el.scrollIntoView?.({behavior:'smooth',block:'center'});
 const old=best.el.style.outline;best.el.style.outline='2px solid #45c7ff';best.el.style.outlineOffset='3px';
 setTimeout(()=>{best.el.style.outline=old;best.el.style.outlineOffset=''},3500);
 const excerpt=best.text.length>950?best.text.slice(0,947)+'…':best.text;
 const extra=found.length>1?' وجدت أيضاً '+(found.length-1)+' نتيجة ذات صلة في المنصة.':'';
 return show(ctx,'وجدت هذه المعلومات في قسم «'+best.section+'»: '+excerpt+extra);
}
const prior=window.SharafUnifiedAssistant;
if(prior&&typeof prior.handle==='function'){
 const oldHandle=prior.handle.bind(prior);
 window.SharafUnifiedAssistant={
  version:'v299',
  async handle(q,ctx){
   const n=norm(q);
   if(/^(مرحبا|اهلا|السلام عليكم|صباح الخير|مساء الخير|كيف حالك|شكرا|شكرا لك)$/.test(n)){
    const reply=/شكرا/.test(n)?'العفو، أنا هنا لمساعدتك في استخدام منصة شرف.':'أهلاً بك. اسألني عن محتوى المنصة أو اطلب مني فتح قسم أو تنفيذ إحدى المهام المتاحة.';
    ctx.showQuickResult?.(reply);return reply;
   }
   const result=await oldHandle(q,ctx);
   if(result){lastTopic=q;return result;}
   // General question fallback searches actual loaded platform text; it does not invent facts.
   const answer=await groundedAnswer(q,ctx);
   if(answer)return answer;
   return null;
  }
 };
}
window.SharafConversationLayer={version:'v299',search:(q)=>search(q).map(x=>({section:x.section,text:x.text.slice(0,500),score:Number(x.score.toFixed(3))}))};
})();