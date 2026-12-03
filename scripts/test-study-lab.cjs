#!/usr/bin/env node
'use strict';
/* Structural regression: Python-generated source-backed practice is actually
   deployed and linked from the real NextStep Home, with no duplicate sidebar. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||'public-site');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const home=read('mobile-app/home.html');
const lab=read('study-lab/index.html');
const script=read('study-lab/app.js');
assert(home.includes('href="../study-lab/"'),'Python study link missing on Home');
assert(!home.includes('ns-side-library'),'Home sidebar reintroduced');
assert.equal([...home.matchAll(/class="ns-feature-card/g)].length,2,'Japan and Korea photo cards must remain exactly two');
for(const field of ['id="quizSection"','id="answers"','id="microphone"','id="speak"','id="progressSummary"']){
 assert(lab.includes(field),'Missing study lab UI '+field);
}
assert(lab.includes('src="./app.js'),'Study lab JavaScript missing');
assert(script.includes('speechSynthesis')&&script.includes('SpeechRecognition'),'Speaking/listening controls missing');
assert(script.includes('nextstep-python-study-lab-progress-v1'),'Device progress storage missing');
assert(!script.includes('innerHTML'),'Do not inject study text into HTML');
for(const level of ['N5','N4','N3','N2','N1']){
 for(const kind of ['kanji','vocab']){
  const data=JSON.parse(read('study-lab/packs/'+level+'-'+kind+'.json'));
  assert.equal(data.level,level);assert.equal(data.kind,kind);
  assert.equal(data.schema,1);assert.equal(data.count,80);
  assert.equal(data.questions.length,80);
  const original=JSON.parse(read('mobile-app/data/book-'+kind+'-'+level+'.json'));
  const entries=kind==='kanji'?original.items:original.words;
  const field=kind==='kanji'?'character':'word';
  const meanings=new Map(entries.map(row=>[row[field],row]));
  const allowed=new Set(entries.flatMap(row=>(row.meanings||[]).slice(0,1).map(s=>String(s).trim())).filter(Boolean));
  const seen=new Set();
  for(const q of data.questions){
   assert(!seen.has(q.term),'Duplicate practice term '+q.term);
   seen.add(q.term);
   const real=meanings.get(q.term);
   assert(real,'Invented term '+level+': '+q.term);
   assert.equal(q.sourceLevel,real.sourceLevel);
   assert.equal(q.crossLevelReview,q.sourceLevel!==level);
   assert.equal(q.options.length,4);
   assert.equal(new Set(q.options).size,4);
   assert(Number.isInteger(q.correctIndex)&&q.correctIndex>=0&&q.correctIndex<4);
   assert.equal(q.options[q.correctIndex],String((real.meanings||[])[0]).trim());
   for(const option of q.options)assert(allowed.has(option),'Invented meaning '+option);
  }
 }
}
console.log('PASS Python Study Lab: 800 genuine source-backed practice questions, live-linked Home, voice and local progress.');
