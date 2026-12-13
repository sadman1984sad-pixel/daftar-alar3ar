/* Sharaf v397 — enforce mobile TV split layout, canonical playlist dedupe, and resilient world controls. */
(()=>{'use strict';
const tv=document.getElementById('sharafTelevisionMount');
const world=document.getElementById('sharafWorldApp');
const norm=s=>String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[ًٌٍَُِّْـ]/g,'').toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g,' ').trim();
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??d}catch{return d}};
const STORE='sharaf_tv_playlists_v200';
function mergeChannels(a,b){const m=new Map();[...(a||[]),...(b||[])].forEach(c=>{const u=String(c?.url||'').trim(),k=u||norm(c?.name);if(k&&!m.has(k))m.set(k,c)});return [...m.values()]}
function dedupe(input){
 if(!Array.isArray(input))return input;
 const out=[],map=new Map();
 for(const p of input){if(!p||!Array.isArray(p.channels))continue;
  const name=norm(p.name),id=String(p.id||''),global=/sharaf.world.library.v\d+/i.test(id)||name.includes('sharaf global iptv')||name.includes('sharaf global');
  const key=global?'canonical:sharaf-global':(name+'|'+norm(p.source)+'|'+norm(p.kind));
  const old=map.get(key);
  if(!old){const copy={...p,channels:[...p.channels]};map.set(key,copy);out.push(copy);continue}
  old.channels=mergeChannels(old.channels,p.channels);
  if(Number(p.updatedAt||0)>Number(old.updatedAt||0))old.updatedAt=p.updatedAt;
  if(global){old.id='sharaf-world-library-v229';old.name='Sharaf Global IPTV · قنوات موثوقة';}
 }
 return out;
}
function patchStorage(){
 try{const before=read(STORE,[]),after=dedupe(before);if(Array.isArray(after)&&JSON.stringify(after)!==JSON.stringify(before))localStorage.setItem(STORE,JSON.stringify(after))}catch{}
 if(Storage.prototype.__sharafV397)return;
 const original=Storage.prototype.setItem;
 Storage.prototype.setItem=function(k,v){if(k===STORE){try{v=JSON.stringify(dedupe(JSON.parse(v)))}catch{}}return original.call(this,k,v)};
 Storage.prototype.__sharafV397=true;
}
function dedupeCards(){
 const list=tv?.querySelector('#stv2-playlist-list');if(!list)return;
 const seen=new Set();
 [...list.querySelectorAll('.stv2-playlist')].forEach(card=>{
  const title=norm(card.querySelector('strong')?.textContent),meta=norm(card.querySelector('small')?.textContent);
  const global=title.includes('sharaf global iptv')||title.includes('sharaf global');
  const key=global?'canonical:sharaf-global':title+'|'+meta;
  if(seen.has(key))card.remove();else seen.add(key);
 });
}
const TV_STYLE='sharaf-v397-tv-layout';
const tvCss=String.raw`
#television .stv2-status{display:none!important}
#television .stv2-redesign .stv391-directory.stv397-split{display:grid!important;grid-template-columns:minmax(0,1.22fr) minmax(0,.78fr)!important;grid-template-rows:auto minmax(0,1fr)!important;gap:7px!important;align-items:start!important;direction:ltr!important;width:100%!important;min-width:0!important}
#television .stv397-split>.stv2-satellites{grid-column:1/-1!important;grid-row:1!important;min-width:0!important}
#television .stv397-split>.stv397-player{grid-column:1!important;grid-row:2!important;min-width:0!important;width:100%!important;margin:0!important;align-self:start!important}
#television .stv397-split>.stv2-channel-area{grid-column:2!important;grid-row:2!important;min-width:0!important;width:100%!important;max-height:68vh!important;overflow:hidden!important}
#television .stv397-player .stv2-video-wrap{width:100%!important;min-height:0!important;aspect-ratio:4/3!important}
#television .stv397-player .stv2-player-top{display:flex!important;flex-wrap:wrap!important;gap:4px!important;font-size:10px!important}
#television .stv397-player .stv2-player-tools{padding:5px 0 0!important;min-width:0!important}
#television .stv397-player .stv2-player-actions{display:grid!important;grid-template-columns:1fr!important;gap:4px!important}
#television .stv397-player .stv2-player-actions button,#television .stv397-player .stv2-player-actions select{font-size:9px!important;min-height:30px!important;padding:4px!important;min-width:0!important}
#television .stv397-split>.stv2-channel-area .stv2-channel-list{display:flex!important;flex-direction:column!important;max-height:62vh!important;overflow-y:auto!important;overflow-x:hidden!important;overscroll-behavior:contain!important}
#television .stv397-split>.stv2-channel-area .stv2-channel{min-height:46px!important;padding:4px!important;gap:4px!important}
#television .stv397-split>.stv2-channel-area .stv2-channel-logo{width:24px!important;height:24px!important;flex:0 0 24px!important}
#television .stv397-split>.stv2-channel-area .stv2-channel-info strong{font-size:9px!important;line-height:1.3!important}
#television .stv397-split>.stv2-channel-area .stv2-channel-info small{font-size:8px!important}
#television .stv397-split>.stv2-channel-area .stv2-play-icon{display:none!important}#television .stv397-split>.stv2-channel-area .stv2-channel{cursor:pointer!important}
#television .stv2-playlist-list .stv2-playlist{min-width:0!important;width:100%!important}
#television .stv2-playlist-actions{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:5px!important}
#television .stv2-playlist-actions button{min-width:0!important;padding:5px 3px!important;font-size:10px!important}
#television .stv2-redesign{overflow-x:hidden!important;min-width:0!important;width:100%!important}
@media(max-width:390px){#television .stv397-split>.stv397-player{padding:5px!important}#television .stv397-player .stv2-video-wrap{aspect-ratio:1/1!important}#television .stv397-split>.stv2-channel-area{padding:6px!important}#television .stv397-split>.stv2-channel-area .stv2-channel-info strong{font-size:8px!important}}
@media(min-width:650px){#television .stv2-redesign .stv391-directory.stv397-split{grid-template-columns:minmax(260px,1.1fr) minmax(0,.9fr)!important}#television .stv397-player .stv2-video-wrap{aspect-ratio:16/9!important}}
body>main+footer{position:static!important;display:block!important;clear:both!important;float:none!important;inset:auto!important;transform:none!important;width:100%!important;max-width:1050px!important;margin:24px auto 0!important;padding:18px 14px calc(118px + env(safe-area-inset-bottom))!important;z-index:1!important}
main{padding-bottom:112px!important}
#home{position:relative!important;overflow:visible!important}
#home .service-grid,#home .home-service-grid{position:relative!important;z-index:1!important}
#sharafWorldApp #swCompareResult{display:block!important;width:100%!important;min-width:0!important;grid-column:1/-1!important}
#sharafWorldApp #swCompareA,#sharafWorldApp #swCompareB{display:block!important;width:100%!important;min-height:48px!important;color:#fff!important;background:#06172a!important}
#sharafWorldApp #swDailyTrip .sw-detail{display:flex!important;align-items:center!important;gap:10px!important;min-height:54px}
#sharafWorldApp #swDailyTrip .sw-flag-fallback{font-size:30px}
`;
function applyTvLayout(){
 if(!tv)return;
 const app=tv.querySelector('.stv2-redesign'),player=app?.querySelector('.stv2-player-card'),dir=app?.querySelector('.stv391-directory');
 const sat=dir?.querySelector('.stv2-satellites'),area=dir?.querySelector('.stv2-channel-area');
 if(app&&player&&dir&&sat&&area){
  if(player.parentElement!==dir)dir.insertBefore(player,area);
  dir.classList.add('stv397-split');player.classList.add('stv397-player');
 }
 let style=document.getElementById(TV_STYLE);
 if(!style){style=document.createElement('style');style.id=TV_STYLE;document.head.appendChild(style)}
 style.textContent=tvCss;
 dedupeCards();
}
function fixWorld(){
 if(!world)return;
 const getData=()=>Array.isArray(window.sharafWorldData)?window.sharafWorldData:[];
 const label=c=>c?.translations?.ara?.common||c?.name?.common||'—';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function fill(){
  const data=getData(),a=world.querySelector('#swCompareA'),b=world.querySelector('#swCompareB');
  if(!data.length||!a||!b)return false;
  const currentA=a.value,currentB=b.value;
  const opts=data.map(c=>'<option value="'+esc(c.cca2)+'">'+esc(label(c))+'</option>').join('');
  a.innerHTML=opts;b.innerHTML=opts;
  a.value=data.some(c=>c.cca2===currentA)?currentA:(data.find(c=>c.cca2==='SY')?.cca2||data[0].cca2);
  b.value=data.some(c=>c.cca2===currentB)?currentB:(data.find(c=>c.cca2==='US')?.cca2||data[1]?.cca2||data[0].cca2);
  return true;
 }
 function compare(){
  const data=getData(),a=data.find(c=>c.cca2===world.querySelector('#swCompareA')?.value),b=data.find(c=>c.cca2===world.querySelector('#swCompareB')?.value),out=world.querySelector('#swCompareResult');
  if(!out)return;
  if(!a||!b){out.textContent='جارٍ تحميل دليل الدول. انتظر لحظات ثم أعد اختيار الدولتين.';return}
  const fields=[['عدد السكان',c=>Number(c.population||0).toLocaleString('ar')],['المساحة',c=>Number(c.area||0).toLocaleString('ar')+' كم²'],['العاصمة',c=>c.capital?.[0]||'غير متاحة'],['القارة',c=>c.region||'—'],['اللغات',c=>Object.values(c.languages||{}).join('، ')||'—'],['العملات',c=>Object.entries(c.currencies||{}).map(([k,v])=>k+' — '+v.name).join('، ')||'—']];
  out.innerHTML='<div class="sw-compare-table"><div class="sw-th">البيان</div><div class="sw-th">'+esc(label(a))+'</div><div class="sw-th">'+esc(label(b))+'</div>'+fields.map(([l,fn])=>'<div>'+l+'</div><div>'+esc(fn(a))+'</div><div>'+esc(fn(b))+'</div>').join('')+'</div>';
 }
 function daily(){
  const data=getData(),host=world.querySelector('#swDailyTrip'),btn=world.querySelector('#swDailyOpen');
  if(!host||!btn)return;
  if(!data.length){host.textContent='تعذر تحميل بيانات الدول بعد. تحقق من الاتصال ثم أعد المحاولة.';btn.disabled=true;return}
  btn.disabled=false;
  const day=Math.floor(Date.now()/86400000),c=data[(day*37)%data.length];
  const image=c.flags?.png||c.flags?.svg||'';
  host.innerHTML='<div class="sw-detail"><span class="sw-flag-fallback">🌍</span>'+(image?'<img src="'+esc(image)+'" alt="" style="width:52px;height:35px;object-fit:cover">':'')+'<div><b>'+esc(label(c))+'</b><div class="hint">'+esc(c.capital?.[0]||'العاصمة غير متاحة')+' · '+esc(c.region||'')+'</div></div></div><p class="hint">اقتراح استكشاف يومي من دليل الدول.</p>';
  btn.onclick=()=>{const sel=world.querySelector('#swSelect');if(sel){sel.value=c.cca2;sel.dispatchEvent(new Event('change',{bubbles:true}))}world.querySelector('#swName')?.scrollIntoView({behavior:'smooth',block:'center'})};
 }
 world.addEventListener('click',e=>{if(e.target.closest('#swCompareBtn')){fill();compare()}},true);
 world.addEventListener('change',e=>{if(e.target.matches('#swCompareA,#swCompareB'))compare()},true);
 const ready=()=>{if(fill()){compare();daily()}};
 ready();window.addEventListener('sharafworld:data',ready);
 if(window.sharafWorldData)ready();
}
function init(){patchStorage();applyTvLayout();fixWorld();if(tv)new MutationObserver(applyTvLayout).observe(tv,{childList:true,subtree:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.SharafV397={dedupe,applyTvLayout,fixWorld};
})();
// Make the complete channel row the play target; preserve the existing player handler.
(()=>{'use strict';
 const root=document.getElementById('sharafTelevisionMount');if(!root)return;
 root.addEventListener('click',event=>{
  const row=event.target.closest?.('#television .stv397-split .stv2-channel-area .stv2-channel');
  if(!row||event.target.closest('button,a,input,select,textarea'))return;
  const play=row.querySelector('button[data-play]');if(!play)return;
  event.preventDefault();event.stopImmediatePropagation();play.click();
 },true);
})();
// stv397-row-tap-to-play
