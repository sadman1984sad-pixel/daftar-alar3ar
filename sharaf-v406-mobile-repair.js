/* Sharaf v406: final mobile TV order guard; safe to coexist with legacy playlist/data helpers. */
(()=>{'use strict';
 if(window.__sharafV406)return;window.__sharafV406=true;
 const styleId='sharaf-v406-mobile-final';
 const css=String.raw`
 @media(max-width:680px){
  #television .stv391-directory.stv396-split,#television .stv391-directory.stv397-split{display:flex!important;flex-direction:column!important;direction:rtl!important;gap:10px!important}
  #television .stv391-directory>.stv396-player,#television .stv391-directory>.stv397-player,#television .stv391-directory>.stv2-player-card{order:0!important;width:100%!important}
  #television .stv391-directory>.stv396-satellites,#television .stv391-directory>.stv2-satellites{order:1!important;width:100%!important}
  #television .stv391-directory>.stv396-channels,#television .stv391-directory>.stv2-channel-area{order:2!important;width:100%!important;max-height:none!important;overflow:visible!important}
  #television .stv2-channel-list{max-height:52vh!important;overflow-y:auto!important;overflow-x:hidden!important;-webkit-overflow-scrolling:touch!important}
 }
 `;
 function apply(){
  let style=document.getElementById(styleId);
  if(!style){style=document.createElement('style');style.id=styleId;document.head.appendChild(style)}
  if(style.textContent!==css)style.textContent=css;
  const root=document.getElementById('television'),app=root?.querySelector('.stv2-redesign');
  const dir=app?.querySelector('.stv391-directory');
  if(!dir)return;
  const player=dir.querySelector('.stv2-player-card,.stv396-player,.stv397-player');
  const sat=dir.querySelector('.stv2-satellites');
  const channels=dir.querySelector('.stv2-channel-area,.stv396-channels');
  if(player&&sat&&channels){
   // DOM order mirrors the mobile visual order, avoiding CSS grid-column collisions.
   if(player.parentElement===dir&&player!==dir.firstElementChild)dir.insertBefore(player,dir.firstElementChild);
   if(sat.parentElement===dir&&sat!==player.nextElementSibling)dir.insertBefore(sat,player.nextElementSibling);
   if(channels.parentElement===dir&&channels!==sat.nextElementSibling)dir.insertBefore(channels,sat.nextElementSibling);
  }
 }
 function init(){
  apply();
  const root=document.getElementById('sharafTelevisionMount');
  if(root&&!root.dataset.v406Observer){
   root.dataset.v406Observer='1';
   new MutationObserver(()=>{if(!window.__sharafV406Queued){window.__sharafV406Queued=true;requestAnimationFrame(()=>{window.__sharafV406Queued=false;apply()})}}).observe(root,{childList:true,subtree:true});
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
 window.SharafV406={apply};
})();