/* NEXTSTEP Korean in-app vocabulary data loader (licensed NIKL, CC BY-SA 2.0 KR)
 * Uses only data files stored inside the same NEXTSTEP repository.
 * Never opens or redirects to an outside dictionary or study website.
 */
(()=>{"use strict";
const script=document.currentScript,base=new URL("./lexicon/data/",script.src);
const source=window.KOREAN_BOOK,existing=new Set(Object.values(source.categories).flat().map(row=>row.split("|")[0].normalize("NFC")));
const loaded=new Set(),words=[];let current=null,metadata=null;
let databasePromise=null;
function db(){
 if(databasePromise)return databasePromise;
 databasePromise=new Promise(resolve=>{
  if(!("indexedDB" in window)){resolve(null);return}
  try{
   const r=indexedDB.open("nextstep-korean-local-packs-v2",1);
   r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains("packs"))r.result.createObjectStore("packs")};
   r.onsuccess=()=>resolve(r.result);r.onerror=()=>resolve(null);r.onblocked=()=>resolve(null);
  }catch(_){resolve(null)}
 });
 return databasePromise;
}
async function localJson(file){
 if(!/^(manifest|pack-common-\d{2})\.json$/.test(file))throw Error("Invalid local Korean data path");
 const database=await db();
 if(database){
  const saved=await new Promise(resolve=>{
   try{const r=database.transaction("packs","readonly").objectStore("packs").get(file);r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>resolve(null)}catch(_){resolve(null)}
  });
  if(saved)return saved;
 }
 const response=await fetch(new URL(file,base),{cache:"default"});
 if(!response.ok)throw Error("NEXTSTEP Korean word pack unavailable: "+file);
 const parsed=await response.json();
 if(database){
  await new Promise(resolve=>{
   try{const t=database.transaction("packs","readwrite");t.objectStore("packs").put(parsed,file);t.oncomplete=resolve;t.onerror=resolve;t.onabort=resolve}catch(_){resolve()}
  });
 }
 return parsed;
}
async function manifest(){
 if(metadata)return metadata;
 const data=await localJson("manifest.json");
 if(data.schema!==2||!Array.isArray(data.files)||data.total!==21187||
  data.files.reduce((n,f)=>n+f.count,0)!==data.total)throw Error("NEXTSTEP Korean dictionary manifest corrupted");
 metadata=data;return data;
}
async function loadPack(spec){
 if(!/^pack-common-\d{2}\.json$/.test(spec.file)||loaded.has(spec.file))return [];
 const data=await localJson(spec.file);
 if(data.schema!==1||data.license!=="CC BY-SA 2.0 KR"||!Array.isArray(data.words)||
  data.words.length!==spec.count)throw Error("Korean dictionary pack count invalid");
 const localSeen=new Set(),accepted=[];
 for(const w of data.words){
  if(!w||typeof w.ko!=="string"||!/^[가-힣][가-힣\s-]{0,48}$/u.test(w.ko)||
   typeof w.en!=="string"||!w.en.trim()||!Array.isArray(w.examples)||
   w.examples.length>3||!w.examples.every(s=>typeof s==="string"&&s.length<=210)||
   !spec.initials.includes(Array.from(w.ko)[0].codePointAt(0).toString(16))||
   localSeen.has(w.ko))throw Error("Invalid sourced Korean word entry in "+spec.file);
  localSeen.add(w.ko);
  if(existing.has(w.ko))continue;
  accepted.push({ko:w.ko,en:w.en,ne:"",level:Number.isInteger(w.level)?w.level:0,
   category:"Extended Dictionary",examples:w.examples,definition:w.definition||""});
 }
 for(const row of accepted){existing.add(row.ko);words.push(row)}
 loaded.add(spec.file);
 return accepted;
}
async function load(){
 if(current)return current;
 current=(async()=>{
  const meta=await manifest(),rows=meta.files;
  for(let offset=0;offset<rows.length;offset+=2){
   const outcomes=await Promise.allSettled(rows.slice(offset,offset+2).map(loadPack));
   const error=outcomes.find(x=>x.status==="rejected");
   const added=outcomes.filter(x=>x.status==="fulfilled").flatMap(x=>x.value);
   window.NextStepKoreanExtraWords=words;
   if(added.length)window.dispatchEvent(new CustomEvent("nextstep-korean-wordpacks-ready",{
    detail:{words:added,total:words.length,expected:meta.total,source:meta.source,license:meta.license}
   }));
   if(error)throw new Error("Cannot load a NEXTSTEP local Korean pack: "+error.reason.message);
   await new Promise(resolve=>setTimeout(resolve,0));
  }
  return words;
 })();
 try{return await current}catch(e){current=null;throw e}
}
window.NextStepKoreanWordPacks=Object.freeze({load,get count(){return words.length},get manifest(){return metadata}});
const nav=document.getElementById("navigation");
nav?.addEventListener("click",event=>{
 const tab=event.target.closest("[data-tab]")?.dataset.tab;
 if(tab==="vocab"||tab==="dictionary"||tab==="cards")
  load().catch(e=>console.warn("NEXTSTEP local Korean dictionary error:",e.message));
});
window.addEventListener("load",()=>{
 const params=new URLSearchParams(location.search),tab=params.get("tab");
 if(location.pathname.includes("/exam/")||["vocab","dictionary","cards"].includes(tab))
  load().catch(e=>console.warn("NEXTSTEP local Korean data unavailable:",e.message));
});
})();
