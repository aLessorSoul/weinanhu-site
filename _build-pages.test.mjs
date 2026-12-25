import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,readdirSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {buildPages} from './_build-pages.mjs';

test('public and private editions share professional content but keep separate navigation and search',t=>{
  const dir=mkdtempSync('/tmp/weinan-test-');
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const site=join(dir,'site'),preview=join(dir,'public');
  const read=(root,path)=>readFileSync(join(root,path),'utf8');
  // No manuscripts, photographs or application documents are needed in CI.
  const titles={
    groups:[{id:1,ids:[1,2],sections:true,zh:'合集',en:'Collection'}],
    readingTitles:new Map([[1,['新名','New name']],[2,['二','II']]])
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
  assert.equal(entries.find(item=>item.id===1).zh,'新名');
  assert.ok(entries.find(item=>item.id===1).aliases.includes('旧名1'));
  for(const lang of ['en','zh'])assert.ok(entries.some(item=>item.href==='/writings/?lang='+lang+'#the-fuge'));
});
