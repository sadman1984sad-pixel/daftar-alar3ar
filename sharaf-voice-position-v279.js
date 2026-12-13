/* Sharaf Platform v313 — stable first-paint voice launcher position. */
(()=>{'use strict';
if(window.__sharafVoicePositionV313)return;window.__sharafVoicePositionV313=true;
// Position is supplied by the header stylesheet before first paint. Never move or reparent this button.
const reinforce=()=>{const mic=document.getElementById('sharafVoiceHeaderLauncher');if(!mic)return;
  mic.style.setProperty('position','absolute','important');
  mic.style.setProperty('top',matchMedia('(max-width: 600px)').matches?'112px':'138px','important');
  mic.style.setProperty('left',matchMedia('(max-width: 600px)').matches?'12px':'16px','important');
  mic.style.setProperty('right','auto','important');mic.style.setProperty('bottom','auto','important');
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',reinforce,{once:true});
reinforce();
})();
