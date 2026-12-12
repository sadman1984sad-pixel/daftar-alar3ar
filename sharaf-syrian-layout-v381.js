/* Sharaf v381 — prevent Syrian league tables from escaping their card/footer overlap */
(()=>{'use strict';
const STYLE_ID='sharaf-syrian-layout-v381';
if(!document.getElementById(STYLE_ID)){
 const style=document.createElement('style');style.id=STYLE_ID;
 style.textContent=`
 #matches .sharaf-syrian-panel,
 #matches .sharaf-syrian-panel.is-active{
   display:block!important;position:relative!important;float:none!important;
   box-sizing:border-box!important;width:100%!important;height:auto!important;
   min-height:0!important;max-height:none!important;overflow:visible!important;
   contain:none!important;clear:both!important;flex:none!important;
 }
 #matches .sharaf-syrian-panel:not(.is-active){display:none!important}
 #matches .sharaf-syrian-table-wrap{
   display:block!important;position:relative!important;box-sizing:border-box!important;
   width:100%!important;height:auto!important;min-height:0!important;
   max-height:none!important;overflow-x:auto!important;overflow-y:visible!important;
   contain:none!important;
 }
 #matches .sharaf-syrian-table{
   display:table!important;width:100%!important;min-width:540px!important;
   height:auto!important;max-height:none!important;border-collapse:collapse!important;
 }
 #matches .sharaf-syrian-table thead{display:table-header-group!important}
 #matches .sharaf-syrian-table tbody{display:table-row-group!important}
 #matches .sharaf-syrian-table tr{display:table-row!important;height:auto!important}
 #matches .sharaf-syrian-table th,
 #matches .sharaf-syrian-table td{display:table-cell!important;position:static!important}
 #matches .card:has(> #sharafSyrianLeaguePanel){
   display:block!important;height:auto!important;min-height:0!important;
   max-height:none!important;overflow:visible!important;contain:none!important;
 }
 #matches{height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important}
 #matches+footer,footer{position:relative;clear:both;z-index:1}
 main{padding-bottom:calc(112px + env(safe-area-inset-bottom))!important}
 `;
 document.head.appendChild(style);
}
function repair(){
 const section=document.getElementById('matches');
 const panel=document.getElementById('sharafSyrianLeaguePanel');
 if(!section||!panel)return;
 let node=panel;
 while(node&&node!==section){
   node.style.setProperty('height','auto','important');
   node.style.setProperty('min-height','0','important');
   node.style.setProperty('max-height','none','important');
   node.style.setProperty('overflow','visible','important');
   node.style.setProperty('contain','none','important');
   node=node.parentElement;
 }
 panel.style.setProperty('display',panel.classList.contains('is-active')?'block':'none','important');
 const wrap=panel.querySelector('.sharaf-syrian-table-wrap');
 if(wrap){wrap.style.setProperty('height','auto','important');wrap.style.setProperty('max-height','none','important');}
 const table=panel.querySelector('.sharaf-syrian-table');
 if(table){table.style.setProperty('height','auto','important');table.style.setProperty('max-height','none','important');}
 const footer=document.querySelector('footer');
 if(footer){footer.style.setProperty('clear','both','important');footer.style.setProperty('position','relative','important');}
}
function boot(){repair();const target=document.getElementById('matches');if(target&&!target.dataset.v381Observer){target.dataset.v381Observer='1';new MutationObserver(repair).observe(target,{childList:true,subtree:true});}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
window.SharafSyrianLayoutV381={repair};
})();