/* Sharaf TV v395 — stable reference order, top filters and compact mobile studio. */
(()=>{'use strict';
const root=document.getElementById('sharafTelevisionMount');if(!root)return;
const $=s=>root.querySelector(s);
let repairing=false,scheduled=false;
function action(icon,label,key,primary=false){
 const b=document.createElement('button');b.type='button';b.className='stv391-action'+(primary?' primary':'');
 if(key==='favorites'){b.dataset.tab='favorites'}else{b.dataset.sourceAction=key}
 b.innerHTML='<span class="ico">'+icon+'</span><span>'+label+'</span>';return b;
}
function removeSyrianPromo(){
 root.querySelectorAll('a,section,article,div').forEach(el=>{
  if(el.dataset.stv391PromoRemoved==='1'||!el.closest('.stv2-redesign'))return;
  const t=(el.innerText||'').trim();
  if(t.length<180&&(/مصادر مشاهدة الدوري السوري/.test(t)||(/قناة أنا سوريا/.test(t)&&/دوري برايم/.test(t)))){el.dataset.stv391PromoRemoved='1';el.remove();}
 });
 root.querySelectorAll('a[href*="prime2tv.com"],.stv2-prime-league-link').forEach(a=>a.remove());
}
function arrange(){
 if(repairing)return;
 const app=$('.stv2-redesign');if(!app)return;
 const header=$('.stv2-header'),player=$('.stv2-player-card'),sat=$('.stv2-satellites'),area=$('.stv2-channel-area');
 if(!header||!player||!sat||!area)return;
 repairing=true;
 try{
  const title=header.querySelector('h2');if(title)title.textContent='تلفزيون شرف';
  const desc=header.querySelector('p');if(desc)desc.textContent='قنوات عالمية وعربية مباشرة';
  const eyebrow=header.querySelector('.stv2-eyebrow');if(eyebrow)eyebrow.textContent='SHARAF TV · LIVE BROADCAST';
  const live=header.querySelector('.stv2-header-live');if(live)live.innerHTML='<i></i> قنواتك بين يديك';
  let tools=app.querySelector('.stv391-actions');
  if(!tools){
   tools=document.createElement('div');tools.className='stv391-actions';
   tools.append(action('☆','المفضلة','favorites'),action('▱','إدارة المصادر','manage'),action('▣','إضافة قائمة M3U','m3u'),action('▣+','إضافة اشتراك IPTV','xtream',true));
  }
  const filterRow=$('.stv2-filter-row'),chips=$('.stv2-group-chips'),sourcePanel=$('#stv2-source-panel'),status=$('#stv2-status'),tabs=$('.stv2-tabs'),manage=$('.stv2-manage'),sourceBox=$('.stv2-source-box'),footer=$('.stv2-footer');
  let directory=app.querySelector('.stv395-directory');
  if(!directory){directory=document.createElement('div');directory.className='stv395-directory';}
  if(sat.parentElement!==directory||area.parentElement!==directory||directory.children[0]!==sat||directory.children[1]!==area)directory.replaceChildren(sat,area);
  const playerTools=player.querySelector('.stv2-player-tools'),playerActions=playerTools?.querySelector('.stv2-player-actions'),playerStatus=playerTools?.querySelector('#stv2-player-status');
  if(playerTools&&playerActions&&!playerActions.closest('.stv391-player-settings')){
   const details=document.createElement('details');details.className='stv391-player-settings';
   const summary=document.createElement('summary');summary.textContent='إعدادات المشغّل';
   details.append(summary,playerActions);playerTools.replaceChildren(...(playerStatus?[playerStatus]:[]),details);
  }
  if(filterRow){const search=filterRow.querySelector('#stv2-search');if(search)search.placeholder='ابحث عن قناة أو دولة أو لغة…';}
  if(tabs)tabs.hidden=true;
  const ordered=[header,player,tools,filterRow,chips,sourcePanel,status,tabs,directory,manage,sourceBox,footer].filter(Boolean);
  if(ordered.some((node,i)=>app.children[i]!==node)||app.children.length!==ordered.length)app.replaceChildren(...ordered);
  const countryToggle=$('#stv2-countries-toggle');if(countryToggle)countryToggle.hidden=true;
  const group=$('#stv2-group');if(group)group.hidden=true;
  if(sourcePanel&&!sourcePanel.dataset.stv395Default){sourcePanel.hidden=true;sourcePanel.dataset.stv395Default='1';}
  const oldSimple=sourceBox?.querySelector('.stv2-simple-source');if(oldSimple)oldSimple.hidden=true;
  if(manage&&!manage.dataset.stv395Compact){manage.dataset.stv395Compact='1';const h=manage.querySelector('.stv2-section-head h3');if(h)h.textContent='إدارة قوائمك ومصادرك';}
  removeSyrianPromo();
 }finally{repairing=false;}
}
function schedule(){if(scheduled)return;scheduled=true;setTimeout(()=>{scheduled=false;arrange()},0)}
arrange();
const observer=new MutationObserver(schedule);observer.observe(root,{childList:true,subtree:true});
window.SharafTVReferenceLayout={version:395,layout:'phone-first-reference-order',filters:'above-channel-directory'};
})();