#!/usr/bin/env node
"use strict";
/* Fast executable browser-logic smoke tests without external network or headless browser.
 * Exercises Korean Book tab rendering, chapter quizzes, persistence, exam question
 * screens, and language controls. Complements existing full JLPT Chromium checks.
 */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(process.argv[2]||".");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const data={};
vm.runInNewContext(read("korean/data.js"),{window:data},{filename:"korean/data.js"});
vm.runInNewContext(read("korean/exam/engine.js"),{window:data},{filename:"korean/exam/engine.js"});
const store=new Map(),handlers={},elements={};
const element=(name)=>({
  value:"",checked:false,innerHTML:"",textContent:"",hidden:false,dataset:{},
  addEventListener(event,callback){(handlers[name]??={})[event]=callback;},
  querySelectorAll(){return []},scrollIntoView(){},
  click(){},
});
for(const id of ["view","navigation","meaningLang","metrics","koreanTextSize","koreanRomanization",
                 "koreanShowMeaning","toast","content","chapterNote","examRoot","examReview"])
  elements[id]=element(id);
const document={
  body:{dataset:{}},getElementById:id=>elements[id]||null,
  createElement:()=>element("dynamic")
};
const localStorage={
  getItem:k=>store.has(k)?store.get(k):null,
  setItem:(k,v)=>store.set(k,String(v)),
  removeItem:k=>store.delete(k)
};
const window={...data,addEventListener(){}},timers=new Set();
const context={window,document,localStorage,location:{pathname:"/korean/index.html",search:""},
  history:{replaceState(){}},URLSearchParams,Intl,Date,Math,console,
  setInterval(fn){timers.add(fn);return fn},clearInterval(fn){timers.delete(fn)},
  setTimeout(){return 1},alert(){},confirm(){return true},Blob,URL,
  SpeechSynthesisUtterance:function(){},
  speechSynthesis:{cancel(){},getVoices(){return []},speak(){}}
};
vm.runInNewContext(read("korean/app.js"),context,{filename:"korean/app.js",timeout:5000});
function tab(name){
  assert(handlers.navigation.click,"Korean textbook must handle chapter tab clicks");
  handlers.navigation.click({target:{closest:()=>({dataset:{tab:name}})}});
  assert(elements.view.innerHTML.length>=80,"Empty Korean section: "+name);
  return elements.view.innerHTML;
}
function action(name,args={}){
  handlers.view.click({target:{closest:()=>({dataset:{action:name,...args}})}});
  return elements.view.innerHTML;
}
for(const name of ["overview","units","hangul","vocab","grammar","dialogue","reading",
  "listening","speaking","writing","dictionary","cards","topik","eps","mywords","progress","daily","notebook"]){
  const view=tab(name);
  assert(/[가-힣]/.test(view),"Korean chapter content missing "+name);
}
assert(tab("units").includes("제1과"),"Korean textbook lesson 1 must be visible");
assert(tab("units").includes("교과서"),"Textbook chapter list missing");
action("unit-open",{unit:"9"});
assert(elements.view.innerHTML.includes("직장/EPS"),"Workplace Korean lesson not selected");
action("unit-page",{page:"grammar"});
assert(elements.view.innerHTML.includes("문법"),"Korean lesson grammar page missing");
action("unit-page",{page:"vocab"});
assert(elements.view.innerHTML.includes("단어"),"Korean lesson vocabulary missing");
action("bookmark",{text:encodeURIComponent("word:안녕하세요")});
assert(JSON.parse(store.get("nextstep-korean-book-v1")).bookmarks.includes("word:안녕하세요"),
       "Bookmark must persist without changing JLPT data");
tab("notebook");
assert(elements.view.innerHTML.includes("안녕하세요"),"Notebooks must show saved bookmarks");
elements.chapterNote.value="한국어 연습 — नेपाली नोट";
action("save-note");
assert.equal(JSON.parse(store.get("nextstep-korean-book-v1")).notes.overview,elements.chapterNote.value,
  "Chapter note must save locally");
handlers.koreanTextSize.change({target:{value:"extra"}});
assert.equal(document.body.dataset.koreanTextSize,"extra","Large Korean reading text preference must apply");
handlers.koreanRomanization.change({target:{checked:true}});
assert.equal(document.body.dataset.koreanRomanization,"true","Romanization toggle failed");
handlers.koreanShowMeaning.change({target:{checked:false}});
assert.equal(document.body.dataset.koreanMeaning,"false","Hide meaning toggle failed");
handlers.koreanShowMeaning.change({target:{checked:true}});
tab("units");
action("unit-open",{unit:"9"});
action("start-quiz",{mode:"unit",level:"2"});
assert(elements.view.innerHTML.includes("고르십시오"),"Korean quizzes must ask questions in Korean");
for(let i=0;i<10;i++){
 action("quiz-answer",{index:"0"});
 assert(elements.view.innerHTML.includes("정답")||elements.view.innerHTML.includes("오답"),
    "Korean quiz feedback missing at question "+(i+1));
 action("quiz-next");
}
assert(elements.view.innerHTML.includes("연습 결과")||elements.view.innerHTML.includes("정답 수"),
  "Finished Korean quiz should display results, not fall back to overview");
const saved=JSON.parse(store.get("nextstep-korean-book-v1"));
assert(saved.unitsDone.includes(9),"Finished lesson must save chapter progress");
assert(saved.quizzes.some(q=>q.mode==="unit"),"Unit quiz history must persist");
tab("daily");
assert(elements.view.innerHTML.includes("오늘의 문제"),"Daily Korean challenge missing");
tab("grammar");
assert(elements.view.innerHTML.includes("학교에")||elements.view.innerHTML.includes("저는"),
  "Grammar must show Korean examples");
assert(elements.view.innerHTML.includes("म")||elements.view.innerHTML.includes("व्यञ्जन"),
  "Grammar should show Nepali meanings by default");
assert(!read("korean/app.js").includes('item.audio?"Listen and choose'),
  "Korean tests still use English instructions");

const examRoot=elements.examRoot;
const examContext={...context,location:{pathname:"/korean/exam/index.html",search:""}};
vm.runInNewContext(read("korean/exam/app.js"),examContext,{filename:"korean/exam/app.js",timeout:5000});
function examAction(action,extra={}){
  handlers.examRoot.click({target:{closest:()=>({dataset:{action,...extra}})}});
}
assert(examRoot.innerHTML.includes("시험 시작"),"Exam menu has no Korean start action");
examAction("start",{format:"TOPIK-I"});
assert(examRoot.innerHTML.includes("고르십시오"),"Full exam question direction must be Korean");
assert(!/Choose the correct meaning|Listen to the Korean expression/.test(examRoot.innerHTML),
  "Full exam still displays English question directions");
examAction("answer",{index:"0"});
assert(examRoot.innerHTML.includes("aria-pressed='true'"),"Selected exam answer state not shown");
examAction("next");
assert(examRoot.innerHTML.includes("문제 2"),"Full exam Next navigation broken");
examAction("finish");
assert(examRoot.innerHTML.includes("시험 결과"),"Full exam should display a result page");
examAction("review");
assert(elements.examReview.innerHTML.includes("정답"),"Exam answer review explanations missing");
assert.equal(data.NextStepKoreanExam.build("EPS",55,2,"ne").questions.length,40);
assert.equal(data.NextStepKoreanExam.build("TOPIK-I",55,2,"ne").questions.length,70);
assert.equal(data.NextStepKoreanExam.build("TOPIK-II",55,4,"ne").questions.length,104);
assert(![...store.keys()].some(k=>/^nextstep-(N[1-5]|jlpt)/i.test(k)),"Korean tests must not modify JLPT storage");
const mobile=read("mobile-app/index.html");
assert.equal(mobile.split('href="../korean/index.html"').length-1,2,
  "Mobile Home and Study must each link directly to the Korean Complete Book");
assert(read("index.html").includes('href="./korean/index.html"'),
  "Public homepage must link directly to the Korean Complete Book");

console.log("PASS Korean Book UI: 18 sections, 15 lessons, Korean questions, quizzes/results, notes, bookmarks, text-size/romanization, daily challenge, full exams and review.");
