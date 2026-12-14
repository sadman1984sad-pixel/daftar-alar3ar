(()=>{'use strict';
const root=document.getElementById('awalim');
if(!root||root.dataset.timelineControls==='1')return;
const milestones=root.querySelector('#awalimMilestones');
const detail=root.querySelector('#awalimEventDetail');
if(!milestones||!detail)return;
root.dataset.timelineControls='1';
const style=document.createElement('style');
style.textContent=`
#awalim .awalim-timeline-controls{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px;padding-top:10px;border-top:1px solid #285e80}
#awalim .awalim-timeline-controls button{min-width:94px;padding:9px 12px}
#awalim .awalim-timeline-controls button:disabled{opacity:.42;cursor:not-allowed}
#awalim .awalim-timeline-count{font-size:12px;color:#b9d8ec;text-align:center;flex:1}
#awalim .awalim-milestones button:focus-visible,#awalim .awalim-timeline-controls button:focus-visible{outline:3px solid #72e8ff;outline-offset:2px}
body[data-theme="light"] #awalim .awalim-timeline-count{color:#345b79}
@media(max-width:360px){#awalim .awalim-timeline-controls button{min-width:78px;padding:8px 7px;font-size:12px}}
`;
document.head.appendChild(style);
const controls=document.createElement('div');
controls.className='awalim-timeline-controls';
controls.setAttribute('aria-label','التنقل بين المحطات الزمنية');
controls.innerHTML='<button type="button" class="secondary" data-timeline-prev>← السابقة</button><span class="awalim-timeline-count" aria-live="polite">اختر محطة زمنية</span><button type="button" data-timeline-next>التالية →</button>';
detail.insertAdjacentElement('afterend',controls);
const count=controls.querySelector('.awalim-timeline-count');
const prev=controls.querySelector('[data-timeline-prev]');
const next=controls.querySelector('[data-timeline-next]');
let activeIndex=-1;
function buttons(){return [...milestones.querySelectorAll('button[data-era-event]')]}
function render(){
 const items=buttons();
 if(!items.length){activeIndex=-1;count.textContent='لا توجد محطات لهذه الحقبة';prev.disabled=next.disabled=true;return}
 activeIndex=Math.max(0,Math.min(activeIndex,items.length-1));
 count.textContent='المحطة '+(activeIndex+1).toLocaleString('ar')+' من '+items.length.toLocaleString('ar');
 prev.disabled=activeIndex===0;next.disabled=activeIndex===items.length-1;
}
function choose(index,focus){
 const items=buttons();if(!items.length)return;
 activeIndex=Math.max(0,Math.min(index,items.length-1));
 items[activeIndex].click();render();
 if(focus)items[activeIndex].focus();
}
prev.addEventListener('click',()=>choose(activeIndex-1,true));
next.addEventListener('click',()=>choose(activeIndex+1,true));
root.addEventListener('click',event=>{
 const era=event.target.closest('[data-era]');
 if(era&&root.contains(era)){queueMicrotask(()=>choose(0,false));return}
 const station=event.target.closest('[data-era-event]');
 if(station&&milestones.contains(station)){queueMicrotask(()=>{activeIndex=buttons().indexOf(station);render()})}
});
choose(0,false);
})();