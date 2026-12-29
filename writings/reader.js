const $ = s=>document.querySelector(s);
const view = $('#view'), menu = $('.menu');
const escapeText = s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
let works,lookup,english;
const t=(zh,en)=>english?en:zh;
const routeId=hash=>Number(hash.slice(1))||hash.slice(1);
function rightsButton(){
  return '<button class="copyright" data-rights aria-haspopup="dialog">© Weinan Hu · '+t('版权说明','Rights')+'</button>';
}
function showRights(){
  const dialog=document.createElement('dialog');
  dialog.className='rights';
  dialog.setAttribute('aria-labelledby','rights-title');
  const heading=t('版权与转载','Rights and permissions');
  const notice=t('本站中胡伟楠原创的文字和摄影作品，著作权归胡伟楠所有。引用的文字和第三方作品，其权利归各自权利人。','Weinan Hu retains copyright in his original writing and photography. Rights in quoted material and other third-party works remain with their respective owners.');
  const policy=t('法律允许的引用等使用不受影响。其他转载、翻译、改编或收录，请事先联系相应权利人取得许可。','Uses permitted by law, including lawful quotation, are unaffected. For other republication, translation, adaptation or inclusion in a collection, please obtain permission from the relevant rights holder first.');
  dialog.innerHTML='<div class="drawer-head"><strong id="rights-title">'+heading+'</strong><button autofocus>'+t('关闭','Close')+'</button></div><p>'+notice+'</p><p>'+policy+'</p><a href="mailto:huweinan.william@outlook.com">'+t('联系作者','Contact the author')+'</a>';
  view.append(dialog);
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.onclose=()=>dialog.remove();
  dialog.showModal();
}
function languageLink(){
  return '<button class="language" data-language aria-label="'+t('Read in English','切换至中文')+'">'+t('EN','中')+'</button>';
}
function setEdition(chapter){
  english=new URLSearchParams(location.search).get('lang')==='en';
  document.documentElement.lang=t('zh-CN','en');
  const entries=collection.map(w=>{
    const {zh,en,aliases}=titleFor(w);
    const enDate=w.date.replace('未定年','Undated').replace('2014 年初','Early 2014').replace('2018.11 以后','After 2018.11');
    return {...w,aliases,title:t(zh,en),alternate:t(en,zh),
      lines:chapter?.parts[w.id]??[],
      date:t(w.date,enDate),alternateDate:t(enDate,w.date)
    };
  });
  const byId=new Map(entries.map(w=>[w.id,w]));
  const volumes=groups.map(g=>{
    const parts=g.ids.map(id=>byId.get(id));
    const volume={...g,title:t(g.zh,g.en),alternate:t(g.en,g.zh),
      aliases:parts.flatMap(part=>part.aliases),typed:parts.some(part=>part.typed),
      date:groupDate(parts)};
    if(g.sections)return {...volume,parts};
    // Keep dated titles intact. Strip the volume prefix from chapter names.
    const texts=parts.map(splitText);
    const closing=texts.findLast(text=>text.notes.length);
    const lines=[],headings=new Map();
    texts.forEach(({body},i)=>{
      const title=parts[i].title;
      const prefix=volume.title+t('·',' • ');
      headings.set(lines.length,title.startsWith(prefix)?title.slice(prefix.length):title);
      lines.push(...body);
    });
    if(closing)lines.push(...closing.notes);
    return {...volume,lines,headings,credit:parts.at(-1).credit};
  });
  works=[...entries.filter(w=>!groupOf.has(w.id)),...volumes];
  lookup=new Map(works.map(w=>[w.id,w]));
  for(const a of document.querySelectorAll('[data-entry]')){
    if(a.dataset.entry===t('zh','en'))a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  const chineseLink=$('#site [data-entry="zh"]');
  chineseLink.lang=document.documentElement.lang;
  chineseLink.dataset.other=t('小说','Chinese');
  chineseLink.querySelector('span').textContent=english?'Chinese edition':graphName();
  const search=$('#site-query');
  search.placeholder=t('搜索','Search');
  search.setAttribute('aria-label',t('站内搜索','Search site'));
  menu.setAttribute('aria-label',t('网站导航','Site menu'));
  $('#site').setAttribute('aria-label',t('网站','Website'));
}
function pick(exclude){
  const pool = works.filter(w=>w.id!==exclude);
  return pool[Math.floor(Math.random()*pool.length)].id;
}
const icon = d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
const back = icon('M21 12H3m7-7-7 7 7 7');
const random = icon('M2 6H5C11 6 13 18 18 18H22M18 14l4 4-4 4M2 18H5Q8 18 10 14M14 9Q16 6 18 6H22M18 2l4 4-4 4');
function contentsLabel(){
  return icon('M4 6h.5M9 6h11M4 12h.5M9 12h11M4 18h.5M9 18h11')+' '+t('目录','Index');
}
function preludeName(){return t('刚刚的三段引文','three quotes before')}
function readingLinks(id){
  const label=id?t('换一篇','Read another'):t('读一篇','Read');
  return `${languageLink()}
    <a class="read-one" data-start href="#${pick(id)}" aria-label="${label}" title="${label}">${random}<span>${id&&english?'Another':label}</span></a>
    <a data-prelude href="?lang=${t('zh','en')}">${preludeName()}</a>`;
}
function leaf(id,position,snippet){
  const w = lookup.get(id);
  return '<a class="leaf" data-position="'+position+'" href="#'+id+'"><small>'+w.date+'</small><strong>'+escapeText(w.title)+'</strong><span>'+escapeText(snippet||"")+'</span></a>';
}
function splitText(w){
  const series=/^(?:肖像画|旧作整理|《纸|For all those moments|Portrait [IV]+$|<Portrays>|\*Paper, Ropes)/;
  const start=Math.max(1,w.lines.length-5);
  const offset=w.lines.slice(start).findIndex(s=>series.test(s));
  const end=offset<0?w.lines.length:start+offset;
  const body=w.lines.slice(0,end);
  const notes=w.lines.slice(end);
  return {body,notes};
}
function articleText(w){
  const {body,notes}=splitText(w);
  // Only punctuate the known breaks, so a later transcription can continue.
  const ending=w.id===69&&t('看了眼书名','glanced at the title');
  if(ending && body.at(-1)?.endsWith(ending))body[body.length-1]+='...';
  const inline=s=>escapeText(s).replace(/\*([^*\n]+)\*/g,'<em>$1</em>');
  const paragraphs=body.map((s,i)=>{
    const heading=w.headings?.get(i);
    return (heading?'<h2>'+escapeText(heading)+'</h2>':'')+'<p>'+inline(s)+'</p>';
  });
  if(english && w.credit==='codex')notes.push(w.id===54?'Second part translated by OpenAI Codex':'Translated by OpenAI Codex');
  if(english && w.credit==='continued')notes.push('Continuation translated by OpenAI Codex');
  const footer=notes.map(s=>'<p>'+inline(s)+'</p>');
  footer.push('<a class="bookname" href="#the-fugue">'+graphName()+'</a>',rightsButton());
  const lang=w.credit==='original'?'en':document.documentElement.lang;
  return '<div class="prose'+(w.id===5?' canon':'')+'" lang="'+lang+'">'+paragraphs.join('')+'</div><footer>'+footer.join('')+'</footer>';
}
function illustration(photo){
  return '<div class="plate'+(photo.frame[1]>=80?' low-subject':'')+'" aria-hidden="true">'+
    '<img src="photos/'+photo.url+'" alt="" fetchpriority="high"></div>';
}
function reading(w,from,{photo,snippets}){
  const backLabel=back+' '+t('返回','Back');
  const link=from?'<button data-back>'+backLabel+'</button>':'<a href="#the-fugue">'+backLabel+'</a>';
  const bar=`<nav class="bar" aria-label="${t('阅读导航','Reading navigation')}">
    ${link}${readingLinks(w.id)}
  </nav>`;
  const related=neighbors.get(w.id),label=t('关联篇目','Related');
  const side=parity=>'<div class="side">'+related.map((id,i)=>i%2===parity?leaf(id,i,snippets[id]):'').join('')+'</div>';
  const drawer=related.length===0?'':'<div class="dock">'+link+'<button data-open aria-haspopup="dialog">'+label+' · '+related.length+' '+icon('M5 15l7-7 7 7')+'</button></div>'+
    '<dialog class="related" aria-label="'+label+'"><div class="drawer-head">'+escapeText(w.title)+'<button aria-label="'+t('关闭','Close')+'">'+icon('M5 5L19 19M5 19L19 5')+'</button></div>'+
    related.map(id=>'<a href="#'+id+'">'+escapeText(lookup.get(id).title)+'<small>'+lookup.get(id).date+'</small></a>').join('')+'</dialog>';

  const content=w.parts?w.parts.map(part=>
    `<section class="part" data-part="${part.id}">
      <p class="work-date">${escapeText(part.date)}</p>
      <h2 tabindex="-1">${escapeText(part.title)}</h2>${articleText(part)}
    </section>`).join(''):articleText(w);
  return illustration(photo)+bar+'<div class="stage"><article>'+
    '<div class="opening"><p class="work-date">'+escapeText(w.date)+'</p><h1 tabindex="-1">'+escapeText(w.title)+'</h1></div>'+content+'</article>'+
    (related.length?'<nav aria-label="'+label+'" class="near'+(related.length>6?' crowded':'')+'"><h2>'+label+'</h2>'+side(0)+side(1)+'</nav>':'')+'</div>'+drawer;
}
let current, unmountGraph, direction=0;
// Keep the title itself centred when a translation wraps or a font loads.
const titleSize=new ResizeObserver(([entry])=>{
  entry.target.parentElement.style.setProperty('--title-height',entry.contentRect.height+'px');
});
const motion = matchMedia('(min-width:981px) and (min-height:591px) and (prefers-reduced-motion:no-preference)');
const inlineRelated=matchMedia('(max-width:980px), (max-height:590px)');
function drift(){
  if(!current)return;
  const dock=$('.dock');
  if(dock && inlineRelated.matches){
    const pastBar=$('.bar').getBoundingClientRect().bottom<=$('.masthead').getBoundingClientRect().bottom;
    dock.classList.toggle('visible',pastBar && $('.near').getBoundingClientRect().top>=innerHeight);
  }
  const p=Math.min(1,Math.max(0,scrollY/(innerHeight*.42)));
  $('.plate').style.setProperty('--shade',p*p*(3-2*p));
  if(!motion.matches)return;
  const progress=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight);
  $('.near')?.style.setProperty('--shift',(-5*progress)+'px');
}
window.addEventListener('scroll',drift,{passive:true});
window.addEventListener('resize',drift);
let pending;
const knownPages=new Set(collection.map(w=>pageId(w.id)));
const openingChapters=new Map();
async function loadChapter(id,lang,signal){
  const path='entries/'+id+'.'+lang+'.json';
  if(openingChapters.has(path))return openingChapters.get(path);
  const response=await fetch(path,{signal,cache:'no-store'});
  if(!response.ok)throw Error('Unavailable');
  const chapter=await response.json();
  if(!/^[a-f0-9-]+\.webp$/.test(chapter.photo.url))throw Error('Invalid photo');
  if(prelude.some(p=>p.id===id))openingChapters.set(path,chapter);
  return chapter;
}
function loadPassages(lang,signal){
  return Promise.all(prelude.map(async p=>{
    const {parts}=await loadChapter(p.id,lang,signal);
    const [paragraph,start,end]=p[lang];
    const text=parts[p.id][paragraph].slice(start,end);
    let passage='',offset=0;
    for(const [at,mode] of lang==='zh'?p.breaks:[]){
      passage+=escapeText(text.slice(offset,at))+'<br class="'+mode+'">';
      offset=at;
    }
    return '<a href="#'+p.id+'">'+passage+escapeText(text.slice(offset))+'</a>';
  }));
}
function preludePage(passages){
  return `<div class="prelude">
    <nav class="bar" aria-label="${t('阅读导航','Reading navigation')}">
      <a href="#the-fugue">${contentsLabel()}</a>${languageLink()}
    </nav>
    <div class="passages">${passages.join('')}</div>
  </div>`;
}
async function render(switching=false,progress=null){
  if(location.hash==='#the-fuge')history.replaceState(history.state,'','#the-fugue');
  pending?.abort();
  const request=pending=new AbortController();
  const requested=routeId(location.hash);
  const id=pageId(requested);
  const lang=new URLSearchParams(location.search).get('lang')==='en'?'en':'zh';
  let chapter,opening;
  if(!requested||knownPages.has(id)){
    view.setAttribute('aria-busy','true');
    try{
      if(!requested)opening=await loadPassages(lang,request.signal);
      else chapter=await loadChapter(id,lang,request.signal);
      if(request.signal.aborted)return;
    }catch{
      if(request.signal.aborted)return;
      unmountGraph?.();
      unmountGraph=null;
      current=null;
      titleSize.disconnect();
      view.innerHTML='<div class="bar"><a href="#the-fugue">'+(lang==='en'?'Back to index':'返回目录')+'</a><button type="button">'+(lang==='en'?'Retry':'重试')+'</button></div>';
      view.querySelector('button').onclick=()=>render();
      return;
    }finally{
      if(!request.signal.aborted)view.removeAttribute('aria-busy');
    }
  }else view.removeAttribute('aria-busy');
  setEdition(chapter);
  titleSize.disconnect();
  unmountGraph?.();
  unmountGraph=null;
  const w=lookup.get(id);
  current=w;
  const section=w?.parts?.find(part=>part.id===requested);
  document.title=[section?.title,opening?preludeName():w?.title,graphName(),'Weinan Hu'].filter(Boolean).join(' · ');
  const photo=chapter?.photo??graphPhoto;
  const rgb=photo.tone.split(' ').map(Number);
  const brightness=.21*rgb[0]+.72*rgb[1]+.07*rgb[2];
  document.body.style.setProperty('--tone','rgb('+photo.tone+')');
  // Keep the hue, cap the luminance behind the prose and soften pale skies.
  document.body.style.setProperty('--tint',Math.min(44,5700/Math.max(1,brightness))+'%');
  document.body.style.setProperty('--exposure',Math.min(1,128/Math.max(1,brightness)));
  view.innerHTML=w?reading(w,history.state?.from,chapter):graphPage()+(opening?preludePage(opening):'');
  if(!w){
    const graph=$('.fugue');
    graph.style.setProperty('--cover','url("photos/'+photo.url+'")');
    if(opening){
      graph.inert=true;
      view.insertAdjacentHTML('afterbegin','<h1 class="sr-only" tabindex="-1">'+preludeName()+'</h1>');
    }
    unmountGraph=mountGraph(switching||history.state?.visited);
  }else{
    const [x,y]=photo.frame;
    $('.plate img').style.objectPosition=x+'% '+y+'%';
    for(const a of view.querySelectorAll('.leaf')){
      const phase=((w.cover??w.id)+Number(a.dataset.position))%6;
      const item=lookup.get(routeId(a.hash));
      const key=item.cover??item.id;
      a.style.setProperty('--x',[-18,6,16,-14,2,17][phase]+'%');
      a.style.setProperty('--y',[-5,7,3,-6,-7,8][phase]);
      a.style.setProperty('--delay',(key%7)*32+'ms');
      a.style.setProperty('--depth',1+key%4);
    }
    titleSize.observe($('.opening h1'));
    document.querySelectorAll('[data-back]').forEach(btn=>btn.onclick=()=>history.back());
    const drawer=$('.related');
    if(drawer){
      $('[data-open]').onclick=()=>drawer.showModal();
      drawer.onclick=e=>{
        if(e.target.closest('button') || e.clientY<drawer.getBoundingClientRect().top)drawer.close();
      };
    }
  }
  const part=w?.parts&&requested!==w.id?$('.part[data-part="'+requested+'"]'):null;
  (part?.querySelector('h2')||$('h1[tabindex]')).focus({preventScroll:true});
  if(part && history.state?.y==null)part.scrollIntoView();
  else window.scrollTo(0,history.state?.y||0);
  if(progress!==null)window.scrollTo(0,progress*Math.max(0,document.documentElement.scrollHeight-innerHeight));
  drift();
  if(w && direction && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    $('article').animate([{transform:'translateX('+direction*55+'px)',opacity:.15},{transform:'none',opacity:1}],{duration:320,easing:'ease-out'});
  }
  direction=0;
}
history.scrollRestoration='manual';
document.addEventListener('click',e=>{
  if(e.target.closest('[data-rights]'))return showRights();
  if(e.target.closest('[data-language]')){
    const progress=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight);
    const url=new URL(location.href);
    url.searchParams.set('lang',t('en','zh'));
    history.replaceState(history.state,'',url);
    render(true,progress);
    return;
  }
  const a=e.target.closest('a[href^="#"],a[data-prelude]');
  if(!a || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)return;
  e.preventDefault();
  if(a.closest('dialog')) direction=1;
  if(a.classList.contains('leaf')) direction=a.getBoundingClientRect().left<innerWidth/2?-1:1;
  if(a.hash===location.hash)return;
  // Return to the same graph with the passages removed, including on browser Back.
  if(!location.hash&&knownPages.has(pageId(routeId(a.hash)))){
    history.replaceState({visited:true},'','#the-fugue');
  }else history.replaceState({...history.state,y:scrollY,visited:true},'');
  history.pushState({from:location.hash||'#the-fugue'},'',a.href);
  render();
});
window.addEventListener('popstate',()=>render());
document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.target.closest('.find')||e.ctrlKey||e.altKey||e.metaKey||$('dialog[open]'))return;
  if(e.key==='Escape'){
    if(history.state?.from)history.back();
    else if(current)document.querySelector('.bar a')?.click();
    return;
  }
  if(!current || !$('.near') || !['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key))return;
  const side = document.activeElement.closest('.side');
  const horizontal = ['ArrowLeft','ArrowRight'].includes(e.key);
  if(!horizontal&&!side)return;
  e.preventDefault();
  const columns=document.querySelectorAll('.side');
  let next=horizontal?columns[Number(e.key==='ArrowRight')]:side;
  if(!next.children.length)next=columns[0];
  const row=side?[...side.children].indexOf(document.activeElement):0;
  let index=Math.min(row,next.children.length-1);
  if(next===side) index=(index+(e.key==='ArrowUp'?-1:1)+next.children.length)%next.children.length;
  next.children[index].focus();
});
render();
