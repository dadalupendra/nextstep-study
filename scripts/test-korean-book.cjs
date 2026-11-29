#!/usr/bin/env node
"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(process.argv[2]||".");
function read(p){return fs.readFileSync(path.join(root,p),"utf8");}
const html=read("korean/index.html"),css=read("korean/style.css"),js=read("korean/app.js");
const context={window:{}};
vm.runInNewContext(read("korean/data.js"),context,{timeout:3000});
new vm.Script(js);
const k=context.window.KOREAN_BOOK;
assert(k && k.categories && k.grammar && k.readings && k.dialogues,"book content missing");
assert.equal(k.hangul.consonants.length,19);
assert.equal(k.hangul.vowels.length,21);
const wordRows=Object.values(k.categories).flat().map(w=>w.split("|"));
assert(wordRows.length>=150,"Insufficient starter vocabulary for launch");
assert(wordRows.every(x=>x.length===4&&x.every(Boolean)&&Number(x[3])>=1&&Number(x[3])<=6),"Invalid vocabulary data");
assert.equal(new Set(wordRows.map(w=>w[0])).size,wordRows.length,"Duplicate Korean headwords");
assert(k.grammar.length>=20 && k.grammar.every(g=>g.form&&g.ko&&g.en&&g.ne&&g.level>=1),"Grammar missing multilingual explanations");
assert(k.readings.length>=6 && k.readings.every(r=>r.options.length===4&&r.answer>=0&&r.answer<4&&r.ko&&r.ne&&r.en),"Graded reading invalid");
assert(k.dialogues.length>=5 && k.dialogues.every(d=>d.lines.every(l=>l.length===3&&l.every(Boolean))),"Dialogue translations missing");
assert(k.writingPrompts.length===6,"Missing written level stages");
assert(css.includes("@media(max-width:700px)"),"Phone layout missing");
for(const id of ["navigation","view","metrics","meaningLang"])assert(html.includes('id="'+id+'"'),"Missing control "+id);
for(const tag of ["overview","hangul","vocab","grammar","dialogue","reading","listening","speaking","writing","dictionary","cards","topik","eps","mywords","progress","daily","notebook"])
 assert(html.includes('data-tab="'+tag+'"'),"Missing functional learning section "+tag);
assert(js.includes("SpeechSynthesisUtterance")&&js.includes("validWord")&&js.includes("Math.random")&&js.includes("localStorage"),"Core study engines missing");
assert(html.includes("आधिकारिक TOPIK/EPS प्रश्नपत्र होइन") && js.includes("आधिकारिक प्रश्नपत्र होइन"),"Practice content must not be presented as an official exam");
assert(k.grammar.every(g=>typeof g.exampleNe==="string"&&g.exampleNe.trim()),"Every Korean grammar example must include a Nepali explanation");
assert(k.readings.every(x=>x.titleKo)&&k.dialogues.every(x=>x.titleKo),"Korean passage and dialogue headings must be available");
assert(html.includes('data-tab="daily"') && html.includes('data-tab="notebook"'),"Daily challenge and personal notebook tabs missing");
assert(html.includes('id="koreanTextSize"') && html.includes('id="koreanRomanization"') && html.includes('id="koreanShowMeaning"'),"Complete Book reading controls missing");
assert(js.includes('function daily()') && js.includes('function notebook()') && js.includes('function bookmarkButton(') && js.includes('function romanizeKorean('),"Korean textbook features not functional");
assert(js.includes("다음 뜻에 맞는 한국어를 고르십시오.") && js.includes("잘 듣고 들은 단어를 고르십시오."),"Short Korean exam questions still use English");
assert(js.includes("reverse=true; // Korean answer choices"),"Quick Korean quizzes must present Korean answer choices");
assert(js.includes("explanationLang")===false,"Main textbook should share the saved Nepali/English meaning preference, not duplicate exam language state");
assert(read("index.html").includes("./korean/index.html"),"Homepage Korean book link missing");
for(const level of ["N1","N2","N3","N4","N5"])assert(fs.existsSync(path.join(root,level,"index.html")),"Original JLPT route missing "+level);
console.log("PASS Korean Book: "+wordRows.length+" unique words, "+k.grammar.length+" grammar, "+k.readings.length+" readings, "+k.dialogues.length+" dialogues, 40 Hangul letters, complete tabs and original JLPT routes preserved.");
