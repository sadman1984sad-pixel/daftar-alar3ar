
// SHARAF v67 — remove accidental escaped-newline text nodes from rendered pages.
(function(){
  const junk = /^(?:(?:\\[nr])|(?:\\\\[nr])|(?:n\\[nr])|[\s\\])*$/;
  function clean(root){
    if(!root)return;
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    const remove=[]; let node;
    while((node=walker.nextNode())){
      if(node.parentElement?.closest('script,style,textarea,pre,code'))continue;
      const value=node.nodeValue||'';
      if(/[\\\\]/.test(value)&&junk.test(value))remove.push(node);
    }
    remove.forEach(n=>n.remove());
  }
  function run(){clean(document.body);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
  const observer=new MutationObserver(records=>records.forEach(r=>{
    r.addedNodes.forEach(n=>{if(n.nodeType===Node.TEXT_NODE){if(/[\\\\]/.test(n.nodeValue||'')&&junk.test(n.nodeValue||''))n.remove();}else if(n.nodeType===Node.ELEMENT_NODE)clean(n);});
  }));
  if(document.body)observer.observe(document.body,{childList:true,subtree:true});
  else document.addEventListener('DOMContentLoaded',()=>observer.observe(document.body,{childList:true,subtree:true}),{once:true});
})();
