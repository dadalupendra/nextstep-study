#!/usr/bin/env node
"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(process.argv[2]||".");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const window={};vm.runInNewContext(read("korean/data.js"),{window},{timeout:3000});
vm.runInNewContext(read("korean/exam/engine.js"),{window},{timeout:3000});
const E=window.NextStepKoreanExam;
assert(E&&E.FORMATS&&typeof E.build==="function"&&typeof E.mark==="function");
const formats=[
 ["TOPIK-I",30,40,0,100,70],["TOPIK-II",50,50,4,180,104],["EPS",20,20,0,50,40]];
for(const [name,L,R,W,minutes,count] of formats){
 for(const seed of [1,2,100,20261129,0xffffffff]){
  const e=E.build(name,seed);
  assert.equal(e.minutes,minutes,name+" duration wrong");
  assert.equal(e.questions.length,count,name+" question count wrong");
  assert.equal(e.questions.filter(x=>x.section==="listening").length,L);
  assert.equal(e.questions.filter(x=>x.section==="reading").length,R);
  assert.equal(e.questions.filter(x=>x.section==="writing").length,W);
  assert.equal(new Set(e.questions.map(q=>q.id)).size,count,name+" duplicates");
  for(const q of e.questions){
   if(q.kind==="writing"){assert(q.text&&q.sample&&q.translation);continue;}
   assert(q.options.length===4&&new Set(q.options).size===4,"Invalid four-choice question "+q.id);
   assert(/[가-힣]/.test(q.text),"Exam question direction must be Korean: "+q.id);
   assert.equal(q.choiceLanguage,"ko","Every official-style practice option must be Korean: "+q.id);
   assert(!/Choose the|Listen to the|English meaning|Nepali meaning/.test(q.text),"Exam directions must not default to English: "+q.id);
   if(q.choiceLanguage==="ko")assert(q.options.every(x=>/[가-힣ㄱ-ㅎ]/.test(x)),"Korean-choice question has non-Korean options: "+q.id);
   if(q.kind==="grammar"||q.kind==="passage")assert(q.choiceLanguage==="ko","Grammar and passage must use Korean answer choices: "+q.id);
   assert(q.explanationNe&&q.explanationEn,"Explanation languages missing: "+q.id);
   assert(q.correctIndex>=0&&q.correctIndex<4,"Answer key out of range "+q.id);
   assert(q.explanation&&q.source&&q.korean,"Missing Korean source and explanation");
   if(q.section==="listening")assert(q.audio&&q.hiddenKorean,"Listening requires a Korean audio source");
  }
  const zero=E.mark(e,{});
  assert.equal(zero.correct,0);assert.equal(zero.total,L+R);
  assert.equal(zero.writingGraded,false,"Never pretend writing is auto-marked");
  const answers={};
  for(const q of e.questions){answers[q.id]=q.kind==="writing"?"작성 연습":q.correctIndex;}
  const perfect=E.mark(e,answers);
  assert.equal(perfect.correct,L+R);
  assert.equal(perfect.answered,L+R);
  assert.equal(perfect.written,W);
  assert.equal(perfect.accuracy,100);
 }
}
const topikA=E.build("TOPIK-I",1),topikB=E.build("TOPIK-I",2);
assert.notDeepEqual(topikA.questions.map(q=>q.id),topikB.questions.map(q=>q.id),"Attempts should vary with seed");
for(const js of ["korean/exam/app.js","korean/tutor/app.js"]){new vm.Script(read(js),{filename:js});}
const home=read("index.html"),book=read("korean/index.html");
assert(home.includes('href="./korean/index.html"'),"Homepage must use explicit Korean index.html link");
assert(book.includes('href="./exam/index.html"')&&book.includes('href="./tutor/index.html"'),"Book navigation missing exams/tutor");
for(const [file,word] of [["korean/exam/index.html","engine.js"],["korean/tutor/index.html","../data.js"]])
 assert(read(file).includes(word),"Asset reference missing "+file);
for(const required of ["N1/index.html","N2/index.html","N3/index.html","N4/index.html","N5/index.html"])
 assert(fs.existsSync(path.join(root,required)),"Original JLPT route missing "+required);
assert(read("korean/tutor/app.js").includes("LanguageModel"),"Optional on-device AI not wired");
assert(read("korean/tutor/index.html").includes("Guided Teacher API key बिना चल्छ") && read("korean/tutor/index.html").includes("on-device model समर्थन"),"Must distinguish free guided tutor from optional on-device generative AI");
console.log("PASS Korean exam and tutor: TOPIK I (70), TOPIK II (104), EPS (40), five randomized seeds each, all answer keys, Korean audio items, real writing disclaimer, original JLPT routes intact.");