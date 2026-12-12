/* Sharaf TV v382 — live local control center; reads existing TV storage without changing it. */
(()=>{'use strict';
const root=document.getElementById('sharafTelevisionMount');
if(!root||root.dataset.controlCenterV382==='1')return;
root.dataset.controlCenterV382='1';
const read=(key,fallback)=>{try{const value=JSON.parse(localStorage.getItem(key)||'null');return value==null?fallback:value}catch{return fallback}};
const count=value=>Array.isArray(value)?value.length:0;
const byId=id=>root.querySelector('#'+id);
function timestamp(){
 const value=Number(localStorage.getItem('sharaf-world-library-v229-updated')||localStorage.getItem('sharaf_tv_world_last_success_v229')||0);
 if(!value)return 'لم يُسجّل تحديث ناجح بعد';
 try{return new Date(value).toLocaleString('ar',{dateStyle:'medium',timeStyle:'short'})}catch{return new Date(value).toLocaleString('ar')}
}
function update(){
 const playlists=read('sharaf_tv_playlists_v200',[]);
 const favorites=read('sharaf_tv_favorites_v200',[]);
 const working=read('sharaf_tv_working_urls_v210',[]);
 const library=Array.isArray(playlists)?playlists.find(p=>p?.id==='sharaf-world-library-v229')||playlists.find(p=>String(p?.id||'').startsWith('sharaf-world-library-')):null;
 const personal=Array.isArray(playlists)?playlists.filter(p=>p&&p.id!=='sharaf-world-library-v229'&&!String(p.id||'').startsWith('sharaf-world-library-')&&p.id!=='sharaf-free-public-guide'):[];
 const values={'stv2-stat-global':count(library?.channels),'stv2-stat-lists':personal.length,'stv2-stat-favorites':count(favorites),'stv2-stat-working':count(working)};
 Object.entries(values).forEach(([id,value])=>{const node=byId(id);if(node)node.textContent=Number(value).toLocaleString('en-US')});
 const updated=byId('stv2-control-updated');if(updated)updated.textContent='آخر تحديث ناجح للمكتبة العالمية: '+timestamp();
 const message=byId('stv2-control-message'),status=byId('stv2-status');
 if(message&&status&&status.textContent.trim()){message.textContent=status.textContent.trim();message.classList.toggle('is-error',status.classList.contains('is-error'))}
}
function install(){
 const app=root.querySelector('.stv2-app'),header=app?.querySelector('.stv2-header');
 if(!app||!header)return false;
 let panel=app.querySelector('.stv2-control-center');
 if(!panel){
  panel=document.createElement('section');panel.className='stv2-control-center';panel.setAttribute('aria-label','مركز قيادة تلفزيون شرف');
  panel.innerHTML='<div class="stv2-control-head"><div><strong>مركز قيادة تلفزيون شرف</strong><small>ملخص مكتبتك ومصادرك وحالة التشغيل على هذا الجهاز</small></div><span class="stv2-control-mark">SHARAF TV</span></div><div class="stv2-control-stats"><div class="stv2-control-stat"><span>قنوات المكتبة العالمية</span><b id="stv2-stat-global">—</b></div><div class="stv2-control-stat"><span>قوائمك الخاصة</span><b id="stv2-stat-lists">—</b></div><div class="stv2-control-stat"><span>القنوات المفضلة</span><b id="stv2-stat-favorites">—</b></div><div class="stv2-control-stat"><span>روابط سبق نجاحها</span><b id="stv2-stat-working">—</b></div></div><div class="stv2-control-meta"><span id="stv2-control-updated" class="stv2-control-updated">جارٍ قراءة حالة المكتبة…</span><div class="stv2-control-actions"><button type="button" class="primary" data-tv-control="refresh">تحديث المكتبة العالمية ↻</button><button type="button" data-tv-control="manage">إدارة مصادري</button></div></div><div id="stv2-control-message" class="stv2-control-message" role="status" aria-live="polite">المشغل والمصادر جاهزة للإدارة.</div>';
  header.insertAdjacentElement('afterend',panel);
  panel.addEventListener('click',event=>{
   const button=event.target.closest('[data-tv-control]');if(!button)return;
   if(button.dataset.tvControl==='manage'){root.querySelector('[data-source-action="manage"]')?.click();return}
   if(button.dataset.tvControl==='refresh'){
    button.disabled=true;button.textContent='جارٍ طلب التحديث…';
    const world=root.querySelector('[data-tab="world"]');if(world)world.click();
    setTimeout(()=>{
     root.querySelector('#stv2-refresh')?.click();
     setTimeout(()=>{button.disabled=false;button.textContent='تحديث المكتبة العالمية ↻';update()},700);
    },120);
   }
  });
 }
 update();
 const status=byId('stv2-status');
 if(status&&!status.dataset.controlCenterWatch){status.dataset.controlCenterWatch='1';new MutationObserver(update).observe(status,{childList:true,characterData:true,subtree:true})}
 return true;
}
if(!install()){const observer=new MutationObserver(()=>{if(install())observer.disconnect()});observer.observe(root,{childList:true,subtree:true})}
root.addEventListener('click',()=>setTimeout(update,250));
window.addEventListener('storage',update);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)update()});
setInterval(update,20000);
window.SharafTVControlCenterV382={refresh:update};
})();