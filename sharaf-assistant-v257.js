/* Sharaf v257 — assistant usability and intent improvements */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u064b-\u065f\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[ؤئ]/g,'ء').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
const names={home:'الرئيسية',products:'الأسعار والتجارة',rates:'الاقتصاد والأسواق',weather:'الطقس',news:'الأخبار',services:'دليل شرف',emergency:'الطوارئ والخدمات',notifications:'مركز التنبيهات',education:'شرف التعليم',recipes:'وصفاتي',planting:'الزراعة',livestock:'تربية الحيوانات',telecom:'الاتصالات',matches:'الرياضة',television:'تلفزيون شرف',radio:'راديو شرف',backup:'النسخ الاحتياطي',calc:'الحاسبة',knowledge:'المعرفة'};
function openTab(id){const b=document.querySelector('[data-tab="'+id+'"]');if(b)b.click();else{const p=$(''+id);if(p)p.scrollIntoView({behavior:'smooth'});}}
function append(text,tab){const chat=$('assistantChat');if(!chat)return;const box=document.createElement('div');box.className='assistant-message bot';const p=document.createElement('p');p.textContent=text;box.append(p);if(tab&&names[tab]){const b=document.createElement('button');b.type='button';b.className='assistant-open-section';b.textContent='فتح قسم '+names[tab];b.addEventListener('click',()=>openTab(tab));box.append(b);}chat.append(box);chat.scrollTop=chat.scrollHeight;}
function respond(q){
 const t=norm(q);
 const patterns=[
 [/سعر|اسعار|دولار|صرف|ذهب|ليره|مواد غذائيه/,'rates','يمكنك مراجعة أسعار الصرف والأسعار المحلية من قسم الاقتصاد والأسعار. تنبيهات السعر المحفوظة داخل مركز التنبيهات تُفحص عند تحديث السعر أثناء تشغيل المنصة.'],
 [/طقس|حراره|مطر|امطار|درجه الحراره|الجو/,'weather','افتح قسم الطقس للاطلاع على الحالة والتوقعات والنصائح المتاحة.'],
 [/تنبيه|اشعار|انذار|تذكير/,'notifications','افتح مركز التنبيهات لإضافة شرط أعلى أو أقل من سعر تحدده، أو لمراجعة سجل التنبيهات.'],
 [/طوارئ|اسعاف|حريق|شرطه|نجده|حادث/,'emergency','افتح قسم الطوارئ والخدمات. تحقق من رقم الطوارئ المحلي في منطقتك؛ قد تختلف الأرقام والتغطية حسب البلد والمنطقة.'],
 [/دليل|صيدليه|مشفى|مستشفى|طبيب|خدمات/,'services','يمكنك البحث في دليل شرف حسب المحافظة ونوع الخدمة. تحقق من بيانات الاتصال قبل التوجه.'],
 [/مباراه|مباريات|رياضه|دوري|كره القدم/,'matches','افتح قسم شرف الرياضة لمتابعة المباريات والنتائج المتاحة.'],
 [/قناه|قنوات|تلفزيون|فضائي/,'television','افتح تلفزيون شرف. توفر القنوات يعتمد على المصادر والروابط المتاحة وقد لا تعمل جميعها باستمرار.'],
 [/راديو|اذاعه|محطه اذاعيه/,'radio','افتح راديو شرف واختر المحطة حسب اللغة والدولة والتصنيف.'],
 [/وصفه|طبخ|طعام|كبسه|حلويات/,'recipes','افتح قسم وصفاتي وابحث عن اسم الطبق أو المكوّن.'],
 [/زراعه|قمح|بطاطا|ري المحاصيل|شتل/,'planting','افتح قسم الزراعة لمعرفة الإرشادات ومواعيد الزراعة المتاحة.'],
 [/دجاج|دواجن|اغنام|ماعز|اعلاف/,'livestock','افتح قسم تربية الحيوانات للاطلاع على الإرشادات المتاحة.'],
 [/نسخه احتياطيه|استعاده|تصدير البيانات/,'backup','افتح النسخ الاحتياطي لتصدير بياناتك أو استعادتها. حافظ على نسخة احتياطية قبل أي استعادة.'],
 [/حساب|احسب|نسبه مئويه|معادله|رياضيات/,'calc','افتح الحاسبة لإجراء العمليات الحسابية والنسب المئوية.']
 ];
 const found=patterns.find(x=>x[0].test(t));if(found)return {text:found[2],tab:found[1]};
 const words=t.split(' ').filter(x=>x.length>2),hits=[];
 document.querySelectorAll('main .panel').forEach(panel=>{if(['assistant','home'].includes(panel.id))return;let score=0;const txt=(panel.innerText||'').slice(0,12000).toLowerCase();words.forEach(w=>{if(txt.includes(w))score+=w.length>5?2:1});if(score)hits.push({id:panel.id,score});});
 hits.sort((a,b)=>b.score-a.score);if(hits[0])return {text:'وجدت قسماً قد يحتوي على ما تبحث عنه. يمكنك فتحه ومراجعة المعلومات الموجودة فيه.',tab:hits[0].id};
 if(/مرحبا|اهلا|السلام عليكم/.test(t))return {text:'أهلاً بك في مساعد شرف. أستطيع إرشادك إلى أقسام المنصة، ومساعدتك في العثور على الأسعار والخدمات والطقس والتعليم والمحتوى المتاح.'};
 return {text:'لم أجد إجابة مؤكدة في المحتوى المحلي الحالي. جرّب ذكر اسم القسم أو كلمات محددة من سؤالك. لا أريد اختلاق معلومة غير موجودة في المنصة.'};
}
function send(){const input=$('assistantInput'),q=input?.value.trim();if(!q)return;const chat=$('assistantChat');const user=document.createElement('div');user.className='assistant-message user';const p=document.createElement('p');p.textContent=q;user.append(p);chat.append(user);const r=respond(q);append(r.text,r.tab);input.value='';}
document.addEventListener('click',e=>{const b=e.target.closest('#assistantSend');if(b){e.preventDefault();e.stopImmediatePropagation();send();}const chip=e.target.closest('#assistant [data-prompt]');if(chip){e.preventDefault();e.stopImmediatePropagation();$('assistantInput').value=chip.dataset.prompt;send();}if(e.target.closest('#assistantClear')){setTimeout(()=>{const c=$('assistantChat');if(c)c.innerHTML='<div class="assistant-message bot"><p>بدأنا محادثة جديدة. كيف أستطيع مساعدتك؟</p></div>';},0);}},true);
const input=$('assistantInput');input?.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}});
})();