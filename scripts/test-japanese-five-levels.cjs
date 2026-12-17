#!/usr/bin/env node
"use strict";
/* Regression: single Japanese Book entry, exactly five levels, and four
   visible core subjects in each book. Does not remove legacy study data. */
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(process.argv[2]||".");
const read=f=>fs.readFileSync(path.join(root,f),"utf8");
const hub=read("japanese/index.html");
const chooser=hub.match(/<nav class="levels"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
assert(chooser,"Japanese Book needs its own five-level selector");
const choices=[...chooser.matchAll(/<a class="level" href="([^"]+)"[^>]*aria-label="Open (N[1-5]) Japanese Book"/g)];
assert.equal(choices.length,5,"Japanese Book must show exactly five level buttons");
assert.deepEqual(choices.map(m=>m[2]),["N1","N2","N3","N4","N5"]);
const src=read("mobile-app/learn.html");
const redirect=src.match(/<script data-nextstep-single-level-route>([\s\S]*?)<\/script>/)?.[1];
assert(redirect,"Old JLPT Library router must preserve explicit subject links");
new vm.Script(redirect,{filename:"learn.html default router"});
assert(redirect.includes("new URL('../japanese/index.html'"),"Generic Japanese Book entrance must go to the five-level hub");
const home=read("index.html");
assert(home.includes('href="./japanese/index.html"'),"Home Books must use one Japanese Book entry");
const js=read("mobile-app/single-level-ui.js"),css=read("mobile-app/single-level-ui.css");
new vm.Script(js,{filename:"single-level-ui.js"});
assert(js.includes("hubLink.href='../japanese/index.html'"),"Each level must return to five Japanese Books");
assert(js.includes("if(papers)papers.textContent='📝 Exam Papers'"),"The fourth card must be Exam Papers");
assert(js.includes("daily.hidden=true")&&js.includes("story.hidden=true"),"Non-core study links must not appear inside the four-card book menu");
assert(!js.includes("tabs.append(listening)"),"A separate Listening card must not be added");
assert(css.includes("Four subject cards only")&&css.includes('grid-template-columns:repeat(2,minmax(0,1fr))'),
 "Phone navigation must use 2 by 2 four-subject cards");
for(const level of ["N1","N2","N3","N4","N5"]){
 const page=level==="N1"?level+"/index.html":level+"/master.html";
 const html=read(page);
 assert(html.includes("single-level-ui.css?v=20261201-four-subjects"),page+" missing fresh stylesheet");
 assert(html.includes("single-level-ui.js?v=20261201-four-subjects"),page+" missing fresh script");
 const tabs=html.match(/<nav class="tabs"[\s\S]*?<\/nav>/)?.[0]||"";
 for(const subject of ["kanji","vocab","grammar","quiz"]){
  assert(tabs.includes('data-section="'+subject+'"'),page+" missing "+subject+" subject");
 }
 assert(hub.includes('../'+page+'?section=vocab'),"Level book has no correct hub link: "+page);
 const kanji=JSON.parse(read(level+"/data/kanji.json"));
 assert(kanji.length>0,"Kanji data missing in "+level);
 assert.equal(new Set(kanji.map(row=>row.character)).size,kanji.length,"Duplicate Kanji data in "+level);
}
const bank=read("mobile-app/book-word-bank.js");
assert(bank.includes("tab.hidden=true"),"Old numbered lesson card must stay hidden");
assert(bank.includes("nextstep-course-lessons-v1-"),"Saved lesson history must remain");
assert(bank.includes("state.scope==='all'?state.pack.words:lessonAt().words"),"Unified Vocabulary source missing");
console.log("PASS: Japanese hub has only N1 N2 N3 N4 N5; each Book has exactly four visible core sections; original Kanji, lesson data and stored progress are retained.");
