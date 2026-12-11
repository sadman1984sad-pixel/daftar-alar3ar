/* Sharaf Platform v365 — verified free Syrian football viewing guide.
 * No third-party playlist or unverified stream is injected.
 * The official Ana Sooria YouTube live page is offered when the broadcaster is live.
 * Terrestrial reception requires a compatible DVB-T/T2 receiver; a phone alone cannot tune RF.
 */
(()=>{'use strict';
 const YOUTUBE='https://www.youtube.com/@ana.sooria/live';
 const YOUTUBE_CHANNEL='UCnXIwIsDkSyaP9BZStgdMHQ';
 const EMBED='https://www.youtube.com/embed/live_stream?channel='+YOUTUBE_CHANNEL;
 const SANA='https://sana.sy/sport/2415204/';
  const PRIME='https://prime2tv.com/series/primeleague';
 const STYLE='sharaf-syrian-free-tv-v365-style';
 const css=`
 #television .sharaf-syrian-free-card{margin:14px 0;padding:15px;border:1px solid #20a8c5;border-radius:16px;background:linear-gradient(145deg,#092b3b,#071b2a);color:#effaff;box-shadow:0 8px 22px #0004}
 #television .sharaf-syrian-free-card h3{margin:0 0 8px;color:#80eaff;font-size:19px}
 #television .sharaf-syrian-free-card p{margin:7px 0;color:#c5dce7;font-size:13px;line-height:1.85}
 #television .sharaf-syrian-free-card .sharaf-free-player{position:relative;width:100%;aspect-ratio:16/9;margin:12px 0;border:1px solid #247f9a;border-radius:12px;overflow:hidden;background:#020b13}\n #television .sharaf-syrian-free-card .sharaf-free-player iframe{width:100%;height:100%;border:0;display:block}\n #television .sharaf-syrian-free-card .sharaf-free-actions{display:flex;flex-wrap:wrap;gap:9px;margin-top:12px}
 #television .sharaf-syrian-free-card a{display:inline-flex;align-items:center;justify-content:center;min-height:42px;padding:9px 14px;border:1px solid #2589a7;border-radius:11px;background:linear-gradient(120deg,#087d9d,#084a70);color:#fff;text-decoration:none;font-weight:800;font-size:13px}
 #television .sharaf-syrian-free-card .sharaf-free-note{font-size:11px;color:#9dbbc9}
 `;
 function addStyle(){if(document.getElementById(STYLE))return;const s=document.createElement('style');s.id=STYLE;s.textContent=css;document.head.appendChild(s);}
 function render(){
  const tv=document.querySelector('#television .stv2-app');
  if(tv&&!tv.querySelector('.sharaf-syrian-free-card')){
   const card=document.createElement('section');card.className='sharaf-syrian-free-card';card.setAttribute('aria-label','القنوات السورية المجانية');
   card.innerHTML='<h3>القنوات السورية المجانية</h3><p><strong>أنا سوريا</strong> — الناقل التلفزيوني المعلن لمباريات الدوري السوري الممتاز. افتح صفحة البث الرسمية على يوتيوب؛ يظهر البث عندما تكون القناة على الهواء.</p><div class=\"sharaf-free-player\"><iframe src=\"'+EMBED+'\" title=\"البث الرسمي لقناة أنا سوريا\" loading=\"lazy\" referrerpolicy=\"strict-origin-when-cross-origin\" allow=\"accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share\" allowfullscreen></iframe></div><p><strong>الاستقبال الفضائي:</strong> القناة تُدرج كخيار تلفزيوني، لكن بيانات التردد المتداولة حالياً متضاربة؛ لذلك لم نضع تردداً غير مؤكد.</p><p><strong>الاستقبال الأرضي:</strong> يحتاج إلى مستقبل DVB-T/T2 متوافق وملحق استقبال يدعمه الهاتف. لا يستطيع الهاتف استقبال الإشارة الأرضية وحده.</p><div class="sharaf-free-actions"><a href="'+YOUTUBE+'" target="_blank" rel="noopener noreferrer">فتح البث الرسمي المجاني ↗</a><a href="'+SANA+'" target="_blank" rel="noopener noreferrer">مصدر حقوق النقل التلفزيوني ↗</a></div><p class="sharaf-free-note">لا نعرض رابط بث مباشر غير موثق أو قائمة IPTV غير مرخصة. فتح صفحة يوتيوب لا يضمن وجود بث مباشر في كل وقت.</p>';
    const primeLink=document.createElement('a');primeLink.className='stv2-prime-league-link';primeLink.href=PRIME;primeLink.target='_blank';primeLink.rel='noopener noreferrer';primeLink.textContent='دوري برايم للمحترفين ↗';card.querySelector('.sharaf-free-actions').appendChild(primeLink);
   const header=tv.querySelector('.stv2-header');if(header)header.insertAdjacentElement('afterend',card);else tv.prepend(card);
  }
  const panel=document.getElementById('sharafSyrianLeaguePanel');
  if(panel&&!panel.querySelector('.sharaf-syrian-free-tv-link')){
   const links=panel.querySelector('.sharaf-syrian-links');
    if(links){const a=document.createElement('a');a.className='sharaf-syrian-free-tv-link';a.href=YOUTUBE;a.target='_blank';a.rel='noopener noreferrer';a.textContent='البث التلفزيوني المجاني · أنا سوريا ↗';links.appendChild(a);const p=document.createElement('a');p.className='stv2-prime-league-link';p.href=PRIME;p.target='_blank';p.rel='noopener noreferrer';p.textContent='دوري برايم للمحترفين ↗';links.appendChild(p);}
  }
 }
 function init(){addStyle();render();const mo=new MutationObserver(render);mo.observe(document.body,{childList:true,subtree:true});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
  window.SharafSyrianFreeTV={youtubeLive:YOUTUBE,rightsSource:SANA,primeLeague:PRIME};
})();