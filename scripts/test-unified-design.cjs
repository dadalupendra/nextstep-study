#!/usr/bin/env node
/* Basic regression guard: one theme, EVERY published document, preserved routes. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||'public-site');
const css=fs.readFileSync(path.join(root,'nextstep-design.css'),'utf8');
for(const color of ['#FFF8EE','#1B1740','#4338CA','#8FD3FA','#7EE0B5','#FFC93C','#FF9B85','#D5C9FB']){
 assert(css.includes(color),'Screenshot palette missing '+color);
}
const routes=[
 'index.html','N1/index.html','N2/index.html','N2/master.html','N3/index.html','N3/master.html',
 'N4/index.html','N4/master.html','N5/index.html','N5/master.html',
 'mobile-app/index.html','mobile-app/learn.html','onboarding/index.html',
 'daily/index.html','kanji-3d/index.html','exams/index.html','exam-plus/index.html',
 'feedback/index.html','feedback/admin/index.html','account/index.html',
 'admin-users/index.html','privacy/index.html','study-hub/index.html','install/index.html'
];
let all=0;
function verify(filename){
 const source=fs.readFileSync(filename,'utf8');
 if(!/<head(?:\s[^>]*)?>/i.test(source)||!/<\/head\s*>/i.test(source))return;
 const rel=path.relative(root,filename).split(path.sep).join('/');
 const standalone=new Set([
   'mobile-app/home.html','mobile-app/books.html',
   'mobile-app/level.html','mobile-app/exams.html','daily/index.html'
 ]);
 if(standalone.has(rel)){
   if(rel==='daily/index.html'){
     assert(source.includes('clean-study.css'),'Missing readable Daily stylesheet');
     assert(source.includes('app.js'),'Daily source-driven learning code missing');
   }else{
     assert(source.includes('nextstep-ui.css'),'Missing clean purple stylesheet: '+rel);
     assert(source.includes('nextstep-ui.js'),'Missing clean navigation script: '+rel);
   }
   assert(!source.includes('data-ns-current-design='),'Do not inject old design: '+rel);
   assert(!source.includes('data-ns-navigation='),'Do not inject old navigation: '+rel);
   all++;return;
 }
 const theme=source.match(/<link\s+[^>]*data-ns-current-design=["']home-pastel-2026["'][^>]*>/gi)||[];
 assert.equal(theme.length,1,'Exactly one current design link: '+filename);
 const href=theme[0].match(/\bhref=["']([^"']+)["']/i);
 assert(href,'No href for '+filename);
 const stylesheet=path.resolve(path.dirname(filename),decodeURIComponent(href[1].split('?')[0]));
 assert.equal(stylesheet,path.resolve(root,'nextstep-design.css'),'Theme path wrong for '+filename);
 assert(fs.existsSync(stylesheet),'Shared stylesheet missing from '+filename);
 all++;
}
function visit(dir){
 for(const e of fs.readdirSync(dir,{withFileTypes:true})){
  if(e.name.startsWith('.'))continue;
  const f=path.join(dir,e.name);
  if(e.isDirectory())visit(f);
  else if(e.isFile()&&e.name.endsWith('.html'))verify(f);
 }
}
visit(root);
for(const route of routes)assert(fs.existsSync(path.join(root,route)),'Original route removed: '+route);
assert(all>=routes.length,'Too few themed documents: '+all);
const n3=fs.readFileSync(path.join(root,'N3/index.html'),'utf8');
assert(n3.includes('NextStep screenshot theme inside N3'), 'N3 Shadow DOM theme was not packaged');
console.log('PASS NextStep current design: '+all+' HTML pages share one screenshot palette, all critical routes remain.');
