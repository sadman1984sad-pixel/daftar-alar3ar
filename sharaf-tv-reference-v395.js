/* Sharaf TV v392 — rebuild the live DOM into the approved reference arrangement. */
(()=>{'use strict';
const root=document.getElementById('sharafTelevisionMount');if(!root)return;
const $=s=>root.querySelector(s);
function makeAction(icon,label,key,primary=false){const b=document.createElement('button');b.type='button';b.className='stv391-action'+(primary?' primary':'');b.dataset.sourceAction=key;b.innerHTML='<span class="ico">'+icon+'</span><span>'+label+'</span>';return b}
function removeSyrianPromo(){
 root.querySelectorAll('a,section,article,div').forEach(el=>{
  if(el.dataset.stv391PromoRemoved==='1'||el.closest('.stv2-redesign')==null)return;
  const t=(el.innerText||'').trim();
  if(t.length<180&&(/مصادر مشاهدة الدوري السوري/.test(t)||(/قناة أنا سوريا/.test(t)&&/دوري برايم/.test(t)))){el.dataset.stv391PromoRemoved='1';el.remove();}
 });
 root.querySelectorAll('a[href*="prime2tv.com"],.stv2-prime-league-link').forEach(a=>a.remove());
}
function arrange(){
 const app=$('.stv2-redesign');if(!app||app.dataset.stv391Ready==='1')return false;
 const header=$('.stv2-header'),player=$('.stv2-player-card'),sourcePanel=$('#stv2-source-panel'),sourceBox=$('.stv2-source-box'),status=$('#stv2-status'),tabs=$('.stv2-tabs'),sat=$('.stv2-satellites'),area=$('.stv2-channel-area'),manage=$('.stv2-manage'),footer=$('.stv2-footer');
 if(!header||!player||!sat||!area)return false;
 app.dataset.stv391Ready='1'; app.dataset.stv395Ready='1';
 const title=header.querySelector('h2');if(title)title.textContent='تلفزيون شرف';
 const desc=header.querySelector('p');if(desc)desc.textContent='قنوات عالمية وعربية مباشرة';
 const eyebrow=header.querySelector('.stv2-eyebrow');if(eyebrow)eyebrow.textContent='SHARAF TV · LIVE BROADCAST';
 const live=header.querySelector('.stv2-header-live');if(live)live.innerHTML='<i></i> دليل القنوات والبث المباشر';
 const tools=document.createElement('div');tools.className='stv391-actions';
 tools.append(makeAction('☆','المفضلة','favorites'));
 tools.append(makeAction('▱','إدارة المصادر','manage'));
 tools.append(makeAction('▣','إضافة قائمة M3U','m3u'));
 tools.append(makeAction('▣+','إضافة اشتراك IPTV','xtream',true));
 const directory=document.createElement('div');directory.className='stv391-directory';
 const filterRow=$('.stv2-filter-row'),groupChips=$('.stv2-group-chips'),countryToggle=$('#stv2-countries-toggle');
 const playerTools=player.querySelector('.stv2-player-tools'),playerActions=playerTools?.querySelector('.stv2-player-actions'),playerStatus=playerTools?.querySelector('#stv2-player-status');
 if(playerTools&&playerActions){const details=document.createElement('details');details.className='stv391-player-settings';const summary=document.createElement('summary');summary.textContent='إعدادات المشغّل';details.append(summary,playerActions);playerTools.replaceChildren(...(playerStatus?[playerStatus]:[]),details)}
 const brand=document.createElement('div');brand.className='stv391-brandline';brand.textContent='SHARAF TV  ·  قنواتك بين يديك';
 app.replaceChildren(header,player,tools);
 if(filterRow)app.append(filterRow);
 if(groupChips)app.append(groupChips);
 if(countryToggle)countryToggle.hidden=true;
 directory.append(sat,area);app.append(directory);
 if(sourcePanel)app.append(sourcePanel);
 if(status)app.append(status);
 if(tabs)app.append(tabs);
 if(manage)app.append(manage);
 if(sourceBox)app.append(sourceBox);
 if(footer)app.append(footer);
 const oldSimple=sourceBox?.querySelector('.stv2-simple-source');if(oldSimple)oldSimple.hidden=true;
 const fav=tools.querySelector('[data-source-action="favorites"]');fav.dataset.tab='favorites';fav.removeAttribute('data-source-action');
 const manageBtn=tools.querySelector('[data-source-action="manage"]');manageBtn.addEventListener('click',()=>manage?.scrollIntoView({behavior:'smooth',block:'start'}));
 // Keep the original delegated handlers for M3U and Xtream: they open the exact existing forms.
 tools.querySelectorAll('[data-source-action="m3u"],[data-source-action="xtream"]').forEach(btn=>{});
 return true;
}
function init(){
 if(arrange()){removeSyrianPromo();return}
 const observer=new MutationObserver(()=>{if(arrange()){removeSyrianPromo();observer.disconnect()}});
 observer.observe(root,{childList:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
new MutationObserver(removeSyrianPromo).observe(document.body,{childList:true,subtree:true});
window.SharafTVReferenceLayout={version:395,layout:'mobile-full-width-search-categories-first-stacked-directory'};
})();