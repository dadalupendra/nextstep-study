/* NextStep Korean · authentic vocabulary explorer
 * Source is NIKL Korean Basic Dictionary via basickorean/basickorean-vocab.
 * CC BY-SA 2.0 Korea. Original exam papers are linked, not reproduced.
 */
(function () {
 "use strict";
 const $=id=>document.getElementById(id);
 const picker=$("meaningLanguage"),status=$("status"),root=$("results");
 const levelPicker=$("grade"),search=$("search");
 const BASES=[
  "https://cdn.jsdelivr.net/gh/basickorean/basickorean-vocab@main/shards/",
  "https://raw.githubusercontent.com/basickorean/basickorean-vocab/main/shards/"
 ];
 const referenceLanguages=new Set(["mn","ar","zh","vi","th","id","ru","en","ja","fr","es"]);
 const curatedKeys=["ac00","b098","c0ac","d558","c544","d55c","b2e4","b9c8","bc00","c790","d558"];
 const state={words:new Map(),verified:new Set(),keys:[],keysReady:false,loaded:new Set(),pending:new Map(),queue:[],
  mode:"words",page:0,importing:false,stop:false,query:"",lastError:"",bookmarks:new Set(),requestSerial:0};
 let shown=[],debounce=0;
 const trCache=new Map(),requestCache=new Map(),fallbackWords=window.KOREAN_BOOK?.categories||null;
 // Keep verified compact dictionary entries across visits without saving personal notes.
 // IndexedDB is optional: private-mode and storage-restricted browsers still work online.
 let databasePromise=null;
 function database(){
  if(databasePromise)return databasePromise;
  if(!("indexedDB" in window))return Promise.resolve(null);
  databasePromise=new Promise(resolve=>{
   try{
    const req=indexedDB.open("nextstep-korean-licensed-lexicon-v1",1);
    req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains("shards"))db.createObjectStore("shards",{keyPath:"key"})};
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>resolve(null);
    req.onblocked=()=>resolve(null);
   }catch(_){resolve(null)}
  });
  return databasePromise;
 }
 async function storeOffline(key,rows){
  const db=await database();
  if(!db||!rows.length)return;
  await new Promise(resolve=>{
   try{
    const transaction=db.transaction("shards","readwrite");
    transaction.objectStore("shards").put({key,rows});
    transaction.oncomplete=resolve;transaction.onerror=resolve;transaction.onabort=resolve;
   }catch(_){resolve()}
  });
 }
 async function restoreOffline(){
  const db=await database();
  if(!db)return 0;
  let result=[];
  await new Promise(resolve=>{
   try{
    const req=db.transaction("shards","readonly").objectStore("shards").getAll();
    req.onsuccess=()=>{result=Array.isArray(req.result)?req.result:[];resolve()};
    req.onerror=resolve;
   }catch(_){resolve()}
  });
  let restored=0;
  for(const pack of result){
   if(!/^[a-f0-9]{4}$/.test(pack?.key||"")||!Array.isArray(pack.rows))continue;
   for(const word of pack.rows){
    if(!word||!hasKorean(word.ko||"")||typeof word.en!=="string"||!Array.isArray(word.examples))continue;
    state.words.set(word.ko,{...word,source:"NIKL",shard:pack.key});
    state.verified.add(word.ko);restored++;
   }
   state.loaded.add(pack.key);
  }
  updateTotals();return restored;
 }

 const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const hasKorean=s=>/^[가-힣]/u.test(s);
 function announce(message){status.textContent=message;}
 function updateTotals(){
  $("loadedCount").textContent=state.words.size.toLocaleString();
  let count=0;for(const w of state.words.values())if(w.examples.length)count++;
  $("sentenceCount").textContent=count.toLocaleString();
 }
 function loadSaved(){
  try{
   const raw=JSON.parse(localStorage.getItem("nextstep-korean-saved-words-v1")||"[]");
   if(Array.isArray(raw))state.bookmarks=new Set(raw.filter(x=>typeof x==="string"&&x.length<=80).slice(0,500));
  }catch(_){}
 }
 function saveBookmarks(){
  try{localStorage.setItem("nextstep-korean-saved-words-v1",JSON.stringify([...state.bookmarks].slice(0,500)))}catch(_){}
 }
 function keepPreferredLanguage(){
  try{
   const preferred=localStorage.getItem("nextstep-korean-meaning")||
    localStorage.getItem("nextstep-home-lang")||"ne";
   if(window.NextStepLanguages?.has(preferred))picker.value=preferred;
  }catch(_){}
 }
 async function loadJson(file){
  if(!/^(manifest\.json|(core|tr\/[a-z]{2})\/[a-f0-9]{2,8}\.json)$/.test(file))
   throw new Error("Unexpected dictionary resource");
  if(requestCache.has(file))return requestCache.get(file);
  const promise=(async()=>{
   let error;
   for(const base of BASES){
    try{
     const response=await fetch(base+file,{mode:"cors",signal:AbortSignal.timeout(14000)});
     if(!response.ok)throw new Error("HTTP "+response.status);
     return await response.json();
    }catch(e){error=e;}
   }
   throw new Error("Dictionary server unavailable ("+(error?.message||"network")+")");
  })();
  requestCache.set(file,promise);
  try{return await promise}
  catch(error){requestCache.delete(file);throw error}
 }
 const firstGloss=(entry)=>{
  if(!Array.isArray(entry))return "";
  for(const group of entry)if(Array.isArray(group))
   for(const phrase of group)if(Array.isArray(phrase)&&typeof phrase[0]==="string"&&phrase[0].trim())
    return phrase[0].trim();
  return "";
 };
 function parseGrade(value){
  const match=String(value||"").match(/([1-6])급/);
  return match?Number(match[1]):0;
 }
 function appendShard(key,core,english){
  const packed=[];
  if(!core||typeof core!=="object"||Array.isArray(core))throw Error("Invalid core dictionary data");
  if(!english||typeof english!=="object"||Array.isArray(english))throw Error("Missing English meanings");
  for(const [ko,entries] of Object.entries(core)){
   if(!/^[가-힣][가-힣\s-]{0,48}$/u.test(ko)||!Array.isArray(entries))continue;
   if(state.words.has(ko)&&state.words.get(ko).source==="NIKL")continue;
   const gloss=firstGloss(english[ko]);
   if(!gloss||gloss.length>200)continue;
   const examples=[],seen=new Set();
   for(const entry of entries)for(const sense of Array.isArray(entry?.s)?entry.s:[])
    for(const sentence of Array.isArray(sense.ex)?sense.ex:[]){
     if(typeof sentence==="string"&&sentence.length<=210&&sentence.length>6&&/[가-힣]/u.test(sentence)&&!seen.has(sentence)){
      seen.add(sentence);examples.push(sentence);
     }
     if(examples.length>=3)break;
    }
   const entry=entries.find(e=>e?.s?.length)||entries[0]||{};
   const definition=(entry.s||[]).find(s=>typeof s.d==="string")?.d||"";
   state.verified.add(ko);
   const stored={ko,en:gloss,definition,examples:examples.slice(0,3),
    pos:String(entry.p||""),level:parseGrade(entry.lv),shard:key,source:"NIKL"};
   state.words.set(ko,stored);packed.push(stored);
  }
  return packed;
 }
 async function loadKey(key){
  if(state.loaded.has(key))return;
  if(state.pending.has(key))return state.pending.get(key);
  const task=(async()=>{
   const [core,en]=await Promise.all([loadJson("core/"+key+".json"),loadJson("tr/en/"+key+".json")]);
   const entries=appendShard(key,core,en);state.loaded.add(key);updateTotals();
   await storeOffline(key,entries);
  })();
  state.pending.set(key,task);
  try{await task}finally{state.pending.delete(key)}
 }
 async function readManifest(){
  const metadata=await loadJson("manifest.json");
  if(!Array.isArray(metadata.keys))throw Error("Invalid Korean dictionary manifest");
  const keys=[...new Set(metadata.keys.filter(key=>/^[a-f0-9]{4}$/.test(key)&&
   Number.parseInt(key,16)>=0xAC00&&Number.parseInt(key,16)<=0xD7A3))];
  if(!keys.length)throw Error("No Korean dictionary indexes available");
  state.keys=keys;state.keysReady=true;
  state.queue=[...new Set(curatedKeys.concat(keys))].filter(key=>keys.includes(key));
 }
 function getNextKeys(amount){
  const list=[];
  while(state.queue.length&&list.length<amount){
   const candidate=state.queue.shift();
   if(!state.loaded.has(candidate)&&!state.pending.has(candidate))list.push(candidate);
  }
  return list;
 }
 async function loadMore(amount=4){
  if(!state.keysReady){announce("Dictionary manifest has not loaded.");return}
  const next=getNextKeys(amount);
  if(!next.length){announce("All available dictionary sections have been checked.");return}
  announce("Loading "+next.length+" authentic Korean dictionary sections…");
  const done=await Promise.allSettled(next.map(loadKey));
  const good=done.filter(x=>x.status==="fulfilled").length;
  if(good!==next.length){
   state.lastError=String(done.find(x=>x.status==="rejected")?.reason?.message||"network error");
   state.queue.push(...next.filter((k,i)=>done[i].status==="rejected"));
  }
  render();
  announce("Loaded "+state.words.size.toLocaleString()+" unique Korean words from "+state.loaded.size+
   " dictionary sections."+ (good<next.length?" Some sections failed: "+state.lastError:""));
 }
 function filterWords(){
  const q=state.query.trim().toLocaleLowerCase();
  const tier=levelPicker.value;
  let words=[...state.words.values()].filter(w=>{
   if(tier==="1-2"&&!(w.level>=1&&w.level<=2))return false;
   if(tier==="3-4"&&!(w.level>=3&&w.level<=4))return false;
   if(tier==="5-6"&&!(w.level>=5&&w.level<=6))return false;
   if(q&&!(w.ko+" "+w.en+" "+w.definition).toLocaleLowerCase().includes(q))return false;
   if(state.mode==="saved"&&!state.bookmarks.has(w.ko))return false;
   if((state.mode==="daily"||state.mode==="sentences")&&!w.examples.length)return false;
   return true;
  });
  if(state.mode==="daily"){
   const today=new Date().toLocaleDateString("sv-SE",{timeZone:"Asia/Tokyo"});
   const hash=word=>{let v=2166136261;for(const ch of today+"|"+word){v=Math.imul(v^ch.charCodeAt(0),16777619)}return v>>>0};
   words.sort((a,b)=>hash(a.ko)-hash(b.ko));
   words=words.slice(0,12);
  }
  return words;
 }
 function cardHTML(w){
  const saved=state.bookmarks.has(w.ko);
  const example=w.examples[0]||"";
  const koreanDetail=w.definition?"<p class='korean-definition' lang='"+(w.source==="NIKL"?"ko":"ne")+"'>"+esc(w.definition)+"</p>":"";
  return "<article class='word-card' data-word='"+esc(w.ko)+"'>"+
   "<div class='word-head'><h3 lang='ko'>"+esc(w.ko)+"</h3>"+
   "<span class='grade'>"+(w.level?"Grade "+w.level:"Dictionary")+"</span></div>"+
   "<p class='english'><span class='tag'>ENGLISH MEANING</span>"+esc(w.en)+"</p>"+
   koreanDetail+
   (example?"<div class='example'><span class='tag'>AUTHENTIC EXAMPLE · 실생활 예문</span>"+
    "<p class='ko-sentence' lang='ko'>"+esc(example)+"</p></div>":"<p class='helper'>No source example for this entry.</p>")+
   "<div class='card-actions'><button type='button' data-say='"+esc(w.ko)+"'>🔊 Word</button>"+
   (example?"<button type='button' data-say-example='"+esc(w.ko)+"'>🔊 Sentence</button>":"")+
   "<button type='button' data-bookmark='"+esc(w.ko)+"' aria-pressed='"+String(saved)+"'>"+(saved?"★ Saved":"☆ Save")+"</button>"+
   "<button type='button' data-translate='"+esc(w.ko)+"'>🌐 Translate</button></div>"+
   "<p class='translation-result' data-translation-result role='status'></p>"+
   "<small class='tag'>"+(w.source==="NIKL"?"NIKL dictionary data · CC BY-SA 2.0 KR":"NextStep starter lesson")+"</small></article>";
 }
 function render(){
  const matches=filterWords(),maxPages=Math.max(1,Math.ceil(matches.length/12));
  state.page=Math.min(state.page,maxPages-1);
  const start=state.page*12;shown=matches.slice(start,start+12);
  root.innerHTML=shown.length?shown.map(cardHTML).join(""):
   "<div class='no-results'>No matching entry is loaded. Try Korean search, choose another grade, or load more verified words.</div>";
  $("pageInfo").textContent="Page "+(state.page+1)+" / "+maxPages+" · "+matches.length.toLocaleString()+" matches";
  $("prev").disabled=state.page===0;$("next").disabled=state.page>=maxPages-1;
  for(const button of document.querySelectorAll(".modes button")){
   const active=button.dataset.mode===state.mode;
   button.classList.toggle("selected",active);button.setAttribute("aria-pressed",String(active));
  }
  $("loadTarget").textContent=state.importing?"■ Stop after current batch":"📚 Import up to 20,000+";
  updateTotals();
 }
 function say(text){
  if(!("speechSynthesis" in window)||!("SpeechSynthesisUtterance" in window)){
   announce("Korean voice is not supported on this device.");return;
  }
  try{
   speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);
   utterance.lang="ko-KR";utterance.rate=.86;
   const voice=speechSynthesis.getVoices().find(v=>/^ko/i.test(v.lang));
   if(voice)utterance.voice=voice;speechSynthesis.speak(utterance);
  }catch(_){announce("Korean voice unavailable. Check device language and speech settings.")}
 }
 function chosenSourceLang(target){
  if(target==="zh-CN")return "zh";
  return referenceLanguages.has(target)?target:"";
 }
 function decodeHtml(raw){
  const element=document.createElement("textarea");
  element.innerHTML=String(raw);return element.value;
 }
 async function machineTranslate(text,from,to){
  if(!text)return "";
  if(from===to)return text;
  const key=from+"|"+to+"|"+text;
  if(trCache.has(key))return trCache.get(key);
  if(new TextEncoder().encode(text).length>480)throw Error("Text is too large for the translation service");
  const url="https://api.mymemory.translated.net/get?"+new URLSearchParams({q:text,langpair:from+"|"+to});
  const response=await fetch(url,{signal:AbortSignal.timeout(14000)});
  if(!response.ok)throw Error("Translation service HTTP "+response.status);
  const data=await response.json();
  if(Number(data.responseStatus)!==200||data.quotaFinished||!data.responseData?.translatedText||
   /MYMEMORY WARNING|INVALID LANGUAGE/i.test(data.responseData.translatedText))
   throw Error("Translation unavailable for this language or daily quota reached");
  const result=decodeHtml(data.responseData.translatedText);
  if(trCache.size>700)trCache.clear();
  trCache.set(key,result);return result;
 }
 async function sourceGloss(w,target){
  if(target==="en")return w.en;
  if(target==="ko")return w.source==="NIKL"?(w.definition||w.ko):w.ko;
  if(target==="ne"&&w.source!=="NIKL"&&w.definition)return w.definition;
  const code=chosenSourceLang(target);
  if(code){
   try{
    const translations=await loadJson("tr/"+code+"/"+w.shard+".json");
    const translated=firstGloss(translations[w.ko]);
    if(translated)return translated;
   }catch(_){/* Switch to machine translation for unsupported entries. */}
  }
  return machineTranslate(w.en,"en",target);
 }
 async function translateCard(card){
  const w=state.words.get(card.dataset.word);
  if(!w||!card.isConnected)return false;
  const target=picker.value,result=card.querySelector("[data-translation-result]");
  const button=card.querySelector("[data-translate]");
  if(!result||!button)return false;
  ++state.requestSerial;
  button.disabled=true;result.textContent="⏳ Translating study text…";
  try{
   const gloss=await sourceGloss(w,target);
   let sentence="";
   if(w.examples[0])sentence=await machineTranslate(w.examples[0],"ko",target);
   if(!card.isConnected||picker.value!==target)return false;
   result.textContent=gloss+(sentence?"\nExample (machine translation): "+sentence:"")+
    ((target==="en"||target==="ko"||chosenSourceLang(target))?"":"\n(Machine translation; verify important meanings.)");
   result.lang=target;return true;
  }catch(e){
   if(card.isConnected&&picker.value===target)result.textContent="Translation unavailable: "+(e.message||"network error")+". English and Korean source text remain above.";
   return false;
  }finally{button.disabled=false;}
 }
 async function translateVisible(max=8){
  const cards=[...root.querySelectorAll(".word-card")].slice(0,max);
  if(!cards.length)return;
  $("translateVisible").disabled=true;
  let n=0;
  for(const card of cards){
   if(await translateCard(card))n++;
  }
  $("translateVisible").disabled=false;
  announce(n+"/"+cards.length+" visible cards translated to "+picker.value+". Machine translation depends on the external service.");
 }
 async function importTarget(){
  if(state.importing){state.stop=true;announce("Stopping after this dictionary batch…");return}
  if(!state.keysReady){announce("Dictionary manifest is not ready.");return}
  state.importing=true;state.stop=false;render();
  let consecutiveErrors=0;
  try{
   while(!state.stop&&state.verified.size<20001&&state.queue.length){
    const list=getNextKeys(5);
    if(!list.length)break;
    const outcomes=await Promise.allSettled(list.map(loadKey));
    const failed=list.filter((_,i)=>outcomes[i].status==="rejected");
    if(failed.length){state.queue.push(...failed);consecutiveErrors++}
    else consecutiveErrors=0;
    render();
    announce("Verified dictionary words: "+state.verified.size.toLocaleString()+" / 20,001 minimum target · "+
      state.loaded.size+" verified dictionary sections.");
    if(consecutiveErrors>=3){announce("Source network is unavailable or rate-limited; loaded "+
      state.words.size.toLocaleString()+" real entries. Retry when online.");break}
    await new Promise(resolve=>setTimeout(resolve,0));
   }
   if(state.verified.size>=20001)announce("✓ "+state.verified.size.toLocaleString()+
    " unique Korean words imported from licensed dictionary records in this browser session. Translations remain on demand.");
   else if(!state.stop&&!state.queue.length)announce("Dictionary sections exhausted. "+state.words.size.toLocaleString()+
    " unique valid Korean-English entries found. No invented entries were added.");
  }finally{state.importing=false;state.stop=false;render()}
 }
 function addCuratedFallback(){
  if(!fallbackWords)return;
  for(const rows of Object.values(fallbackWords))for(const line of rows){
   const [ko,en,ne,lv]=line.split("|");
   if(!ko||!en||!hasKorean(ko)||state.words.has(ko))continue;
   state.words.set(ko,{ko,en,definition:ne||"",examples:[],level:Number(lv)||0,shard:"",pos:"",source:"NextStep starter"});
  }
  updateTotals();
 }
 document.querySelectorAll("[data-mode]").forEach(btn=>btn.addEventListener("click",()=>{
  state.mode=btn.dataset.mode;state.page=0;render();
 }));
 $("more").addEventListener("click",()=>loadMore(5).catch(e=>announce("Failed to load words: "+e.message)));
 $("loadTarget").addEventListener("click",()=>importTarget().catch(e=>announce("Import failed: "+e.message)));
 $("translateVisible").addEventListener("click",()=>translateVisible(12));
 $("prev").addEventListener("click",()=>{state.page=Math.max(0,state.page-1);render();root.scrollIntoView({behavior:"smooth"})});
 $("next").addEventListener("click",()=>{state.page++;render();root.scrollIntoView({behavior:"smooth"})});
 levelPicker.addEventListener("change",()=>{state.page=0;render()});
 picker.addEventListener("change",()=>{
  try{localStorage.setItem("nextstep-korean-meaning",picker.value);
      localStorage.setItem("nextstep-home-lang",picker.value)}catch(_){}
  render();announce("Selected "+picker.value+". Tap Translate visible cards to view supported meanings and example translations.");
 });
 search.addEventListener("input",()=>{
  clearTimeout(debounce);
  debounce=setTimeout(async()=>{
   state.query=search.value.trim();state.page=0;
   if(hasKorean(state.query)&&state.keysReady){
    const key=Array.from(state.query)[0].codePointAt(0).toString(16);
    if(state.keys.includes(key)&&!state.loaded.has(key)){
     announce("Searching verified Korean dictionary entries for "+state.query+"…");
     try{await loadKey(key)}catch(e){announce("Dictionary search unavailable: "+e.message)}
    }
   }
   render();
  },280);
 });
 root.addEventListener("click",event=>{
  const btn=event.target.closest("button");if(!btn)return;
  const row=btn.closest(".word-card");
  const w=row&&state.words.get(row.dataset.word);
  if(!w)return;
  if(btn.hasAttribute("data-say"))say(w.ko);
  if(btn.hasAttribute("data-say-example")&&w.examples.length)say(w.examples[0]);
  if(btn.hasAttribute("data-bookmark")){
   if(state.bookmarks.has(w.ko))state.bookmarks.delete(w.ko);else state.bookmarks.add(w.ko);
   saveBookmarks();render();
  }
  if(btn.hasAttribute("data-translate"))translateCard(row);
 });
 async function init(){
  loadSaved();
  if(window.NextStepLanguages?.fill)window.NextStepLanguages.fill(picker);
  keepPreferredLanguage();
  addCuratedFallback();
  render();announce("Restoring saved Korean vocabulary…");
  await restoreOffline();
  render();announce("Connecting to the verified Korean learner dictionary…");
  try{
   await readManifest();
   const first=getNextKeys(3);
   const results=await Promise.allSettled(first.map(loadKey));
   if(results.every(r=>r.status==="rejected"))throw Error(String(results[0].reason?.message||"dictionary source unavailable"));
   render();
   announce("Ready: "+state.words.size.toLocaleString()+" unique Korean words. Search Korean or import more authentic entries.");
  }catch(e){
   announce("Full dictionary currently unavailable ("+e.message+"). Starter words remain accessible. Check connection and retry.");
  }
 }
 init();
})();