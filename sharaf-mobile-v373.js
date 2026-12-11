/* Sharaf v373 — keep Syrian League data navigation inside the app. */
(()=>{'use strict';
const STYLE_ID='sharaf-mobile-v373-in-app';
if(!document.getElementById(STYLE_ID)){
 const style=document.createElement('style');style.id=STYLE_ID;
 style.textContent=`
 #matches .sharaf-syrian-widget-card .rotascore-widget{display:block!important;width:100%!important;max-width:100%!important;min-width:0!important;overflow:auto!important}
 #matches .sharaf-syrian-widget-card .rotascore-widget iframe{display:block!important;width:100%!important;max-width:100%!important;min-width:0!important;height:clamp(420px,68vh,680px)!important;border:0!important}
 #matches .sharaf-syrian-mobile-links{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
 #matches .sharaf-syrian-mobile-links button{flex:1 1 30%;min-height:44px;padding:9px 8px;border:1px solid #438766;border-radius:10px;background:#164a35;color:#fff;font-size:12px;font-weight:800}
 #matches .sharaf-syrian-widget-card[hidden]{display:none!important}
 #matches .team-crest-fallback{display:grid;place-items:center}
 `;
 document.head.appendChild(style);
}
function patch(){
 const panel=document.getElementById('sharafSyrianLeaguePanel');if(!panel)return;
 panel.querySelectorAll('.sharaf-syrian-mobile-links:not(.sharaf-syrian-mobile-tabs)').forEach(el=>el.remove());
 const cards=[...panel.querySelectorAll('.sharaf-syrian-widget-card')];if(!cards.length)return;
 let nav=panel.querySelector('.sharaf-syrian-mobile-tabs');
 if(!nav){
  nav=document.createElement('div');nav.className='sharaf-syrian-mobile-links sharaf-syrian-mobile-tabs';nav.setAttribute('role','tablist');nav.setAttribute('aria-label','أقسام بيانات الدوري السوري');
  const names=[['matches','المباريات والنتائج'],['standings','جدول الترتيب'],['top-scorers','الهدافون والإحصائيات']];
  names.forEach(([type,label])=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.widgetTab=type;b.setAttribute('role','tab');b.setAttribute('aria-selected','false');b.addEventListener('click',()=>show(type));nav.appendChild(b)});
  const widgets=panel.querySelector('.sharaf-syrian-widgets');if(widgets)widgets.insertAdjacentElement('beforebegin',nav);else panel.prepend(nav);
 }
 function show(type){
  cards.forEach(card=>{const h=card.querySelector('h4')?.textContent||'';const match=type==='matches'?h.includes('المباريات'):type==='standings'?h.includes('الترتيب'):h.includes('الهدافين');card.hidden=!match});
  nav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.widgetTab===type)));
  const active=cards.find(c=>!c.hidden);active?.scrollIntoView({behavior:'smooth',block:'start'});
 }
 if(!nav.dataset.initialized){nav.dataset.initialized='1';show('matches')}
 cards.forEach(card=>{const widget=card.querySelector('.rotascore-widget');if(widget)widget.style.display='block'});
}
function init(){patch();if(document.body&&!document.body.dataset.sharafV373Observer){document.body.dataset.sharafV373Observer='1';new MutationObserver(patch).observe(document.body,{childList:true,subtree:true})}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.SharafMobileV373={patch};
})();