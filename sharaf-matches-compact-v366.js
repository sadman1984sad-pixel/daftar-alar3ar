/* Sharaf v366 — compact match rows with on-demand details. */
(()=>{'use strict';
const list=document.getElementById('matchList');if(!list||list.dataset.compactV366==='1')return;list.dataset.compactV366='1';
const style=document.createElement('style');style.id='sharafMatchesCompactV366';style.textContent=`
#matches #matchList{display:grid;gap:7px}
#matches .match-card{margin:0!important;padding:8px 10px!important;border:1px solid #315b4b!important;border-radius:12px!important;background:linear-gradient(135deg,#102f24,#0a211a)!important;color:#f1fff5}
#matches .match-card .match-compact-head{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:7px;align-items:center}
#matches .match-card .match-compact-head .news-meta{margin:0;display:flex;flex-direction:column;gap:2px;font-size:10px}
#matches .match-card .match-compact-head .match-versus{grid-column:1/-1;grid-row:2;grid-template-columns:minmax(0,1fr) 58px minmax(0,1fr);gap:5px}
#matches .match-card .match-compact-head .team-profile-trigger{min-height:0!important;padding:3px!important;gap:2px!important;background:transparent!important;border:0!important;box-shadow:none!important}
#matches .match-card .match-compact-head .team-profile-trigger small{display:none!important}
#matches .match-card .match-compact-head .team-country{display:block!important;order:-2!important;font-size:20px!important;line-height:1.15!important;min-height:22px!important}\n#matches .match-card .match-compact-head .team-country-name{display:block!important;order:-1!important;font-size:9px!important;line-height:1.1!important;color:#c8e4d4!important}\n#matches .match-card .match-compact-head .team-crest{width:27px!important;height:27px!important}

#matches .match-card .match-compact-head .team-profile{display:none!important}
#matches .match-card .match-compact-head .team-profile-trigger strong{font-size:11px!important;line-height:1.25}
#matches .match-card .match-compact-head .match-score{font-size:18px;font-weight:900}
#matches .match-card .match-compact-state{font-size:10px!important;margin:3px 0 0!important;text-align:center}
#matches .match-card .match-open-details{width:100%;margin-top:6px;padding:6px 9px!important;min-height:32px;background:#164a35!important;border:1px solid #438766!important;color:#e9ffef!important;font-size:11px!important}
#matches .match-card .match-compact-details{border-top:1px solid #315b4b;margin-top:8px;padding-top:8px}
#matches .match-card .match-compact-details[hidden]{display:none!important}
#matches .match-card .match-compact-details .row{gap:6px}
#matches .match-card .match-compact-details .row>*{min-width:calc(50% - 6px)}
#matches .match-card .match-compact-details button,#matches .match-card .match-compact-details a{font-size:11px!important;padding:8px!important}
`;document.head.appendChild(style);
function compact(card){
 if(card.dataset.compactV366==='1')return;
 const meta=card.querySelector(':scope > .news-meta'),versus=card.querySelector(':scope > .match-versus'),state=card.querySelector(':scope > .match-state');
 if(!versus)return;
 const head=document.createElement('div');head.className='match-compact-head';
 if(meta)head.appendChild(meta);
 const cleanVersus=versus.cloneNode(true);
 cleanVersus.querySelectorAll('.team-profile').forEach(x=>x.remove());
 cleanVersus.querySelectorAll('.team-profile-trigger').forEach(btn=>{const div=document.createElement('div');div.className='team-profile-trigger';div.innerHTML=btn.innerHTML;btn.replaceWith(div)});
 head.appendChild(cleanVersus);
 if(state){state.classList.add('match-compact-state');head.appendChild(state)}
 const details=document.createElement('div');details.className='match-compact-details';details.hidden=true;
 const remaining=[...card.children].filter(x=>x!==meta&&x!==versus&&x!==state);
 remaining.forEach(x=>details.appendChild(x));
 const toggle=document.createElement('button');toggle.type='button';toggle.className='match-open-details';toggle.textContent='عرض تفاصيل المباراة ▾';toggle.setAttribute('aria-expanded','false');
 toggle.addEventListener('click',()=>{const open=details.hidden;details.hidden=!open;toggle.textContent=open?'إخفاء التفاصيل ▴':'عرض تفاصيل المباراة ▾';toggle.setAttribute('aria-expanded',String(open))});
 card.replaceChildren(head,toggle,details);card.dataset.compactV366='1';
}
const apply=()=>list.querySelectorAll('.match-card').forEach(compact);
apply();new MutationObserver(apply).observe(list,{childList:true,subtree:false});
})();
