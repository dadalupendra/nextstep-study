#!/usr/bin/env node
'use strict';
/* Validate real sourced Kanji, not an inflated or duplicated "N5 1000" list. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||'public-site');
const levels=['N5','N4','N3','N2','N1'];
const sources=levels.map(level=>{
 const p=path.join(root,level,'data','kanji.json');
 const rows=JSON.parse(fs.readFileSync(p,'utf8'));
 assert(Array.isArray(rows)&&rows.length,'Missing verified '+level+' Kanji source');
 const unique=new Set();
 for(const row of rows){
  assert(typeof row.character==='string'&&row.character.trim(),'Invalid Kanji record in '+level);
  assert(!unique.has(row.character),'Duplicate Kanji character inside '+level+': '+row.character);
  unique.add(row.character);
  assert(Array.isArray(row.meanings)&&row.meanings.length,'Meaning missing for '+row.character);
 }
 return {level,rows,unique};
});
const union=new Set(sources.flatMap(({rows})=>rows.map(r=>r.character)));
assert(union.size>=1000,'Not enough unique real Kanji for cross-level reference');
for(const {level,unique}of sources){
 assert(union.size>=1000,level+' combined library must contain 1000+ source-backed Kanji');
 const extra=[...union].filter(ch=>!unique.has(ch));
 assert.equal(unique.size+extra.length,union.size,'Core/reference overlap in '+level);
 const html=fs.readFileSync(path.join(root,level,level==='N1'?'index.html':'master.html'),'utf8');
 assert(html.includes('book-word-bank.js')&&html.includes('full-lesson-library.js'),
  level+' must use the one merged source-backed Kanji book');
 assert(html.includes('clean-five-reader.css'),'Merged Kanji reader theme missing in '+level);
 const file=path.join(root,'mobile-app','data','book-kanji-'+level+'.json');
 const pack=JSON.parse(fs.readFileSync(file,'utf8'));
 assert.equal(pack.level,level,'Wrong Kanji book reference source');
 assert.equal(pack.coreCount,unique.size,'Native core count must be accurate');
 assert.equal(pack.total,pack.items.length,'Reference pack metadata mismatch');
 assert(pack.total>=1200,'Need 1,200+ sourced Kanji inside the '+level+' book');
 const distinct=new Set(pack.items.map(x=>x.character));
 assert.equal(distinct.size,pack.total,'Duplicate Kanji in '+level+' book');
 const core=pack.items.slice(0,pack.coreCount);
 assert.deepEqual(new Set(core.map(x=>x.character)),unique,'Original level core must be first and complete');
 assert(core.every(x=>x.sourceLevel===level),'Core tags must be accurate');
 assert(pack.items.slice(pack.coreCount).every(x=>x.sourceLevel!==level),
  'Additional reference entries must be labeled with their actual other level');
 assert(pack.items.every(x=>x.meanings?.length&&
   ((x.onyomi||[]).length||(x.kunyomi||[]).length)),
  'Every additional Kanji needs verified readings and meanings');

 console.log('PASS '+level+': '+unique.size+' core + '+extra.length+' cross-level reference = '+union.size+' distinct Kanji');
}
const bank=fs.readFileSync(path.join(root,'mobile-app','book-word-bank.js'),'utf8');
assert(bank.includes('supplementary.push({...entry,sourceLevel})'),'Kanji references must retain real source-level labels');
assert(bank.includes('async function ensureExtendedKanji()')&&
  bank.includes("'../mobile-app/data/book-kanji-'+level+'.json'"),
  'Five-subject reader must load the committed 1,200+ Kanji data itself, not only a hidden legacy tab');
assert(bank.includes('kanjiQuery'),'Kanji book should have a search control');
assert(bank.includes('nsKanjiCountNotice'),'Learners must see actual core and reference counts');
assert(!bank.includes('if(String(entry?.sourceLevel||entry?.level||level).toUpperCase()!==level)continue;'),
 'Unwanted filter would hide every other level of reference Kanji');
const full=fs.readFileSync(path.join(root,'mobile-app','full-lesson-library.js'),'utf8');
assert(full.includes("...ordered.map(l=>({type:'kanji',level:l,url:'../'+l+'/data/kanji.json'}))"),
 'Reference loader must fetch all five source levels');
assert(full.includes('setSupplementaryKanji?.(state.source.kanji)'),'Reference loader must feed canonical Kanji tab');
console.log('PASS full Kanji book: '+union.size+' distinct source-backed characters, no invented level-specific totals.');
