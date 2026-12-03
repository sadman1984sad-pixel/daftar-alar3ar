
(()=>{
 const notice=document.getElementById('sharafV104OfflineNotice');
 if(!notice)return;
 const update=()=>{
   const offline=!navigator.onLine;
   notice.hidden=!offline;
   notice.style.display=offline?'block':'none';
 };
 window.addEventListener('online',update);
 window.addEventListener('offline',update);
 update();
})();
