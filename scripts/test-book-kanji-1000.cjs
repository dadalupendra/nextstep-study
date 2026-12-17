'use strict';
/* Verify every Japanese Book has >=1000 actual, nonduplicated Kanji.
   The additional entries are cross-level practice, not core JLPT claims. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||'.');
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const levels=['N5','N4','N3','N2','N1'],source={};
for(const level of levels){
 const native=read(level+'/data/kanji.json');
 source[level]=new Set(native.map(x=>x.character));
 assert.equal(source[level].size,native.length,level+' source Kanji duplicated');
}
for(const level of levels){
 const book=read('mobile-app/data/book-kanji-'+level+'.json');
 assert.equal(book.level,level);
 assert.equal(book.type,'reference-kanji');
 assert(Array.isArray(book.items));
 assert(book.items.length>=1000,level+' has fewer than 1000 Kanji');
 assert.equal(book.total,book.items.length);
 assert.equal(book.coreCount,source[level].size,level+' native source was changed');
 const characters=new Set(book.items.map(x=>x.character));
 assert.equal(characters.size,book.items.length,level+' has duplicate character');
 let core=0,extra=0;
 for(let i=0;i<book.items.length;i++){
  const k=book.items[i],sourceLevel=k.sourceLevel;
  assert(levels.includes(sourceLevel),level+' missing sourceLevel: '+k.character);
  assert(source[sourceLevel].has(k.character),level+' invented or misattributed Kanji '+k.character);
  assert(Array.isArray(k.meanings)&&k.meanings.length,level+' missing meaning '+k.character);
  assert(Array.isArray(k.onyomi)||Array.isArray(k.kunyomi),level+' missing readings '+k.character);
  if(sourceLevel===level){core++;assert(i<book.coreCount,'Level core ordering changed');}
  else{extra++;assert(i>=book.coreCount,'Cross-level item mislabeled as core');}
 }
 assert.equal(core,book.coreCount);
 assert.equal(extra,book.items.length-core,'Supplementary item count mismatch');
 console.log('PASS '+level+' Kanji Book: '+book.items.length+' unique real characters = '+core+' core + '+extra+' clearly labeled cross-level practice');
}
const code=fs.readFileSync(path.join(root,'mobile-app/book-word-bank.js'),'utf8');
assert(code.includes("async function ensureExtendedKanji()"),'Kanji tab must load its reference independently');
assert(code.includes("book-kanji-'+level+'.json"),'Kanji tab is not connected to the 1000+ pack');
assert(code.includes("state.referenceKanji.length>=1000"),'1000+ Kanji readiness missing');
assert(code.includes("nsKanjiSearch"),'In-tab Kanji search missing');
const css=fs.readFileSync(path.join(root,'mobile-app/clean-five-reader.css'),'utf8');
assert(!/\.ns-full-library,\.ns-single-kanji-filter\)\{display:none!important\}/.test(css),'Source filter is hidden');
console.log('PASS all 5 Kanji Books have >=1000 unique, sourced and attributed characters.');
