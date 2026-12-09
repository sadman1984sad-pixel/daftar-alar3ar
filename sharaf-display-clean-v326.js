/* Sharaf v326 — render serialized source references as readable text and safe links. */
(()=>{'use strict';
if(window.__sharafDisplayCleanV326)return;window.__sharafDisplayCleanV326=true;
const targets='main>.panel,#sharafResearchV307 #sr307Body,#sv301Reader .sv301-body,#sv302Content,.sv301-body,.sv304-result-text,#sv274QuickResult,.sv302-window>main,.sv304-result';
function clean(value){
 let s=String(value||'').replace(/\\n/g,' ').replace(/\\r/g,' ');
 s=s.replace(/\[\s*['"]([^'"]+)['"]\s*,\s*\[\s*\/?['"]?https?:\/\/[^'"]+['"]?\s*,\s*['"]([^'"]+)['"]\s*\]\s*\]/g,'$1 — $2');
 s=s.replace(/\[\s*['"]([^'"]+)['"]\s*,\s*['"]?https?:\/\/[^'"]+['"]?\s*\]/g,'$1');
 s=s.replace(/\[\s*\/?['"]?(https?:\/\/[^'"]+)['"]?\s*,?\s*\]/g,'$1');
 s=s.replace(/\[\s*\/?(https?:\/\/[^\]\s,]+)/g,'$1');
 s=s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,'$1');
 s=s.replace(/\]\s*,\s*\[/g,'، ');
 s=s.replace(/\b(?:url|href|sourceUrl)\s*:\s*['"][^'"]+['"]\s*,?/gi,'');
 s=s.replace(/\s+([،؛,.])/g,'$1').replace(/[ \t]{2,}/g,' ');
 return s.trim();
}
function linkify(node){
 const raw=node.nodeValue||'',textValue=clean(raw);if(!textValue||textValue===raw&&!/https?:\/\//i.test(raw))return;
 const re=/https?:\/\/[^\s<>"'،؛)\]]+/gi,frag=document.createDocumentFragment();let last=0,m,changed=false;
 while((m=re.exec(textValue))){const full=m[0],url=full.replace(/[.,؛،,]+$/,'');if(!url)continue;frag.append(document.createTextNode(textValue.slice(last,m.index)));const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=url;a.style.cssText='color:#8ce6ff;text-decoration:underline;overflow-wrap:anywhere';frag.append(a);const suffix=full.slice(url.length);if(suffix)frag.append(document.createTextNode(suffix));last=m.index+full.length;changed=true;}
 if(changed){frag.append(document.createTextNode(textValue.slice(last)));node.parentNode?.replaceChild(frag,node);}
 else if(textValue!==raw)node.nodeValue=textValue;
}
function scan(root=document){
 const roots=root.querySelectorAll?root.querySelectorAll(targets):[];
 roots.forEach(el=>{const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);nodes.forEach(node=>{if(node.parentElement?.closest('a,button,script,style,code,pre,textarea,input,select'))return;linkify(node);});});
}
let queued=false;const observer=new MutationObserver(()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;scan();});});
observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true});scan();
window.SharafDisplayCleanerV326={clean,refresh:scan,version:'v326'};
})();