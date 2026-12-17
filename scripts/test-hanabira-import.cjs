#!/usr/bin/env node
'use strict';
/* Validate imported Hanabira grammar without rewriting source files.
 * Credit/licensing: https://hanabira.org/about and
 * https://github.com/tristcoil/hanabira.org-japanese-content */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||'public-site');
const expected={N5:136,N4:124,N3:132,N2:191,N1:245};
const adapterFile=path.join(root,'mobile-app/hanabira-grammar.js');
const sandbox={window:{}};
vm.runInNewContext(fs.readFileSync(adapterFile,'utf8'),sandbox,{filename:adapterFile,timeout:2000});
const adapt=sandbox.window.NextStepHanabiraGrammar?.adapt;
assert.equal(typeof adapt,'function','Missing Hanabira adapter');
let total=0;
for(const [level,count] of Object.entries(expected)){
 const pathJson=path.join(root,'mobile-app/data/hanabira-grammar-'+level+'.json');
 const raw=JSON.parse(fs.readFileSync(pathJson,'utf8'));
 assert.equal(raw.length,count,level+' original source entries missing');
 assert(raw.every(row=>row.title&&row.short_explanation&&Array.isArray(row.examples)&&row.examples.length),'Incomplete sourced grammar');
 const converted=adapt(raw,level);
 assert.equal(converted.length,count,'Hanabira adapter lost '+level+' records');
 assert.equal(new Set(converted.map(row=>row.id)).size,count,'Duplicate source IDs');
 assert(converted.every((row,i)=>row.pattern===raw[i].title.trim()&&
   row.meaning===raw[i].short_explanation&&
   row.notes===String(raw[i].long_explanation||'').trim()&&
   row.source==='Hanabira'&&row.level===level&&
   row.examples.some(ex=>ex.ja)),'Unexpected grammar transformation');
 const html=fs.readFileSync(path.join(root,level,level==='N1'?'index.html':'master.html'),'utf8');
 const idx=html.indexOf('/hanabira-grammar.js');
 assert(idx>0&&idx<html.indexOf('/book-word-bank.js')&&html.includes('/full-lesson-library.js'),
  level+' page missing ordered scripts');
 total+=count;console.log('PASS '+level+': '+count+' sourced Hanabira entries + examples');
}
assert.equal(total,828);
console.log('PASS all 828 Hanabira grammar points imported without editing previous lesson source files');
