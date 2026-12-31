(() => {
  const docs=new Set(['README.md','RESEARCH.md','PRINCIPLES.md','ROADMAP.md','LICENSE.md']);
  const article=document.getElementById('document-content');
  const requested=new URLSearchParams(location.search).get('doc');
  const filename=docs.has(requested)?requested:'README.md';
  let requestId=0;
  const allowed=new Set(['H1','H2','H3','H4','H5','H6','P','STRONG','B','EM','I','DEL','UL','OL','LI','BLOCKQUOTE','TABLE','THEAD','TBODY','TR','TH','TD','A','PRE','CODE','HR','BR','SPAN']);
  const blocked=new Set(['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','FORM','IMG','SVG','MATH','TEMPLATE']);
  function clean(node,lang){
    if(node.nodeType===Node.TEXT_NODE)return document.createTextNode(node.textContent);
    if(node.nodeType!==Node.ELEMENT_NODE||blocked.has(node.tagName))return document.createDocumentFragment();
    const result=allowed.has(node.tagName)?document.createElement(node.tagName.toLowerCase()):document.createDocumentFragment();
    if(node.tagName==='A'){
      const href=node.getAttribute('href')||'';
      if(docs.has(href)){
        const u=new URL('document.html',location.href);u.searchParams.set('doc',href);u.searchParams.set('lang',lang);result.href=u.href;
      }else{
        try{const u=new URL(href);if(['http:','https:'].includes(u.protocol))result.href=u.href;}catch(e){}
      }
    }
    for(const child of node.childNodes)result.append(clean(child,lang));
    return result;
  }
  function status(message){const p=document.createElement('p');p.textContent=message;article.replaceChildren(p);}
  async function show(lang){
    const id=++requestId;
    article.setAttribute('aria-busy','true');status(T[lang].doc_loading);
    try{
      const response=await fetch('docs/'+lang+'/'+filename,{credentials:'same-origin'});
      if(!response.ok)throw new Error('HTTP '+response.status);
      const markdown=await response.text();
      if(id!==requestId)return;
      const html=marked.parse(markdown);
      const parsed=new DOMParser().parseFromString(html,'text/html');
      const fragment=document.createDocumentFragment();
      for(const node of parsed.body.childNodes)fragment.append(clean(node,lang));
      article.replaceChildren(fragment);
      const heading=article.querySelector('h1');
      if(heading)document.title=heading.textContent+' — CoEvoLab';
      for(const table of article.querySelectorAll('table')){
        const wrapper=document.createElement('div');wrapper.className='document-table';wrapper.tabIndex=0;wrapper.setAttribute('role','region');wrapper.setAttribute('aria-label',Array.from(table.querySelectorAll('thead th')).map(th=>th.textContent).join(' · ')||heading?.textContent||document.title);table.before(wrapper);wrapper.append(table);
      }
    }catch(e){if(id===requestId)status(T[lang].doc_error)}
    finally{if(id===requestId)article.setAttribute('aria-busy','false')}
  }
  document.getElementById('document-back').addEventListener('click',()=>{
    const fallback=new URL('index.html',location.href);fallback.searchParams.set('lang',document.documentElement.lang);
    let previous=null;try{previous=new URL(document.referrer)}catch(e){}
    if(previous&&previous.origin===location.origin&&history.length>1)history.back();
    else location.assign(fallback.href);
  });
  document.addEventListener('coevo:language',event=>show(event.detail));
  show(document.documentElement.lang);
})();
