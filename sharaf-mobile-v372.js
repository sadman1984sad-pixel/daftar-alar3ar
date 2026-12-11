/* Sharaf v372 — mobile Syrian League layout and hidden-state correction. */
(()=>{'use strict';
const STYLE_ID='sharaf-mobile-v372-layout';
if(!document.getElementById(STYLE_ID)){
 const style=document.createElement('style');style.id=STYLE_ID;
 style.textContent=`
 /* Author display rules such as .row{display:flex} must never override the hidden attribute. */
 #matches [hidden]{display:none!important}
 #matches .sharaf-syrian-panel{position:relative;display:none;clear:both;width:100%;max-width:100%;min-width:0;margin:12px 0 16px;overflow:hidden}
 #matches .sharaf-syrian-panel.is-active{display:block!important}
 #matches .sharaf-syrian-widgets,#matches .sharaf-syrian-widget-card{width:100%;max-width:100%;min-width:0}
 #matches .sharaf-syrian-widget-card{overflow:hidden}
 #matches .sharaf-syrian-mobile-note{display:none}
 #matches .sharaf-syrian-mobile-links{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
 #matches .sharaf-syrian-mobile-links a{display:inline-flex;align-items:center;justify-content:center;min-height:42px;padding:9px 12px;border:1px solid #438766;border-radius:10px;background:#164a35;color:#fff;text-decoration:none;font-size:12px;font-weight:800}
 @media(max-width:640px){
  #matches .sharaf-syrian-widget-card .rotascore-widget{display:none!important}
  #matches .sharaf-syrian-mobile-note{display:block;margin:8px 0;padding:11px;border:1px solid #547b65;border-radius:10px;background:#0a2019;color:#d2e7d9;font-size:12px;line-height:1.9}
  #matches .sharaf-syrian-widget-card .rotascore-credit{display:none!important}
  #matches .sharaf-syrian-panel{padding:11px}
  #matches .sharaf-syrian-panel .sharaf-syrian-head{align-items:flex-start}
 }
 `;
 document.head.appendChild(style);
}
const ROOT='#matches';
const LINKS=[
 ['المباريات والنتائج', 'https://www.rotascore.com/ar/league/syrian-premier-league/jednm9whz91ryox/matches'],
 ['جدول الترتيب', 'https://www.rotascore.com/ar/league/syrian-premier-league/jednm9whz91ryox/standings'],
 ['الهدافون والإحصائيات', 'https://www.rotascore.com/ar/league/syrian-premier-league/jednm9whz91ryox/statistics']
];
function patch(){
 const panel=document.querySelector(ROOT+' #sharafSyrianLeaguePanel');
 if(!panel)return;
 panel.querySelectorAll('.sharaf-syrian-widget-card').forEach(card=>{
  if(!card.querySelector('.sharaf-syrian-mobile-note')){
   const note=document.createElement('p');note.className='sharaf-syrian-mobile-note';
   note.textContent='عرض مزود الإحصائيات داخل إطار خارجي قد يتطلب تحققاً أمنياً أو يظهر بعرض غير مناسب للهاتف. استخدم الروابط المباشرة أدناه لفتح بيانات المباريات والترتيب والهدافين.';
   card.appendChild(note);
  }
 });
 let links=panel.querySelector('.sharaf-syrian-mobile-links');
 if(!links){
  links=document.createElement('div');links.className='sharaf-syrian-mobile-links';
  const widgets=panel.querySelector('.sharaf-syrian-widgets');
  if(widgets)widgets.insertAdjacentElement('afterend',links);else panel.appendChild(links);
 }
 LINKS.forEach(([label,url])=>{
  if(links.querySelector('a[href="'+url+'"]'))return;
  const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=label+' ↗';links.appendChild(a);
 });
}
function init(){
 patch();
 if(document.body&&!document.body.dataset.sharafV372Observer){
  document.body.dataset.sharafV372Observer='1';
  new MutationObserver(patch).observe(document.body,{childList:true,subtree:true});
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.SharafMobileV372={patch};
})();