/* v415: preserve the existing header controls; place only the voice microphone below the bell. */
(()=>{'use strict';
if(window.__sharafVoicePositionV415)return;window.__sharafVoicePositionV415=true;
const reinforce=()=>{const mic=document.getElementById('sharafVoiceHeaderLauncher');if(!mic)return;
  mic.style.setProperty('position','absolute','important');
  mic.style.setProperty('top',matchMedia('(max-width:600px)').matches?'64px':'72px','important');
  mic.style.setProperty('left',matchMedia('(max-width:600px)').matches?'66px':'76px','important');
  mic.style.setProperty('right','auto','important');mic.style.setProperty('bottom','auto','important');
  mic.style.setProperty('z-index','1400','important');mic.style.setProperty('display','grid','important');mic.style.setProperty('pointer-events','auto','important');
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',reinforce,{once:true});
reinforce();
})();
