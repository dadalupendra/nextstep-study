#!/usr/bin/env node
'use strict';
/**
 * Read-only duplicate audit. Does not delete materials or rewrite links.
 * Usage: node scripts/audit-duplicate-resources.cjs [root]
 */
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||'.');
const ignoredDirs=new Set(['.git','node_modules','dist','public-site','.expo','.next','.venv','build']);
const files=[];
function walk(dir){
 for(const e of fs.readdirSync(dir,{withFileTypes:true})){
  if(e.isDirectory()){
   if(!ignoredDirs.has(e.name))walk(path.join(dir,e.name));
  }else if(e.isFile())files.push(path.join(dir,e.name));
 }
}
walk(root);
const rel=f=>path.relative(root,f).split(path.sep).join('/');
const byHash=new Map();
for(const file of files){
 const sha=crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
 if(!byHash.has(sha))byHash.set(sha,[]);
 byHash.get(sha).push(rel(file));
}
const identical=[...byHash.values()].filter(g=>g.length>1)
 .map(group=>group.sort()).sort((a,b)=>a[0].localeCompare(b[0]));
// Legal notices can be identical yet must remain beside the content they govern.
const allowedLegal=new Set(['N4/LICENSE.txt,N5/LICENSE.txt']);
const unexpected=identical.filter(g=>!allowedLegal.has(g.join(',')));
const htmlFiles=files.filter(f=>f.toLowerCase().endsWith('.html'));
const repeatAssets=[];
for(const file of htmlFiles){
 const html=fs.readFileSync(file,'utf8');
 const links=[];
 for(const m of html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi))
  links.push(['js',m[1].split('?')[0].split('#')[0]]);
 for(const m of html.matchAll(/<link\b[^>]*\brel=["']stylesheet["'][^>]*\bhref=["']([^"']+)["'][^>]*>/gi))
  links.push(['css',m[1].split('?')[0].split('#')[0]]);
 const seen=new Set(),duplicates=[];
 for(const [kind,href] of links){const key=kind+':'+href;
  if(seen.has(key))duplicates.push(key);else seen.add(key);
 }
 if(duplicates.length)repeatAssets.push({path:rel(file),duplicateResources:[...new Set(duplicates)]});
}
const homepage=path.join(root,'index.html');
if(fs.existsSync(homepage)){
 const html=fs.readFileSync(homepage,'utf8');
 const section=html.match(/<section class="ns-shortcuts"[^>]*>([\s\S]*?)<\/section>/);
 assert(section,'Homepage JLPT subject shortcut strip was removed');
 const entries=[...section[1].matchAll(/data-study-section="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual([...entries].sort(),['grammar','kanji','listening','reading','vocab'].sort(),
  'Exactly five distinct JLPT subject shortcuts are required');
 for(const redundant of ['nsShortcutExam','nsShortcutPlan','nsShortcutDaily']){
  assert(!html.includes(redundant),'Repeated '+redundant+' link or orphan JS reference');
 }
 for(const name of ['sakuraExam','sakuraChallenge','nsTodayLink','homeDailyChallenge']){
  assert(html.includes('id="'+name+'"'),'Preserve original feature '+name);
 }
}
const report={
 version:1,scannedFiles:files.length,htmlFiles:htmlFiles.length,
 identicalGroups:identical,unexpectedIdenticalGroups:unexpected,
 duplicateScriptOrCssIncludes:repeatAssets,
 note:'Identical files are not necessarily safe to remove. Never delete per-level data, licenses, or existing routes without dependency analysis.'
};
const output=JSON.stringify(report,null,2);
if(process.argv.includes('--json'))process.stdout.write(output+'\n');
else{
 console.log('Audited '+files.length+' files and '+htmlFiles.length+' HTML pages.');
 console.log('Exact identical file groups: '+identical.length+' (legal copies retained).');
 console.log('Unexpected identical groups: '+unexpected.length+'.');
 console.log('Pages with repeated script/CSS includes: '+repeatAssets.length+'.');
 for(const g of unexpected.slice(0,15))console.log('DUPLICATE FILE: '+g.join(' | '));
 for(const g of repeatAssets.slice(0,15))console.log('DUPLICATE INCLUDE: '+g.path+' -> '+g.duplicateResources.join(', '));
}
if(process.argv.includes('--strict')&&(unexpected.length||repeatAssets.length))process.exitCode=1;
