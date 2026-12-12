/* Sharaf v390 — keep Syrian league viewing shortcuts in Matches, not in Sharaf TV. */
(()=>{'use strict';
 const YOUTUBE='https://www.youtube.com/@ana.sooria/live';
 const PRIME='https://prime2tv.com/series/primeleague';
 const STYLE='sharaf-syrian-match-watch-v390';
 function addStyle(){if(document.getElementById(STYLE))return;const s=document.createElement('style');s.id=STYLE;s.textContent='#matches .sharaf-syrian-match .sharaf-syrian-watch-links{display:flex;flex-wrap:wrap;justify-content:center;gap:7px;width:100%;margin-top:8px}#matches .sharaf-syrian-match .sharaf-syrian-watch-links a{display:inline-flex;align-items:center;justify-content:center;min-height:34px;padding:7px 10px;border:1px solid #6b9b7c;border-radius:9px;background:#153d2a;color:#edfff1;text-decoration:none;font-size:11px;font-weight:800}';document.head.appendChild(s);}
 function render(){const panel=document.getElementById('sharafSyrianLeaguePanel');if(!panel)return;panel.querySelectorAll('.sharaf-syrian-match').forEach(match=>{if(match.querySelector('.sharaf-syrian-watch-links'))return;const links=document.createElement('div');links.className='sharaf-syrian-watch-links';links.innerHTML='<a href="'+YOUTUBE+'" target="_blank" rel="noopener noreferrer">مشاهدة البث الرسمي على YouTube ↗</a><a href="'+PRIME+'" target="_blank" rel="noopener noreferrer">مصدر دوري برايم ↗</a>';match.appendChild(links);});}
 function init(){addStyle();render();const observer=new MutationObserver(render);observer.observe(document.body,{childList:true,subtree:true});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
 window.SharafSyrianFreeTV={youtubeLive:YOUTUBE,primeLeague:PRIME,scope:'matches-only'};
})();