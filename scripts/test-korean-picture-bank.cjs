#!/usr/bin/env node
"use strict";
/* Genuine-count Korean curriculum and original visual-exam regression.
   Keeps real official papers as provider links; never implies fake 20k entries. */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const root=path.resolve(process.argv[2]||".");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const exists=p=>fs.existsSync(path.join(root,p));
const w={};
for(const p of ["korean/data.js","korean/picture-map.js","korean/exam/engine.js"])
 vm.runInNewContext(read(p),{window:w},{timeout:5000});
const db=w.KOREAN_BOOK,eng=w.NextStepKoreanExam,pics=w.NextStepKoreanPictures;
const base=Object.values(db.categories).flat().map(line=>line.split("|")[0]);
assert.equal(base.length,new Set(base).size,"Duplicate built-in Korean headwords");
assert(base.length>0&&Array.isArray(db.grammar)&&db.grammar.length>0,"Real Korean core items missing");
assert(Object.keys(pics).length>=15,"Expected at least 15 original Korean pictures");
for(const [word,info]of Object.entries(pics)){
 assert(base.includes(word),"Picture lacks a matching curated Korean headword: "+word);
 assert(/^[a-z]+$/.test(info.file),"Unsafe Korean illustration filename");
 assert(info.alt&&info.alt.length>=5,"Missing descriptive Korean picture alt text");
 const picture="korean/illustrations/"+info.file+".svg";
 assert(exists(picture),"Missing "+picture);
 const svg=read(picture);
 assert(svg.includes("<svg")&&svg.includes("</svg>")&&svg.includes("<title"),
  "Missing accessible SVG picture: "+picture);
 assert(!/<script|onload\s*=|<foreignObject/i.test(svg),"Untrusted SVG content: "+picture);
}
for(const [mode,n]of [["TOPIK-I",70],["TOPIK-II",104],["EPS",40]]){
 for(const seed of [1,2,91]){
  const exam=eng.build(mode,seed,mode==="TOPIK-II"?4:2,"ne");
  assert.equal(exam.questions.length,n,mode+" total questions incorrect");
  assert.equal(new Set(exam.questions.map(q=>q.id)).size,n,mode+" repeated question IDs");
  const visuals=exam.questions.filter(q=>q.picture);
  assert(visuals.length>=2,mode+" should contain original illustrated vocabulary items");
  assert(visuals.every(q=>q.section==="reading"),"Listening answers must not leak via pictures");
 }
}
const main=read("korean/index.html"),examHtml=read("korean/exam/index.html");
assert(main.includes('id="koreanVocabGoalTitle"')&&main.includes('200,000')&&
 main.includes('id="koreanBannerProgress"')&&main.includes('id="koreanBannerLoaded"'),
 "200,000 vocabulary goal banner and honest count/progress controls missing");
assert(main.includes('href="./index.html?tab=vocab"'),
 "200K vocabulary banner must link to study cards");
assert(read("korean/app.js").includes('bannerProgress.value=Math.min(200000,wordCount)'),
 "200K vocabulary progress must reflect verified loaded data, not a fake count");

for(const html of [main,examHtml]){
 assert(html.includes("picture-map.js"),"Korean page missing original pictures");
 assert(html.includes("word-pack-loader.js"),"Korean page missing scalable word importer");
}
const official=read("korean/official-exams/index.html");
assert(official.includes("https://www.topik.go.kr/")&&
 official.includes("publicWorkBookList.do?lang=en"),"Missing actual official source portals");
const pack=JSON.parse(read("korean/word-packs/index.json"));
assert.equal(pack.goal,200000);
assert(Array.isArray(pack.files));
assert(pack.files.length<=200,"More than 200 static pack shards");
assert(read("korean/word-pack-loader.js").includes("maxWords=200000"),"Word loader must support true 200K cap");
assert(Number.isInteger(pack.total)&&pack.total>=0);
assert(pack.total+base.length<200000 || pack.files.length>0,
 "Do not claim unbuilt Korean word data");
for(const p of ["korean/app.js","korean/word-pack-loader.js","korean/exam/app.js",
                "korean/practice-1000/practice.js"])
 new vm.Script(read(p),{filename:p});
new vm.Script(fs.readFileSync(path.resolve(__dirname,"import-korean-vocab.cjs"),"utf8"),{filename:"import-korean-vocab.cjs"});
console.log("PASS Korean core: "+base.length+" actual words, "+db.grammar.length+
 " grammar entries, "+Object.keys(pics).length+" original pictures.");
console.log("PASS TOPIK I 70, TOPIK II 104, EPS 40; image items and official links valid.");
console.log("WORD BANK: "+pack.total+" sourced expanded words of a 200,000-word target (not fabricated).");
