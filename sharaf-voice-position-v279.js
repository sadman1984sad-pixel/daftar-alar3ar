/* v417: voice launcher participates in the notification stack; no absolute positioning. */
(()=>{'use strict';
if(window.__sharafVoicePositionV415)return;window.__sharafVoicePositionV415=true;
const reinforce=()=>{const mic=document.getElementById('sharafVoiceHeaderLauncher');if(!mic)return;
  mic.style.setProperty('position','relative','important');
  mic.style.setProperty('top','auto','important');
  mic.style.setProperty('left','auto','important');
  mic.style.setProperty('right','auto','important');mic.style.setProperty('bottom','auto','important');
  mic.style.setProperty('z-index','1400','important');mic.style.setProperty('display','grid','important');mic.style.setProperty('pointer-events','auto','important');
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',reinforce,{once:true});
reinforce();
})();
