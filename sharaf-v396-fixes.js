/* Sharaf v396 — phone TV split view, safe playlist dedupe, world tools and layout fixes. */
(()=>{'use strict';
const tv=document.getElementById('sharafTelevisionMount');
const norm=s=>String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[ًٌٍَُِّْـ]/g,'').toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g,' ').trim();
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??d}catch{return d}};
function dedupePlaylists(input){
 if(!Array.isArray(input))return input;
 const out=[],byKey=new Map();
 for(const raw of input){
  if(!raw||!Array.isArray(raw.channels))continue;
  const p={...raw,channels:raw.channels};
  const id=String(p.id||'');
  const global=/^sharaf-world-library-v\d+$/i.test(id)||/sharaf global iptv/i.test(p.name||'');
  const key=global?'canonical:sharaf-global':(norm(p.name)+'|'+norm(p.source||'')+'|'+String(p.kind||''));
  const prev=byKey.get(key);
  if(!prev){byKey.set(key,p);out.push(p);continue}
  const merged=new Map();
  [...(prev.channels||[]),...(p.channels||[])].forEach(c=>{const u=String(c?.url||'').trim();const k=u||norm(c?.name||'');if(k&&!merged.has(k))merged.set(k,c)});
  prev.channels=[...merged.values()];
  if(Number(p.updatedAt||0)>Number(prev.updatedAt||0))prev.updatedAt=p.updatedAt;
  if(global){prev.id='sharaf-world-library-v229';prev.name='Sharaf Global IPTV · قنوات موثوقة اجتازت الفحص';prev.kind=prev.kind||p.kind;prev.source=prev.source||p.source}
 }
 return out;
}
function patchStorage(){
 if(Storage.prototype.__sharafV396)return;
 const original=Storage.prototype.setItem;
 Storage.prototype.setItem=function(key,value){
  if(key==='sharaf_tv_playlists_v200'){
   try{value=JSON.stringify(dedupePlaylists(JSON.parse(value)))}catch{}
  }
  return original.call(this,key,value);
 };
 Storage.prototype.__sharafV396=true;
 try{const before=read('sharaf_tv_playlists_v200',[]),after=dedupePlaylists(before);if(Array.isArray(after)&&after.length!==before.length)localStorage.setItem('sharaf_tv_playlists_v200',JSON.stringify(after))}catch{}
}
function dedupeRenderedLists(){
 const list=tv?.querySelector('#stv2-playlist-list');if(!list)return;
 const seen=new Set();
 [...list.querySelectorAll('.stv2-playlist')].forEach(card=>{
  const title=norm(card.querySelector('strong')?.textContent);
  const meta=norm(card.querySelector('small')?.textContent);
  const key=title+'|'+meta;
  if(seen.has(key))card.remove();else seen.add(key);
 });
}
function layoutTV(){
 if(!tv)return;
 const app=tv.querySelector('.stv2-redesign');if(!app)return;
 const player=app.querySelector('.stv2-player-card'),directory=app.querySelector('.stv391-directory');
 const sat=directory?.querySelector('.stv2-satellites'),area=directory?.querySelector('.stv2-channel-area');
 if(!player||!directory||!sat||!area)return;
 if(player.parentElement!==directory)directory.insertBefore(player,sat.nextSibling);
 directory.classList.add('stv396-split');
 player.classList.add('stv396-player');
 sat.classList.add('stv396-satellites');area.classList.add('stv396-channels');
 const video=player.querySelector('video');
 if(video&&!video.dataset.v396Diagnostics){
  video.dataset.v396Diagnostics='1';
  const status=msg=>{const a=tv.querySelector('#stv2-player-status'),b=tv.querySelector('#stv2-status');if(a)a.textContent=msg;if(b){b.textContent=msg;b.classList.remove('is-error')}};
  let timer=0;
  video.addEventListener('loadstart',()=>{clearTimeout(timer);status('جارٍ الاتصال بمصدر القناة…');timer=setTimeout(()=>{if(video.readyState<2)status('لم تصل بيانات فيديو بعد. قد يكون المصدر محجوباً أو منتهياً أو يحتاج صيغة/ترويسات مختلفة. جرّب دون VPN للمقارنة.');},12000)});
  video.addEventListener('loadedmetadata',()=>status('وصلت بيانات القناة؛ جارٍ انتظار أول إطار…'));
  video.addEventListener('loadeddata',()=>{clearTimeout(timer);status('وصلت أول بيانات فيديو إلى المشغّل.')});
  video.addEventListener('playing',()=>{clearTimeout(timer);status('القناة تعمل الآن بالصورة؛ تحقق من الصوت.')});
  video.addEventListener('error',()=>{clearTimeout(timer);const e=video.error;status('تعذر تشغيل المصدر داخل المشغّل (رمز '+(e?.code||'غير معروف')+'). افحص الرابط أو جرّب شبكة أخرى دون VPN.')});
 }
 dedupeRenderedLists();
}
function worldFix(){
 const root=document.getElementById('sharafWorldApp');if(!root)return;
 const data=()=>Array.isArray(window.sharafWorldData)?window.sharafWorldData:[];
 const name=c=>c?.translations?.ara?.common||c?.name?.common||'—';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function fillCompare(){
  const countries=data();if(!countries.length)return false;
  const a=root.querySelector('#swCompareA'),b=root.querySelector('#swCompareB');if(!a||!b)return false;
  const options=countries.map(c=>'<option value="'+esc(c.cca2)+'">'+esc(name(c))+'</option>').join('');
  if(a.options.length!==countries.length)a.innerHTML=options;
  if(b.options.length!==countries.length)b.innerHTML=options;
  if(!a.value)a.value=countries.find(c=>c.cca2==='SY')?.cca2||countries[0].cca2;
  if(!b.value)b.value=countries.find(c=>c.cca2==='US')?.cca2||countries[1]?.cca2||countries[0].cca2;
  return true;
 }
 function compare(){
  const countries=data(),a=countries.find(c=>c.cca2===root.querySelector('#swCompareA')?.value),b=countries.find(c=>c.cca2===root.querySelector('#swCompareB')?.value),out=root.querySelector('#swCompareResult');
  if(!out)return;
  if(!a||!b){out.textContent='جارٍ تحميل دليل الدول. انتظر لحظات ثم اختر الدولتين.';return}
  const fields=[['عدد السكان',c=>Number(c.population||0).toLocaleString('ar')],['المساحة',c=>Number(c.area||0).toLocaleString('ar')+' كم²'],['العاصمة',c=>c.capital?.[0]||'غير متاحة'],['القارة',c=>c.region||'—'],['اللغات',c=>Object.values(c.languages||{}).join('، ')||'—'],['العملات',c=>Object.entries(c.currencies||{}).map(([k,v])=>k+' — '+v.name).join('، ')||'—']];
  out.innerHTML='<div class="sw-compare-table"><div class="sw-th">البيان</div><div class="sw-th">'+esc(name(a))+'</div><div class="sw-th">'+esc(name(b))+'</div>'+fields.map(([l,fn])=>'<div>'+l+'</div><div>'+esc(fn(a))+'</div><div>'+esc(fn(b))+'</div>').join('')+'</div>';
 }
 function daily(){
  const countries=data();if(!countries.length)return;
  const day=Math.floor(Date.now()/86400000),c=countries[(day*37)%countries.length],host=root.querySelector('#swDailyTrip');
  if(!host||host.dataset.v396Country===c.cca2)return;
  host.dataset.v396Country=c.cca2;
  const img=c.flags?.png||c.flags?.svg||'';
  host.innerHTML='<div class="sw-detail"><span class="sw-flag-fallback" aria-hidden="true">🌍</span>'+(img?'<img src="'+esc(img)+'" alt="" style="width:52px;height:35px;object-fit:cover" onerror="this.remove()">':'')+'<div><b>'+esc(name(c))+'</b><div class="hint">'+esc(c.capital?.[0]||'العاصمة غير متاحة')+' · '+esc(c.region||'')+'</div></div></div><p class="hint">اقتراح استكشاف يومي يتغير كل يوم، مع معلومات الدولة من الدليل العام.</p>';
  const btn=root.querySelector('#swDailyOpen');if(btn&&!btn.dataset.v396){btn.dataset.v396='1';btn.addEventListener('click',()=>{const sel=root.querySelector('#swSelect');if(sel){sel.value=c.cca2;sel.dispatchEvent(new Event('change',{bubbles:true}))}root.querySelector('#swName')?.scrollIntoView({behavior:'smooth',block:'center'})},true)}
 }
 root.addEventListener('click',e=>{if(e.target.closest('#swCompareBtn')){fillCompare();compare()}},true);
 root.addEventListener('change',e=>{if(e.target.matches('#swCompareA,#swCompareB'))compare()},true);
 const run=()=>{if(fillCompare())daily()};
 run();window.addEventListener('sharafworld:data',run);new MutationObserver(run).observe(root,{childList:true,subtree:true});
}
function footerFix(){
 const style=document.createElement('style');style.id='sharaf-v396-footer-style';
 style.textContent='body>footer:not(.stv2-footer){position:static!important;display:block!important;clear:both!important;float:none!important;width:100%!important;max-width:1050px!important;margin:24px auto 0!important;padding:18px 14px 112px!important;z-index:1!important;transform:none!important}main{padding-bottom:110px!important}#home{position:relative!important;overflow:visible!important}#home .service-grid,#home .home-service-grid{position:relative!important;z-index:1!important}';
 document.head.appendChild(style);
}
function init(){patchStorage();footerFix();worldFix();layoutTV();dedupeRenderedLists();if(tv){new MutationObserver(()=>{layoutTV();dedupeRenderedLists()}).observe(tv,{childList:true,subtree:true})}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.SharafV396={dedupePlaylists,layoutTV,worldFix};
})();