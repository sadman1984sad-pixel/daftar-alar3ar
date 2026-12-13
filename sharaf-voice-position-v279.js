/* v413: mic is placed by the header grid directly below the notification bell. */
(()=>{'use strict';
if(window.__sharafVoicePositionV413)return;window.__sharafVoicePositionV413=true;
const reinforce=()=>{const mic=document.getElementById('sharafVoiceHeaderLauncher');if(!mic)return;
  ['position','top','right','bottom','left'].forEach(k=>mic.style.removeProperty(k));
  mic.style.setProperty('position','static','important');
  mic.style.setProperty('grid-area','mic','important');
  mic.style.setProperty('margin','0','important');
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',reinforce,{once:true});
reinforce();
})();
