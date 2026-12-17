#!/usr/bin/env node
"use strict";
/* Regression-only synthetic fixtures. No generated words are shipped as learner content. */
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(process.argv[2]||".");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const words=Array.from({length:2000},(_,i)=>({
 ko:"검사어"+i, en:"automated test fixture "+i, ne:"", level:0,
 category:"Fixture",pos:"noun"
}));
const manifest={schema:1,goal:200000,total:words.length,
 source:"test fixture (not published)",license:"test only",
 files:[{file:"pack-0001.json",count:1000},{file:"pack-0002.json",count:1000}]};
function harness(meta){
 const events=[];
 const window={
  addEventListener(){},
  dispatchEvent(e){events.push(e.detail);},
 };
 vm.runInNewContext(read("korean/data.js"),{window},{timeout:3000});
 const doc={currentScript:{src:"https://fixture.invalid/korean/word-pack-loader.js"},
  getElementById(){return null}};
 const fetch=async url=>{
  const name=new URL(String(url)).pathname.split("/").pop();
  const value=name==="index.json"?meta:name==="pack-0001.json"?words.slice(0,1000):words.slice(1000);
  return {ok:true,json:async()=>value};
 };
 class CustomEvent{constructor(type,init){this.type=type;this.detail=init.detail;}}
 vm.runInNewContext(read("korean/word-pack-loader.js"),{
  window,document:doc,fetch,URL,URLSearchParams,CustomEvent,location:{pathname:"/korean/index.html",search:""},
  setTimeout,console
 },{timeout:3000});
 return {window,events};
}
(async()=>{
 const app=harness(manifest);
 const imported=await app.window.NextStepKoreanWordPacks.load();
 assert.equal(imported.length,2000);
 assert.equal(new Set(imported.map(w=>w.ko)).size,2000);
 assert.equal(app.window.NextStepKoreanWordPacks.count,2000);
 assert.equal(app.events.length,1);
 assert.equal(app.events[0].total,2000);
 assert.equal(app.window.NextStepKoreanWordPacks.manifest.goal,200000);
 const duplicate=harness({...manifest,total:200001});
 await assert.rejects(duplicate.window.NextStepKoreanWordPacks.load(),/Invalid Korean word pack manifest/);
 console.log("PASS 200,000-word Korean import capacity, incremental events and honest maximum checks.");
})().catch(err=>{console.error(err);process.exitCode=1});
