#!/usr/bin/env node
'use strict';
/* Regression check: 125 distinct original JLPT story chapters + lesson word taps. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(process.argv[2]||'.');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const fail=msg=>{throw new Error('NextStep Storybook: '+msg)};
const sandbox={window:{}};
for(const file of ['mobile-app/story-chapters-125.js','mobile-app/lesson-storybook.js']){
 const script=read(file);new vm.Script(script,{filename:file}).runInNewContext(sandbox);
}
const api=sandbox.window.NextStepStorybook;
if(!api||typeof api.storyFor!=='function'||typeof api.render!=='function')fail('Story API missing');
const all=[];
for(let n=1;n<=125;n++){
 const entry=api.storyFor(n);
 if(!Array.isArray(entry)||entry.length!==3||typeof entry[0]!=='string'||entry[0].length<3)fail('Invalid story '+n);
 if(!Array.isArray(entry[2])||entry[2].length!==5||entry[2].some(p=>typeof p!=='string'||p.length<35))fail('Invalid paragraph count/size for '+n);
 if(entry[2].join('').length<300)fail('Story too short for '+n);
 all.push(entry);
}
const unique=values=>new Set(values).size===values.length;
if(!unique(all.map(s=>s[0])))fail('Duplicated story title');
if(!unique(all.map(s=>s[2].join(''))))fail('Duplicated full story content');
if(!unique(all.flatMap(s=>s[2])))fail('Duplicated story paragraph');
for(const [idx,level] of ['N5','N4','N3','N2','N1'].entries()){
 const book=level==='N1'?'N1/index.html':level+'/master.html';
 const html=read(book);
 const dataset=html.indexOf('story-chapters-125.js');
 const reader=html.indexOf('lesson-storybook.js');
 const course=html.indexOf('book-word-bank.js');
 if(dataset===-1||reader<=dataset||course<=reader)fail('Script load order broken '+book);
 if(!html.includes('lesson-storybook.css'))fail('CSS not connected '+book);
 if(all.slice(idx*25,idx*25+25).length!==25)fail('Missing level '+level);
}
const bank=read('mobile-app/book-word-bank.js');
if(!bank.includes('story.render(storyDialogBody')||!bank.includes('storyDialog.showModal()')||bank.includes('content.append(promo)'))fail('Story must open in one on-demand reader, not a duplicate inline card');
const storyCode=read('mobile-app/lesson-storybook.js');
for(const needle of ['ns-story-token','ns-story-dialog','NextStepTranslate','SpeechSynthesisUtterance','ns-story-word-photo']){
 if(!storyCode.includes(needle))fail('Word popup feature missing: '+needle)
}
console.log('PASS: 125 original 5-page stories; 125 distinct titles/contents; N1-N5 wiring; word clicks, pictures, TTS and translation.');
