/* Sharaf Network Resilience v315
 * Shared connectivity diagnostics and bounded retry for safe GET requests.
 * Wi-Fi/mobile/VPN detection is best-effort: browsers do not expose VPN state reliably.
 */
(()=>{'use strict';
if(window.__sharafNetworkV315)return;window.__sharafNetworkV315=true;
const nativeFetch=window.fetch.bind(window);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const retryableStatus=new Set([408,425,429,500,502,503,504]);
window.fetch=async function(input,init){
 const method=String(init?.method||(input instanceof Request?input.method:'GET')).toUpperCase();
 if(method!=='GET')return nativeFetch(input,init);
 let lastError;
 for(let attempt=0;attempt<2;attempt++){
  try{
   const response=await nativeFetch(input,init);
   if(attempt===0&&retryableStatus.has(response.status)&&!init?.signal?.aborted){await sleep(550);continue;}
   return response;
  }catch(error){
   lastError=error;
   if(attempt===1||init?.signal?.aborted)throw error;
   await sleep(550);
  }
 }
 throw lastError||new Error('Network request failed');
};
function connectionInfo(){
 const c=navigator.connection||navigator.mozConnection||navigator.webkitConnection;
 let kind='غير محدد من المتصفح';
 if(c?.type==='wifi')kind='Wi-Fi';
 else if(c?.type==='cellular')kind='بيانات الهاتف';
 else if(c?.type==='ethernet')kind='اتصال سلكي';
 else if(c?.effectiveType)kind='اتصال خلوي/شبكي ('+c.effectiveType+')';
 return {kind,effectiveType:c?.effectiveType||'غير متاح',downlink:c?.downlink??null,rtt:c?.rtt??null,saveData:!!c?.saveData};
}
async function probe(url,mode='cors'){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),7000),started=performance.now();
 try{
  const response=await nativeFetch(url,{method:'GET',mode,cache:'no-store',signal:controller.signal});
  return {ok:response.ok||response.type==='opaque',ms:Math.round(performance.now()-started),status:response.type==='opaque'?'تم الوصول (استجابة محجوبة عن القراءة)':response.status};
 }catch(e){return {ok:false,ms:Math.round(performance.now()-started),status:e.name==='AbortError'?'انتهت المهلة':'تعذر الوصول: '+(e.message||'خطأ شبكة')};}
 finally{clearTimeout(timer);}
}
async function diagnose(){
 const info=connectionInfo();
 const origin=await probe(new URL('./',location.href).href,'same-origin');
 const [wiki,weather]=await Promise.all([
  probe('https://www.wikipedia.org/','no-cors'),
  probe('https://api.open-meteo.com/v1/forecast?latitude=0&longitude=0&current=temperature_2m','cors')
 ]);
 const online=navigator.onLine;
 const rows=[
  'حالة الجهاز: '+(online?'يعلن وجود اتصال':'يعلن عدم وجود اتصال'),
  'نوع الشبكة: '+info.kind,
  'VPN: لا يستطيع المتصفح تأكيد تشغيله أو إيقافه؛ تم اختبار الوصول الفعلي بدلاً من تخمينه.',
  'موقع المنصة: '+(origin.ok?'متاح':'متعذر')+' ('+origin.ms+' ms)',
  'خدمة ويكيبيديا: '+(wiki.ok?'يمكن الوصول':'متعذر الوصول')+' ('+wiki.ms+' ms)',
  'خدمة الطقس: '+(weather.ok?'يمكن الوصول':'متعذر الوصول')+' ('+weather.ms+' ms)'
 ];
 if(info.effectiveType!=='غير متاح')rows.push('تصنيف جودة الشبكة: '+info.effectiveType);
 if(info.downlink!==null)rows.push('السرعة التقديرية: '+info.downlink+' Mbps');
 if(info.rtt!==null)rows.push('زمن الاستجابة التقديري: '+info.rtt+' ms');
 const failed=[origin,wiki,weather].filter(x=>!x.ok).length;
 rows.push(failed===0?'الخلاصة: الاختبارات الأساسية نجحت.':'الخلاصة: تعذر الوصول إلى '+failed+' من الاختبارات. قد يكون السبب حجب نطاق أو DNS أو VPN أو ضعف الشبكة، وليس انقطاع الإنترنت بالكامل.');
 return rows.join('\n');
}
window.sharafNetworkDiagnostic=diagnose;
function installControl(){
 const panel=document.getElementById('sharafVoicePanel');
 if(!panel||panel.querySelector('[data-sharaf-network-test]'))return;
 const box=document.createElement('div');box.style.cssText='display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0;padding:8px;border:1px solid #28628a;border-radius:10px;background:#0b2b47;color:#eaf7ff';
 const label=document.createElement('span');label.textContent='فحص الشبكة وVPN';
 const btn=document.createElement('button');btn.type='button';btn.dataset.sharafNetworkTest='1';btn.textContent='اختبر الاتصال';btn.style.cssText='border:1px solid #72caff;border-radius:9px;padding:8px 12px;background:#087aaf;color:white;font:inherit';
 btn.addEventListener('click',async()=>{btn.disabled=true;btn.textContent='جارٍ الفحص…';try{const result=await diagnose();const q=document.getElementById('sv274QuickResult');if(q){q.textContent=result;q.hidden=false;q.style.display='block';}const reply=document.getElementById('sv257Reply');if(reply)reply.textContent=result;}finally{btn.disabled=false;btn.textContent='إعادة الفحص';}});
 box.append(label,btn);panel.append(box);
}
installControl();
new MutationObserver(installControl).observe(document.body,{childList:true,subtree:true});
const refresh=()=>{const p=document.getElementById('sharafVoicePanel');if(p&&p.isConnected)installControl();};
window.addEventListener('online',refresh);window.addEventListener('offline',refresh);
const original=window.SharafUnifiedAssistant;
if(original?.handle){
 const base=original.handle;
 original.handle=async function(q,ctx){
  const n=String(q||'').toLowerCase().replace(/[أإآ]/g,'ا');
  if(/(افحص|فحص|اختبر|اختبار).*(الاتصال|الشبكه|الانترنت|الانترنيت|vpn)|^(الاتصال|الشبكه|حالة الاتصال)$/.test(n)){
   const result=await diagnose();ctx?.showQuickResult?.(result);return result;
  }
  return base.call(this,q,ctx);
 };
}
window.addEventListener('online',()=>{window.dispatchEvent(new CustomEvent('sharaf:network-restored'));});
window.addEventListener('offline',()=>{window.dispatchEvent(new CustomEvent('sharaf:network-lost'));});
})();
