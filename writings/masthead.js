(()=>{
  const path=location.pathname.replace(/\/index\.html$/,'/');
  const inBook=path==='/writings/';
  const chinese=()=>document.documentElement.lang.startsWith('zh');
  // Only change names when crossing between the two parts of the site.
  const previous=window.navigation?.activation?.from?.url || document.referrer;
  if(previous && performance.getEntriesByType('navigation')[0]?.type!=='reload'
      && matchMedia('(min-width:761px) and (prefers-reduced-motion:no-preference)').matches){
    const from=new URL(previous);
    const source=from.pathname.replace(/\/index\.html$/,'/');
    if(from.origin===location.origin && (inBook?['/','/research/','/cv/'].includes(source):source==='/writings/')){
      document.documentElement.classList.add('masthead-transition');
      function finish(event){
        if(event.animationName!=='name-in')return;
        document.documentElement.classList.remove('masthead-transition');
        document.removeEventListener('animationend',finish);
        document.removeEventListener('animationcancel',finish);
      }
      document.addEventListener('animationend',finish);
      document.addEventListener('animationcancel',finish);
    }
  }
  // Bind as soon as parsing finishes, before the deferred reader handles keyboard events.
  document.addEventListener('readystatechange',init,{once:true});
  function init(){
    const nav=document.querySelector('#site');
    const menu=document.querySelector('.masthead .menu');
    const find=document.querySelector('.find');
    const input=find.querySelector('input'),results=find.querySelector('.matches');
    const status=find.querySelector('#search-status');
    for(const a of nav.querySelectorAll('a:not([data-entry])')){
      if(a.pathname===path || (a.pathname!=='/' && path.startsWith(a.pathname))){
        a.setAttribute('aria-current','page');
      }
    }
    function toggle(open){
      nav.classList.toggle('open',open);
      menu.setAttribute('aria-expanded',String(open));
    }
    menu.addEventListener('click',()=>toggle(!nav.classList.contains('open')));
    document.addEventListener('click',event=>{
      if(!menu.contains(event.target))toggle(false);
    });
    matchMedia('(max-width:760px)').addEventListener('change',()=>toggle(false));

    const normalize=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').replace(/[’‘]/g,"'").toLowerCase();
    function validTarget(item){
      if(item.id!=null)return /^[a-z0-9-]+$/i.test(String(item.id));
      return typeof item.href==='string' && /^\/(?:cv\/|research\/(?:#[\w-]+)?|writings\/\?lang=(?:zh|en)(?:#the-fugue)?)?$/.test(item.href);
    }
    let index;
    function loadIndex(){
      if(!index)index=fetch('/search.json').then(response=>{
        if(!response.ok)throw Error(response.status);
        return response.json();
        }).then(entries=>entries.filter(validTarget).map(item=>({...item,
        terms:[item.title,item.zh,item.date].filter(Boolean).map(normalize),
        aliases:(item.aliases||[]).map(normalize),
        text:normalize(item.text||'')
      }))).catch(()=>{index=null;return null});
      return index;
    }
    function close(){
      results.hidden=true;
      results.replaceChildren();
      status.textContent='';
    }
    async function search(){
      const query=normalize(input.value.trim());
      if(!query)return close();
      const entries=await loadIndex();
      if(document.activeElement!==input||query!==normalize(input.value.trim()))return;
      results.replaceChildren();
      results.hidden=false;
      if(!entries){
        status.textContent=results.textContent=chinese()?'无法加载搜索，请重试。':'Search unavailable. Try again.';
        return;
      }
      const zh=chinese();
      const zhTitle=inBook?zh:/\p{Script=Han}/u.test(query);
      const words=query.split(/\s+/);
      const matches=[];
      for(const entry of entries){
        // An old, unnumbered title must not jump ahead of its earlier volumes.
        const rank=entry.terms.includes(query)||(!entry.id&&entry.aliases.includes(query))?0:entry.terms.some(s=>s.startsWith(query))?1:
          entry.terms.some(s=>s.includes(query))||entry.aliases.some(s=>s.includes(query))?2:
          entry.text.includes(query)||words.every(w=>entry.text.includes(w)||entry.terms.some(s=>s.includes(w)))?3:4;
        if(rank<4)matches.push({entry,rank});
      }
      matches.sort((a,b)=>a.rank-b.rank || (inBook?-1:1)*(Number(a.entry.id!=null)-Number(b.entry.id!=null)));
      for(const {entry} of matches){
        const a=document.createElement('a'),title=document.createElement('span'),meta=document.createElement('small');
        const story=entry.id!=null;
        if(story)a.href=inBook?'#'+entry.id:'/writings/?lang='+(zhTitle?'zh':'en')+'#'+entry.id;
        else a.href=inBook&&entry.href.endsWith('#the-fugue')?'#the-fugue':entry.href;
        title.textContent=story&&zhTitle?entry.zh:entry.title;
        title.lang=/\p{Script=Han}/u.test(title.textContent)?'zh-CN':'en';
        meta.textContent=story?entry.date:entry.section;
        a.append(title,meta);
        results.append(a);
      }
      if(!matches.length)results.textContent=zh?'没有匹配的结果':'No matches';
      status.textContent=matches.length?(zh?'找到 '+matches.length+' 项':matches.length+' results'):results.textContent;
      results.scrollTop=0;
    }
    input.addEventListener('focus',()=>{toggle(false);loadIndex();search()});
    input.addEventListener('input',search);
    results.addEventListener('click',event=>{
      if(event.target.closest('a')){input.value='';results.hidden=true;status.textContent=''}
    });
    document.addEventListener('pointerdown',event=>{if(!find.contains(event.target))close()});
    find.addEventListener('focusout',event=>{if(!find.contains(event.relatedTarget))close()});
    document.addEventListener('keydown',event=>{
      if(event.isComposing||event.ctrlKey||event.metaKey||event.altKey||document.querySelector('dialog[open]'))return;
      if(event.key==='Escape'&&nav.classList.contains('open')){
        event.preventDefault();toggle(false);menu.focus();return;
      }
      if(!find.contains(event.target)){
        if(event.key==='/'&&!event.target.matches('input,textarea,[contenteditable]')){
          event.preventDefault();input.focus();
        }
        return;
      }
      if(event.key==='Escape'){
        event.preventDefault();close();input.value='';input.blur();
      }else if(event.key==='Enter'&&event.target===input){
        event.preventDefault();results.querySelector('a')?.click();
      }else if(event.key==='ArrowDown'||event.key==='ArrowUp'){
        event.preventDefault();
        const items=[input,...results.querySelectorAll('a')];
        const next=items.indexOf(event.target)+(event.key==='ArrowDown'?1:-1);
        items[(next+items.length)%items.length].focus();
      }
    });
  }
})();
