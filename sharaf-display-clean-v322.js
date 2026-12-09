/* Sharaf v322 — clean serialized link/Markdown artifacts from long-form reader text. */
(()=>{'use strict';
if(window.__sharafDisplayCleanV322)return;window.__sharafDisplayCleanV322=true;
const targets='main>.panel,#sv302Content,#sr307Body,.sv301-body,.sv304-result-text,#sv274QuickResult';
function clean(value){
 let s=String(value||'');
 s=s.replace(/\[\s*['"]([^'"]+)['"]\s*,\s*\[\s*['"]\/?https?:\/\/[^'"]+['"]\s*,\s*['"]([^'"]*)['"]\s*\]\s*\]/g,'$1 — $2');
 s=s.replace(/\[\s*['"]([^'"]+)['"]\s*,\s*['"]\/?https?:\/\/[^'"]+['"]\s*\]/g,'$1');
 s=s.replace(/\[\s*['"]\/?https?:\/\/[^'"]+['"]\s*,\s*['"]([^'"]+)['"]\s*\]/g,'$1');
 s=s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,'$1');
 s=s.replace(/\[\/?https?:\/\/[^\]\s'"]+\]/g,'');
 s=s.replace(/\]\s*,\s*\[/g,'، ');
 s=s.replace(/\[\s*['"]([^'"]+)['"]\s*\]/g,'$1');
 s=s.replace(/^\s*["']?(?:url|href|sourceUrl)["']?\s*:\s*["'][^"']+["']\s*,?\s*/g,'');
 s=s.replace(/[{}\[\]]/g,' ').replace(/["']/g,'');
 s=s.replace(/[ \t]{2,}/g,' ').replace(/\s+([،؛,.])/g,'$1');
 return s;
}
function scan(root=document){
 const roots=root.querySelectorAll?root.querySelectorAll(targets):[];
 roots.forEach(el=>{
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
  const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  nodes.forEach(node=>{if(node.parentElement?.closest('a,button,script,style'))return;const next=clean(node.nodeValue);if(next!==node.nodeValue)node.nodeValue=next;});
 });
}
let queued=false;
const observer=new MutationObserver(records=>{
 if(queued)return;queued=true;queueMicrotask(()=>{queued=false;scan();});
});
observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true});
scan();
window.SharafDisplayCleanerV322={clean,refresh:scan,version:'v322'};
})();