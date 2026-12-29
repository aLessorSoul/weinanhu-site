// The layout is shared by both languages. Only links.js defines relationships.
const heart = 137;
const largestTitles=new Set([137,123]); // 眠、一根细线
const largeTitles=new Set([211,213,209,212,219]); // 疼、绳索、快、空旷的城市、背影
// Default positions by work ID, relative to the centre of a 1440 × 854 canvas.
const composition={
  2:[560,-183], 3:[399,-204], 4:[385,-248], 5:[241,214], 6:[262,170],
  7:[290,-24], 8:[328,215], 9:[190,-24], 10:[-287,-223], 11:[355,64],
  12:[436,215], 13:[168,216], 14:[108,84], 15:[486,157], 16:[-33,368],
  17:[89,4], 18:[47,49], 19:[95,-33], 20:[28,-381], 21:[-338,-122],
  22:[154,-381], 23:[217,-290], 24:[622,-48], 25:[148,-158], 26:[132,43],
  27:[395,326], 28:[-12,68], 29:[322,334], 30:[560,-102], 31:[590,123],
  32:[71,128], 33:[-318,-173], 34:[216,21], 35:[-239,-148], 36:[-45,199],
  38:[235,-333], 39:[158,-200], 40:[416,-111], 41:[-193,-237], 43:[-381,45],
  44:[-308,47], 45:[-331,0], 46:[65,172], 47:[618,8], 48:[504,81],
  49:[527,25], 51:[329,-67], 52:[-171,-48], 53:[-1,112], 54:[-34,-201],
  55:[257,-377], 57:[370,-336], 58:[-190,-193], 59:[72,-245], 60:[115,-337],
  61:[503,-23], 62:[-285,-50], 63:[522,-239], 64:[463,-292], 65:[220,-113],
  66:[249,66], 67:[270,-185], 68:[21,-157], 69:[-102,-13], 70:[-169,-3],
  72:[-8,155], 73:[63,216], 74:[136,-114], 76:[-473,68], 77:[108,-292],
  79:[208,127], 80:[-150,367], 81:[-323,248], 82:[-290,295], 83:[135,374],
  84:[-207,315], 85:[237,315], 86:[237,365], 87:[5,293], 88:[538,203],
  89:[-585,60], 90:[613,69], 91:[464,291], 92:[-80,-112], 93:[-485,203],
  94:[153,173], 95:[-108,275], 96:[-213,-101], 97:[-529,117], 98:[-459,129],
  99:[-247,52], 100:[-39,245], 101:[-283,97], 103:[270,-243], 105:[-256,201],
  106:[-120,-365], 107:[-145,232], 108:[107,-71], 109:[-176,43], 110:[-226,250],
  111:[311,-126], 112:[-263,366], 113:[-500,265], 114:[-96,320], 115:[-583,-86],
  116:[-464,-288], 118:[42,-114], 121:[148,313], 122:[-235,0],
  123:[-535,-9], 124:[-273,151], 125:[168,84], 126:[-404,149], 127:[20,-54],
  128:[322,117], 130:[-290,-289], 131:[-432,-7], 133:[-341,-344], 135:[439,104],
  136:[-85,43], 137:[0,0], 139:[-92,-157], 140:[66,-201], 141:[-338,342],
  142:[544,252], 143:[341,-292], 145:[128,128], 146:[-120,137], 147:[-145,184],
  148:[353,267], 149:[102,260], 150:[437,42], 203:[50,383],
  204:[202,-68], 205:[284,20], 206:[54,337], 207:[-212,109], 208:[-408,-103],
  209:[223,263], 210:[371,170], 211:[-402,212], 212:[415,-158], 213:[-411,-170],
  214:[-340,154], 215:[396,-9], 216:[10,-327], 217:[-416,-228], 218:[167,-245],
  219:[-63,-256], 220:[-111,90], 221:[-58,35], 302:[-237,-372], 342:[-136,-312], 347:[-576,-197],
  352:[-372,93], 380:[-462,-58], destruction:[439,-67],
};
function graphName(){return t('我胡写的故事们','the Fugue')}
const groupOf=new Map(groups.flatMap(g=>g.ids.map(id=>[id,g.id])));
const pageId=id=>groupOf.get(id)??id;
const pathsByTheme=themes.map(([,,ids])=>new Set(ids.map(pageId)));
const neighbors=new Map(collection.map(w=>[pageId(w.id),[]]));
const pageLinks=[];
for(const pair of connections){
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
let previousGraph,graphSerial=0;
const nextGraphKey=()=>performance.timeOrigin+'-'+(++graphSerial);
function mountGraph(returning){
  const root=$('.fugue'), atlas=$('.atlas'), world=$('.world'), paths=$('.paths');
  let graphKey=history.state?.graphKey;
  if(!root.inert&&!graphKey){
    graphKey=nextGraphKey();
    history.replaceState({...history.state,graphKey},'');
  }
  if(!root.inert&&previousGraph?.veiled&&location.hash==='#the-fugue'){
    root.classList.add('unveiling');
    returning=true;
  }
  const rail=$('#themes'),toggle=$('.themes-toggle');
  const choices=[...rail.querySelectorAll('[data-theme]')];
  const structures=rail.querySelector('[data-structures]'),movement=$('.movement');
  let score=null,step=null;
  const saved=graphViews.get(graphKey)??(returning&&!root.inert?previousGraph:null);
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
    else if(largeTitles.has(w.id))el.classList.add('large');
    else if(w.typed||w.parts?.some(part=>part.typed))el.classList.add('typed');
    el.innerHTML='<span>'+escapeText(w.title)+'</span><small>'+w.date+'</small>';
    world.append(el);
    return {el,id:w.id,fixed,phase:i*2.39996%(2*Math.PI)};
  });
  const byId=new Map(nodes.map(n=>[n.id,n]));
  // The text above the graph can light one title without triggering graph hover.
  for(const a of document.querySelectorAll('.passages a')){
    const node=byId.get(routeId(a.hash)).el;
    const light=()=>node.classList.toggle('lit',a.matches(':hover,:focus-visible'));
    for(const event of ['pointerenter','pointerleave','focus','blur'])on(a,event,light);
  }
  const edges=pageLinks.map(([a,b])=>{
    const line=document.createElementNS(paths.namespaceURI,'path');
    line.setAttribute('class','line');
    line.setAttribute('pathLength','1');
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
    // Reserve the toolbar rows even while hidden behind the quotations.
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
    previousGraph={veiled:root.inert,width:atlas.clientWidth,height:atlas.clientHeight,compact:atlas.classList.contains('compact'),
      W,H,x,y,fit,scale,paused,clock,shuffle,pinned,second,score,corners,points:nodes.map(({x,y})=>({x,y})),bends:edges.map(e=>e.bend)};
    if(!graphKey)return;
    graphViews.delete(graphKey);
    graphViews.set(graphKey,previousGraph);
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
    if(root.inert||e.key!=='Escape'||e.target.closest('.find')||$('dialog[open],#site.open'))return;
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
