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
assert(main.includes('id="koreanVocabGoalTitle"')&&main.includes("21,187")&&main.includes('id="koreanBannerProgress"')&&main.includes('id="koreanBannerLoaded"'),"Current sourced vocabulary count/progress missing");
assert(main.includes('href="./lexicon/index.html"')&&main.includes('href="./exam/index.html"'),"Korean in-app study navigation missing");
for(const html of [main,examHtml]){
 assert(html.includes("picture-map.js"),"Original Korean illustrations missing");
 assert(html.includes("word-pack-local.js"),"App must use its own locally hosted Korean vocabulary loader");
}
const catalog=JSON.parse(read("korean/lexicon/data/index.json"));
const manifest=JSON.parse(read("korean/lexicon/data/manifest.json"));
assert.equal(catalog.schema,1);assert.equal(manifest.schema,2);
assert.equal(catalog.total,21187);
assert.equal(manifest.total,catalog.total);
assert.equal(catalog.files.length,14);assert.equal(manifest.files.length,14);
assert.equal(catalog.license,"CC BY-SA 2.0 KR");
assert(exists("korean/lexicon/data/ATTRIBUTION.md"),"Source attribution and license missing");
let verified=0,examples=0;const unique=new Set();
for(const item of catalog.files){
 const filename="korean/lexicon/data/"+item.file;
 assert(/^pack-common-\d{2}\.json$/.test(item.file)&&exists(filename),"Missing local Korean word pack: "+filename);
 const chunk=JSON.parse(read(filename));
 assert.equal(chunk.schema,1);
 assert.equal(chunk.license,"CC BY-SA 2.0 KR");
 assert.equal(chunk.words.length,item.count,"Published pack count mismatch: "+filename);
 for(const w of chunk.words){
  assert(typeof w.ko==="string"&&/^[가-힣]/u.test(w.ko),"Invalid Korean word");
  assert(typeof w.en==="string"&&w.en.trim(),"Missing sourced English meaning");
  assert(!unique.has(w.ko),"Duplicate Korean headword: "+w.ko);
  unique.add(w.ko);
  if(Array.isArray(w.examples)&&w.examples.length)examples++;
 }
 verified+=chunk.words.length;
}
assert.equal(verified,catalog.total,"Do not report unprovided Korean words");
assert(examples>=20000,"Most sourced Korean words should include example sentences");
const lexicon=read("korean/lexicon/index.html"),reader=read("korean/lexicon/app.js");
assert(lexicon.includes('data-mode="quiz"')&&lexicon.includes("./app.js?v=20261201-localquiz1"),"In-app Korean quiz link missing");
assert(reader.includes('fetch("./data/"+filename')&&reader.includes("function startQuiz"),"Locally hosted dictionary and quiz unavailable");
assert(!reader.includes("raw.githubusercontent.com")&&!reader.includes("cdn.jsdelivr.net"),"Dictionary must not rely on external study-site scripts");
const hub=read("korean/official-exams/index.html");
assert(hub.includes("../exam/index.html?format=TOPIK-I")&&hub.includes("../exam/index.html?format=EPS"),"Korean study hub must use in-app exams");
const pack=JSON.parse(read("korean/word-packs/index.json"));
assert.equal(pack.goal,200000);
assert(Array.isArray(pack.files));
assert(Number.isInteger(pack.total)&&pack.total>=0);
for(const p of ["korean/app.js","korean/word-pack-loader.js","korean/exam/app.js",
                "korean/practice-1000/practice.js"])
 new vm.Script(read(p),{filename:p});
new vm.Script(fs.readFileSync(path.resolve(__dirname,"import-korean-vocab.cjs"),"utf8"),{filename:"import-korean-vocab.cjs"});
console.log("PASS Korean core: "+base.length+" actual words, "+db.grammar.length+
 " grammar entries, "+Object.keys(pics).length+" original pictures.");
console.log("PASS TOPIK I 70, TOPIK II 104, EPS 40 and local study links.");
console.log("WORD BANK: "+verified+" locally hosted Korean terms, "+examples+" with source example sentences; 200,000 is a separate expansion goal.");
