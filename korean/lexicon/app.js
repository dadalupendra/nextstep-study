/* NextStep Korean Library — in-app, first-party word, sentence and quiz reader.
 * Dictionary content: NIKL Korean Basic Dictionary via basickorean-vocab,
 * CC BY-SA 2.0 Korea; details in ./data/ATTRIBUTION.md.
 * No external study site or third-party vocabulary loading.
 */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const view=$("results"),status=$("status"),language=$("meaningLanguage");
const grade=$("grade"),search=$("search");
const files=Array.from({length:14},(_,i)=>"pack-common-"+String(i+1).padStart(2,"0")+".json");
const pagesize=12,sourceWords=new Map(),curated=new Map(),saved=new Set();
const loaded=new Set(),failed=new Set(),translations=new Map();
const state={mode:"words",page:0,query:"",loading:false,expected:null,quiz:null,sequence:0};
const modes=["words","sentences","daily","saved","quiz"];
const clean=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const label=date=>date.toLocaleDateString("sv-SE",{timeZone:"Asia/Tokyo"});
const day=()=>label(new Date());
const update=msg=>{status.textContent=msg};
let filterTimer=0,dbPromise=null;
function getDB(){
 if(dbPromise)return dbPromise;
 if(!window.indexedDB)return Promise.resolve(null);
 dbPromise=new Promise(resolve=>{
  try{
   const request=indexedDB.open("nextstep-korean-local-dictionary-v1",1);
   request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains("packs"))request.result.createObjectStore("packs")};
   request.onsuccess=()=>resolve(request.result);
   request.onerror=()=>resolve(null);
   request.onblocked=()=>resolve(null);
  }catch(_){resolve(null)}
 });
 return dbPromise;
}
async function diskRead(filename){
 const db=await getDB();
 if(!db)return null;
 return new Promise(resolve=>{
  try{
   const request=db.transaction("packs","readonly").objectStore("packs").get(filename);
   request.onsuccess=()=>resolve(request.result||null);
   request.onerror=()=>resolve(null);
  }catch(_){resolve(null)}
 });
}
async function diskWrite(filename,content){
 const db=await getDB();
 if(!db)return;
 await new Promise(resolve=>{
  try{
   const tx=db.transaction("packs","readwrite");tx.objectStore("packs").put(content,filename);
   tx.oncomplete=resolve;tx.onerror=resolve;tx.onabort=resolve;
  }catch(_){resolve()}
 });
}
function readLocalProgress(){
 try{
  const values=JSON.parse(localStorage.getItem("nextstep-korean-saved-words-v1")||"[]");
  if(Array.isArray(values))for(const x of values.slice(0,1000))if(typeof x==="string"&&x.length<=80)saved.add(x);
 }catch(_){}
}
function storeSaved(){
 try{localStorage.setItem("nextstep-korean-saved-words-v1",JSON.stringify([...saved].slice(0,1000)))}catch(_){}
}
function readCurated(){
 const book=window.KOREAN_BOOK;
 if(!book?.categories)return;
 for(const lines of Object.values(book.categories))for(const line of lines){
  const [ko,en,ne,rank]=String(line).split("|");
  if(!ko||!en||curated.has(ko))continue;
  const w={ko,en,ne,level:Number(rank)||0,definition:"",examples:[],source:"NextStep starter"};
  curated.set(ko,w);
 }
}
function insertPack(filename,body){
 if(!body||body.schema!==1||!Array.isArray(body.words)||body.words.length>6000)return false;
 let added=0;
 for(const item of body.words){
  if(!item||typeof item.ko!=="string"||!/[가-힣]/u.test(item.ko)||
    typeof item.en!=="string"||!item.en.trim()||item.ko.length>75||item.en.length>240)continue;
  const examples=Array.isArray(item.examples)?item.examples.filter(
    s=>typeof s==="string"&&s.length<=230&&/[가-힣]/u.test(s)).slice(0,3):[];
  if(sourceWords.has(item.ko))continue;
  sourceWords.set(item.ko,{
   ko:item.ko,en:item.en,ne:curated.get(item.ko)?.ne||"",
   definition:typeof item.definition==="string"?item.definition.slice(0,550):"",
   examples,level:Number.isInteger(item.level)&&item.level>=1&&item.level<=6?item.level:0,
   source:"NIKL",file:filename
  });
  added++;
 }
 loaded.add(filename);failed.delete(filename);
 return true;
}
async function fetchPack(filename){
 if(!files.includes(filename))throw Error("Unexpected pack name");
 let body=null,fromCache=false;
 try{
  const response=await fetch("./data/"+filename,{cache:"force-cache"});
  if(!response.ok)throw Error("HTTP "+response.status);
  body=await response.json();
 }catch(error){
  body=await diskRead(filename);
  fromCache=true;
  if(!body)throw new Error("Local app data could not load: "+error.message);
 }
 if(!insertPack(filename,body))throw Error("Invalid local Korean word pack: "+filename);
 if(!fromCache)await diskWrite(filename,body);
}
function stats(){
 $("loadedCount").textContent=sourceWords.size.toLocaleString();
 let examples=0;for(const word of sourceWords.values())if(word.examples.length)examples++;
 $("sentenceCount").textContent=examples.toLocaleString();
 if($("loadedPacks"))$("loadedPacks").textContent=loaded.size+" / "+files.length+" data packs";
 if($("expectedCount"))$("expectedCount").textContent=(state.expected||"21,187")+" words";
}
function allWords(){
 const list=[...sourceWords.values()];
 for(const [ko,w] of curated)if(!sourceWords.has(ko))list.push(w);
 return list;
}
function filterWords(){
 const term=state.query.trim().toLocaleLowerCase(),tier=grade.value;
 let arr=allWords().filter(w=>{
  if(tier==="1-2"&&!(w.level>=1&&w.level<=2))return false;
  if(tier==="3-4"&&!(w.level>=3&&w.level<=4))return false;
  if(tier==="5-6"&&!(w.level>=5&&w.level<=6))return false;
  if(term&&!(w.ko+" "+w.en+" "+w.ne+" "+w.definition).toLocaleLowerCase().includes(term))return false;
  if(state.mode==="saved"&&!saved.has(w.ko))return false;
  if((state.mode==="daily"||state.mode==="sentences")&&!w.examples.length)return false;
  return true;
 });
 if(state.mode==="daily"){
  const seed=day();
  const rank=(word)=>{let h=2166136261;for(const character of seed+word){h=Math.imul(h^character.charCodeAt(0),16777619)}return h>>>0};
  arr.sort((a,b)=>rank(a.ko)-rank(b.ko));
  arr=arr.slice(0,12);
 }else if(state.mode!=="quiz"){
  arr.sort((a,b)=>a.ko.localeCompare(b.ko,"ko"));
 }
 return arr;
}
function picture(word){
 const pic=window.NextStepKoreanPictures?.[word.ko];
 if(!pic||!/^[a-z]{2,30}$/.test(pic.file||""))return "";
 return "<img class='local-picture' alt='"+clean(pic.alt||word.ko)+"' loading='lazy' width='62' height='62' src='../illustrations/"+clean(pic.file)+".svg'>";
}
function card(word){
 const example=word.examples[0]||"",marked=saved.has(word.ko);
 const definition=word.definition?"<p class='korean-definition' lang='ko'>"+clean(word.definition)+"</p>":"";
 const translation=language.value==="ne"&&word.ne?word.ne:word.en;
 return "<article class='word-card' data-word='"+clean(word.ko)+"'>"+
 "<div class='word-head'><div><h3 lang='ko'>"+clean(word.ko)+"</h3>"+
 "<span class='tag'>"+(word.level?"Learner grade "+word.level:"Dictionary / ungraded")+"</span></div>"+picture(word)+"</div>"+
 "<p class='english'>"+clean(translation)+"</p>"+definition+
 (example?"<div class='example'><small class='tag'>KOREAN EXAMPLE · 예문</small><p class='ko-sentence' lang='ko'>"+clean(example)+"</p></div>":
 "<p class='helper'>No source example attached to this entry.</p>")+
 "<div class='card-actions'><button type='button' data-say='word' aria-label='Listen to Korean word'>🔊 Word</button>"+
 (example?"<button type='button' data-say='sentence'>🔊 Sentence</button>":"")+
 "<button type='button' data-save='1' aria-pressed='"+marked+"'>"+(marked?"★ Saved":"☆ Save")+"</button>"+
 "<button type='button' data-translate='1'>🌐 Meaning</button></div>"+
 "<p class='translation-result' data-result role='status'></p>"+
 "<span class='tag'>"+(word.source==="NIKL"?"Korean Basic Dictionary · CC BY-SA 2.0 KR":"NextStep curated starter word")+"</span></article>";
}
function showCards(){
 const arr=filterWords();const last=Math.max(1,Math.ceil(arr.length/pagesize));
 state.page=Math.max(0,Math.min(state.page,last-1));
 const current=arr.slice(state.page*pagesize,(state.page+1)*pagesize);
 view.innerHTML=current.length?current.map(card).join(""):
  "<div class='no-results'>No matching Korean words are loaded. Try another search, level or study section.</div>";
 $("pageInfo").textContent="Page "+(state.page+1)+" / "+last+" · "+arr.length.toLocaleString()+" matches";
 $("prev").disabled=state.page===0;
 $("next").disabled=state.page>=last-1;
}
function hash32(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
function shuffle(list,seed){
 const a=[...list];let h=hash32(seed);
 for(let i=a.length-1;i>0;i--){h=(Math.imul(1664525,h)+1013904223)>>>0;const j=h%(i+1);[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
function startQuiz(){
 const eligible=allWords().filter(w=>w.ko&&w.en&&(!grade.value.includes("-")||
  (grade.value==="1-2"?w.level>=1&&w.level<=2:grade.value==="3-4"?w.level>=3&&w.level<=4:w.level>=5&&w.level<=6)));
 const pool=shuffle(eligible,day()+"|Korean quiz").filter(w=>w.en.length<=95);
 const used=new Set(),questions=[];
 for(const word of pool){
  if(questions.length===10)break;
  if(used.has(word.en))continue;
  const distractors=shuffle(eligible,word.ko+" distractors").filter(w=>w.ko!==word.ko&&w.en!==word.en&&w.en.length<=95);
  const options=[],set=new Set([word.en]);
  for(const d of distractors){if(set.has(d.en))continue;set.add(d.en);options.push(d.en);if(options.length===3)break}
  if(options.length<3)continue;
  used.add(word.en);
  questions.push({ko:word.ko,answer:word.en,options:shuffle([word.en,...options],word.ko+day())});
 }
 state.quiz={questions,index:0,score:0,choice:null};
}
function showQuiz(){
 if(!state.quiz)startQuiz();
 const q=state.quiz;
 if(!q.questions.length){view.innerHTML="<div class='no-results'>Load local word data to begin the quiz.</div>";return}
 if(q.index>=q.questions.length){
  const summary=q.score+" / "+q.questions.length;
  try{localStorage.setItem("nextstep-korean-last-quiz-v1",JSON.stringify({date:day(),score:q.score,total:q.questions.length}))}catch(_){}
  view.innerHTML="<section class='quiz-panel'><h2>🎉 오늘의 퀴즈 완료</h2><p>Daily Korean practice completed.</p><strong class='quiz-score'>"+summary+"</strong><button type='button' data-quiz-restart='1'>↻ Practice again</button></section>";
  return;
 }
 const item=q.questions[q.index],locked=q.choice!==null;
 view.innerHTML="<section class='quiz-panel'><span class='tag'>NEXTSTEP ORIGINAL QUIZ · "+(q.index+1)+" / "+q.questions.length+"</span>"+
 "<h2 lang='ko'>"+clean(item.ko)+"</h2><p>Choose the correct English meaning of this Korean word.</p>"+
 "<div class='quiz-options'>"+item.options.map((text,i)=>{
  const selected=locked&&i===q.choice,correct=locked&&text===item.answer;
  return "<button type='button' data-choice='"+i+"' "+(locked?"disabled":"")+
  " class='"+(correct?"correct":selected?"wrong":"")+"'>"+(i+1)+". "+clean(text)+"</button>"
 }).join("")+"</div>"+
 (locked?"<p class='quiz-feedback'>"+(item.options[q.choice]===item.answer?"✅ Correct!":"Correct meaning: "+clean(item.answer))+"</p><button type='button' data-quiz-next='1'>"+(q.index===q.questions.length-1?"Finish quiz":"Next question →")+"</button>":"")+"</section>";
 $("prev").disabled=true;$("next").disabled=true;$("pageInfo").textContent="Practice · "+(q.index+1)+" / "+q.questions.length;
}
function render(){
 for(const button of document.querySelectorAll("[data-mode]")){
  const active=button.dataset.mode===state.mode;
  button.classList.toggle("selected",active);button.setAttribute("aria-pressed",String(active));
 }
 if(state.mode==="quiz")showQuiz();
 else showCards();
 stats();
}
function playKorean(text){
 if(!("speechSynthesis" in window)||!("SpeechSynthesisUtterance" in window)){update("Korean TTS is not supported on this device.");return}
 try{
  speechSynthesis.cancel();const sound=new SpeechSynthesisUtterance(text);
  sound.lang="ko-KR";sound.rate=.86;
  const voice=speechSynthesis.getVoices().find(v=>/^ko/i.test(v.lang));
  if(voice)sound.voice=voice;
  speechSynthesis.speak(sound);
 }catch(_){update("Korean voice unavailable on this device.")}
}
function decodeHTML(value){
 const t=document.createElement("textarea");t.innerHTML=value;return t.value;
}
async function translate(text,src,dst){
 if(src===dst)return text;
 if(!text?.trim())return "";
 if(new TextEncoder().encode(text).length>440)throw Error("This example is too long for the free translator");
 const cachekey=src+"|"+dst+"|"+text;
 if(translations.has(cachekey))return translations.get(cachekey);
 // Only Korean study text is sent, never bookmarks, device identity or notes.
 const req=await fetch("https://api.mymemory.translated.net/get?"+new URLSearchParams({q:text,langpair:src+"|"+dst}),{signal:AbortSignal.timeout(14000)});
 if(!req.ok)throw Error("Translation service is unavailable");
 const result=await req.json();
 if(Number(result.responseStatus)!==200||result.quotaFinished||
  !result.responseData?.translatedText||/MYMEMORY WARNING/i.test(result.responseData.translatedText))
  throw Error("This language is unavailable or translation quota was reached");
 const value=decodeHTML(result.responseData.translatedText);
 if(translations.size>500)translations.clear();
 translations.set(cachekey,value);return value;
}
async function translateCard(element){
 if(!element?.isConnected)return false;
 const word=sourceWords.get(element.dataset.word)||curated.get(element.dataset.word);
 if(!word)return false;
 const target=language.value,out=element.querySelector("[data-result]");
 const button=element.querySelector("[data-translate]");
 if(!out||!button)return false;
 button.disabled=true;
 out.textContent="⏳ Translating inside NextStep…";
 try{
  let gloss=target==="en"?word.en:target==="ko"?(word.definition||word.ko):
   target==="ne"&&word.ne?word.ne:await translate(word.en,"en",target);
  let sentence="";
  if(word.examples.length){
   sentence=target==="ko"?word.examples[0]:await translate(word.examples[0],"ko",target);
  }
  if(element.isConnected&&language.value===target){
   out.textContent=gloss+(sentence?"\nExample: "+sentence:"")+
    ((target==="en"||target==="ko"||(target==="ne"&&word.ne))?"":"\n(Machine translation: verify before relying on it.)");
   out.lang=target;
  }
  return true;
 }catch(error){
  if(element.isConnected)out.textContent="Translation not available: "+error.message+". Korean and English remain available.";
  return false;
 }finally{button.disabled=false}
}
async function translateVisible(){
 const cards=[...view.querySelectorAll(".word-card")];
 const button=$("translateVisible");button.disabled=true;
 let successful=0;
 for(const card of cards){if(await translateCard(card))successful++;else break}
 button.disabled=false;
 update(successful+"/"+cards.length+" visible words translated in NextStep. Other languages may require the online translation service.");
}
async function loadAll(){
 if(state.loading)return;
 state.loading=true;failed.clear();
 try{
  let manifest;
  try{
   const r=await fetch("./data/index.json",{cache:"force-cache"});
   if(r.ok)manifest=await r.json();
   if(manifest?.schema===1&&manifest.total>=20000)state.expected=manifest.total;
  }catch(_){}
  for(let offset=0;offset<files.length;offset+=3){
   const group=files.slice(offset,offset+3).filter(f=>!loaded.has(f));
   if(!group.length)continue;
   const results=await Promise.allSettled(group.map(fetchPack));
   results.forEach((r,i)=>{if(r.status==="rejected")failed.add(group[i])});
   update("📚 In-app Korean word data: "+sourceWords.size.toLocaleString()+
    " unique entries · "+loaded.size+"/"+files.length+" local packs.");
   render();
   await new Promise(resolve=>setTimeout(resolve,0));
  }
  if(!failed.size)update("✅ "+sourceWords.size.toLocaleString()+
   " authentic Korean words loaded inside NEXTSTEP Study. "+loaded.size+" locally hosted data packs ready.");
  else update("⚠️ "+sourceWords.size.toLocaleString()+" words loaded. "+
   failed.size+" local packs unavailable; tap Retry local data to restore them.");
 }finally{state.loading=false;render()}
}
async function retryFailed(){
 if(state.loading)return;
 if(!failed.size){update("All local word packs are already loaded.");return}
 state.loading=true;
 try{
  const list=[...failed];let successes=0;
  for(let i=0;i<list.length;i+=3){
   const slice=list.slice(i,i+3),out=await Promise.allSettled(slice.map(fetchPack));
   successes+=out.filter(x=>x.status==="fulfilled").length;
   render();
  }
  update("Restored "+successes+" missing local packs. Available words: "+sourceWords.size.toLocaleString());
 }finally{state.loading=false;render()}
}
function setMode(mode){
 if(!modes.includes(mode))return;
 state.mode=mode;state.page=0;
 if(mode==="quiz")state.quiz=null;
 render();
}
document.querySelectorAll("[data-mode]").forEach(button=>button.addEventListener("click",()=>setMode(button.dataset.mode)));
$("retry").addEventListener("click",()=>retryFailed());
$("translateVisible").addEventListener("click",()=>translateVisible());
$("prev").addEventListener("click",()=>{state.page=Math.max(0,state.page-1);render();view.scrollIntoView({behavior:"smooth"})});
$("next").addEventListener("click",()=>{state.page++;render();view.scrollIntoView({behavior:"smooth"})});
grade.addEventListener("change",()=>{state.page=0;if(state.mode==="quiz")state.quiz=null;render()});
search.addEventListener("input",()=>{clearTimeout(filterTimer);filterTimer=setTimeout(()=>{
 state.query=search.value.trim();state.page=0;render();
},160)});
language.addEventListener("change",()=>{
 try{localStorage.setItem("nextstep-korean-meaning",language.value);localStorage.setItem("nextstep-home-lang",language.value)}catch(_){}
 render();update("Language changed to "+language.value+". Meaning translation stays inside this app.");
});
view.addEventListener("click",event=>{
 const button=event.target.closest("button");if(!button)return;
 if(button.hasAttribute("data-choice")){
  const quiz=state.quiz,choice=Number(button.dataset.choice);
  if(!quiz||quiz.choice!==null||!Number.isInteger(choice)||choice<0||choice>3)return;
  quiz.choice=choice;
  if(quiz.questions[quiz.index].options[choice]===quiz.questions[quiz.index].answer)quiz.score++;
  render();return;
 }
 if(button.hasAttribute("data-quiz-next")){
  if(state.quiz){state.quiz.index++;state.quiz.choice=null;render()}return;
 }
 if(button.hasAttribute("data-quiz-restart")){state.quiz=null;render();return}
 const card=button.closest(".word-card");
 const word=card&&(sourceWords.get(card.dataset.word)||curated.get(card.dataset.word));
 if(!word)return;
 if(button.dataset.say==="word")playKorean(word.ko);
 if(button.dataset.say==="sentence"&&word.examples.length)playKorean(word.examples[0]);
 if(button.hasAttribute("data-save")){
  if(saved.has(word.ko))saved.delete(word.ko);else saved.add(word.ko);
  storeSaved();render();
 }
 if(button.hasAttribute("data-translate"))translateCard(card);
});
async function init(){
 readSaved();
 readCurated();
 if(window.NextStepLanguages?.fill)window.NextStepLanguages.fill(language);
 try{
  const chosen=localStorage.getItem("nextstep-korean-meaning")||localStorage.getItem("nextstep-home-lang");
  if(chosen&&[...language.options].some(x=>x.value===chosen))language.value=chosen;
 }catch(_){}
 render();
 update("📖 Opening Korean words from NEXTSTEP's own library…");
 await loadAll();
}
function readSaved(){readLocalProgress();}
init().catch(e=>update("Study screen failed to initialize: "+e.message));
})();