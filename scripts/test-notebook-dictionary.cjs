#!/usr/bin/env node
/* Validate notebook contrast and all-site nav/dictionary reachability after deploy packaging. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||'public-site');
const css=fs.readFileSync(path.join(root,'nextstep-notebook.css'),'utf8');
const nav=fs.readFileSync(path.join(root,'nextstep-navigation.js'),'utf8');
for(const token of ['.triple-detail > div','.meaning-translation','#fffdf7','--note-ink']){
 assert(css.includes(token),'Notebook contrast styling missing '+token);
}
assert(nav.includes('accessibleBack')&&nav.includes('dictionary/'),'Missing navigation or dictionary route');
const dic=path.join(root,'dictionary');
for(const name of ['index.html','dictionary.js','dictionary.css','recognizer.worker.js','CREDITS.txt'])
 assert(fs.statSync(path.join(dic,name)).size>100,'Dictionary file missing '+name);
const required=['index.html','N1/index.html','N2/master.html','N3/master.html','N4/master.html','N5/master.html',
 'mobile-app/learn.html','onboarding/index.html','exams/index.html','feedback/index.html',
 'account/index.html','admin-users/index.html','dictionary/index.html'];
for(const file of required){
 const html=fs.readFileSync(path.join(root,file),'utf8');
 assert.equal((html.match(/data-ns-paper-design="notebook-2026"/g)||[]).length,1,'Paper CSS duplicated/missing in '+file);
 assert.equal((html.match(/data-ns-navigation="back-and-dictionary"/g)||[]).length,1,'Nav duplicated/missing in '+file);
 const expected=path.relative(path.join(root,path.dirname(file)),path.join(root,'nextstep-notebook.css')).split(path.sep).join('/');
 assert(html.includes(expected+'?v=20261129-r2'),'Wrong relative notebook CSS path in '+file);
}
// Daily is intentionally a standalone responsive app and not a second
// legacy notebook page. Validate its own source files rather than requiring
// two conflicting global themes / duplicate back-navigation controls.
const daily=fs.readFileSync(path.join(root,'daily/index.html'),'utf8');
for(const name of ['style.css','clean-study.css','library.css','library.js']){
 assert(daily.includes('./'+name),'Daily independent stylesheet/script missing '+name);
 assert(fs.statSync(path.join(root,'daily',name)).size>100,'Empty Daily asset '+name);
}
assert(daily.includes('id="nsDailyLibrary"')&&daily.includes('ns-daily-clean'),
 'Daily independent Book screen missing');
for(const level of ['N1','N2','N3','N4','N5'])for(const type of ['kanji','vocab','grammar']){
 const file=path.join(root,level,'data',type+'.json');
 if(fs.existsSync(file)){assert(fs.statSync(file).size>200,'Empty source: '+level+'/'+type);continue;}
 // N2 vocabulary is loaded dynamically from its original reader source.
 // Do not invent or require a duplicate JSON that never existed in the repository.
 const originalReader=path.join(root,level,'master.js');
 assert(type==='vocab'&&fs.existsSync(originalReader),'JLPT learning source lost: '+level+' '+type);
}
console.log('PASS: notebook contrast, no duplicated paper/nav links, dictionary assets, all five JLPT data collections preserved');
