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
    // Headings and quotation cards have a separate date line, even on mobile.
    const seriesTitle=repeatedTitles.get(w.id);
    const heading=seriesTitle?t(seriesTitle.zh,seriesTitle.en):t(zh,en);
    const day=manuscriptDays.get(w.id);
    const dated=day && /^20\d\d\.\d\d$/.test(w.date)?w.date+'.'+String(day).padStart(2,'0'):w.date;
    const enDate=dated.replace('未定年','Undated').replace('2014 年初','Early 2014').replace('2018.11 以后','After 2018.11');
    return {...w,aliases,heading,title:t(zh,en),alternate:t(en,zh),
      lines:chapter?.parts[w.id]??[],
      date:t(dated,enDate),alternateDate:t(enDate,dated)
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
    // Enter English through the excerpts. Once in English, the title opens the map.
    if(a.dataset.entry==='en')a.hash=english?'the-fugue':'';
    if(a.dataset.entry===t('zh','en'))a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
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
const mapIcon = icon('M6 8a2 2 0 1 1-4 0 2 2 0 1 1 4 0M22 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0M15 19a2 2 0 1 1-4 0 2 2 0 1 1 4 0M6 8l12-3M5 10l7 7M14 17l5-10');
const mapLabel='the Fugue';
const random = icon('M2 6H5C11 6 13 18 18 18H22M18 14l4 4-4 4M2 18H5Q8 18 10 14M14 9Q16 6 18 6H22M18 2l4 4-4 4');
function contentsLabel(){
  return icon('M4 6h.5M9 6h11M4 12h.5M9 12h11M4 18h.5M9 18h11')+' '+t('目录','Index');
}
function preludeName(){return t('刚刚的三段引文','Those Three Excerpts')}
function preludeLink(prefix=''){
  return `<a data-prelude href="?lang=${t('zh','en')}">${prefix}${preludeName()}</a>`;
}
// Keep this row mounted across passages, stories, and graph changes.
const readingNav=$('.reading-nav');
function syncNavigation(id){
  const lang=t('zh','en');
  if(readingNav.dataset.edition!==lang){
    readingNav.dataset.edition=lang;
    readingNav.setAttribute('aria-label',t('阅读导航','Reading navigation'));
    const label=t('读一篇','read another'),prev=t('返回','Back');
    readingNav.innerHTML=`
      <button data-back aria-label="${prev}" title="${prev}">${back}<span>${prev}</span></button>
      <a class="graph-link" href="#the-fugue" lang="en">${mapIcon}${mapLabel}</a>
      ${preludeLink()}
      ${languageLink()}
      <a class="read-one" data-start aria-label="${label}" title="${label}">${random}<span>${label}</span></a>`;
  }
  readingNav.querySelector('[data-start]').href='#'+pick(id);
  readingNav.querySelector('[data-back]').disabled=!history.state?.from;
}
function leaf(id,snippet){
  const w = lookup.get(id);
  return '<a class="leaf" href="#'+id+'"><small>'+w.date+'</small><strong>'+escapeText(w.heading??w.title)+'</strong><span>'+escapeText(snippet||"")+'</span></a>';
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
  if(w.id===221)notes.push(t('偷来的名字不错','Not bad for a stolen title.'));
  if(english && w.credit==='codex')notes.push(w.id===54?'Second part translated by OpenAI Codex':'Translated by OpenAI Codex');
  if(english && w.credit==='continued')notes.push('Continuation translated by OpenAI Codex');
  const footer=notes.map(s=>'<p>'+inline(s)+'</p>');

  const lang=w.credit==='original'?'en':document.documentElement.lang;
  return '<div class="prose'+(w.id===5?' canon':'')+'" lang="'+lang+'">'+paragraphs.join('')+'</div><footer>'+footer.join('')+'</footer>';
}
function illustration(photo){
  if(photo.url===null)return '<div class="plate" aria-hidden="true"></div>';
  return '<div class="plate" aria-hidden="true"><div class="print">'+
    '<canvas width="128" height="80"></canvas><img src="photos/'+photo.url+'" alt="" fetchpriority="high"></div></div>';
}
// Abstract textures can extend across wide windows without losing a focal point.
const textures=new Set([7,15,41,48,52,55,66,105,114,208,210,212,217,218,220,302,'destruction']);
// Anchor (%) is the point in the original to align just above the title.
// Use screen height (svh) as the reference and limit cropping on phones (vw).
const photoFrames=new Map();
function frame(ids,anchor,height=100,cap=165,focus){
  for(const id of ids)photoFrames.set(id,{anchor,height,cap,focus});
}
// Let branches and lines run out of frame. Keep the main fork above the title.
frame([123,130],61,155,225);
frame([12,22,33,60,77,86,98],52,145,202);
frame([141],54,142,201);
frame([147],62,138,196);
frame([18,35,103,139,342],56,129,187);
frame([106,112,347,380],53,128,188);
frame([31,63],53,122,184);
frame([38],46,133,197);
frame([62],52,133,197);
frame([95],55,135,170,19); // keep all three masts in the portrait crop
frame([49,215],49,127,183);
frame([150],52,123,185);
// Close subjects need enough space around their silhouettes.
frame([91,92,137],54,46,87);
frame([29],57,41,85);
frame([79,125],52,42,87);
frame([9,84],32,66,103);
frame([23],37,64,100);
frame([5,43],56,81,122);
frame([44],45,85,125);
// Keep the spacing of figures, and both ends of their paths on phones.
frame([20,221],48,86,144);
frame([140,148],73,94,136);
frame([36,124],78,90,144);
frame([54,149],69,96,140);
frame([58],71);
frame([97],30,100,144);
frame([46],61,100,143);
frame([82,127],60,96,140);
frame([93],53,92,138);
// Distant points and skylines mostly need vertical placement alone.
frame([69,72],63);
frame([47,101],72);
frame([145,216],88);
frame([25,116,133],58);
frame([115],24,100,145);
frame([28,88],85,100,146);
frame([85,99],33);
frame([87,110,352],79);
frame([209,213],37);
frame([6,14,76,207],35,100,140);
frame([83,204],33);
frame([11,19,21,40,59,65,70,107,118,121,131,143],49);
frame([16,34,74],45);
frame([128,136],29);
function framePhoto(id,photo){
  const print=$('.plate .print');
  const [x,y]=photo.frame;
  const crop=photo.crop??photoFrames.get(id);
  const {height=100,anchor=50+(y-50)*.5,cap=165}=crop??{};
  print.classList.toggle('texture',photo.crop?.texture??textures.has(id));
  print.classList.toggle('close-up',height<50);
  print.style.setProperty('--photo-height','min('+height+'svh,'+cap+'vw)');
  print.style.setProperty('--anchor',anchor+'%');
  print.style.setProperty('--level',crop?'48svh':'42svh');
  print.style.setProperty('--focus',(crop?.focus??(cap<=100?50:x))+'%');
  // An image can have its final dimensions before its pixels are available.
  const img=print.querySelector('img');
  function observePhoto(){
    if(print.isConnected)photoSize.observe(print);
  }
  if(img.complete)observePhoto();
  else img.addEventListener('load',observePhoto,{once:true});
}
const photoSize=new ResizeObserver(([entry])=>fillMargins(entry.target));
function fillMargins(print){
  const img=print.querySelector('img'),canvas=print.querySelector('canvas');
  if(!img.naturalWidth||!print.isConnected)return;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const box=canvas.getBoundingClientRect(),photo=img.getBoundingClientRect();
  // Extend each edge of the photograph into the corresponding margin.
  // Align the centre tile to the image, including any off-screen portion.
  function slices(length,start,end,total){
    const edge=length*.04;
    return [[0,edge,0,start],[0,length,start,end-start],[length-edge,edge,end,total-end]];
  }
  const x=canvas.width/box.width,y=canvas.height/box.height;
  const columns=slices(img.naturalWidth,(photo.left-box.left)*x,(photo.right-box.left)*x,canvas.width);
  const rows=slices(img.naturalHeight,(photo.top-box.top)*y,(photo.bottom-box.top)*y,canvas.height);
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.imageSmoothingQuality='high';
  for(const [sx,sw,dx,dw] of columns){
    for(const [sy,sh,dy,dh] of rows){
      if(dw>0&&dh>0)ctx.drawImage(img,sx,sy,sw,sh,dx,dy,dw,dh);
    }
  }
}
let sample;
function graphGeometry(){
  const key=[innerWidth,innerHeight,document.documentElement.lang,devicePixelRatio].join('/');
  if(sample?.key===key)return sample;
  view.insertAdjacentHTML('afterbegin',graphPage());
  const chart=$('.fugue');
  chart.classList.add('measure');
  chart.inert=true;
  try{
    sample={key,...mountGraph({measure:true})};
    return sample;
  }finally{chart.remove()}
}

function localMap(w,snippets={}){
  const cue='<a class="more" href="#the-fugue" lang="en"><i>'+mapLabel+'</i> '+icon('M4 12h16m-6-6 6 6-6 6')+'</a>';
  const ids=neighbors.get(w.id);
  let region='<div class="cluster"></div>';
  if(ids.length){
    const cards=ids.map(id=>leaf(id,snippets[id])).join('');
    region='<nav class="near" aria-label="'+t('关联篇目','Related stories')+'">'+
      region+'<div class="quotes"><div class="side">'+cards+'</div><div class="side"></div></div></nav>';
  }
  return '<section class="ending" aria-label="'+mapLabel+'">'+region+cue+'<div>'+rightsButton()+'</div></section>';
}

// Match quotes by work ID, including stories which share a title. Keep all
// positions on the central graph independent of the order of the excerpts.
function arrangeQuotes(points){
  const columns=document.querySelectorAll('.quotes .side');
  const get=el=>points.get(routeId(el.hash));
  const links=[...document.querySelectorAll('.quotes .leaf')].sort((a,b)=>get(a).x-get(b).x);
  const mid=Math.ceil(links.length/2);
  const parts=[links.slice(0,mid),links.slice(mid)];
  parts.forEach((items,i)=>{
    items.sort((a,b)=>get(a).y-get(b).y);
    if(items.length!==columns[i].children.length||items.some((item,index)=>item!==columns[i].children[index]))columns[i].replaceChildren(...items);
  });
}

function pairReading(){
  const area=$('.ending .near');
  if(!area)return;
  const strip=area.querySelector('.quotes');
  const cards=[...strip.querySelectorAll('.leaf')];
  let hovered=null,focused=null,swiped=null;
  const linked=el=>el?.closest?.('.leaf,.node.adjacent');
  function mark(){
    const hash=hovered||focused||(inlineRelated.matches&&swiped);
    area.classList.toggle('tracking',!!hash);
    for(const a of area.querySelectorAll('.leaf,.node.adjacent')){
      a.classList.toggle('paired',a.hash===hash);
    }
    for(const line of area.querySelectorAll('.line.from')){
      line.classList.toggle('paired',line.dataset.to===hash);
    }
  }
  function reveal(a){
    if(!inlineRelated.matches||!a?.classList.contains('node'))return;
    const card=cards.find(el=>el.hash===a.hash);
    if(!card)return;
    const dx=card.getBoundingClientRect().left+card.offsetWidth/2-strip.getBoundingClientRect().left-strip.clientWidth/2;
    strip.scrollLeft+=dx;
  }
  area.addEventListener('pointerover',e=>{
    if(e.pointerType==='touch')return;
    const a=linked(e.target);
    hovered=a?.hash;
    reveal(a);
    mark();
  });
  area.addEventListener('pointerout',e=>{
    if(e.pointerType==='touch')return;
    hovered=linked(e.relatedTarget)?.hash;
    mark();
  });
  area.addEventListener('focusin',e=>{
    const a=linked(e.target);
    if(!a?.matches(':focus-visible'))return;
    focused=a.hash;
    hovered=null;
    reveal(a);
    mark();
  });
  area.addEventListener('focusout',()=>{focused=null;mark()});
  strip.addEventListener('scroll',()=>{
    if(!inlineRelated.matches)return;
    const center=strip.getBoundingClientRect().left+strip.clientWidth/2;
    const distance=a=>Math.abs(a.getBoundingClientRect().left+a.offsetWidth/2-center);
    swiped=cards.reduce((a,b)=>distance(a)<distance(b)?a:b).hash;
    mark();
  },{passive:true});
  area.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch')return;
    const a=linked(e.target);
    if(!a)return;
    swiped=a.hash;
    reveal(a);
    mark();
  });
  area.addEventListener('relayout',()=>{hovered=focused=swiped=null;mark()});
}
function fitNeighborhood(){
  const frame=$('.cluster');
  if(!frame)return;
  const id=current.id;
  const keep=new Set([id,...neighbors.get(id)]);
  if(keep.size===1){frame.hidden=true;return}
  // The induced subgraph uses the index's paths verbatim. Transform its whole
  // coordinate system once, leaving the labels at a readable screen size.
  const {points,paths}=graphGeometry();
  arrangeQuotes(points);
  const copy=document.createElement('div');
  copy.className='world';
  const links=document.createElementNS('http://www.w3.org/2000/svg','svg');
  links.setAttribute('class','paths');
  links.setAttribute('aria-hidden','true');
  copy.append(links);
  pageLinks.forEach(([a,b],i)=>{
    if(!keep.has(a)||!keep.has(b))return;
    const line=paths[i].cloneNode();
    line.classList.toggle('from',a===id||b===id);
    if(a===id||b===id)line.dataset.to='#'+(a===id?b:a);
    links.append(line);
  });
  const items=[];
  for(const key of keep){
    const {x,y}=points.get(key);
    const a=document.createElement('a');
    a.href='#'+key;
    a.className='node '+(key===id?'here':'adjacent');
    if(featuredTitles.has(key)||largestTitles.has(key))a.classList.add('featured');
    const portrait=({136:'I',137:'II',146:'III'})[key];
    const series=portrait&&[136,137,146].includes(id)?'<small>'+t('肖像画·'+({I:'一',II:'二',III:'三'})[portrait],'Portrait '+portrait)+'</small>':'';
    a.innerHTML='<span class="caption">'+escapeText(lookup.get(key).title)+series+'</span>';
    a.style.left=x+'px';
    a.style.top=y+'px';
    copy.append(a);
    items.push({a,x,y,label:a.firstChild});
  }
  frame.classList.toggle('few',keep.size<=3);
  frame.classList.toggle('many',keep.size>=7);
  frame.replaceChildren(copy);
  frame.parentElement.dispatchEvent(new Event('relayout'));
  const width=frame.clientWidth,height=frame.clientHeight;
  const padX=Math.min(42,width*.04),padY=22;
  for(const p of items){
    p.w=p.label.offsetWidth;
    p.h=p.label.offsetHeight;
  }
  let scale=Infinity;
  for(const p of items)for(const q of items){
    if(p.x>q.x)scale=Math.min(scale,(width-2*padX-(p.w+q.w)/2)/(p.x-q.x));
    if(p.y>q.y)scale=Math.min(scale,(height-2*padY-(p.h+q.h)/2)/(p.y-q.y));
  }
  const center=(axis,measure,limit,pad)=>{
    const l=Math.min(...items.map(a=>a[axis]*scale-a[measure]/2));
    const r=Math.max(...items.map(a=>a[axis]*scale+a[measure]/2));
    const middle=(limit-l-r)/2;
    const origin=limit/2-items[0][axis]*scale;
    return Math.max(pad-l,Math.min(limit-pad-r,middle*.84+origin*.16));
  };
  const tx=center('x','w',width,padX),ty=center('y','h',height,padY);
  links.style.strokeWidth=(1/scale)+'px';
  links.style.setProperty('--strong-line',(1.7/scale)+'px');
  copy.style.transform='translate('+tx+'px,'+ty+'px) scale('+scale+')';
  for(const p of items){
    p.a.style.transform='scale('+(1/scale)+')';
    p.cx=tx+p.x*scale;p.cy=ty+p.y*scale;
    p.u=p.cx;p.v=p.cy;
  }
  // In dense clusters move text only. The anchors and paths never move.
  const gutter=7,inset=5;
  for(let turn=0;turn<60;turn++){
    let changed=false;
    for(const [i,p] of items.entries())for(const q of items.slice(i+1)){
      const gx=(p.w+q.w)/2+gutter-Math.abs(p.u-q.u),gy=(p.h+q.h)/2+gutter-Math.abs(p.v-q.v);
      if(gx<.02||gy<.02)continue;
      // If several long titles have wedged against both sides, stack them.
      const horiz=turn<35 && gx<gy && p.w+q.w+gutter<=width-2*inset;
      const pos=horiz?'u':'v',size=horiz?'w':'h',extent=horiz?width:height;
      const [l,r]=p[pos]<q[pos]?[p,q]:[q,p];
      const gap=horiz?gx:gy;
      const roomL=l[pos]-l[size]/2-inset,roomR=extent-r[pos]-r[size]/2-inset;
      const shift=Math.min(roomL,Math.max(gap-roomR,gap*(l===items[0] ? .1 : r===items[0] ? .9 : .5)));
      l[pos]-=shift;r[pos]+=Math.min(roomR,gap-shift);
      changed=true;
    }
    if(!changed)break;
  }
  for(const {a,label,cx,cy,u,v,w,h} of items){
    label.style.left=u-cx+'px';label.style.top=v-cy+'px';
    a.classList.toggle('offset',Math.abs(u-cx)>w/2||Math.abs(v-cy)>h/2);
  }
}

function reading(w,from,{photo,snippets}){
  const backLabel=back+' '+t('返回','Back');
  const link=from?'<button data-back>'+backLabel+'</button>':preludeLink(back);
  const related=neighbors.get(w.id),label=t('关联篇目','Related');
  const drawer=related.length===0?'':'<div class="dock">'+link+'<button data-open aria-haspopup="dialog">'+label+' · '+related.length+' '+icon('M5 15l7-7 7 7')+'</button></div>'+
    '<dialog class="related" aria-label="'+label+'"><div class="drawer-head">'+escapeText(w.title)+'<button aria-label="'+t('关闭','Close')+'">'+icon('M5 5L19 19M5 19L19 5')+'</button></div>'+
    related.map(id=>'<a href="#'+id+'">'+escapeText(lookup.get(id).heading??lookup.get(id).title)+'<small>'+lookup.get(id).date+'</small></a>').join('')+'</dialog>';

  const content=w.parts?w.parts.map(part=>
    `<section class="part" data-part="${part.id}">
      <p class="work-date">${escapeText(part.date)}</p>
      <h2 tabindex="-1">${escapeText(part.title)}</h2>${articleText(part)}
    </section>`).join(''):articleText(w);
  return illustration(photo)+'<div class="stage"><article>'+
    '<div class="opening"><p class="work-date">'+escapeText(w.date)+'</p><h1 tabindex="-1">'+escapeText(w.heading??w.title)+'</h1></div>'+content+'</article>'+
    '</div>'+localMap(w,snippets)+drawer;
}
let current, unmountGraph, direction=0;
// Keep the title itself centred when a translation wraps or a font loads.
const titleSize=new ResizeObserver(([entry])=>{
  entry.target.parentElement.style.setProperty('--title-height',entry.contentRect.height+'px');
});
const inlineRelated=matchMedia('(max-width:980px), (max-height:590px)');
function drift(){
  readingNav.classList.toggle('scrolled',scrollY>0);
  if(!current)return;
  const dock=$('.dock');
  if(dock && inlineRelated.matches){
    const top=$('.ending').getBoundingClientRect().top;
    const pastBar=scrollY>=readingNav.offsetHeight;
    dock.classList.toggle('visible',pastBar && top>=innerHeight*.85);
  }
  const p=Math.min(1,Math.max(0,scrollY/(innerHeight*.42)));
  $('.plate').style.setProperty('--shade',p*p*(3-2*p));
}
window.addEventListener('scroll',drift,{passive:true});
window.addEventListener('resize',drift);
window.addEventListener('resize',fitNeighborhood);
let pending;
const knownPages=new Set(collection.map(w=>pageId(w.id)));
const passageChapters=new Map();
const passageIds=new Set([...prelude,...relatedPassages].map(p=>p.id));
async function loadChapter(id,lang,signal){
  const path='entries/'+id+'.'+lang+'.json';
  if(passageChapters.has(path))return passageChapters.get(path);
  const response=await fetch(path,{signal,cache:'no-store'});
  if(!response.ok)throw Error('Unavailable');
  const chapter=await response.json();
  if(chapter.photo.url!==null&&!/^[a-f0-9-]+\.webp$/.test(chapter.photo.url))throw Error('Invalid photo');
  if(passageIds.has(id))passageChapters.set(path,chapter);
  return chapter;
}
async function passageText(p,lang,signal){
  const {parts}=await loadChapter(p.id,lang,signal);
  const [paragraph,start,end]=p[lang];
  return parts[p.id][paragraph].slice(start,end);
}
function fillRelatedPassages(id,lang,signal){
  for(const p of relatedPassages){
    if(p.from!==id)continue;
    const target=$('.quotes .leaf[href="#'+p.id+'"] span');
    if(!target)continue;
    passageText(p,lang,signal).then(text=>{
      if(!signal.aborted)target.textContent=text;
    }).catch(error=>{
      // Keep the title usable even if an optional excerpt is unavailable.
      if(!signal.aborted)console.warn('Excerpt unavailable',p.id,error);
    });
  }
}
function loadPassages(lang,signal){
  return Promise.all(prelude.map(async p=>({
    id:p.id,excerpt:await passageText(p,lang,signal),keep:lang==='zh'&&p.keepZh
  })));
}
function preludePage(passages){
  const entries=passages.map(({id,excerpt,keep})=>{
    const title=escapeText(lookup.get(id).title);
    const dots=excerpt.endsWith('······')?'':'<span aria-hidden="true">.....</span>';
    const cite=`<cite>${dots}${t('《'+title+'》',title)}</cite>`;
    let text=escapeText(excerpt)+cite;
    if(keep){
      const [start,end,tail]=keep;
      text=escapeText(excerpt.slice(0,start))+
        '<span class="phrase">'+escapeText(excerpt.slice(start,end))+'</span>'+
        escapeText(excerpt.slice(end,tail))+
        '<span class="passage-tail">'+escapeText(excerpt.slice(tail))+cite+'</span>';
    }
    return `<a href="#${id}"><p>${text}</p></a>`;
  });
  return `<section class="prelude">
    <h1 class="sr-only" tabindex="-1">${graphName()} · ${preludeName()}</h1>
    <div class="passages">${entries.join('')}</div>
  </section>`;
}
async function render(progress=null){
  if(location.hash==='#the-fuge')history.replaceState(history.state,'','#the-fugue');
  pending?.abort();
  const request=pending=new AbortController();
  const requested=routeId(location.hash);
  const id=pageId(requested);
  const lang=new URLSearchParams(location.search).get('lang')==='en'?'en':'zh';
  if(!works || english!==(lang==='en'))setEdition();
  syncNavigation(id);
  let chapter,opening;
  if(requested!=='the-fugue'){
    view.setAttribute('aria-busy','true');
    try{
      if(knownPages.has(id))chapter=await loadChapter(id,lang,request.signal);
      else opening=await loadPassages(lang,request.signal);
      if(request.signal.aborted)return;
    }catch{
      if(request.signal.aborted)return;
      unmountGraph?.();
      unmountGraph=null;
      current=null;
      titleSize.disconnect();
      photoSize.disconnect();
      view.innerHTML='<div class="stage"><button type="button">'+t('重试','Retry')+'</button></div>';
      view.querySelector('button').onclick=()=>render();
      return;
    }finally{
      if(!request.signal.aborted)view.removeAttribute('aria-busy');
    }
  }else view.removeAttribute('aria-busy');
  if(chapter)setEdition(chapter);
  titleSize.disconnect();
  photoSize.disconnect();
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
  view.innerHTML=w?reading(w,history.state?.from,chapter):opening?preludePage(opening):graphPage();
  if(!w){
    view.firstElementChild.style.setProperty('--cover','url("photos/'+photo.url+'")');
    if(!opening)unmountGraph=mountGraph();
  }else{
    if(photo.url)framePhoto(w.id,photo);
    fitNeighborhood();
    pairReading();
    fillRelatedPassages(id,lang,request.signal);
    titleSize.observe($('.opening h1'));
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
  if(e.defaultPrevented)return;
  if(e.target.closest('[data-back]'))return history.back();
  if(e.target.closest('[data-rights]'))return showRights();
  if(e.target.closest('[data-language]')){
    const progress=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight);
    const url=new URL(location.href);
    url.searchParams.set('lang',t('en','zh'));
    history.replaceState(history.state,'',url);
    render(progress);
    return;
  }
  const a=e.target.closest('a[href^="#"],a[data-prelude],a[data-entry="en"]');
  if(!a || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)return;
  if(a.hasAttribute('data-entry') && a.search!==location.search)return;
  e.preventDefault();
  if(a.matches('.node.here')){
    window.scrollTo(0,0);
    $('.opening h1').focus({preventScroll:true});
    return;
  }
  if(a.closest('dialog')) direction=1;
  if(a.matches('.leaf,.cluster .adjacent'))direction=a.getBoundingClientRect().left<innerWidth/2?-1:1;
  if(a.hash===location.hash){
    if(a.hasAttribute('data-prelude'))window.scrollTo(0,0);
    if(a.hash==='#the-fugue')$('.fugue [data-tool=reset]')?.click();
    return;
  }
  history.replaceState({...history.state,y:scrollY},'');
  history.pushState({from:location.hash||'prelude'},'',a.href);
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
  if(!current || !$('.near') || inlineRelated.matches || !['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key))return;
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
