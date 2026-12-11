/* Sharaf v374 — in-app match navigation and country-flag ordering. */
(()=>{'use strict';
const STYLE='sharaf-mobile-v374-style';
if(!document.getElementById(STYLE)){
 const s=document.createElement('style');s.id=STYLE;
 s.textContent=`
 #matches .team-profile-trigger .team-country{display:block;order:0;font-size:23px;line-height:1.1}
 #matches .team-profile-trigger .team-country-name{display:block;order:1}
 #matches .team-profile-trigger .team-crest,
 #matches .team-profile-trigger .team-crest-fallback{order:2}
 #matches .team-profile-trigger strong{order:3}
 #matches .sharaf-v374-local-action{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:8px 12px;margin:4px;border:1px solid #438766;border-radius:10px;background:#164a35;color:#efffe9;font-weight:800}
 #matches .sharaf-v374-source-note{padding:10px;margin:8px 0;border:1px dashed #527b65;border-radius:10px;color:#c7ddce;font-size:12px;line-height:1.8}
 `;
 document.head.appendChild(s);
}
function orderFlags(root=document){
 root.querySelectorAll('#matches .team-profile-trigger').forEach(button=>{
  const flag=button.querySelector('.team-country');
  const country=button.querySelector('.team-country-name');
  const crest=button.querySelector('.team-crest, .team-crest-fallback');
  if(flag&&crest&&flag.nextElementSibling!==country){
   button.insertBefore(flag,button.firstChild);
   if(country)button.insertBefore(country,crest);
  }else if(flag&&crest&&flag.compareDocumentPosition(crest)&Node.DOCUMENT_POSITION_PRECEDING){
   button.insertBefore(flag,button.firstChild);
   if(country)button.insertBefore(country,crest);
  }
 });
}
function chooseTab(type){
 const panel=document.getElementById('sharafSyrianLeaguePanel');
 if(!panel)return;
 const cards=[...panel.querySelectorAll('.sharaf-syrian-widget-card')];
 const names={matches:'المباريات والنتائج',standings:'جدول الترتيب','top-scorers':'الهدافون والإحصائيات'};
 cards.forEach(card=>{
  const heading=card.querySelector('h4')?.textContent||'';
  const active=type==='matches'?heading.includes('المباريات'):type==='standings'?heading.includes('الترتيب'):heading.includes('الهدافين');
  card.hidden=!active;
 });
 panel.querySelectorAll('[data-widget-tab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.widgetTab===type)));
 const active=cards.find(c=>!c.hidden);
 if(active){
  let note=active.querySelector('.sharaf-v374-source-note');
  if(!note && active.querySelector('.sharaf-syrian-widget-fallback')){
   note=document.createElement('p');note.className='sharaf-v374-source-note';
   note.textContent='تعذر جلب بيانات هذا القسم من مزود الإحصائيات حالياً. أبقينا العرض داخل منصة شرف ولم نفتح موقعاً خارجياً أو نعرض بيانات غير مؤكدة.';
   active.appendChild(note);
  }
  active.scrollIntoView({behavior:'smooth',block:'start'});
 }
}
function makeLocalNavigation(){
 const panel=document.getElementById('sharafSyrianLeaguePanel');
 if(!panel)return;
 panel.querySelectorAll('.sharaf-syrian-widget-fallback a[href*="rotascore.com"]').forEach(a=>{
  const href=a.getAttribute('href')||'';
  const type=/standings/i.test(href)?'standings':/statistics/i.test(href)?'top-scorers':'matches';
  const b=document.createElement('button');b.type='button';b.className='sharaf-v374-local-action';
  b.textContent=(a.textContent||'').replace(/[↗→]/g,'').trim()||({matches:'المباريات والنتائج',standings:'جدول الترتيب','top-scorers':'الهدافون والإحصائيات'}[type]);
  b.addEventListener('click',()=>chooseTab(type));
  a.replaceWith(b);
 });
 panel.querySelectorAll('.sharaf-syrian-mobile-tabs button').forEach(b=>{
  if(b.dataset.v374Bound==='1')return;
  b.dataset.v374Bound='1';b.addEventListener('click',()=>chooseTab(b.dataset.widgetTab));
 });
}
function removeExternalMatchDetailLinks(){
 document.querySelectorAll('#matches .match-card a[href*="espn.com"]').forEach(a=>{
  const note=document.createElement('span');note.className='hint';
  note.textContent='تفاصيل المباراة الأساسية معروضة داخل بطاقة المباراة.';
  a.replaceWith(note);
 });
}
function patch(){orderFlags();makeLocalNavigation();removeExternalMatchDetailLinks();}
function init(){
 patch();
 if(!document.body||document.body.dataset.sharafV374Observer)return;
 document.body.dataset.sharafV374Observer='1';
 new MutationObserver(patch).observe(document.body,{childList:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.SharafMobileV374={patch,chooseTab};
})();