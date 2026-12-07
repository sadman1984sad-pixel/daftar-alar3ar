/* Sharaf TV v218 — expose the existing advanced player tools in a compact, discoverable mobile panel. */
(()=>{
 const init=()=>{
  const root=document.getElementById('television');
  const actions=root?.querySelector('#stv2-player-card .stv2-player-actions');
  const video=root?.querySelector('#stv2-video');
  if(!actions||!video||actions.dataset.sharafV218==='1')return false;
  actions.dataset.sharafV218='1';
  const ids=['stv2-screenshot','stv2-fit','stv2-zoom-in','stv2-zoom-out','stv2-audio-track','stv2-sleep','stv2-pip','stv2-last-channel'];
  const tools=ids.map(id=>root.querySelector('#'+id)).filter(Boolean).map(el=>el.closest('label')||el);
  const panel=document.createElement('div');
  panel.className='stv2-v218-advanced';
  panel.hidden=true;
  panel.id='stv2-v218-advanced';
  const heading=document.createElement('strong');
  heading.className='stv2-v218-heading';
  heading.textContent='أدوات المشغل الإضافية';
  panel.appendChild(heading);
  tools.forEach(el=>panel.appendChild(el));
  const diagnose=document.createElement('button');
  diagnose.type='button';diagnose.id='stv2-v218-diagnose';diagnose.textContent='تشخيص البث';
  diagnose.addEventListener('click',()=>{
   const state=['لا يوجد مصدر','تم تحميل المصدر','تم تحميل البيانات الوصفية','تم تحميل أول إطار','جاهز للتشغيل','قيد التشغيل'][Math.min(Number(video.readyState)||0,5)];
   const network=['لا يوجد مصدر','جارٍ تحميل المصدر','تم تحميل البيانات','حدث خطأ'][Math.min(Number(video.networkState)||0,3)];
   const size=video.videoWidth&&video.videoHeight?video.videoWidth+'×'+video.videoHeight:'لم تصل أبعاد الفيديو بعد';
   const details='تشخيص المشغل: '+state+' · الشبكة: '+network+' · الصورة: '+size+' · القناة: '+(root.querySelector('#stv2-playing-label')?.textContent||'غير محددة');
   const status=root.querySelector('#stv2-status');if(status){status.textContent=details;status.classList.remove('is-error')}
   const playerStatus=root.querySelector('#stv2-player-status');if(playerStatus)playerStatus.textContent=details;
  });
  panel.appendChild(diagnose);
  const toggle=document.createElement('button');
  toggle.type='button';toggle.id='stv2-v218-more';toggle.className='stv2-v218-more';
  toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls',panel.id);
  const closedText='⚙ أدوات إضافية (تصوير، صوت، مؤقت، نافذة عائمة)';
  toggle.textContent=closedText;
  toggle.addEventListener('click',()=>{
   const opening=panel.hidden;panel.hidden=!opening;toggle.setAttribute('aria-expanded',String(opening));
   toggle.textContent=opening?'إخفاء الأدوات الإضافية ▲':closedText;
   if(opening)panel.scrollIntoView({behavior:'smooth',block:'nearest'});
  });
  const share=root.querySelector('#stv2-share'),fullscreen=root.querySelector('#stv2-fullscreen');
  if(share?.parentElement===actions)share.insertAdjacentElement('afterend',toggle);
  else if(fullscreen?.parentElement===actions)fullscreen.insertAdjacentElement('beforebegin',toggle);
  else actions.appendChild(toggle);
  actions.appendChild(panel);
  const refreshAudio=()=>{
   const select=root.querySelector('#stv2-audio-track');if(!select)return;
   const tracks=video.audioTracks;
   if(!tracks||!tracks.length){select.disabled=true;return}
   const prior=select.value;select.innerHTML='<option value="-1">تلقائي / المسار الافتراضي</option>';
   Array.from(tracks).forEach((track,index)=>{const option=document.createElement('option');option.value=String(index);option.textContent=track.label||track.language||('مسار صوت '+(index+1));select.appendChild(option)});
   select.disabled=tracks.length<2;if(Array.from(select.options).some(o=>o.value===prior))select.value=prior;
  };
  video.addEventListener('loadedmetadata',refreshAudio);video.addEventListener('playing',refreshAudio);
  return true;
 };
 if(!init()){
  const mount=document.getElementById('sharafTelevisionMount')||document.body;
  const observer=new MutationObserver(()=>{if(init())observer.disconnect()});
  observer.observe(mount,{childList:true,subtree:true});
  setTimeout(()=>observer.disconnect(),15000);
 }
})();