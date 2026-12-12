/* Sharaf TV v385 — one-screen, low-clutter mobile layout. Keeps all existing player and playlist logic. */
(()=>{'use strict';
const root=document.getElementById('sharafTelevisionMount');
if(!root)return;
const install=()=>{
 const app=root.querySelector('.stv2-app'),header=app?.querySelector('.stv2-header');
 const player=app?.querySelector('#stv2-player-card'),source=app?.querySelector('.stv2-source-hub');
 const status=app?.querySelector('#stv2-status'),tabs=app?.querySelector('.stv2-tabs');
 const sats=app?.querySelector('.stv2-satellites'),channels=app?.querySelector('.stv2-channel-area');
 const manage=app?.querySelector('.stv2-manage'),footer=app?.querySelector('.stv2-footer');
 if(!app||!header||!player||!source||!tabs||!sats||!channels)return false;
 if(app.dataset.simpleTvV385==='1')return true;
 app.dataset.simpleTvV383='1';
 // Put the screen first, followed by the only source action and channel browsing.
 header.insertAdjacentElement('afterend',player);
 player.insertAdjacentElement('afterend',source);
 if(status)source.insertAdjacentElement('afterend',status);
 if(status&&tabs)status.insertAdjacentElement('afterend',tabs);
 tabs.insertAdjacentElement('afterend',sats);
 sats.insertAdjacentElement('afterend',channels);
 if(manage)channels.insertAdjacentElement('afterend',manage);
 if(footer&&manage)manage.insertAdjacentElement('afterend',footer);
 // Replace four competing source tiles with two clear actions.
 const quick=source.querySelector('.stv2-quick-actions');
 if(quick){
  quick.className='stv2-simple-source';
  quick.innerHTML='<button type="button" data-source-action="m3u">＋ إضافة مصدر</button><button type="button" class="secondary" data-source-action="manage">قوائمي</button>';
 }
 const legacy=source.querySelector('.stv2-source-legacy-head');
 if(legacy)legacy.hidden=true;
 // Keep only the four common destinations visible. Other existing tab handlers and content remain intact.
 const tabLabels={world:'القنوات',free:'العربية',favorites:'المفضلة',recent:'الأخيرة'};
 tabs.querySelectorAll('[data-tab]').forEach(button=>{
  const key=button.dataset.tab;
  if(!Object.prototype.hasOwnProperty.call(tabLabels,key)){button.hidden=true;return;}
  button.textContent=tabLabels[key];
 });
 // Compact satellite choices; all original satellite ids and click handlers are retained.
 const satTitle=sats.querySelector('.stv2-sat-title span');
 if(satTitle)satTitle.textContent='اختر القمر';
 const satGrid=sats.querySelector('.stv2-sat-grid');
 if(satGrid){
  const labels={nilesat:'نايل سات',arabsat:'عرب سات',world:'عالمي'};
  satGrid.querySelectorAll('[data-satellite]').forEach(button=>{
   const label=labels[button.dataset.satellite];if(label)button.querySelector('strong').textContent=label;
   const small=button.querySelector('small');if(small)small.remove();
  });
 }
 // Keep the essential controls visible; place the advanced controls in one optional drawer.
 const actions=player.querySelector('.stv2-player-actions');
 const legacyPanel=player.querySelector('#stv2-v219-panel');
 const legacyToggle=player.querySelector('#stv2-v219-toggle');
 if(actions&&legacyPanel){
  [...legacyPanel.children].forEach(child=>{if(!child.classList.contains('stv2-v219-panel-head'))actions.appendChild(child)});
  legacyPanel.remove();
 }
 legacyToggle?.remove();
 if(actions&&!actions.dataset.simpleControlsV383){
  actions.dataset.simpleControlsV383='1';
  const primary=document.createElement('div');primary.className='stv2-primary-controls';
  const details=document.createElement('details');details.className='stv2-more-tools';
  const summary=document.createElement('summary');summary.textContent='أدوات إضافية';details.appendChild(summary);
  const extra=document.createElement('div');extra.className='stv2-extra-controls';details.appendChild(extra);
  const primaryIds=new Set(['stv2-prev','stv2-next','stv2-quality','stv2-subtitles','stv2-data-saver','stv2-drawer-toggle','stv2-retry','stv2-fullscreen','stv2-favorite-current']);
  [...actions.children].forEach(node=>{
   const control=node.matches('label')?node:node;
   const id=control.id||control.querySelector?.('select,input,button')?.id||'';
   if(primaryIds.has(id))primary.appendChild(control);else extra.appendChild(control);
  });
  actions.replaceChildren(primary,details);
 }
 const manageTitle=manage?.querySelector('.stv2-section-head h3');
 if(manageTitle)manageTitle.textContent='قوائمي المحفوظة';
 const manageDesc=manage?.querySelector('.stv2-section-head p');
 if(manageDesc)manageDesc.textContent='قوائم M3U واشتراكاتك على هذا الجهاز';
 return true;
};
// Keep watching the stable mount: the legacy player may rebuild its app shell
// after initialization. Re-apply the compact layout to each newly-created shell.
install();
const observer=new MutationObserver(()=>{
 const app=root.querySelector('.stv2-app');
 if(app && app.dataset.simpleTvV383!=='1') install();
});
observer.observe(root,{childList:true,subtree:true});
})();
