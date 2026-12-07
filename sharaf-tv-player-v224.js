/* Sharaf TV v220: compact in-player tools and resilient screenshot flow. */
(()=> {
 const install=()=>{
  const root=document.getElementById('television'),wrap=root?.querySelector('.stv2-video-wrap'),panel=root?.querySelector('#stv2-v219-panel');
  if(!root||!wrap||!panel)return false;
  if(root.dataset.sharafV220==='1')return true;
  root.dataset.sharafV220='1';
  const status=message=>{const el=root.querySelector('#stv2-status');if(el){el.textContent=message;el.classList.remove('is-error')}const p=root.querySelector('#stv2-player-status');if(p)p.textContent=message};
  const fail=message=>{const el=root.querySelector('#stv2-status');if(el){el.textContent=message;el.classList.add('is-error')}const p=root.querySelector('#stv2-player-status');if(p)p.textContent=message};
  const video=root.querySelector('#stv2-video'),preview=root.querySelector('#stv2-shot-preview'),image=root.querySelector('#stv2-shot-image');
  let imageUrl='',busy=false;
  const makeBlob=canvas=>new Promise((resolve,reject)=>{try{canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('تعذر إنشاء ملف الصورة.')),'image/png')}catch(error){reject(error)}});
  const canvasFromVideo=async source=>{
   if(!source.videoWidth||!source.videoHeight)throw new Error('لم تصل صورة فيديو جاهزة بعد.');
   const canvas=document.createElement('canvas');canvas.width=source.videoWidth;canvas.height=source.videoHeight;
   const ctx=canvas.getContext('2d');if(!ctx)throw new Error('تعذر تهيئة أداة التقاط الصورة.');
   ctx.drawImage(source,0,0,canvas.width,canvas.height);try{ctx.getImageData(0,0,1,1)}catch(error){if(error?.name==='SecurityError')throw error;throw new Error('تعذر قراءة إطار الفيديو.')}return makeBlob(canvas);
  };
  const showBlob=blob=>{if(imageUrl)URL.revokeObjectURL(imageUrl);imageUrl=URL.createObjectURL(blob);image.src=imageUrl;preview.dataset.filename='Sharaf-TV-'+new Date().toISOString().replace(/[:.]/g,'-')+'.png';preview.hidden=false;status('تم التقاط الصورة. راجع المعاينة ثم احفظها أو شاركها.')};
  const screenFallback=async()=>{
   if(!navigator.mediaDevices?.getDisplayMedia)throw new Error('نسخة Android الحالية لا تدعم التقاط الشاشة من داخل صفحة الويب. استخدم زرّي التشغيل وخفض الصوت في الهاتف. التصوير المدمج لهذه الحالة يحتاج دعماً أصلياً داخل APK.');
   let stream=null;const screenVideo=document.createElement('video');screenVideo.muted=true;screenVideo.playsInline=true;
   try{
    stream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:false});screenVideo.srcObject=stream;
    await new Promise((resolve,reject)=>{screenVideo.onloadedmetadata=resolve;screenVideo.onerror=()=>reject(new Error('تعذر قراءة مشاركة الشاشة.'));if(screenVideo.readyState>=1)resolve()});
    await screenVideo.play();
    if(screenVideo.requestVideoFrameCallback)await new Promise(resolve=>screenVideo.requestVideoFrameCallback(()=>resolve()));
    else await new Promise(resolve=>setTimeout(resolve,180));
    return await canvasFromVideo(screenVideo);
   }finally{if(stream)stream.getTracks().forEach(track=>track.stop());screenVideo.pause();screenVideo.srcObject=null}
  };
  const capture=async()=>{
   if(busy)return;
   if(!video||video.readyState<2||!video.videoWidth||!video.videoHeight){fail('انتظر حتى تظهر صورة القناة فعلياً داخل المشغل، ثم اضغط التقاط صورة.');return}
   busy=true;const button=root.querySelector('#stv2-screenshot');if(button){button.disabled=true;button.textContent='جارٍ التقاط الصورة…'}
   try{
    let blob;
    try{blob=await canvasFromVideo(video)}
    catch(error){const security=error?.name==='SecurityError'||/taint|cross-origin|security/i.test(error?.message||'');if(!security)throw error;status('المصدر يمنع قراءة إطار الفيديو؛ نجرب الآن التقاط الشاشة إذا كان جهازك يدعمه…');try{blob=await screenFallback()}catch(screenError){throw new Error(screenError?.message||'تعذر التقاط الشاشة. إذا لم يدعم Android مشاركة الشاشة من التطبيق، يلزم دعم أصلي داخل APK؛ لا يمكن للصفحة تجاوزه.')}}
    showBlob(blob);
   }catch(error){fail(error?.name==='NotAllowedError'?'ألغيت مشاركة الشاشة؛ لم يتم التقاط الصورة.':(error?.message||'تعذر التقاط هذه القناة. قد يمنع المصدر التصوير أو تكون حماية المحتوى مفعّلة.'))}
   finally{busy=false;if(button){button.disabled=false;button.textContent='📷 التقاط صورة'}}
  };
  root.addEventListener('click',event=>{
   const shot=event.target.closest?.('#stv2-screenshot');
   if(shot){event.preventDefault();event.stopImmediatePropagation();capture();return}
   const save=event.target.closest?.('#stv2-shot-save');
   if(save){event.preventDefault();event.stopImmediatePropagation();if(!imageUrl)return;const a=document.createElement('a');a.href=imageUrl;a.download=preview.dataset.filename||'Sharaf-TV.png';a.click();status('تم تجهيز الصورة للحفظ. إذا لم يبدأ التنزيل، اسمح بالتنزيلات لهذا الموقع.');return}
   const share=event.target.closest?.('#stv2-shot-share');
   if(share){event.preventDefault();event.stopImmediatePropagation();(async()=>{if(!imageUrl)return;try{const blob=await(await fetch(imageUrl)).blob(),file=new File([blob],preview.dataset.filename||'Sharaf-TV.png',{type:'image/png'});if(navigator.share&&(!navigator.canShare||navigator.canShare({files:[file]})))await navigator.share({files:[file],title:'لقطة من تلفزيون شرف'});else{const a=document.createElement('a');a.href=imageUrl;a.download=preview.dataset.filename||'Sharaf-TV.png';a.click();status('المشاركة بالصور غير متاحة هنا؛ تم تجهيز الحفظ بدلاً منها.')}}catch(error){fail(error?.name==='AbortError'?'تم إلغاء المشاركة.':'تعذرت مشاركة الصورة من هذا الجهاز.')}})()}
  },true);
  return true;
 };
 if(!install()){const target=document.getElementById('television')||document.body;const observer=new MutationObserver(()=>{if(install())observer.disconnect()});observer.observe(target,{childList:true,subtree:true});setTimeout(()=>observer.disconnect(),30000)}
})();