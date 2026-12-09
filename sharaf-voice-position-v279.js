/* Sharaf Platform v279 — pin the voice launcher below the sparkle control.
   Runs after the existing voice assistant and overrides stale absolute positioning. */
(()=>{'use strict';
if(window.__sharafVoicePositionV279)return;
window.__sharafVoicePositionV279=true;
const place=()=>{
  const stack=document.querySelector('body > header .top-actions .notification-stack');
  const sparkle=document.getElementById('sharafV97Launcher');
  const mic=document.getElementById('sharafVoiceHeaderLauncher');
  if(!stack||!sparkle||!mic)return false;
  if(sparkle.parentElement!==stack)stack.appendChild(sparkle);
  if(mic.parentElement!==stack)stack.appendChild(mic);
  if(sparkle.nextElementSibling!==mic)sparkle.insertAdjacentElement('afterend',mic);
  const set=(el,prop,val)=>{if(el.style.getPropertyValue(prop)!==val)el.style.setProperty(prop,val,'important');};
  set(stack,'display','flex');set(stack,'flex-direction','column');
  set(stack,'align-items','center');set(stack,'justify-content','flex-start');
  set(stack,'gap','8px');set(stack,'height','auto');
  ['position','top','right','bottom','left','inset','transform'].forEach(p=>set(mic,p,p==='position'?'relative':'auto'));
  set(mic,'order','3');set(mic,'display','grid');set(mic,'place-items','center');
  set(mic,'flex','0 0 43px');set(mic,'width','43px');set(mic,'height','43px');
  set(mic,'min-width','43px');set(mic,'min-height','43px');
  set(mic,'margin','0');set(mic,'padding','0');set(mic,'border-radius','50%');
  set(mic,'z-index','1306');set(mic,'pointer-events','auto');
  return true;
};
const run=()=>{place();};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});
run();requestAnimationFrame(run);setTimeout(run,250);setTimeout(run,900);
const stack=document.querySelector('body > header .top-actions .notification-stack');
if(stack)new MutationObserver(run).observe(stack,{childList:true});
})();
