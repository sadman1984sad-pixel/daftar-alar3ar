/* v415: preserve the existing header controls; place only the voice microphone below the bell. */
(()=>{'use strict';
if(window.__sharafVoicePositionV415)return;window.__sharafVoicePositionV415=true;
const reinforce=()=>{const mic=document.getElementById('sharafVoiceHeaderLauncher');if(!mic)return;
  mic.style.setProperty('position','absolute','important');
  mic.style.setProperty('top',matchMedia('(max-width:600px)').matches?'112px':'138px','important');
  mic.style.setProperty('left',matchMedia('(max-width:600px)').matches?'12px':'16px','important');
  mic.style.setProperty('right','auto','important');mic.style.setProperty('bottom','auto','important');
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',reinforce,{once:true});
reinforce();
})();
