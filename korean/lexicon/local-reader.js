/* NEXTSTEP KOREAN LOCAL READER · 21,187 sourced terms
 * Vocabulary, Korean definitions, and example sentences served from /korean/lexicon/data/.
 * NIKL Korean Basic Dictionary via basickorean-vocab · CC BY-SA 2.0 Korea.
 * Optional translation is requested inside this page only. No external study navigation.
 */
(()=>{"use strict";
const el=id=>document.getElementById(id);
const root=el("results"),message=el("status"),lang=el("meaningLanguage"),grade=el("grade"),search=el("search");
const base=new URL("./data/",document.currentScript.src);
const words=new Map(),loaded=new Set(),pending=new Map(),searchMap=new Map();
const bookmarked=new Set(),allPacks=[],packMeta=new Map();
let target=0,mode="words",page=0,query="",importing=false,stopImport=false,debounce=0,shown=[];
const translationCache=new Map();
const safe=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const msg=s=>{message.textContent=s};
const hasKo=s=>/^[가-힣]/u.test(s);
let dbPromise;
function db(){
 if(dbPromise)return dbPromise;
 dbPromise=new Promise(resolve=>{
  if(!("indexedDB" in window)){resolve(null);return}
  try{
   const request=indexedDB.open("nextstep-korean-local-packs-v2",1);
   request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains("packs"))request.result.createObjectStore("packs")};
   request.onsuccess=()=>resolve(request.result);
   request.onerror=()=>resolve(null);request.onblocked=()=>resolve(null);
  }catch(_){resolve(null)}
 });
 return dbPromise;
}
async function cached(file){
 const database=await db();if(!database)return null;
 return new Promise(resolve=>{
  try{
   const req=database.transaction("packs","readonly").objectStore("packs").get(file);
   req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>resolve(null);
  }catch(_){resolve(null)}
 });
}
async function cache(file,data){
 const database=await db();if(!database)return;
 await new Promise(resolve=>{
  try{
   const trans=database.transaction("packs","readwrite");
   trans.objectStore("packs").put(data,file);
   trans.oncomplete=resolve;trans.onerror=resolve;trans.onabort=resolve;
  }catch(_){resolve()}
 });
}
async function ownFile(file){
 if(!/^(manifest|pack-common-\d{2})\.json$/.test(file))throw Error("Invalid NEXTSTEP data filename");
 const saved=await cached(file);if(saved)return saved;
 const response=await fetch(new URL(file,base),{cache:"default"});
 if(!response.ok)throw Error("NEXTSTEP vocabulary file not found: "+file+" ("+response.status+")");
 const data=await response.json();
 await cache(file,data);
 return data;
}
function loadedCount(){
 el("loadedCount").textContent=words.size.toLocaleString();
 let withSentence=0;
 for(const w of words.values())if(w.examples.length)withSentence++;
 el("sentenceCount").textContent=withSentence.toLocaleString();
}
function seedStarter(){
 for(const items of Object.values(window.KOREAN_BOOK?.categories||{})){
  for(const row of items){
   const [ko,en,ne,lev]=row.split("|");
   if(!ko||!en||words.has(ko))continue;
   words.set(ko,{ko,en,ne,level:Number(lev)||0,definition:"",examples:[],source:"NextStep"});
  }
 }
}
function remembered(){
 try{
  const list=JSON.parse(localStorage.getItem("nextstep-korean-saved-words-v1")||"[]");
  if(Array.isArray(list))list.filter(x=>typeof x==="string").slice(0,500).forEach(x=>bookmarked.add(x));
 }catch(_){}
}
function save(){
 try{localStorage.setItem("nextstep-korean-saved-words-v1",JSON.stringify([...bookmarked].slice(0,500)))}catch(_){}
}
async function readManifest(){
 const data=await ownFile("manifest.json");
 if(data.schema!==2||!Array.isArray(data.files)||!Number.isInteger(data.total)||data.total<20001)
  throw Error("NEXTSTEP word-manifest validation failed");
 let total=0;
 const unique=new Set();
 for(const row of data.files){
  if(!/^pack-common-\d{2}\.json$/.test(row?.file||"")||
     !Array.isArray(row?.initials)||!Number.isInteger(row?.count)||row.count<1)
   throw Error("Invalid NEXTSTEP word-pack manifest");
  if(packMeta.has(row.file))throw Error("Duplicate NEXTSTEP word-pack");
  packMeta.set(row.file,row);allPacks.push(row.file);
  for(const initial of row.initials){
   if(!/^[a-f0-9]{4}$/.test(initial)||unique.has(initial))throw Error("Conflicting Korean syllable");
   searchMap.set(initial,row.file);unique.add(initial);
  }
  total+=row.count;
 }
 if(data.total!==total)throw Error("NEXTSTEP vocabulary total mismatch");
 target=total;el("catalogCount").textContent=target.toLocaleString();
}
function isValid(w,info){
 return w&&typeof w.ko==="string"&&/^[가-힣][가-힣\s-]{0,48}$/u.test(w.ko)&&
  info.initials.includes(Array.from(w.ko)[0].codePointAt(0).toString(16))&&
  typeof w.en==="string"&&!!w.en.trim()&&w.en.length<=200&&
  Array.isArray(w.examples)&&w.examples.length<=3&&
  w.examples.every(s=>typeof s==="string"&&s.length<=210)&&
  Number.isInteger(w.level)&&w.level>=0&&w.level<=6;
}
async function loadPack(file){
 if(loaded.has(file))return;
 if(pending.has(file))return pending.get(file);
 if(!packMeta.has(file))throw Error("Unknown NEXTSTEP vocabulary pack");
 const work=(async()=>{
  const info=packMeta.get(file),pack=await ownFile(file);
  if(pack.schema!==1||pack.license!=="CC BY-SA 2.0 KR"||!Array.isArray(pack.words)||
     pack.words.length!==info.count)throw Error("Invalid or incomplete Korean pack "+file);
  const seen=new Set();
  for(const word of pack.words){
   if(!isValid(word,info)||seen.has(word.ko))throw Error("Repeated or invalid Korean entry in "+file);
   seen.add(word.ko);
  }
  for(const word of pack.words)words.set(word.ko,{...word,source:"NIKL"});
  loaded.add(file);loadedCount();
 })();
 pending.set(file,work);
 try{await work}finally{pending.delete(file)}
}
function filtered(){
 const q=query.toLocaleLowerCase(),tier=grade.value;
 let found=[...words.values()].filter(w=>{
  if(q&&!(w.ko+" "+w.en+" "+(w.ne||"")+" "+(w.definition||"")).toLocaleLowerCase().includes(q))return false;
  if(tier==="1-2"&&!(w.level>=1&&w.level<=2))return false;
  if(tier==="3-4"&&!(w.level>=3&&w.level<=4))return false;
  if(tier==="5-6"&&!(w.level>=5&&w.level<=6))return false;
  if(mode==="saved"&&!bookmarked.has(w.ko))return false;
  if((mode==="daily"||mode==="sentences")&&!w.examples.length)return false;
  return true;
 });
 if(mode==="daily"){
  const day=new Date().toLocaleDateString("sv-SE",{timeZone:"Asia/Tokyo"});
  function hash(word){let h=2166136261;for(const c of day+"|"+word)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
  found.sort((a,b)=>hash(a.ko)-hash(b.ko));return found.slice(0,12);
 }
 return found;
}
function card(w){
 const sample=mode==="sentences"?w.examples:w.examples.slice(0,1);
 const saved=bookmarked.has(w.ko);
 return "<article class='word-card' data-word='"+safe(w.ko)+"'>"+
  "<div class='word-head'><h3 lang='ko'>"+safe(w.ko)+"</h3><span class='grade'>"+(w.level?"Grade "+w.level:"Dictionary")+"</span></div>"+
  "<p class='english'><span class='tag'>ENGLISH MEANING</span>"+safe(w.en)+"</p>"+
  (w.definition?"<p class='korean-definition' lang='ko'>"+safe(w.definition)+"</p>":"")+
  sample.map((sentence,i)=>"<div class='example'><span class='tag'>KOREAN EXAMPLE "+(i+1)+"</span><p class='ko-sentence' lang='ko'>"+safe(sentence)+"</p>"+
   "<button type='button' data-sentence='"+i+"'>🔊 Listen to sentence</button></div>").join("")+
  (!sample.length?"<p class='helper'>No example sentence in this source entry.</p>":"")+
  "<div class='card-actions'><button type='button' data-say='1'>🔊 Word</button>"+
  "<button type='button' data-save='1' aria-pressed='"+saved+"'>"+(saved?"★ Saved":"☆ Save")+"</button>"+
  "<button type='button' data-translate='1'>🌐 Meaning &amp; sentence</button></div>"+
  "<p class='translation-result' role='status'></p><small class='tag'>"+
   (w.source==="NIKL"?"NIKL · CC BY-SA 2.0 Korea":"NextStep starter lesson")+
  "</small></article>";
}
function render(){
 loadedCount();
 const data=filtered(),pages=Math.max(1,Math.ceil(data.length/12));page=Math.min(page,pages-1);
 shown=data.slice(page*12,page*12+12);
 root.innerHTML=shown.length?shown.map(card).join(""):
  "<div class='no-results'>No match loaded. Search Korean, change filter, or load more entries from NextStep's local word files.</div>";
 el("pageInfo").textContent="Page "+(page+1)+" / "+pages+" · "+data.length.toLocaleString()+" matches";
 el("prev").disabled=page===0;el("next").disabled=page>=pages-1;
 for(const b of document.querySelectorAll(".modes [data-mode]")){
  const selected=b.dataset.mode===mode;b.classList.toggle("selected",selected);b.setAttribute("aria-pressed",String(selected));
 }
 el("loadTarget").textContent=importing?"■ Stop import":"📚 Load all 21,187 local words";
}
function say(content){
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){
  msg("Your device has no Korean text-to-speech voice.");return;
 }
 speechSynthesis.cancel();
 const u=new SpeechSynthesisUtterance(content);u.lang="ko-KR";u.rate=.87;
 const voice=speechSynthesis.getVoices().find(v=>/^ko/i.test(v.lang));
 if(voice)u.voice=voice;
 speechSynthesis.speak(u);
}
async function machineTranslate(content,from,to){
 if(from===to)return content;
 const id=from+"|"+to+"|"+content;
 if(translationCache.has(id))return translationCache.get(id);
 if(new TextEncoder().encode(content).length>480)throw Error("Study text exceeds translation size limit");
 const url="https://api.mymemory.translated.net/get?"+
  new URLSearchParams({q:content,langpair:from+"|"+to});
 const response=await fetch(url,{signal:AbortSignal.timeout(14000)});
 if(!response.ok)throw Error("Translator not available");
 const data=await response.json();
 if(Number(data.responseStatus)!==200||data.quotaFinished||
    !data.responseData?.translatedText||/MYMEMORY WARNING/i.test(data.responseData.translatedText))
  throw Error("Translation unsupported or service quota reached");
 const html=document.createElement("textarea");html.innerHTML=data.responseData.translatedText;
 const result=html.value;
 if(translationCache.size>500)translationCache.clear();
 translationCache.set(id,result);return result;
}
async function translated(cardElement){
 const word=words.get(cardElement?.dataset.word),targetLang=lang.value;
 if(!word)return false;
 const button=cardElement.querySelector("[data-translate]"),box=cardElement.querySelector(".translation-result");
 button.disabled=true;box.textContent="Translating inside NEXTSTEP…";
 try{
  let gloss="";
  if(targetLang==="en")gloss=word.en;
  else if(targetLang==="ko")gloss=word.definition||word.ko;
  else if(targetLang==="ne"&&word.ne)gloss=word.ne;
  else gloss=await machineTranslate(word.en,"en",targetLang);
  const example=word.examples[0];
  let exampleMeaning="";
  if(example)exampleMeaning=await machineTranslate(example,"ko",targetLang);
  if(!cardElement.isConnected||lang.value!==targetLang)return false;
  box.textContent=gloss+(exampleMeaning?"\nExample (machine translation): "+exampleMeaning:"")+
   (targetLang!=="en"&&targetLang!=="ko"&&!word.ne?"\nCheck automated translations before relying on them.":"");
  box.lang=targetLang;return true;
 }catch(e){
  if(cardElement.isConnected)box.textContent="Translation unavailable: "+e.message+". Original English and Korean remain above.";
  return false;
 }finally{button.disabled=false}
}
async function loadMore(amount=3){
 const next=allPacks.filter(file=>!loaded.has(file)&&!pending.has(file)).slice(0,amount);
 if(!next.length){msg("All "+target.toLocaleString()+" locally hosted Korean words are already loaded.");return}
 const result=await Promise.allSettled(next.map(loadPack));
 render();
 const errors=result.filter(x=>x.status==="rejected").map(x=>x.reason?.message||String(x.reason));
 msg("NEXTSTEP words loaded: "+words.size.toLocaleString()+" / "+target.toLocaleString()+
  (errors.length?" · "+errors.length+" local packs failed: "+errors[0]:""));
}
async function importAll(){
 if(importing){stopImport=true;msg("Stopping the import after this local pack group…");return}
 importing=true;stopImport=false;render();
 let faults=0;
 try{
  while(!stopImport&&allPacks.some(file=>!loaded.has(file))){
   const next=allPacks.filter(file=>!loaded.has(file)).slice(0,3);
   if(!next.length)break;
   const result=await Promise.allSettled(next.map(loadPack));
   if(result.some(r=>r.status==="rejected"))faults++;else faults=0;
   render();msg("Loading from NEXTSTEP: "+words.size.toLocaleString()+
    " words · "+loaded.size+" of "+allPacks.length+" local packs");
   if(faults>=2){msg("Some local word files are unavailable. "+words.size.toLocaleString()+" words are ready; retry later.");break}
   await new Promise(resolve=>setTimeout(resolve,0));
  }
  if(loaded.size===allPacks.length)msg("✓ All "+target.toLocaleString()+
   " locally hosted Korean dictionary words are available here. No external study website needed.");
 }finally{importing=false;stopImport=false;render()}
}
for(const b of document.querySelectorAll(".modes [data-mode]"))
 b.addEventListener("click",()=>{mode=b.dataset.mode;page=0;render()});
el("more").addEventListener("click",()=>loadMore(3));
el("loadTarget").addEventListener("click",()=>importAll());
el("translateVisible").addEventListener("click",async()=>{
 const btn=el("translateVisible");btn.disabled=true;
 let ok=0;for(const article of [...root.querySelectorAll(".word-card")])if(await translated(article))ok++;
 btn.disabled=false;msg(ok+" visible Korean entries translated into "+lang.value+". Other-language translation needs internet.");
});
el("prev").addEventListener("click",()=>{page=Math.max(0,page-1);render();root.scrollIntoView({behavior:"smooth"})});
el("next").addEventListener("click",()=>{page++;render();root.scrollIntoView({behavior:"smooth"})});
grade.addEventListener("change",()=>{page=0;render()});
lang.addEventListener("change",()=>{
 try{localStorage.setItem("nextstep-korean-meaning",lang.value);localStorage.setItem("nextstep-home-lang",lang.value)}catch(_){}
 render();msg("Language: "+lang.value+". Tap Translate to display meaning and sentence in this page.");
});
search.addEventListener("input",()=>{
 clearTimeout(debounce);
 debounce=setTimeout(async()=>{
  query=search.value.trim();page=0;
  if(hasKo(query)){
   const key=Array.from(query)[0].codePointAt(0).toString(16),file=searchMap.get(key);
   if(file&&!loaded.has(file)){
    msg("Searching NEXTSTEP's Korean word files…");
    try{await loadPack(file)}catch(e){msg("This local word pack could not load: "+e.message)}
   }
  }
  render();
 },200);
});
root.addEventListener("click",e=>{
 const button=e.target.closest("button"),article=button?.closest(".word-card");
 if(!article)return;
 const word=words.get(article.dataset.word);
 if(!word)return;
 if(button.hasAttribute("data-say"))say(word.ko);
 else if(button.hasAttribute("data-sentence")){
  const i=Number(button.dataset.sentence);if(word.examples[i])say(word.examples[i]);
 }else if(button.hasAttribute("data-save")){
  if(bookmarked.has(word.ko))bookmarked.delete(word.ko);else bookmarked.add(word.ko);
  save();render();
 }else if(button.hasAttribute("data-translate"))translated(article);
});
(async()=>{
 remembered();seedStarter();
 window.NextStepLanguages?.fill?.(lang);
 try{
  const preferred=localStorage.getItem("nextstep-korean-meaning")||localStorage.getItem("nextstep-home-lang");
  if(window.NextStepLanguages?.has?.(preferred))lang.value=preferred;
 }catch(_){}
 render();msg("Opening NEXTSTEP's own Korean vocabulary files…");
 try{
  await readManifest();
  await loadMore(2);
  msg(target.toLocaleString()+" Korean words are stored in NEXTSTEP. Search a Korean word or choose Load all.");
 }catch(e){msg("Local vocabulary files could not open: "+e.message+". Starter Korean words are still available.")}
})();
})();
