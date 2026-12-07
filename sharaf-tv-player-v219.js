/* Sharaf TV v219 — advanced controls live inside the video viewport. */
(()=> {
 const mount=()=>{
  const root=document.getElementById('television'),card=root?.querySelector('#stv2-player-card'),wrap=card?.querySelector('.stv2-video-wrap'),actions=card?.querySelector('.stv2-player-actions'),video=card?.querySelector('#stv2-video');
  if(!root||!card||!wrap||!actions||!video)return false;
  if(card.dataset.sharafV219==='1')return true;
  card.dataset.sharafV219='1';
  const ids=['stv2-screenshot','stv2-fit','stv2-zoom-in','stv2-zoom-out','stv2-audio-track','stv2-sleep','stv2-pip','stv2-last-channel'];
  const controls=ids.map(id=>root.querySelector('#'+id)).filter(Boolean).map(el=>el.closest('label')||el);
  const panel=document.createElement('div');panel.className='stv2-v219-panel';panel.id='stv2-v219-panel';panel.hidden=true;panel.setAttribute('aria-label','أدوات المشغل الإضافية');
  const heading=document.createElement('div');heading.className='stv2-v219-panel-head';
  const title=document.createElement('strong');title.textContent='أدوات المشغل';
  const hint=document.createElement('span');hint.textContent='لوحة داخل نافذة البث';
  heading.append(title,hint);panel.appendChild(heading);controls.forEach(el=>panel.appendChild(el));
  const diagnose=document.createElement('button');diagnose.type='button';diagnose.id='stv2-v219-diagnose';diagnose.textContent='تشخيص البث';
  diagnose.addEventListener('click',()=>{
   const ready=['لا يوجد مصدر','تم تحميل المصدر','تم تحميل البيانات الوصفية','تم تحميل أول إطار','جاهز للتشغيل','قيد التشغيل'][Math.min(Number(video.readyState)||0,5)];
   const network=['لا يوجد مصدر','جارٍ تحميل المصدر','تم تحميل البيانات','حدث خطأ'][Math.min(Number(video.networkState)||0,3)];
   const dimensions=video.videoWidth&&video.videoHeight?video.videoWidth+'×'+video.videoHeight:'لم تصل أبعاد الفيديو بعد';
   const channel=root.querySelector('#stv2-playing-label')?.textContent?.trim()||'غير محددة';
   const message='تشخيص المشغل: '+ready+' · الشبكة: '+network+' · أبعاد الفيديو: '+dimensions+' · القناة: '+channel;
   const status=root.querySelector('#stv2-status');if(status){status.textContent=message;status.classList.remove('is-error')}
   const playerStatus=root.querySelector('#stv2-player-status');if(playerStatus)playerStatus.textContent=message;
  });
  panel.appendChild(diagnose);
  const toggle=document.createElement('button');toggle.type='button';toggle.id='stv2-v219-toggle';toggle.className='stv2-v219-toggle';toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls',panel.id);toggle.textContent='⚙';toggle.setAttribute('aria-label','إظهار أدوات المشغل');toggle.title='أدوات المشغل';
  toggle.addEventListener('click',()=>{const opening=panel.hidden;panel.hidden=!opening;toggle.setAttribute('aria-expanded',String(opening));toggle.textContent='⚙';toggle.setAttribute('aria-label',opening?'إخفاء أدوات المشغل':'إظهار أدوات المشغل')});
  wrap.append(toggle,panel);return true;
 };
 if(!mount()){const target=document.getElementById('television')||document.body;const observer=new MutationObserver(()=>{if(mount())observer.disconnect()});observer.observe(target,{childList:true,subtree:true});setTimeout(()=>observer.disconnect(),20000)}
})();