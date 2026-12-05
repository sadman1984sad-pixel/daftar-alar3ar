/* Sharaf Cinema v164 — reliable navigation and mobile layout */
(()=>{'use strict';if(window.__SHARAF_CINEMA_V164__)return;window.__SHARAF_CINEMA_V164__=true;
 const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>Array.from(r.querySelectorAll(s));
 function init(){const root=$('#cinema');if(!root||root.dataset.shc164==='ready')return false;
  const hero=$('.cinema-hero',root),discovery=$('.cinema-discovery-card',root),results=$('#cinemaResults',root);if(!hero||!discovery||!results)return false;
  root.dataset.shc164='ready';const nav=document.createElement('nav');nav.className='shc164-nav';nav.setAttribute('aria-label','تنقل سينما شرف');
  nav.innerHTML='<button type="button" data-go="home" class="active">الرئيسية</button><button type="button" data-go="movies">الأفلام</button><button type="button" data-go="series">المسلسلات</button><button type="button" data-go="people">الممثلون</button><button type="button" data-go="player">المشغّل</button><button type="button" data-go="free">المكتبة المجانية</button>';
  hero.insertAdjacentElement('afterend',nav);
  function activate(tab){$$('button[data-go]',nav).forEach(b=>b.classList.toggle('active',b.dataset.go===tab));
   if(tab==='home'){hero.scrollIntoView({behavior:'smooth',block:'start'});return;}
   if(['movies','series','people'].includes(tab)){const type=tab==='movies'?'movie':tab==='series'?'series':'person';const button=$('[data-cinema-type="'+type+'"]',discovery);if(button)button.click();
    if(tab==='movies'){const y=$('#cinemaYear',discovery),g=$('#cinemaGenre',discovery),q=$('#cinemaSearch',discovery);if(y)y.value='';if(g)g.value='';if(q)q.value='';if(typeof window.cinemaLoadFeatured==='function')window.cinemaLoadFeatured();}
    discovery.scrollIntoView({behavior:'smooth',block:'start'});return;}
   const target=tab==='player'?$('.cinema-player',root):$('#cinemaOpenLibrary',root);if(target)target.scrollIntoView({behavior:'smooth',block:'start'});
  }
  $$('button[data-go]',nav).forEach(b=>b.addEventListener('click',()=>activate(b.dataset.go)));
  const status=$('#cinemaStatus',discovery);if(status&&!$('#shc164Retry',discovery)){const retry=document.createElement('button');retry.type='button';retry.id='shc164Retry';retry.className='shc164-retry';retry.textContent='إعادة تحميل المكتبة';status.insertAdjacentElement('afterend',retry);retry.addEventListener('click',()=>{retry.disabled=true;retry.textContent='جارٍ التحديث…';if(typeof window.cinemaLoadFeatured==='function')Promise.resolve(window.cinemaLoadFeatured()).finally(()=>{retry.disabled=false;retry.textContent='إعادة تحميل المكتبة';});});}
  return true;
 }
 let n=0;const timer=setInterval(()=>{if(init()||++n>35)clearInterval(timer);},180);if(document.readyState!=='loading')init();else document.addEventListener('DOMContentLoaded',init,{once:true});
})();