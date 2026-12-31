// The layout is shared by both languages. Only links.js defines relationships.
const heart = 137;
const largestTitles=new Set([137,123,115,221]); // 眠、一根细线、两只芒果、小寓言
const featuredTitles=new Set([212,219]); // 空旷的城市、背影（5 月 25 日）
const largeTitles=new Set([211,213,209]); // 疼、绳索、快
// Default positions by work ID, relative to the centre of a 1440 × 854 canvas.
const composition={
  2:[491,-163], 3:[445,-275], 4:[465,-326], 5:[287,212], 6:[382,148],
  7:[326,17], 8:[371,248], 9:[223,5], 10:[-432,-353], 11:[451,107],
  12:[527,217], 13:[366,209], 14:[110,87], 15:[470,312], 16:[93,355],
  17:[123,3], 18:[93,41], 19:[109,-43], 20:[-12,-347], 21:[-358,-156],
  22:[206,-364], 23:[210,-321], 24:[626,-181], 25:[168,-107], 26:[172,43],
  27:[480,360], 28:[58,101], 29:[336,324], 30:[499,-85], 31:[608,8],
  32:[41,150], 33:[-240,-193], 34:[279,61], 35:[-186,-175], 36:[16,270],
  38:[299,-329], 39:[267,-184], 40:[446,-37], 41:[-85,-248], 43:[-341,-96],
  44:[-262,-61], 45:[-262,-127], 46:[90,189], 47:[593,-123], 48:[587,74],
  49:[535,-5], 51:[280,-95], 52:[-186,-99], 53:[31,226], 54:[129,-259],
  55:[321,-383], 57:[466,-365], 58:[-146,-318], 59:[195,-223], 60:[136,-355],
  61:[552,-200], 62:[-82,-186], 63:[601,-289], 64:[515,-292], 65:[220,-71],
  66:[375,110], 67:[306,-228], 68:[78,-196], 69:[-87,-55], 70:[-176,-38],
  72:[-24,189], 73:[32,312], 74:[215,-144], 76:[-458,165], 77:[107,-300],
  79:[298,118], 80:[-68,303], 81:[-273,259], 82:[-359,313], 83:[256,372],
  84:[-215,309], 85:[229,333], 86:[338,355], 87:[-55,264], 88:[610,180],
  89:[-563,2], 90:[589,-56], 91:[557,289], 92:[30,-149], 93:[-486,209],
  94:[206,215], 95:[-141,289], 96:[-123,-137], 97:[-537,116], 98:[-393,85],
  99:[-268,7], 100:[-66,226], 101:[-330,-26], 103:[305,-280], 105:[-212,205],
  106:[-275,-333], 107:[-115,188], 108:[195,-36], 109:[-180,20], 110:[-184,249],
  111:[371,-160], 112:[-87,383], 113:[-414,265], 114:[-53,327], 115:[205,149],
  116:[-520,-232], 118:[22,-100], 121:[259,263], 122:[-114,-100],
  123:[-444,33], 124:[-195,139], 125:[176,89], 126:[-376,198], 127:[12,-53],
  128:[324,164], 130:[-361,-259], 131:[-394,-112], 133:[-451,-299], 135:[526,108],
  136:[-101,5], 137:[0,0], 139:[27,-233], 140:[146,-160], 141:[-216,372],
  142:[602,241], 143:[342,-323], 145:[230,86], 146:[-32,94], 147:[-91,134],
  148:[471,259], 149:[113,225], 150:[377,34], 203:[185,344],
  204:[282,-32], 205:[309,-70], 206:[163,372], 207:[-161,67], 208:[-371,-37],
  209:[122,311], 210:[455,213], 211:[-505,279], 212:[419,-220], 213:[-175,89],
  214:[-316,155], 215:[496,50], 216:[-2,-288], 217:[-346,-209], 218:[224,-264],
  219:[-179,-249], 220:[-79,55], 221:[20,53], 302:[-618,-289], 342:[-188,-369], 347:[-624,-138],
  402:[175,53], 403:[-311,-303], 404:[-43,-26], 405:[457,130],
  406:[67,88], 407:[398,282],
  352:[-331,92], 380:[-510,-70], destruction:[401,-84],
};
function graphName(){return t('我胡写的故事们','the Fugue')}
const groupOf=new Map(groups.flatMap(g=>g.ids.map(id=>[id,g.id])));
const pageId=id=>groupOf.get(id)??id;
const pathsByTheme=themes.map(([,,ids])=>new Set(ids.map(pageId)));
const neighbors=new Map(collection.map(w=>[pageId(w.id),[]]));
const pageLinks=[];
for(const pair of editionLinks(new Set(collection.map(w=>w.id)))){
  const [a,b]=pair.map(pageId);
  if(a===b||neighbors.get(a).includes(b))continue;
  pageLinks.push([a,b]);
  neighbors.get(a).push(b);
  neighbors.get(b).push(a);
}

function graphPage(){
  return `<section class="fugue">
    <nav class="bar graph-head" aria-label="${t('阅读导航','Reading navigation')}">
      <h1 tabindex="-1">${graphName()}</h1>
      <button class="full-index" title="${t('返回全图','Show all works')}">${contentsLabel()}</button>
      <button class="themes-toggle" aria-controls="themes" aria-expanded="false">${contentsLabel()}</button>
      ${readingLinks()}
      <span class="movement"></span>
      <div class="controls">
        <button data-tool="out" title="${t("缩小","Zoom out")}" aria-label="${t("缩小","Zoom out")}">${icon('M5 12H19')}</button>
        <button data-tool="reset" title="${t("恢复默认全图","Restore default view")}" aria-label="${t("恢复默认全图","Restore default view")}">${icon('M12 1V6M12 18V23M1 12H6M18 12H23M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0')}</button>
        <button data-tool="in" title="${t("放大","Zoom in")}" aria-label="${t("放大","Zoom in")}">${icon('M5 12H19M12 5V19')}</button>
      </div>
    </nav>
    <nav id="themes" aria-label="${t('选读','Reading paths')}">
      <button data-theme="-1" lang="en">the Fugue</button>
      <button data-structures lang="en" aria-pressed="false">Structures</button>
      ${themes.map(([zh,en],i)=>`<button data-theme="${i}">${escapeText(t(zh,en))}</button>`).join('')}
    </nav>
    <div class="atlas" aria-label="${t("作品关系图","Works")}">
      <div class="world"><svg class="paths" aria-hidden="true"></svg></div>
    </div>
    <div class="graph-foot">
      ${rightsButton()}
      <div class="controls">
        <button data-tool="pause" aria-label="${t("暂停流动","Pause")}" title="${t("暂停流动","Pause")}"></button>
        <button data-tool="shuffle">${t("重新排布","Shuffle")}</button>
      </div>
    </div>
  </section>`;
}

// Scale the composition to the viewport, turning its long axis for portrait.
// Relax only the label boxes that need extra space in the current typeface.
function arrange(nodes,edges,width,height,corners,shuffle,topInset){
  const step=Math.sqrt(width*height/nodes.length);
  const pad=Math.max(7,Math.min(27,step*.34-15));
  const boxes=[...corners,...nodes];
  for(const [i,n] of nodes.entries()){
    const [u,v]=composition[n.id]||[0,0];
    const [x,y]=width>=height?[u/1440,v/854]:[-v/854,u/1440];
    n.x=n.fixed?0:width*(shuffle ? .45*Math.sin(i*31+shuffle) : x);
    n.y=n.fixed?0:height*(shuffle ? .45*Math.sin(i*17-shuffle*3) : y);
    n.vx=n.vy=0;
  }
  function constrain(n){
    const xMax=width/2-n.w/2-12, yMax=height/2-n.h/2-10;
    n.x=Math.max(-xMax,Math.min(xMax,n.x));
    n.y=Math.max(-yMax+topInset,Math.min(yMax,n.y));
  }
  // Only an explicit shuffle starts a new spring simulation.
  if(shuffle)for(let turn=0;turn<200;turn++){
    const cool=1-turn/200;
    for(const n of nodes){
      n.vx=n.vx*.6-n.x*.01*Math.min(2,height/width);
      n.vy=n.vy*.6-n.y*.01*Math.min(2,width/height);
    }
    for(const e of edges){
      const {a,b}=e, dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;
      const force=.043*(1-step*.59/d);
      a.vx+=dx*force; b.vx-=dx*force;
      a.vy+=dy*force; b.vy-=dy*force;
    }
    for(let i=0;i<nodes.length;i++){
      const a=nodes[i];
      for(let j=0;j<i;j++){
        const b=nodes[j],dx=b.x-a.x,dy=(b.y-a.y)*1.58;
        const d2=dx*dx+dy*dy+8;
        const strength=.032*step**3/(d2*Math.sqrt(d2));
        a.vx-=dx*strength; b.vx+=dx*strength;
        a.vy-=dy*strength; b.vy+=dy*strength;
      }
    }
    for(const n of nodes)if(!n.fixed){
      const speed=Math.min(cool,15*cool/(Math.hypot(n.vx,n.vy)||1));
      n.x+=n.vx*speed;n.y+=n.vy*speed;
      constrain(n);
    }
    if(turn>65)separate();
  }
  for(const n of nodes)constrain(n);
  for(let i=0;i<120&&separate();i++){}
  // Ease tight clusters locally before looking for a vacant spot.
  for(let i=0;i<90&&separate(6.3);i++){}
  // Resolve any remaining pinches at the boundary.
  const placed=[...corners];
  for(const n of [...nodes].sort((a,b)=>Number(b.fixed)-Number(a.fixed)||b.w-a.w)){
    const x=n.x,y=n.y;
    for(let i=1;placed.some(p=>Math.abs(p.x-n.x)<(p.w+n.w)/2+6&&
                                  Math.abs(p.y-n.y)<(p.h+n.h)/2+5);i++){
      if(i>(shuffle?3000:600))return false;
      const radius=5*Math.sqrt(i);
      n.x=x+radius*Math.cos(i*2.4);
      n.y=y+radius*Math.sin(i*2.4);
      constrain(n);
    }
    placed.push(n);
  }
  return true;
  function separate(gap=pad){
    let changed=false;
    for(let i=corners.length;i<boxes.length;i++){
      const a=boxes[i];
      for(let j=0;j<i;j++){
        const b=boxes[j],dx=b.x-a.x,dy=b.y-a.y;
        const gapX=(a.w+b.w)/2+gap-Math.abs(dx),gapY=(a.h+b.h)/2+gap-Math.abs(dy);
        if(gapX<=.1||gapY<=.1)continue;
        changed=true;
        const axis=gapX<gapY?'x':'y',delta=axis==='x'?gapX*Math.sign(dx||1):gapY*Math.sign(dy||1);
        if(!a.fixed)a[axis]-=delta*(b.fixed?1:.5);
        if(!b.fixed)b[axis]+=delta*(a.fixed?1:.5);
        if(!a.fixed)constrain(a);
        if(!b.fixed)constrain(b);
      }
    }
    return changed;
  }
}

// Choose the shortest shallow bend that clears the nearby titles.
function routeEdges(nodes,edges,width,height){
  for(const e of edges){
    const {a,b}=e, dx=b.x-a.x,dy=b.y-a.y;
    const length=Math.hypot(dx,dy)||1;
    let best=Infinity;
    for(const offset of [5,-8,17,-20,31,-34,48,-51,66,-66]){
      if(Math.abs(offset)>Math.max(8,length*.28))break;
      const k=2*offset/length;
      let score=Math.abs(offset)/100;
      // Avoid bowing the curve out of the viewport near the rim.
      if(Math.abs((a.x+b.x)/2-dy*k)>width/2||Math.abs((a.y+b.y)/2+dx*k)>height/2)score+=2;
      for(const n of nodes){
        if(n===a||n===b)continue;
        // Project in label-sized units so long titles get enough clearance.
        const rx=n.w/2+5,ry=n.h/2+5;
        const u=((n.x-a.x)*dx/(rx*rx)+(n.y-a.y)*dy/(ry*ry))/(dx*dx/(rx*rx)+dy*dy/(ry*ry));
        if(u<=0||u>=1)continue;
        const arc=2*u*(1-u)*k;
        const x=a.x+u*dx-dy*arc,y=a.y+u*dy+dx*arc;
        if(Math.abs(x-n.x)<rx&&Math.abs(y-n.y)<ry)score++;
        if(score>=best)break;
      }
      if(score<best){best=score;e.bend=k}
      if(best<1)break;
    }
  }
}

// Keep geometry and playback per history entry. Only the key goes in the URL's
// history state, so browser Back can restore a view after a different one.
const graphViews=new Map();
let graphSerial=0;
const nextGraphKey=()=>performance.timeOrigin+'-'+(++graphSerial);
function mountGraph({measure=false}={}){
  const root=$('.fugue'), atlas=root.querySelector('.atlas'), world=root.querySelector('.world'), paths=root.querySelector('.paths');
  let graphKey=history.state?.graphKey;
  if(!measure&&!graphKey){
    if(history.state?.from==='prelude')root.classList.add('unveiling');
    graphKey=nextGraphKey();
    history.replaceState({...history.state,graphKey},'');
  }
  const rail=$('#themes'),toggle=$('.themes-toggle');
  const choices=[...rail.querySelectorAll('[data-theme]')];
  const structures=rail.querySelector('[data-structures]'),movement=$('.movement');
  let score=null,step=null;
  const saved=measure?null:graphViews.get(graphKey);
  let pinned=saved?.pinned??-1,second=saved?.second??-1;
  let showing='',corners=[];
  const events=new AbortController();
  const on=(elem,type,fn,opts={})=>elem.addEventListener(type,fn,{...opts,signal:events.signal});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const nodes=works.map((w,i)=>{
    const el=document.createElement('a');
    const fixed=w.id===heart;
    el.href='#'+w.id;
    el.className='node';
    if(largestTitles.has(w.id))el.classList.add('largest');
    else if(featuredTitles.has(w.id))el.classList.add('featured');
    else if(largeTitles.has(w.id))el.classList.add('large');
    // Both 象征 entries use the plain size, even though the 2019 text was typed.
    else if(w.id!==135 && (w.typed||w.parts?.some(part=>part.typed)))el.classList.add('typed');
    el.innerHTML='<span>'+escapeText(w.title)+'</span><small>'+w.date+'</small>';
    world.append(el);
    return {el,id:w.id,fixed,phase:i*2.39996%(2*Math.PI)};
  });
  const byId=new Map(nodes.map(n=>[n.id,n]));
  const source=pageId(routeId(history.state?.from||''));
  if(!measure&&byId.has(source)){
    root.classList.add('from-story');
    byId.get(source).el.classList.add('from');
    for(const id of neighbors.get(source))byId.get(id).el.classList.add('adjacent');
  }
  const edges=pageLinks.map(([a,b])=>{
    const line=document.createElementNS(paths.namespaceURI,'path');
    line.setAttribute('class','line');
    line.setAttribute('pathLength','1');
    if(a===source||b===source)line.classList.add('from');
    paths.append(line);
    return {a:byId.get(a),b:byId.get(b),line};
  });
  let W,H,fit,scale=1,x=0,y=0,clock=0,frame,last=0;
  let hover=null,paused=reduced.matches,shuffle=0;
  // Only layout and shuffle place titles. Hover and theme changes scale the
  // existing text in place, keeping its line breaks and the date below it.
  function placeTitles(){
    for(const n of nodes){
      n.width=n.el.offsetWidth;
      n.height=n.el.offsetHeight;
      n.half=n.el.firstElementChild.offsetHeight/2;
      n.dot=n.half+4-(n.el.lastElementChild.offsetHeight?6:0);
    }
    for(const n of nodes){
      n.el.style.transform='translate('+n.x+'px,'+n.y+'px) translate(-50%,-50%)';
      n.el.style.setProperty('--half',n.half+'px');
      n.el.style.setProperty('--dot',n.dot+'px');
    }
    paint();
    camera();
    showTheme();
  }
  function paint(){
    for(const e of edges){
      const {a,b}=e;
      const ay=a.y+(score?a.dot:0),by=b.y+(score?b.dot:0);
      const bend=e.bend+.022*Math.sin(clock/7100+a.phase+b.phase);
      const path='M'+a.x+' '+ay+' Q'+((a.x+b.x)/2-(by-ay)*bend)+' '+((ay+by)/2+(b.x-a.x)*bend)+' '+b.x+' '+by;
      e.line.setAttribute('d',path);
    }
  }
  function animate(now){
    if(!paused && !document.hidden && !pointers.size && now-last>33){
      if(score&&!score.manual){
        score.elapsed+=Math.min(200,now-last);
        const next=scoreStep();
        if(next!==step)drawScore(next);
      }
      clock+=Math.min(60,now-last);last=now;
      paint();
    }
    if(!paused)frame=requestAnimationFrame(animate);
  }
  function run(stop){
    paused=stop;
    root.classList.toggle('paused',paused);
    last=performance.now();
    const button=$('[data-tool=pause]');
    button.innerHTML=icon(paused?'M7 4L20 12 7 20Z':'M8 5V19M16 5V19');
    button.title=paused?t('继续流动','Resume'):t('暂停流动','Pause');
    button.setAttribute('aria-label',button.title);
    cancelAnimationFrame(frame);
    if(!paused)frame=requestAnimationFrame(animate);
  }
  function camera(){
    const clamp=(a,b)=>Math.max(-b,Math.min(b,a));
    x=clamp(x,Math.max(0,(W*scale-atlas.clientWidth)/2));
    y=clamp(y,Math.max(0,(H*scale-atlas.clientHeight)/2));
    world.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';
    root.classList.toggle('zoomed',scale>fit);
    if(hover)sizeHover(hover);
  }
  function zoom(next,cx=0,cy=0){
    highlight(null);
    next=Math.max(fit*.75,Math.min(2.6,next));
    x=cx+(x-cx)*next/scale;y=cy+(y-cy)*next/scale;scale=next;
    camera();
  }
  function layout(saved){
    highlight(null);
    const width=atlas.clientWidth,height=atlas.clientHeight;
    if(!width||!height)return;
    showTheme(-1);
    if(saved)({shuffle,paused,clock}=saved);
    if(saved && saved.width===width && saved.height===height){
      nodes.forEach((n,i)=>Object.assign(n,saved.points[i]));
      edges.forEach((e,i)=>e.bend=saved.bends[i]);
      ({W,H,x,y,fit,scale,corners}=saved);
      atlas.classList.toggle('compact',saved.compact);
      placeTitles();
      return;
    }
    const compact=width*height<570000;
    atlas.classList.toggle('compact',compact);
    // Reserve room for either language, so switching never moves a work.
    for(const n of nodes){
      const w=lookup.get(n.id);
      const title=document.createElement('span'),date=document.createElement('small');
      title.textContent=w.alternate;
      date.textContent=w.alternateDate??w.date;
      n.el.append(title,date);
    }
    for(const n of nodes){
      const [label,date,other]=n.el.children;
      n.w=n.el.offsetWidth+1;
      n.h=Math.max(label.offsetHeight,other.offsetHeight)+date.offsetHeight+(compact?3:6);
    }
    for(const n of nodes)n.el.replaceChildren(n.el.children[0],n.el.children[1]);
    const box=atlas.getBoundingClientRect();
    const header=$('.graph-head'),footer=$('.graph-foot');
    const topLeft=header.querySelector('[data-prelude]').getBoundingClientRect().right;
    const bottomLeft=footer.querySelector('.copyright').getBoundingClientRect().right;
    // On small screens the bar spans the full width. Treat its lower edge as
    // the boundary so the collision solver cannot push titles above the bar.
    const topInset=toggle.offsetWidth?Math.min(header.offsetHeight,height*.38):0;
    const reserved=[];
    for(const [bar,end,left] of [[header,-1,topLeft],[footer,1,bottomLeft]]){
      if(end===-1&&topInset)continue;
      const h=Math.min(bar.offsetHeight,height*.38);
      const right=bar.querySelector('.controls').getBoundingClientRect().left;
      if(left+8>box.left)reserved.push({w:left-box.left+8,h,side:-1,end});
      reserved.push({w:box.right-right+8,h,side:1,end});
    }
    const area=nodes.reduce((sum,n)=>sum+(n.w+7)*(n.h+6),0);
    const available=Math.max(width*height*.5,width*(height-topInset)-reserved.reduce((sum,r)=>sum+r.w*r.h,0));
    fit=Math.min(1,Math.sqrt(available*.72/area),width/300,height/200);
    // On dense screens retry with more space rather than accepting collisions.
    for(let attempt=0;;attempt++,fit*=.92){
      W=width/fit;H=height/fit;
      corners=reserved.map(r=>{
        const w=r.w/fit,h=r.h/fit;
        return {fixed:true,w,h,x:r.side*(W-w)/2,y:r.end*(H-h)/2};
      });
      if(arrange(nodes,edges,W,H,corners,shuffle,topInset/fit)||attempt>=12)break;
    }
    routeEdges(nodes,edges,W,H);
    x=y=0;scale=fit;
    placeTitles();
  }
  // Limit magnification at the nearest edge or highlighted neighbour.
  function fitTitles(matches){
    const ideal=(atlas.classList.contains('compact')?1.65:1.55)/fit;
    for(const n of matches){
      n.boost=Math.min(ideal,(W-2*Math.abs(n.x))/n.width,(H-2*Math.abs(n.y))/n.height);
      for(const other of matches){
        if(other===n)continue;
        const horizontal=2*Math.abs(n.x-other.x)/(n.width+other.width);
        const vertical=2*Math.abs(n.y-other.y)/(n.height+other.height);
        n.boost=Math.min(n.boost,Math.max(horizontal,vertical));
      }
      n.el.style.setProperty('--boost',Math.max(1,n.boost));
    }
  }
  function showTheme(index=pinned,compare=index===pinned?second:-1){
    if(score)return;
    for(const button of choices){
      const i=+button.dataset.theme;
      button.setAttribute('aria-pressed',String(i===pinned||(i>=0&&i===second)));
      button.classList.toggle('preview',i===index||(i>=0&&i===compare));
    }
    const key=index+':'+compare;
    if(key===showing)return;
    highlight(null);
    showing=key;
    const ids=pathsByTheme[index],other=pathsByTheme[compare];
    const common=other?new Set([...ids].filter(id=>other.has(id))):ids;
    const included=id=>ids?.has(id)||other?.has(id);
    root.classList.toggle('comparing',!!other);
    root.classList.toggle('themed',!!ids);
    for(const n of nodes){
      n.el.classList.toggle('match',!!common?.has(n.id));
      n.el.classList.toggle('partial',!!other&&included(n.id)&&!common.has(n.id));
    }
    for(const {a,b,line} of edges){
      const from=!!common?.has(a.id),to=!!common?.has(b.id);
      line.classList.toggle('match',other?from||to:from&&to);
    }
    if(common?.size)fitTitles(nodes.filter(n=>common.has(n.id)));
  }
  // Two seconds of the whole graph, three per theme, then four for the coda.
  function scoreStep(){
    const time=score.elapsed%(6000+themes.length*3000);
    return Math.min(themes.length,Math.floor((time-2000)/3000));
  }
  function drawScore(current){
    step=current;
    const manual=score.manual,final=!manual&&current===themes.length;
    const entered=manual?[...manual].map(i=>pathsByTheme[i]):pathsByTheme.slice(0,current+1);
    const label=manual?[...manual].map(i=>choices[i+1].textContent).join(' · ')
      :current>=0&&!final?choices[current+1].textContent:'';
    movement.textContent=label||'Structures';
    structures.title=manual?t('重新播放','Replay'):t('点选母题，自由叠加','Select themes to combine them');
    structures.classList.toggle('manual',!!manual);
    for(const button of choices){
      const i=+button.dataset.theme;
      button.setAttribute('aria-pressed',String(!!manual?.has(i)));
      button.classList.toggle('preview',!manual&&i>=0&&(final||i===current));
      button.classList.toggle('played',!manual&&i>=0&&i<current);
    }
    // Manual comparisons show only titles shared by every selected theme
    // and their direct links. Playback still accumulates earlier voices.
    const comparing=manual?.size>1;
    root.classList.toggle('comparing',comparing);
    for(const n of nodes){
      const hits=entered.filter(path=>path.has(n.id)).length;
      if(comparing){
        n.live=hits===manual.size;
        n.el.dataset.voice=n.live?'joint':'';
        continue;
      }
      n.live=manual||final?hits>0:!!pathsByTheme[current]?.has(n.id);
      n.heard=hits>0;
      const joint=n.live&&!manual&&(final?hits>=3:pathsByTheme[current-1]?.has(n.id));
      n.el.dataset.voice=joint?'joint':n.live?'live':hits?'echo':'';
    }
    for(const {a,b,line} of edges){
      if(comparing){
        line.dataset.voice=a.live||b.live?'live':'';
        continue;
      }
      const internal=manual||final?entered.some(path=>path.has(a.id)&&path.has(b.id)):a.live&&b.live;
      const bridge=a.heard&&b.heard&&(a.live||b.live);
      line.dataset.voice=internal?'live':bridge?'bridge':a.heard&&b.heard?'echo':'';
    }
  }
  function remember(){
    const snapshot={width:atlas.clientWidth,height:atlas.clientHeight,compact:atlas.classList.contains('compact'),
      W,H,x,y,fit,scale,paused,clock,shuffle,pinned,second,score,corners,points:nodes.map(({x,y})=>({x,y})),bends:edges.map(e=>e.bend)};
    graphViews.delete(graphKey);
    graphViews.set(graphKey,snapshot);
    if(graphViews.size>32)graphViews.delete(graphViews.keys().next().value);
  }
  function changeMode(hash){
    if(location.hash===hash)return;
    remember();
    graphKey=nextGraphKey();
    history.pushState({from:location.hash,graphKey},'',hash);
  }
  function startScore(saved){
    changeMode('#structures');
    pinned=second=-1;
    showTheme();
    score=saved??{elapsed:paused?2000:0,manual:null};
    root.classList.add('structures');
    paint();
    structures.setAttribute('aria-pressed','true');
    drawScore(scoreStep());
  }
  function stopScore(){
    if(!score)return;
    changeMode('#the-fugue');
    score=null;
    root.classList.remove('structures','comparing');
    paint();
    structures.setAttribute('aria-pressed','false');
    structures.classList.remove('manual');
    structures.removeAttribute('title');
    for(const button of choices)button.classList.remove('played');
    showTheme(-1);
  }
  function setOpen(open){
    rail.classList.toggle('open',open);
    toggle.setAttribute('aria-expanded',String(open));
  }
  function reset(){
    stopScore();
    pinned=second=-1;
    showTheme();
    if(shuffle){shuffle=0;layout()}
    else{scale=fit;x=y=0;camera()}
  }
  // A story measures the standard layout without installing graph controls,
  // starting animation or modifying the reader's history entry.
  if(measure){
    layout();
    return {
      points:new Map(nodes.map(({id,x,y})=>[id,{x,y}])),
      paths:edges.map(e=>e.line)
    };
  }
  on($('.full-index'),'click',reset);
  on(toggle,'click',()=>setOpen(!rail.classList.contains('open')));
  on(structures,'click',()=>{
    if(score&&!score.manual)stopScore();
    else startScore();
    if(rail.classList.contains('open')){
      setOpen(false);
      toggle.focus({preventScroll:true});
    }
  });
  on(document,'pointerdown',e=>{
    if(!rail.contains(e.target)&&!toggle.contains(e.target))setOpen(false);
  });
  function preview(id){
    if(id>=0&&pinned>=0&&id!==pinned)showTheme(pinned,id);
    else showTheme(id);
  }
  for(const button of choices){
    const id=+button.dataset.theme;
    on(button,'pointerenter',e=>{if(e.pointerType!=='touch')preview(id)});
    on(button,'pointerleave',e=>{
      if(!e.relatedTarget?.closest?.('[data-theme]'))showTheme();
    });
    on(button,'focus',()=>{if(button.matches(':focus-visible'))preview(id)});
    on(button,'blur',()=>showTheme());
    on(button,'click',()=>{
      if(id===-1)reset();
      else if(score){
        const layer=score.manual??=new Set();
        if(layer.has(id))layer.delete(id);
        else layer.add(id);
        drawScore(step);
      }
      else{
        if(id===pinned){pinned=second;second=-1}
        else if(pinned<0)pinned=id;
        else second=id===second?-1:id;
        showTheme();
      }
      if(rail.classList.contains('open')){
        setOpen(false);
        toggle.focus({preventScroll:true});
      }
    });
  }
  on(window,'keydown',e=>{
    if(e.key!=='Escape'||e.target.closest('.find')||$('dialog[open],#site.open'))return;
    if(rail.classList.contains('open')){
      setOpen(false);
      toggle.focus();
    }else if(score){
      if(history.state?.from==='#the-fugue')history.back();
      else stopScore();
    }
    else if(pinned!==-1||root.classList.contains('themed')){
      pinned=second=-1;
      showTheme();
    }else return;
    e.preventDefault();
  },{capture:true});
  function sizeHover(n){
    const width=(atlas.clientWidth-2*Math.abs(n.x*scale+x))/scale;
    const height=(atlas.clientHeight-2*Math.abs(n.y*scale+y))/scale;
    const boost=n.el.classList.contains('match')?n.boost:1;
    const ideal=Math.max(boost*1.12,1.45,1.45/scale);
    n.el.style.setProperty('--hover-size',Math.max(1,Math.min(ideal,width/n.width,height/n.height)));
  }
  function highlight(item){
    if(hover===item)return;
    hover=item;
    root.classList.toggle('highlight',!!item);
    const nearby=item&&!root.classList.contains('comparing')?neighbors.get(item.id):[];
    for(const n of nodes){
      n.el.classList.toggle('selected',n===item);
      n.el.classList.toggle('neighbor',nearby.includes(n.id));
    }
    for(const e of edges)e.line.classList.toggle('selected',item===e.a||item===e.b);
    if(item)sizeHover(item);
  }
  function target(el){
    const node=el.closest('.node');
    return node?byId.get(routeId(node.hash)):null;
  }
  const pointers=new Map();
  let dragged=false;
  on(atlas,'pointerdown',e=>{
    if(e.button)return;
    if(!pointers.size)dragged=false;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size>1)dragged=true;
  });
  on(window,'pointermove',e=>{
    const prev=pointers.get(e.pointerId);
    if(!prev)return;
    const dx=e.clientX-prev.x,dy=e.clientY-prev.y;
    if(!dragged && Math.hypot(dx,dy)<5)return;
    highlight(null);
    dragged=true;
    const other=[...pointers.values()].find(p=>p!==prev);
    if(other){
      const box=atlas.getBoundingClientRect();
      zoom(scale*Math.hypot(e.clientX-other.x,e.clientY-other.y)/Math.max(1,Math.hypot(prev.x-other.x,prev.y-other.y)),
        other.x-box.left-box.width/2,other.y-box.top-box.height/2);
    }else{x+=dx;y+=dy;camera()}
    prev.x=e.clientX;prev.y=e.clientY;
  });
  for(const type of ['pointerup','pointercancel'])on(window,type,e=>pointers.delete(e.pointerId));
  on(atlas,'wheel',e=>{
    e.preventDefault();
    const box=atlas.getBoundingClientRect();
    zoom(scale*Math.exp(-e.deltaY*.0018),e.clientX-box.left-box.width/2,e.clientY-box.top-box.height/2);
  },{passive:false});
  on(atlas,'click',e=>{
    if(dragged&&e.detail){e.preventDefault();e.stopPropagation();return}

  });
  on(atlas,'pointerover',e=>{if(e.pointerType!=='touch'&&!pointers.size)highlight(target(e.target))});
  on(atlas,'pointerleave',()=>highlight(null));
  on(atlas,'focusin',e=>{
    const n=target(e.target);
    if(!n?.id||!n.el.matches(':focus-visible'))return;
    const p=n.el.getBoundingClientRect(),b=atlas.getBoundingClientRect();
    if(p.left<b.left||p.right>b.right||p.top<b.top||p.bottom>b.bottom){x=-n.x*scale;y=-n.y*scale;camera()}
    highlight(n);
  });
  on(atlas,'focusout',()=>highlight(null));
  on(root,'click',e=>{
    const tool=e.target.closest('button')?.dataset.tool;
    if(!tool)return;
    if(tool==='pause')run(!paused);
    if(tool==='in'||tool==='out')zoom(scale*(tool==='in'?1.25:.8));
    if(tool==='reset')reset();
    if(tool==='shuffle'){shuffle=1+Math.random()*10000;layout()}
  });
  on(reduced,'change',()=>run(reduced.matches));

  layout(saved);
  if(location.hash==='#structures')startScore(saved?.score);
  run(paused);

  let size=atlas.clientWidth+'x'+atlas.clientHeight;
  const observer=new ResizeObserver(()=>{
    const next=atlas.clientWidth+'x'+atlas.clientHeight;
    if(next!==size){
      size=next;
      layout();
    }
  });
  observer.observe(atlas);
  return ()=>{
    remember();
    events.abort();observer.disconnect();cancelAnimationFrame(frame);
  };
}
