'use strict';
/* Verify deployed two-Kanji words are genuine sourced vocabulary. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||'public-site');
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const levels=['N5','N4','N3','N2','N1'];
const vocabulary=new Map();
for(const lv of levels){
 const pack=read('mobile-app/data/book-vocab-'+lv+'.json');
 assert.equal(pack.count,2000);
 assert.equal(pack.words.length,2000);
 assert.equal(new Set(pack.words.map(x=>x.word)).size,2000);
 assert(pack.nativeCount+pack.reviewCount===2000);
 pack.words.slice(0,pack.nativeCount).forEach(word=>{
  if(!vocabulary.has(word.word))vocabulary.set(word.word,word);
 });
}
const compounds=read('mobile-app/data/book-2kanji-compounds.json');
assert.equal(compounds.kind,'sourced-two-kanji-compounds');
assert.equal(compounds.words.length,compounds.count);
assert(compounds.count>0);
assert.equal(new Set(compounds.words.map(w=>w.word)).size,compounds.count);
for(const w of compounds.words){
 assert(/^\p{Script=Han}{2}$/u.test(w.word),w.word+' is not two Kanji');
 const original=vocabulary.get(w.word);
 assert(original,w.word+' not found in native verified source');
 assert.equal(w.reading,original.reading);
 assert.deepEqual(w.meanings,original.meanings.map(m=>String(m).trim()).filter(Boolean).slice(0,5));
 assert.equal(w.sourceLevel,original.sourceLevel);
 assert(w.reading&&w.meanings.length>0);
}
const reader=fs.readFileSync(path.join(root,'mobile-app/book-word-bank.js'),'utf8');
assert(reader.includes("book-2kanji-compounds.json"),'Kanji page must read full compound source');
assert(reader.includes('ns-course-compounds'),'Kanji must list sourced compounds and meanings');
assert(reader.includes('ns-vocab-scope'),'Vocabulary must offer full/core filters');
console.log('PASS '+compounds.count+' genuine two-Kanji compounds; all five 2,000-word books retained.');
