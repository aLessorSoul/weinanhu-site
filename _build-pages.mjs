// Only the local preview reads manuscripts. The public reader uses reviewed exports.
import {readFileSync,writeFileSync,copyFileSync,mkdirSync,existsSync,realpathSync,readdirSync,lstatSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import readingTitles from './writings/titles.js';

const load=path=>readFileSync(path,'utf8');
const plain=s=>s.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const pages=[
  {path:'index',href:'/',aliases:['Home','digital markets','quantitative marketing']},
  {path:'research/index',href:'/research/',aliases:['Research','研究项目','Work in progress']},
  {path:'cv/index',href:'/cv/',aliases:['CV','resume','简历']}
];

// Pin the catalog, per-language texts and displayed WebPs as a single edition.
// Never import or execute a script from the deployment branch.
function copyEdition(source,destination){
  const hash=createHash('sha256');
  const files=['catalog.js'];
  for(const [dir,pattern] of [
    ['entries',/^[a-z0-9-]+\.(zh|en)\.json$/],
    ['photos',/^[a-f0-9-]{36}\.webp$/]
  ]){
    const path=join(source,dir);
    assert(lstatSync(path).isDirectory());
    for(const name of readdirSync(path).sort()){
      assert(pattern.test(name),'Unexpected reader asset');
      files.push(dir+'/'+name);
    }
  }
  const data=files.map(name=>{
    const path=join(source,name);
    assert(lstatSync(path).isFile());
    const bytes=readFileSync(path);
    hash.update(name+'\0'+createHash('sha256').update(bytes).digest('hex')+'\n');
    return bytes;
  });
  assert.equal(hash.digest('hex'),'d01534884464053dd986a6be8ae40b1c876063ac48f75cb88532f3fd1056aaa7','Unreviewed reading edition');
  for(const dir of ['entries','photos'])mkdirSync(join(destination,dir));
  files.forEach((name,i)=>writeFileSync(join(destination,name),data[i]));
  return JSON.parse(data[0].toString().match(/^const collection = (.*);$/m)[1]);
}

export function buildPages(out,book,titles,edition){
  const preview=book!==undefined;
  assert(!(preview&&edition));
  if(preview)assert(out.startsWith('/tmp/')&&out.endsWith('/public'));
  else {
    assert(!existsSync(join(out,'writings/index.html')),'Use a separate directory for the public site');
    // Fail closed on old proofs, renamed archives and newly added reader assets.
    for(const [folder,allowed] of Object.entries({
      writings:['masthead.css','masthead.js'],assets:['avatar.jpg','favicon.svg']
    })){
      const path=join(out,folder);
      if(!existsSync(path))continue;
      assert(lstatSync(path).isDirectory(),'Unexpected output directory');
      for(const entry of readdirSync(path,{withFileTypes:true})){
        assert(entry.isFile()&&allowed.includes(entry.name),'Unexpected public asset in '+folder);
      }
    }
  }
  for(const name of ['assets','research','cv','writings'])mkdirSync(join(out,name),{recursive:true});
  const files=['styles.css','assets/avatar.jpg','assets/favicon.svg','writings/masthead.css','writings/masthead.js'];
  if(edition){
    book=copyEdition(edition,join(out,'writings'));
    titles=readingTitles;
    for(const name of ['book.css','reader.js','graph.css','graph.js','links.js','titles.js','grain.svg']){
      files.push('writings/'+name);
    }
  }
  if(book)files.push('writings/index.html');
  if(!preview)files.push('robots.txt','_headers');
  for(const file of files){
    const dest=join(out,file);
    if(!existsSync(dest)||realpathSync(dest)!==realpathSync(file))copyFileSync(file,dest);
  }
  const header=load('writings/index.html').match(/<header class="masthead fixed-top">[\s\S]*?<\/header>/)[0]
    .replace('aria-label="网站导航"','aria-label="Site menu"').replace('aria-label="网站"','aria-label="Website"')
    .replace(/data-other="([^"]+)"><span>([^<]+)<\/span>/g,'data-other="$2"><span>$1</span>')
    .replace('aria-label="站内搜索"','aria-label="Search site"')
    .replace('placeholder="搜索"','placeholder="Search"');
  const nav=book?header:header.replace(/^ *<a [^>]*data-entry=.*\n/gm,'');
  const projects=load('research/_projects.qmd');
  const index=[];
  for(const [,id,title,body] of projects.matchAll(/<article id="([\w-]+)">\s*<h3>(.*?)<\/h3>([\s\S]*?)<\/article>/g)){
    index.push({title:plain(title),href:'/research/#'+id,text:plain(body),section:'Project'});
  }
  assert(index.length>0,'Missing project descriptions');
  const overview=projects.split('</section>')[0].replace(/<\/h3>[\s\S]*?<\/article>/g,'</h3>\n  </article>')+'</section>';
  const details=projects.replace(/<h3><a [^>]+>(.*?)<\/a><\/h3>/g,'<h3>$1</h3>');
  const cv=details.replace(/\s*<p>[\s\S]*?<\/p>/g,'')
    .replace(/(<article id="([\w-]+)">\s*<h3>)(.*?)<\/h3>/g,'$1<a href="/research/#$2">$3</a></h3>');
  const fragments={'/':overview,'/research/':details,'/cv/':cv};
  for(const {path,href,aliases} of pages){
    const page=load(path+'.qmd');
    const title=page.match(/^pagetitle: "(.+)"$/m)[1];
    const body=page.split('\n---\n')[1].trim();
    const include=/{{< include (?:\.\.\/)?(?:research\/)?_projects.qmd >}}/;
    assert(include.test(body),'Missing projects in '+path);
    index.push({title,href,text:plain(body.replace(include,'')),aliases,section:href==='/'?'Home':href==='/cv/'?'CV':'Projects'});
    const content=body.replace(include,()=>fragments[href]);
    const metadata=preview?'<meta name="robots" content="noindex,nofollow,nosnippet,noimageindex">':
      '<link rel="canonical" href="https://weinan.hu'+href+'">';
    const description=href==='/'?plain(body.match(/<p>(.*?)<\/p>/)[1]):title+' · Weinan Hu';
    writeFileSync(join(out,path+'.html'),`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  ${metadata}
  <meta name="description" content="${description.replaceAll('"','&quot;')}">
  <title>${title}${href==='/'?'':' · Weinan Hu'}</title>
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/styles.css">
  <link rel="stylesheet" href="/writings/masthead.css">
  <script src="/writings/masthead.js"></script>
</head>
<body class="professional">
  ${nav}
  <main>${content}</main>
  <footer>© Weinan Hu. All rights reserved.</footer>
</body>
</html>\n`);
  }
  for(const [old,anchor] of [['voice-emotion','#voice-emotion'],['advertising-and-misinformation','#online-news'],['match-value','']]){
    const target='/research/'+anchor;
    writeFileSync(join(out,'research',old+'.html'),`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${target}"><title>Projects · Weinan Hu</title><a href="${target}">Projects</a></html>\n`);
  }
  if(book){
    index.push(
      {title:'the Fuge',aliases:['Fiction','stories'],href:'/writings/?lang=en#the-fuge',section:'Fiction'},
      {title:'我胡写的故事们',aliases:['小说','故事'],href:'/writings/?lang=zh#the-fuge',section:'小说'},
      ...fictionIndex(book,titles)
    );
  }
  if(preview){
    writeFileSync(join(out,'robots.txt'),'User-agent: *\nDisallow: /\n');
  }else{
    // Prevent Pages from serving the home page for missing reader resources.
    writeFileSync(join(out,'404.html'),'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page not found · Weinan Hu</title><link rel="stylesheet" href="/styles.css"><main><h1>Page not found</h1><a href="/">Weinan Hu · Home</a></main></html>\n');
    const urls=pages.map(({href})=>'<url><loc>https://weinan.hu'+href+'</loc></url>');
    writeFileSync(join(out,'sitemap.xml'),'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.join('')+'</urlset>\n');
  }
  writeFileSync(join(out,'search.json'),JSON.stringify(index)+'\n');
}
function fictionIndex(book,titles){
  const fiction=[];
  const grouped=new Set(titles.groups.flatMap(g=>g.ids));
  for(const {id,date,title,enTitle} of book){
    if(grouped.has(id))continue;
    const aliases=[title,enTitle];
    const [zh,en]=titles.readingTitles.get(id)||aliases;
    fiction.push({id,date,zh,title:en,aliases:aliases.filter(s=>s!==zh&&s!==en)});
  }
  for(const {id,zh,en,ids,sections} of titles.groups){
    const parts=ids.map(part=>book.find(w=>w.id===part));
    if(sections){
      for(const part of parts){
        const [name,title]=titles.readingTitles.get(part.id);
        const aliases=[part.title,part.enTitle,String(part.id)];
        if(part.id===id)aliases.push(zh,en);
        fiction.push({id:part.id,zh:part.id===id?name:zh+'·'+name,
          title:part.id===id?title:en+' · '+title,date:part.date,aliases});
      }
      continue;
    }
    const aliases=parts.flatMap(w=>{
      const numbered=titles.readingTitles.get(w.id)||[];
      return [w.title,w.enTitle,...numbered.filter(s=>s.startsWith(zh+'·')||s.startsWith(en+' '))];
    });
    fiction.push({id,zh,title:en,date:titles.groupDate(parts),aliases:[...new Set(aliases)]});
  }
  return fiction;
}

if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  buildPages(resolve(process.argv[2]||process.env.QUARTO_PROJECT_OUTPUT_DIR||'_site'),undefined,undefined,process.argv[3]);
}
