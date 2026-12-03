
(()=>{
 const date=document.getElementById('dashboardDate');
 const hijri=document.getElementById('dashboardHijri');
 if(date){try{date.textContent=new Intl.DateTimeFormat('ar-SY',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date())}catch(e){date.textContent=new Date().toLocaleDateString('ar')}}
 if(hijri){try{hijri.textContent=new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'}).format(new Date())+' هـ'}catch(e){hijri.textContent='نافذتك إلى العالم'}}
 const copyDashboard=()=>{
  const rate=document.getElementById('activeRate'),target=document.getElementById('dashboardRate');
  if(rate&&target)target.textContent=rate.textContent||'—';
  document.querySelectorAll('[data-copy-from]').forEach(el=>{const src=document.getElementById(el.dataset.copyFrom);if(src&&src.textContent.trim()!=='—')el.textContent=src.textContent.trim()});
 };
 copyDashboard();
 const watchIds=['activeRate','prFajr','prSunrise','prDhuhr','prAsr','prMaghrib','prIsha'];
 if(window.MutationObserver){const mo=new MutationObserver(copyDashboard);watchIds.forEach(id=>{const el=document.getElementById(id);if(el)mo.observe(el,{childList:true,subtree:true,characterData:true})})}
 document.getElementById('dashboardShare')?.addEventListener('click',()=>{const text='منصة شرف — نافذتك إلى العالم\nالأخبار والاقتصاد والأسعار والخدمات في مكان واحد\n'+location.href; if(navigator.share){navigator.share({title:'منصة شرف',text,url:location.href}).catch(()=>{})}else{window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank','noopener')}});
})();
