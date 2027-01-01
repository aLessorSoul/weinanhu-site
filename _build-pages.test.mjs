import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {buildPages} from './_build-pages.mjs';
import titles from './writings/titles.js';
import links from './writings/links.js';

test('academic-only builds and private previews keep separate navigation and search',t=>{
  const dir=mkdtempSync('/tmp/weinan-test-');
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const site=join(dir,'site'),preview=join(dir,'public');
  const read=(root,path)=>readFileSync(join(root,path),'utf8');
  // No manuscripts, photographs or application documents are needed in CI.
  const titles={
    groups:[{id:1,ids:[1,2],sections:true,zh:'合集',en:'Collection'}],
    titleFor:({id})=>id===1?{zh:'新名',en:'New name'}:{zh:'二',en:'II'}
  };
  const book=[1,2,3].map(id=>({id,date:'2018',title:'旧名'+id,enTitle:'Test '+id}));
  buildPages(site);
  buildPages(preview,book,titles);
  assert.throws(()=>buildPages(preview),/separate directory/);
  assert.deepEqual(readdirSync(join(site,'writings')).sort(),['masthead.css','masthead.js']);
  assert.deepEqual(readdirSync(join(site,'assets')).sort(),['avatar.jpg','favicon.svg']);
  const headers=read(site,'_headers');
  for(const policy of ["default-src 'none'", "script-src 'self'", "frame-ancestors 'none'", "base-uri 'none'", "form-action 'none'", 'X-Content-Type-Options: nosniff']){
    assert.ok(headers.includes(policy),policy);
  }
  assert.doesNotMatch(headers,/unsafe-inline|unsafe-eval/);
  assert.ok(!readdirSync(preview).includes('_headers'));
  assert.match(read(preview,'robots.txt'),/Disallow: \/\n/);
  const reader=read(preview,'writings/index.html');
  assert.match(reader,/noindex,nofollow,nosnippet,noimageindex/);
  assert.doesNotMatch(reader,/src="(?:texts|photos)\.js"/);
  assert.match(read(site,'404.html'),/noindex/);
  assert.doesNotMatch(read(site,'sitemap.xml'),/writings|photos|avatar|search\.json/);
  assert.ok(!readdirSync(preview).includes('sitemap.xml'));
  const projects=read(site,'research/index.html');
  for(const file of ['index.html','research/index.html','cv/index.html']){
    const pub=read(site,file),priv=read(preview,file);
    assert.equal(pub.match(/<main>[\s\S]+<\/main>/)[0],priv.match(/<main>[\s\S]+<\/main>/)[0]);
    assert.doesNotMatch(pub,/noindex|data-entry|{{<|undefined/);
    assert.doesNotMatch(pub,/<script(?! src="\/)|<style\b|\s(?:on\w+|style)=/i);
    assert.match(pub,/rel="canonical"/);
    assert.match(priv,/noindex,nofollow/);
    assert.match(priv,/data-entry="zh"/);
    for(const [,anchor] of pub.matchAll(/href="\/research\/#([\w-]+)"/g)){
      assert.ok(projects.includes('id="'+anchor+'"'));
    }
  }
  assert.match(read(site,'index.html'),/href="\/cv\/"/);
  assert.doesNotMatch(read(site,'index.html'),/class="authors"|class="projects past"/);
  assert.match(read(site,'cv/index.html'),/class="authors"/);
  const index=JSON.parse(read(site,'search.json'));
  assert.ok(index.every(item=>item.href&&!item.href.includes('/writings/')));
  assert.ok(index.some(item=>item.href==='/research/#ownership'&&item.text.includes('Steam')));
  const entries=JSON.parse(read(preview,'search.json'));
  assert.ok(entries.some(item=>item.href==='/writings/?lang=en'&&item.title==='the Fugue'));
  assert.ok(entries.some(item=>item.href==='/writings/?lang=en#the-fugue'&&item.title==='Full map'));
  assert.equal((reader.match(/class="bar reading-nav"/g)||[]).length,1);
  assert.equal(entries.find(item=>item.id===1).zh,'新名');
  assert.ok(entries.find(item=>item.id===1).aliases.includes('旧名1'));
  for(const lang of ['en','zh']){
    const href='/writings/?lang='+lang;
    assert.ok(entries.some(item=>item.href===href));
    for(const file of ['writings/index.html','index.html','research/index.html','cv/index.html']){
      assert.ok(read(preview,file).includes('href="'+href+'" data-entry="'+lang+'"'),file);
    }
  }
});

test('the published reader keeps academic indexing and loads the approved edition only',
  {skip:!process.env.PUBLISHED_READER},t=>{
  const dir=mkdtempSync('/tmp/weinan-edition-');
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  buildPages(dir,undefined,undefined,process.env.PUBLISHED_READER);
  const read=name=>readFileSync(join(dir,name),'utf8');
  for(const name of ['index.html','cv/index.html','research/index.html']){
    assert.match(read(name),/data-entry="zh"/);
    assert.doesNotMatch(read(name),/noindex/);
  }
  assert.match(read('writings/index.html'),/noindex,nofollow,nosnippet,noimageindex/);
  assert.doesNotMatch(read('sitemap.xml'),/writings|photos/);
  const stories=new Map(JSON.parse(read('search.json')).map(row=>[row.id,row]));
  const catalog=read('writings/catalog.js');
  assert.doesNotMatch(catalog,/"(?:lines|enLines)":/);
  const collection=JSON.parse(catalog.match(/^const collection = (.*);$/m)[1]);
  const edges=links.editionLinks(new Set(collection.map(w=>w.id)));
  const groups=new Map(titles.groups.flatMap(g=>g.ids.map(id=>[id,g.id])));
  const neighbors=new Map(collection.map(({id})=>[groups.get(id)??id,new Set()]));
  for(const edge of edges){
    const [a,b]=edge.map(id=>groups.get(id)??id);
    if(a===b)continue;
    neighbors.get(a).add(String(b));
    neighbors.get(b).add(String(a));
  }
  assert.equal(neighbors.size,163);
  assert.equal([...neighbors.values()].reduce((sum,set)=>sum+set.size,0)/2,208);
  assert.ok(neighbors.get(146).has('221'));
  assert.deepEqual(neighbors.get(405),new Set(['85','135','215']));
  assert.ok(links.themes.find(([name])=>name==='快')[2].includes(405));
  assert.ok(neighbors.get(136).has('137'));
  assert.ok(!neighbors.get(403).has('130'));
  assert.deepEqual(titles.prelude.map(p=>p.id),[137,212,221]);
  const phrases=new Map([[137,'对，我在跑着。'],[212,'更有迹可循。'],[221,'将剑插在面前的地上，']]);
  const endings=new Map([[137,'我得赶着去······'],[212,'旷野里'],[221,'公主的骑士']]);
  for(const p of [...titles.prelude,...titles.relatedPassages]){
    if(p.from)assert.ok(neighbors.get(p.from).has(String(p.id)));
    for(const lang of ['en','zh']){
      const {parts}=JSON.parse(read('writings/entries/'+p.id+'.'+lang+'.json'));
      const [paragraph,start,end]=p[lang];
      const excerpt=parts[p.id][paragraph].slice(start,end);
      assert.equal(excerpt.length,end-start);
      if(p.from)assert.match(excerpt,lang==='zh'?/。$/:/\.$/);
      else{
        assert.deepEqual([paragraph,start],[0,0]);
        if(lang==='zh'){
          const [start,end,tail]=p.keepZh;
          assert.equal(excerpt.slice(start,end),phrases.get(p.id));
          assert.equal(excerpt.slice(tail),endings.get(p.id));
        }
        assert.doesNotMatch(excerpt,/[。. ]$/);
        if(p.id===137&&lang==='zh')assert.match(excerpt,/我得赶着去·{6}$/);
        else assert.equal(parts[p.id][paragraph][end],lang==='zh'?'。':'.');
      }
    }
  }
  assert.equal(stories.get(19).zh,'怪兽(12.9)');
  assert.equal(stories.get(221).zh,'小寓言');
  assert.equal(stories.get(221).title,'A Little Fable');
  for(const name of ['怪兽','The Monster','怪兽(17.2)','The Monster (17.2)']){
    assert.ok(stories.get(221).aliases.includes(name));
  }
  assert.equal(stories.get(402).zh,'波');
  assert.equal(stories.get(403).zh,'背影(20.5.9)');
  assert.equal(stories.get(219).zh,'背影(20.5.25)');
  assert.equal(stories.get(404).zh,'怪兽(21.11)');
  assert.equal(stories.get(149).zh,'快(20.2.8)');
  for(const lang of ['zh','en']){
    const entry=id=>JSON.parse(read('writings/entries/'+id+'.'+lang+'.json'));
    // The pinned export of photograph 014 is shared by both editions of 眠.
    assert.equal(entry(137).photo.url,'5efc8d3a-6e00-45e4-bebc-7371f3310d17.webp');
    assert.deepEqual(entry(137).photo.frame,[68,43]);
    for(const [from,expected] of neighbors){
      const {snippets}=entry(from);
      const targets=new Set(Object.keys(snippets).filter(id=>snippets[id]));
      for(const p of titles.relatedPassages)if(p.from===from)targets.add(String(p.id));
      assert.deepEqual(targets,expected,'Related excerpts for '+lang+' '+from);
    }
    const portrait=entry(146).parts[146];
    assert.equal(portrait.length,20);
    assert.equal(portrait.at(-1),'12.31 reversion');
    assert.match(portrait[13],lang==='zh'?/惊吓了一栋楼/:/Gave a whole building/);
    assert.equal(portrait.at(-4),lang==='zh'?'那一瞬间他跃下。我却没有。':'That instant he jumped. But I didn’t.');
    const monster=entry(221);
    assert.equal(monster.parts[221].length,3);
    assert.ok(monster.snippets[19]&&entry(19).snippets[221]);
  }
  assert.equal(stories.get(352).zh,'存在');
  assert.equal(stories.get(48).zh,'象征(14.3)');
  assert.equal(stories.get(48).title,'Symbol (14.3)');
  assert.equal(stories.get(135).zh,'象征(19.5)');
  assert.equal(stories.get(135).title,'Symbol (19.5)');
  assert.equal(stories.get(209).zh,'快(25.9)');
  assert.equal(stories.get(209).title,'The Hurry (25.9)');
  assert.ok(stories.get(209).aliases.includes('快·六'));
  assert.deepEqual([85,86].map(id=>stories.get(id).zh),['快(15.6.1)','快(15.6.10)']);
  assert.equal(stories.get(32).zh,'细节(14年初)');
  assert.equal(stories.get(342).zh,'背影(≈18.7)');
  assert.equal(stories.get(7).zh,'时间与谜题(12.5)');
  assert.ok(stories.get(54).aliases.includes('说故事的人(14.5)'));
  const entries=readdirSync(join(dir,'writings/entries'));
  const photos=new Set([JSON.parse(catalog.match(/^const graphPhoto = (.*);$/m)[1]).url]);
  const ids=new Set();
  for(const name of entries){
    const text=read('writings/entries/'+name);
    assert.doesNotMatch(text,/待核/);
    const {parts,photo}=JSON.parse(text);
    for(const id of Object.keys(parts))ids.add(id);
    if(/^407\./.test(name))assert.equal(photo.url,null);
    else photos.add(photo.url);
  }
  assert.equal(ids.size,169);
  assert.deepEqual(ids,new Set(collection.map(w=>String(w.id))));
  assert.ok(!ids.has('201')&&!ids.has('71'));
  assert.equal(entries.length,326);
  assert.deepEqual(new Set(readdirSync(join(dir,'writings/photos'))),photos);
});

test('crawlers can read academic pages and the reader noindex, without fetching content',t=>{
  const out=mkdtempSync('/tmp/weinan-policy-');
  t.after(()=>rmSync(out,{recursive:true,force:true}));
  buildPages(out);
  const headers=readFileSync(join(out,'_headers'),'utf8').trim().split(/\n\n+/);
  const robots=readFileSync(join(out,'robots.txt'),'utf8');
  const general=robots.split('User-agent: *\n')[1];
  assert.match(general,/^Allow: \/$/m);
  for(const name of ['GPTBot','ClaudeBot','Google-Extended','CCBot','Bytespider']){
    assert.ok(robots.includes('User-agent: '+name+'\nDisallow: /\n'));
  }
  const denied=[...general.matchAll(/^Disallow: (.+)$/gm)].map(m=>m[1]);
  function policy(path){
    return headers.filter(block=>{
      const rule=block.split('\n')[0];
      return rule.endsWith('*')?path.startsWith(rule.slice(0,-1)):path===rule;
    }).join('\n');
  }
  for(const path of ['/','/research/','/cv/','/writings/','/writings/masthead.js','/writings/masthead.css']){
    assert.ok(!denied.some(prefix=>path.startsWith(prefix)),path);
    if(!path.startsWith('/writings/'))assert.doesNotMatch(policy(path),/noindex/);
  }
  assert.match(policy('/writings/'),/noindex, nofollow, nosnippet, noimageindex/);
  for(const path of ['/writings/entries/example.zh.json','/writings/catalog.js','/writings/photos/example.webp','/assets/avatar.jpg','/search.json']){
    assert.ok(denied.some(prefix=>path.startsWith(prefix)),path);
    assert.match(policy(path),/X-Robots-Tag: noindex/);
    assert.match(policy(path),/Cross-Origin-Resource-Policy: same-origin/);
    assert.match(policy(path),/Cache-Control: private, no-store/);
  }
  for(const path of ['writings/proof.png','writings/catalog.js','assets/old-photo.jpg']){
    writeFileSync(join(out,path),'unexpected');
    assert.throws(()=>buildPages(out),/Unexpected public asset/);
    rmSync(join(out,path));
  }
});
