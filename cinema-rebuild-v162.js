/* Sharaf Cinema v164 — reliable navigation and mobile layout */
(()=>{'use strict';if(window.__SHARAF_CINEMA_V164__)return;window.__SHARAF_CINEMA_V164__=true;
 const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>Array.from(r.querySelectorAll(s));
 function init(){const root=$('#cinema');if(!root)return false;if(root.dataset.shc164==='ready')return true;
  const hero=$('.cinema-hero',root),discovery=$('.cinema-discovery-card',root),results=$('#cinemaResults',root);if(!hero||!discovery||!results)return false;
  root.dataset.shc164='ready';const nav=$('.shc164-nav,.sh-cinema-tabs',root)||document.createElement('nav');nav.classList.add('shc164-nav','sh-cinema-tabs');nav.setAttribute('aria-label','تنقل سينما شرف');
  if(!nav.querySelector('[data-go="home"]'))nav.insertAdjacentHTML('afterbegin','<button type="button" data-go="home" data-sharaf-cinema-tab="home" class="active">الرئيسية</button><button type="button" data-go="movies" data-sharaf-cinema-tab="movies">الأفلام</button><button type="button" data-go="series" data-sharaf-cinema-tab="series">المسلسلات</button><button type="button" data-go="people">الممثلون</button><button type="button" data-go="player">المشغّل</button><button type="button" data-go="free">المكتبة المجانية</button>');
  if(!nav.isConnected)hero.insertAdjacentElement('afterend',nav);
  function activate(tab){$('button[data-go]',nav).forEach(b=>b.classList.toggle('active',b.dataset.go===tab));
   if(tab==='live'||tab==='sources'){const live=$('#cinemaLiveTV',root),sources=$('#cinemaTVSources',root),player=$('.cinema-player',root);if(discovery)discovery.hidden=true;if(player)player.hidden=true;if(live)live.hidden=tab!=='live';if(sources)sources.hidden=tab!=='sources';return;}
   if(tab==='home'){hero.scrollIntoView({behavior:'smooth',block:'start'});return;}
   if(['movies','series','people'].includes(tab)){const type=tab==='movies'?'movie':tab==='series'?'series':'person';const button=$('[data-cinema-type="'+type+'"]',discovery);if(button)button.click();
    if(tab==='movies'){const y=$('#cinemaYear',discovery),g=$('#cinemaGenre',discovery),q=$('#cinemaSearch',discovery);if(y)y.value='';if(g)g.value='';if(q)q.value='';}
    discovery.scrollIntoView({behavior:'smooth',block:'start'});return;}
   const target=tab==='player'?$('.cinema-player',root):$('#cinemaOpenLibrary',root);if(target)target.scrollIntoView({behavior:'smooth',block:'start'});
  }
  $$('button[data-go]',nav).forEach(b=>b.addEventListener('click',()=>activate(b.dataset.go)));
  const status=$('#cinemaStatus',discovery);if(status&&!$('#shc164Retry',discovery)){const retry=document.createElement('button');retry.type='button';retry.id='shc164Retry';retry.className='shc164-retry';retry.textContent='إعادة تحميل المكتبة';status.insertAdjacentElement('afterend',retry);retry.addEventListener('click',()=>{retry.disabled=true;retry.textContent='جارٍ التحديث…';if(typeof window.cinemaLoadFeatured==='function')Promise.resolve(window.cinemaLoadFeatured()).finally(()=>{retry.disabled=false;retry.textContent='إعادة تحميل المكتبة';});});}
  return true;
 }
 let n=0;const timer=setInterval(()=>{if(init()||++n>35)clearInterval(timer);},180);if(document.readyState!=='loading')init();else document.addEventListener('DOMContentLoaded',init,{once:true});
})();