/* Sharaf v371 mobile fixes */
(()=>{'use strict';
const s=document.createElement('style');s.textContent=`
#matches #matchList{display:grid;gap:7px;min-width:0}
#matches .match-card{margin:0!important;padding:8px 10px!important;min-width:0}
#matches .match-compact-head{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;align-items:center}
#matches .match-compact-head .news-meta{margin:0;display:flex;flex-direction:column;gap:2px;font-size:10px}
#matches .match-compact-head .match-versus{grid-column:1/-1;grid-row:2;grid-template-columns:minmax(0,1fr) 52px minmax(0,1fr);gap:4px}
#matches .match-compact-head .team-profile-trigger{min-height:0!important;padding:3px!important;background:transparent!important;border:0!important}
#matches .match-compact-head .team-profile-trigger small,#matches .match-compact-head .team-country,#matches .match-compact-head .team-profile{display:none!important}
#matches .match-compact-head .team-crest{width:26px!important;height:26px!important}
#matches .match-compact-head .team-profile-trigger strong{font-size:11px!important}
#matches .match-compact-head .match-score{font-size:18px;font-weight:900}
#matches .match-compact-state{text-align:center;font-size:10px!important}
#matches .match-open-details{width:100%;min-height:32px;margin-top:6px;padding:6px!important;font-size:11px!important}
#matches .match-compact-details{margin-top:8px;padding-top:8px;border-top:1px solid #315b4b}
#matches .match-compact-details[hidden]{display:none!important}
#matches .sharaf-syrian-widget-card .rotascore-widget{max-width:100%!important;overflow-x:hidden!important;overflow-y:auto!important}
#matches .sharaf-syrian-widget-card .rotascore-widget iframe{width:100%!important;max-width:100%!important;min-width:0!important;height:clamp(250px,38vh,360px)!important}
#matches .sharaf-syrian-widget-card[data-type="standings"],#matches .sharaf-syrian-widget-card[data-type="top-scorers"]{display:none!important}
#matches .sharaf-syrian-mobile-links{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
#matches .sharaf-syrian-mobile-links a,#television .sharaf-tv-syrian-shortcuts a{display:inline-flex;align-items:center;min-height:40px;padding:8px 11px;border:1px solid #438766;border-radius:10px;background:#164a35;color:#fff;text-decoration:none;font-size:12px;font-weight:800}
#television .sharaf-tv-syrian-shortcuts{margin:0 0 12px;padding:12px;border:1px solid #2589a7;border-radius:13px;background:#08283a;color:#e8faff}
#television .sharaf-tv-syrian-shortcuts strong{display:block;margin-bottom:8px;color:#80eaff}
#television .sharaf-tv-syrian-shortcuts div{display:flex;flex-wrap:wrap;gap:8px}
#television .sharaf-tv-syrian-shortcuts a{border-color:#2589a7;background:#075574}
`;document.head.appendChild(s);
function compact(c){if(c.dataset.compactV370==='1')return;const m=c.querySelector(':scope > .news-meta'),v=c.querySelector(':scope > .match-versus'),st=c.querySelector(':scope > .match-state');if(!v)return;const h=document.createElement('div');h.className='match-compact-head';if(m)h.appendChild(m);const vc=v.cloneNode(true);vc.querySelectorAll('.team-profile').forEach(n=>n.remove());vc.querySelectorAll('.team-profile-trigger').forEach(n=>{const d=document.createElement('div');d.className='team-profile-trigger';d.innerHTML=n.innerHTML;n.replaceWith(d)});h.appendChild(vc);if(st){st.classList.add('match-compact-state');h.appendChild(st)}const d=document.createElement('div');d.className='match-compact-details';d.hidden=true;[...c.children].filter(n=>n!==m&&n!==v&&n!==st).forEach(n=>d.appendChild(n));const b=document.createElement('button');b.type='button';b.className='match-open-details';b.textContent='عرض تفاصيل المباراة ▾';b.setAttribute('aria-expanded','false');b.onclick=()=>{d.hidden=!d.hidden;b.textContent=d.hidden?'عرض تفاصيل المباراة ▾':'إخفاء التفاصيل ▴';b.setAttribute('aria-expanded',String(!d.hidden))};c.replaceChildren(h,b,d);c.dataset.compactV370='1'}
function watch(l){if(!l||l.dataset.v371)return;l.dataset.v371='1';const run=()=>l.querySelectorAll('.match-card').forEach(compact);run();new MutationObserver(run).observe(l,{childList:true})}
function update(){const l=document.getElementById('matchList');if(l)watch(l);const p=document.getElementById('sharafSyrianLeaguePanel');if(p){p.querySelectorAll('.sharaf-syrian-widget-card').forEach(c=>{const t=c.querySelector('.rotascore-widget')?.dataset.type;if(t==='standings'||t==='top-scorers')c.style.display='none'});if(!p.querySelector('.sharaf-syrian-mobile-links')){const a=document.createElement('div');a.className='sharaf-syrian-mobile-links';a.innerHTML='<a href="https://www.rotascore.com/ar/league/syrian-premier-league/jednm9whz91ryox/standings" target="_blank" rel="noopener noreferrer">جدول الترتيب ↗</a><a href="https://www.rotascore.com/ar/league/syrian-premier-league/jednm9whz91ryox/statistics" target="_blank" rel="noopener noreferrer">الهدافون والإحصائيات ↗</a>';p.querySelector('.sharaf-syrian-widgets')?.insertAdjacentElement('afterend',a)}}const hub=document.querySelector('#television .stv2-app .stv2-source-hub');if(hub&&!hub.querySelector('.sharaf-tv-syrian-shortcuts')){const a=document.createElement('section');a.className='sharaf-tv-syrian-shortcuts';a.innerHTML='<strong>مصادر مشاهدة الدوري السوري</strong><div><a href="https://www.youtube.com/@ana.sooria/live" target="_blank" rel="noopener noreferrer">قناة أنا سوريا الرسمية ↗</a><a href="https://prime2tv.com/series/primeleague" target="_blank" rel="noopener noreferrer">دوري برايم للمحترفين ↗</a></div>';hub.insertAdjacentElement('afterbegin',a)}}
update();new MutationObserver(update).observe(document.body,{childList:true,subtree:true});
})();