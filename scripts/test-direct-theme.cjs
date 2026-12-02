#!/usr/bin/env node
'use strict';
/* Guard direct-source GitHub Pages mode: source HTML must load new design.
 * Giant N3–N5 original books are enhanced by the build-time publisher.
 */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||'.');
const pages=['index.html','N1/index.html','N2/index.html','N2/master.html','N2/quiz.html',
 'N2/print.html','N3/master.html','N4/master.html','N5/master.html',
 'mobile-app/index.html','mobile-app/learn.html','onboarding/index.html',
 'kanji-3d/index.html','exams/index.html','exam-plus/index.html',
 'feedback/index.html','feedback/admin/index.html','account/index.html',
 'admin-users/index.html','privacy/index.html','study-hub/index.html',
 'install/index.html','native-privacy/index.html','dictionary/index.html','korean/index.html'];
for(const name of pages){
 const text=fs.readFileSync(path.join(root,name),'utf8');
 const base='../'.repeat(name.split('/').length-1);
 for(const asset of ['nextstep-notebook.css','nextstep-navigation.js']){
  const url=base+asset;
  const found=text.split(url).length-1;
  assert.equal(found,1,'Exactly one direct '+asset+' in '+name+' (got '+found+')');
 }
 assert(text.includes('nextstep-design.css'),'Current palette missing in '+name);
}
// Daily owns a standalone study UI instead of the legacy notebook shell.
// Requiring two incompatible designs blocked all GitHub Pages deployments.
const daily=fs.readFileSync(path.join(root,'daily/index.html'),'utf8');
for(const asset of ['library.css','library.js'])
 assert(daily.includes('./'+asset),'Daily design asset missing: '+asset);
assert(daily.includes('nsDailyLibrary')&&daily.includes('ns-daily-clean'),
 'Daily Book must include its independent study shell');
const home=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert(home.includes('ns-dict-home-header')&&home.includes('href="./dictionary/"'),
 'Home has no visible Dictionary header link');
const dictionary=fs.readFileSync(path.join(root,'dictionary/index.html'),'utf8');
assert(dictionary.includes('id="kanjiCanvas"')&&dictionary.includes('id="query"'),
 'Missing Japanese typing/handwriting input');
for(const level of ['N1','N2','N3','N4','N5'])for(const type of ['kanji','vocab','grammar']){
 const file=path.join(root,level,'data',type+'.json');
 if(fs.existsSync(file)){
   assert(fs.statSync(file).size>200,'Original data unexpectedly empty: '+level+'/'+type);
   continue;
 }
 // Some existing readers load their vocabulary from a public external dataset.
 // Do not assert the presence of JSON never committed to the original repo.
 const reader=path.join(root,level,level==='N1'?'app.js':'master.js');
 const n3Fetch=level==='N3'&&type==='vocab'&&
   fs.existsSync(path.join(root,'scripts/fetch-n3-vocab.py'));
 assert((type==='vocab'&&fs.existsSync(reader))||n3Fetch,
   'Learning source missing: '+level+'/'+type);
}
console.log('PASS '+pages.length+' original pages load paper theme, Back/Dictionary nav, and N1–N5 original data.');
