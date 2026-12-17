#!/usr/bin/env node
"use strict";
/**
 * Import a total study collection of up to 200,000 UNIQUE source-backed Korean headwords into static, lazy
 * loadable 1,000-entry packs. Does not invent translations, grammar or pictures.
 *
 * Usage:
 *   node scripts/import-korean-vocab.cjs /absolute/path/source.json --source="Publisher URL" --license="Permission or license"
 *
 * Input JSON: [{ko, en, ne?, level?, category?, pos?}, ...]
 * Requires that publication/reuse rights are checked by the repository owner.
 * Replaces a previously imported pack set; retain an original source backup.
 */
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const input=process.argv[2];
const flags=Object.fromEntries(process.argv.slice(3).map(x=>{
  const p=x.indexOf("=");
  return p<0?[x.slice(2),true]:[x.slice(2,p),x.slice(p+1)];
}));
if(!input||!flags.source||!flags.license){
 console.error("Usage: node scripts/import-korean-vocab.cjs INPUT.json --source=SOURCE_URL --license=LICENSE");
 process.exit(2);
}
const root=path.resolve(__dirname,"..");
const baseJs=fs.readFileSync(path.join(root,"korean/data.js"),"utf8");
const context={window:{}};
vm.runInNewContext(baseJs,context,{timeout:10000});
const builtIn=new Set(Object.values(context.window.KOREAN_BOOK.categories).flat().map(line=>line.split("|")[0].normalize("NFC")));
const source=JSON.parse(fs.readFileSync(input,"utf8"));
if(!Array.isArray(source))throw Error("Input must be an array of word objects.");
const entries=[],seen=new Set();
for(const [i,row] of source.entries()){
 if(!row||typeof row!=="object")throw Error("Bad row "+i);
 const ko=String(row.ko||"").normalize("NFC").trim();
 const en=String(row.en||"").trim();
 const ne=String(row.ne||"").trim();
 if(!/[가-힣]/u.test(ko)||ko.length>80||!en||en.length>240||ne.length>240)
  throw Error("Missing Korean word or sourced English meaning at row "+i);
 if(builtIn.has(ko))continue;
 if(seen.has(ko))throw Error("Repeated Korean headword: "+ko);
 seen.add(ko);
 const level=Number(row.level);
 entries.push({
  ko,en,ne,
  level:Number.isInteger(level)&&level>=1&&level<=6?level:0,
  category:String(row.category||"Expanded Vocabulary").slice(0,80),
  pos:String(row.pos||"").slice(0,70)
 });
}
if(entries.length+builtIn.size>200000)throw Error("More than 200,000 total unique Korean words including the existing book. Review the input.");
const target=path.join(root,"korean/word-packs");
fs.mkdirSync(target,{recursive:true});
const old=fs.readdirSync(target).filter(file=>/^pack-\d{4}\.json$/.test(file));
for(const file of old)fs.unlinkSync(path.join(target,file));
const files=[];
for(let offset=0;offset<entries.length;offset+=1000){
 const filename="pack-"+String(files.length+1).padStart(4,"0")+".json";
 const chunk=entries.slice(offset,offset+1000);
 fs.writeFileSync(path.join(target,filename),JSON.stringify(chunk));
 files.push({file:filename,count:chunk.length});
}
const manifest={
 schema:1,goal:200000,total:entries.length,
 source:String(flags.source),license:String(flags.license),humanReviewed:false,
 files
};
fs.writeFileSync(path.join(target,"index.json"),JSON.stringify(manifest,null,2)+"\n");
console.log("Imported "+entries.length+" distinct additional entries; "+builtIn.size+
 " built-in words remain intact. Not human-reviewed and no artificial images generated.");
