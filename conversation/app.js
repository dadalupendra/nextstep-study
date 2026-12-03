/* NextStep Conversation Coach: guided Japanese/Korean everyday speaking.
   Locally authored roleplay, not an unrestricted AI/clinical translator.
   Microphone and TTS use browser/device capabilities. */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const corpus=window.NextStepConversationData;
if(!corpus||!Array.isArray(corpus.scenarios)||corpus.scenarios.length<20){$("chatMessages").textContent="Conversation data unavailable. Reload NextStep.";return;}
const byId=new Map(corpus.scenarios.map(x=>[x.id,x]));
const allowedLangs=new Set(["ja","ko"]);
const params=new URLSearchParams(location.search);
const state={
 lang:allowedLangs.has(params.get("lang"))?params.get("lang"):"ja",
 level:["beginner","intermediate","advanced"].includes(params.get("level"))?params.get("level"):"beginner",
 place:byId.has(params.get("place"))?params.get("place"):"restaurant",
 category:"all",search:"",turn:0,mode:"guided",aiEnabled:false,aiSession:null,aiRequest:0,finished:false,attempts:0,freeStep:0,
 latestBot:"",latestSample:"",hintsShown:false,recognition:null,listening:false
};
const loc={ja:"ja-JP",ko:"ko-KR"};
const labels={
 ja:{partner:"会話パートナー",user:"あなた",placeholder:"日本語で返事を書いてください…",talk:"日本語で話しましょう。",sample:"例文",listen:"日本語の声で練習してください。"},
 ko:{partner:"대화 파트너",user:"나",placeholder:"한국어로 대답해 보세요…",talk:"한국어로 이야기해 봅시다.",sample:"예문",listen:"한국어로 연습하세요."}
};
const escapeHTML=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const completed=new Map();
function storageRead(key,fallback){
 try{const value=JSON.parse(localStorage.getItem(key)||"null");return value===null?fallback:value}catch(_){return fallback}
}
function storageWrite(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch(_){}}
function readProgress(){
 const values=storageRead("nextstep-conversation-progress-v1",{});
 if(values&&typeof values==="object"&&!Array.isArray(values)){
  for(const [k,v] of Object.entries(values))if(/^(ja|ko)\/[a-z-]{2,32}$/.test(k)&&
   Number.isFinite(v?.count)&&v.count>0)completed.set(k,{count:Math.min(v.count,9999),last:String(v.last||"").slice(0,16)});
 }
}
function saveProgress(){
 const obj={};for(const [key,value] of completed)obj[key]=value;
 storageWrite("nextstep-conversation-progress-v1",obj);
}
function progressLabel(){
 let count=0,unique=0;
 for(const [key,value] of completed)if(key.startsWith(state.lang+"/")){
  unique++;count+=value.count;
 }
 $("progressStat").textContent=unique+" / "+corpus.scenarios.length+" situations practiced · "+count+" sessions";
}
function current(){return byId.get(state.place)}
function steps(){return current()[state.lang]}
function isTargetLanguage(sentence){
 return state.lang==="ja"?/[\u3040-\u30ff\u3400-\u9fff]/u.test(sentence):/[\uac00-\ud7a3]/u.test(sentence);
}
function normalize(text){
 return String(text||"").normalize("NFKC").toLocaleLowerCase().replace(/[\s、。，．？！!?.~～\-ー・,]/gu,"");
}
function phraseSimilarity(user,suggested){
 const a=normalize(user),b=normalize(suggested);
 if(!a||!b)return 0;
 if(a===b)return 1;
 if(a.includes(b)||b.includes(a))return Math.min(a.length,b.length)>=3?.88:.5;
 const grams=s=>{const out=new Map();for(let i=0;i<Math.max(1,s.length-1);i++){
  const value=s.slice(i,i+2);out.set(value,(out.get(value)||0)+1);
 }return out};
 const left=grams(a),right=grams(b);let hit=0;
 for(const [k,v] of left)hit+=Math.min(v,right.get(k)||0);
 const total=[...left.values()].reduce((n,x)=>n+x,0)+[...right.values()].reduce((n,x)=>n+x,0);
 return total?2*hit/total:0;
}
function showFeedback(text,good=false){
 const el=$("feedback");el.textContent=text;el.style.color=good?"#1b7052":"#426383";
}
function activeHint(value,force=false){
 const sample=value||state.latestSample||"";
 $("suggestion").textContent=force||state.level==="beginner"?sample:"•••  Tap Show hint to reveal an example.";
 $("suggestion").lang=state.lang;
 $("hintState").textContent=force||state.level==="beginner"?"Ready to practice":"Try your own response first";
 state.hintsShown=!!force||state.level==="beginner";
 $("translationOutput").textContent="";
}
function say(text){
 if(!text||!window.speechSynthesis||!window.SpeechSynthesisUtterance){
  $("micStatus").textContent="Speech playback is not supported here.";return;
 }
 try{
  window.speechSynthesis.cancel();
  const utterance=new window.SpeechSynthesisUtterance(text);
  utterance.lang=loc[state.lang];
  utterance.rate=state.level==="beginner"?.82:state.level==="advanced"?1.0:.9;
  utterance.pitch=1;
  const voice=window.speechSynthesis.getVoices().find(x=>x.lang?.toLowerCase().startsWith(state.lang));
  if(voice)utterance.voice=voice;
  window.speechSynthesis.speak(utterance);
 }catch(e){$("micStatus").textContent="Speech playback unavailable on this browser.";}
}
function bubble(kind,text,opts={}){
 const row=document.createElement("div");row.className="bubble-row "+kind;
 const who=document.createElement("span");who.className="who";
 who.textContent=kind==="partner"?"🤖 "+labels[state.lang].partner:"👤 "+labels[state.lang].user;
 const message=document.createElement("div");message.className="bubble";
 message.textContent=text;message.lang=state.lang;
 row.append(who,message);
 if(kind==="partner"){
  const bar=document.createElement("div");bar.className="bubble-tools";
  const listen=document.createElement("button");listen.type="button";listen.dataset.listen="1";
  listen.textContent="🔊 Listen";listen.setAttribute("aria-label","Listen to the partner's sentence");
  const meaning=document.createElement("button");meaning.type="button";meaning.dataset.meaning="1";
  meaning.textContent="🌐 Meaning";meaning.setAttribute("aria-label","Translate the partner's sentence");
  bar.append(listen,meaning);
  const translation=document.createElement("div");translation.className="translation";
  translation.setAttribute("role","status");
  row.append(bar,translation);
 }
 $("chatMessages").append(row);
 $("chatMessages").scrollTop=$("chatMessages").scrollHeight;
 return row;
}
function systemNotice(text){
 const node=document.createElement("p");
 node.className="system-message";node.textContent=text;
 $("chatMessages").append(node);$("chatMessages").scrollTop=$("chatMessages").scrollHeight;
}
function spokenPrompt(text){
 state.latestBot=text;
 bubble("partner",text);
 if($("autoSpeak").checked)say(text);
}
function setPlaceLinks(){
 const q=new URLSearchParams();
 q.set("lang",state.lang);q.set("level",state.level);q.set("place",state.place);
 const book=params.get("book");
 if(/^N[1-5]$/.test(book||""))q.set("book",book);
 history.replaceState(null,"",location.pathname+"?"+q.toString());
}
function renderPlaces(){
 const container=$("scenarioGrid");
 const fragment=document.createDocumentFragment();
 const term=state.search.trim().toLocaleLowerCase();
 let count=0;
 for(const s of corpus.scenarios){
  if(state.category!=="all"&&s.category!==state.category)continue;
  if(term&&!(s.en+" "+s.ne+" "+s.id).toLocaleLowerCase().includes(term))continue;
  const btn=document.createElement("button");btn.type="button";btn.dataset.place=s.id;
  btn.className=state.place===s.id?"selected":"";
  btn.setAttribute("aria-pressed",String(state.place===s.id));
  const ico=document.createElement("span");ico.className="emoji";ico.textContent=s.icon;
  const name=document.createElement("span");name.textContent=s.en;
  const subtitle=document.createElement("small");subtitle.textContent=s.ne;
  name.append(subtitle);btn.append(ico,name);fragment.append(btn);count++;
 }
 if(!count){const empty=document.createElement("p");empty.className="empty";empty.textContent="No matching place. Try another search.";fragment.append(empty)}
 container.replaceChildren(fragment);
 document.querySelectorAll("[data-category]").forEach(button=>{
  button.classList.toggle("selected",state.category===button.dataset.category);
  button.setAttribute("aria-pressed",String(state.category===button.dataset.category));
 });
 $("currentScenarioLabel").textContent=current().en;
}
function setBack(){
 const label=state.lang==="ko"?"← Korean Book":"← Japanese Book";
 $("backBook").textContent=label;
 const original=/^N[1-5]$/.test(params.get("book")||"")?params.get("book"):null;
 $("backBook").href=state.lang==="ko"?"../korean/index.html":
  original?(original==="N1"?"../N1/index.html":"../"+original+"/master.html"):"../mobile-app/learn.html?level=N5";
}
function displayHeader(){
 $("studyLanguage").value=state.lang;
 $("studyLevel").value=state.level;
 $("chatTitle").textContent=current().icon+" "+current().en;
 $("chatSubtitle").textContent=state.lang==="ja"?
  "Speak with a Japanese conversation partner · "+current().ne:
  "Speak with a Korean conversation partner · "+current().ne;
 $("replyInput").placeholder=state.lang==="ja"?"日本語で返事を書いてください…":"한국어로 대답해 보세요…";
 $("replyInput").lang=state.lang;
 $("chatMessages").lang=state.lang;
 $("coverage").textContent=corpus.scenarios.length+" real-life situations · "+(corpus.scenarios.reduce((n,s)=>n+s[state.lang].length,0))+" prompts";
 setBack();progressLabel();setPlaceLinks();
}
function renderStage(){
 const total=steps().length;
 $("stepLabel").textContent=state.aiEnabled?"Device AI · local fallback available":state.mode==="free"?"Freestyle · guided local replies":
 state.finished?"Scene completed ✅":"Step "+(state.turn+1)+" of "+total;
 $("stepProgress").max=total;$("stepProgress").value=state.mode==="free"?0:state.turn;
 $("coach").hidden=state.finished;
 $("messageForm").hidden=state.finished;
 $("completion").hidden=!state.finished;
 if(state.mode!=="free"&&!state.finished){
  const currentStep=steps()[state.turn];
  state.latestSample=currentStep[1];
  activeHint(currentStep[1],false);
 }
 if(state.mode==="free"){
  state.latestSample=steps()[state.freeStep%total][1];
  activeHint(state.latestSample,false);
 }
}
function stopListening(){
 if(state.recognition){try{state.recognition.abort()}catch(_){}state.recognition=null}
 state.listening=false;
 $("micButton").textContent="🎙️ Speak";
 $("micButton").setAttribute("aria-pressed","false");
}
function restart(){
 stopListening();
 state.aiRequest++;
 $("sendButton").disabled=false;
 state.turn=0;state.freeStep=0;state.finished=false;state.attempts=0;
 $("chatMessages").replaceChildren();$("completion").replaceChildren();
 $("completion").hidden=true;$("replyInput").value="";
 showFeedback("");
 displayHeader();renderPlaces();renderStage();
 const opener=state.mode==="free"?
  (state.lang==="ja"?"こんにちは！会話の練習をしましょう。何を話したいですか。":"안녕하세요! 같이 대화 연습을 해요. 무엇을 이야기하고 싶으세요?"):
  steps()[0][0];
 spokenPrompt(opener);
 $("micStatus").textContent="Speak or type";
}
function scenarioSelect(id){
 if(!byId.has(id))return;
 state.place=id;state.mode="guided";state.aiEnabled=false;
 $("enableDeviceAI").hidden=true;
 document.querySelectorAll("[data-chatmode]").forEach(btn=>{
  btn.classList.toggle("selected",btn.dataset.chatmode===state.mode);
  btn.setAttribute("aria-pressed",String(btn.dataset.chatmode===state.mode));
 });
 restart();
 $("scenarioPicker").open=false;
 $("chatSection").scrollIntoView({behavior:"smooth",block:"start"});
}
function noteCompletion(){
 const key=state.lang+"/"+state.place;
 const old=completed.get(key)||{count:0,last:""};
 const count=old.count+1;
 completed.set(key,{count,last:new Date().toLocaleDateString("sv-SE",{timeZone:"Asia/Tokyo"})});
 saveProgress();progressLabel();
 $("completion").hidden=false;
 const wrapper=$("completion");wrapper.replaceChildren();
 const title=document.createElement("h3");title.textContent="✅ "+current().en+" conversation completed!";
 const detail=document.createElement("p");
 detail.textContent="You practiced "+steps().length+" replies in "+corpus.languageNames[state.lang]+
  ". This is guided practice, not a certified language or pronunciation score. Completed "+count+" time(s) in this situation.";
 const retry=document.createElement("button");retry.type="button";retry.dataset.done="again";retry.textContent="↻ Practice again";
 const choose=document.createElement("button");choose.type="button";choose.dataset.done="places";choose.textContent="📍 Choose another place";choose.style.marginLeft="8px";
 wrapper.append(title,detail,retry,choose);
 showFeedback("Practice completed! Compare the examples and try speaking again.",true);
 systemNotice("🏁 You completed all "+steps().length+" dialogue turns.");
}
function reactMessage(text){
 const sample=state.latestSample;
 const similarity=phraseSimilarity(text,sample);
 if(similarity>=.8){
  showFeedback("✅ Very close to the suggested example. That does not verify pronunciation or grammar.",true);
 }else if(similarity>=.38){
  showFeedback("🗣️ Good practice. Your wording differs from the example: "+sample);
 }else{
  showFeedback("💬 Your reply was accepted for conversation practice. Suggested natural phrase: "+sample+
    " · Accuracy was not verified.");
 }
}
function freeReply(text){
 const ja=state.lang==="ja",t=normalize(text);
 const rules=ja?[
  [/ありがとう|どうも/, "どういたしまして。ほかに何かありますか。"],
  [/おはよう|こんにちは|こんばんは/, "こんにちは。今日はどんなことを練習しましょうか。"],
  [/どこ|場所|行き方|駅|出口/, "場所についてですね。どこに行きたいですか。"],
  [/いくら|値段|料金|費用/, "料金についてですね。何の料金を知りたいですか。"],
  [/予約|泊ま|空き/, "ご予約ですね。何名様で、いつをご希望ですか。"],
  [/何時|いつ|時間/, "時間についてですね。何時がご希望ですか。"],
  [/おすすめ|人気/, "おすすめについてですね。どんなものがお好きですか。"],
  [/分かりません|わかりません|もう一度|ゆっくり/, "もちろんです。ゆっくりお話しします。何を確認したいですか。"],
  [/ください|お願い|したい|できますか/, "かしこまりました。もう少し詳しく教えていただけますか。"]
 ]:[
  [/감사|고마워/, "천만에요. 또 필요한 것이 있으세요?"],
  [/안녕|반갑/, "안녕하세요! 오늘은 무엇을 연습하고 싶으세요?"],
  [/어디|장소|길|역|출구/, "장소를 찾고 계시군요. 어디에 가고 싶으세요?"],
  [/얼마|가격|비용|돈/, "가격을 알고 싶으시군요. 어떤 것을 말씀하시나요?"],
  [/예약|숙박|방/, "예약을 원하시는군요. 몇 분이세요?"],
  [/몇 시|언제|시간/, "시간을 확인하고 싶으시군요. 언제가 좋으세요?"],
  [/추천|인기/, "추천을 원하시는군요. 어떤 것을 좋아하세요?"],
  [/모르겠|다시|천천히/, "물론이죠. 천천히 말할게요. 무엇이 궁금하세요?"],
  [/주세요|부탁|하고 싶|가능/, "네, 알겠습니다. 조금 더 자세히 말씀해 주시겠어요?"]
 ];
 for(const [test,answer] of rules)if(test.test(t))return answer;
 const scene=steps(),line=scene[state.freeStep%scene.length][0];
 state.freeStep++;
 return (ja?"練習を続けましょう。 ":"대화를 계속 연습해 볼까요? ")+line;
}

async function aiAvailability(){
 const Model=window.LanguageModel;
 if(!Model?.availability||!Model?.create)return "unavailable";
 try{return await Model.availability()}catch(_){return "unavailable"}
}
async function updateAIMode(){
 if(!state.aiEnabled)return;
 const availability=await aiAvailability();
 if(!state.aiEnabled)return;
 $("enableDeviceAI").hidden=state.aiSession!=null||!["downloadable","downloading"].includes(availability);
 $("modelNote").textContent=state.aiSession||availability==="available"?
  "On-device generative AI is available. Replies are experimental; Japanese/Korean grammar may be wrong. Your message stays on this device.":
  availability==="downloadable"||availability==="downloading"?
  "This browser offers a downloadable AI model. Tap the download button to opt in; otherwise authored conversation is available.":
  "Your browser does not offer on-device AI. Offline rule-based practice still works; no remote AI API is used.";
}
async function deviceReply(text){
 const sequence=++state.aiRequest;
 try{
  const Model=window.LanguageModel;
  if(!Model?.create)throw Error("No on-device model");
  if(!state.aiSession){
   if(await aiAvailability()!=="available")throw Error("Device model missing");
   state.aiSession=await Model.create();
  }
  const prompt="You are a friendly "+(state.lang==="ja"?"Japanese":"Korean")+
    " conversation partner for a language learner. Place: "+current().en+
    ". Learner level: "+state.level+". Reply in one short native-language sentence "+
    "under 90 characters. Do not invent bookings, official scores or give emergency advice. "+
    "Reply to the learner's statement: "+text;
  const reply=String(await state.aiSession.prompt(prompt)||"").trim().slice(0,280);
  if(!reply||!isTargetLanguage(reply))throw Error("Invalid native-language reply");
  if(sequence!==state.aiRequest||!state.aiEnabled)return;
  state.freeStep++;
  spokenPrompt(reply);
  showFeedback("🧠 On-device AI reply (experimental). This is not a certified language assessment.");
 }catch(_){
  if(sequence!==state.aiRequest||!state.aiEnabled)return;
  spokenPrompt(freeReply(text));
  showFeedback("On-device AI unavailable; original local rule-based conversation prompts are active.");
 }finally{
  if(sequence===state.aiRequest)$("sendButton").disabled=false;
 }
}
$("enableDeviceAI").addEventListener("click",async()=>{
 const button=$("enableDeviceAI");button.disabled=true;
 $("modelNote").textContent="Preparing optional local language model…";
 try{
  if(!window.LanguageModel?.create)throw Error("Unsupported");
  state.aiSession=await window.LanguageModel.create();
  button.hidden=true;
  $("modelNote").textContent="On-device model ready. All AI responses remain experimental.";
 }catch(_){$("modelNote").textContent="Model could not be activated; local conversation still works."}
 finally{button.disabled=false}
});
function sendText(text){
 if(state.finished)return;
 const answer=String(text||"").trim().slice(0,250);
 if(!answer){showFeedback("Type or speak your response first.");return}
 if(!isTargetLanguage(answer)){
  showFeedback(state.lang==="ja"?
   "Please answer in Japanese (ひらがな・カタカナ・漢字). Use Show hint for help.":
   "한국어로 대답해 주세요. Try Hangul or tap Show hint.");
  return;
 }
 stopListening();
 bubble("user",answer);
 $("replyInput").value="";
 state.attempts++;
 if(state.mode==="free"){
  if(state.aiEnabled){
   $("sendButton").disabled=true;
   showFeedback("Generating an on-device practice reply…");
   deviceReply(answer);
   return;
  }
  const response=freeReply(answer);
  showFeedback("Freestyle uses local rule-based conversation prompts. Your expression was not automatically validated.");
  state.latestSample=steps()[state.freeStep%steps().length][1];
  activeHint(state.latestSample,false);
  spokenPrompt(response);
  return;
 }
 reactMessage(answer);
 state.turn++;
 if(state.turn>=steps().length){
  state.finished=true;
  renderStage();
  noteCompletion();
 }else{
  renderStage();
  spokenPrompt(steps()[state.turn][0]);
 }
}
function showHint(){
 const text=state.latestSample||"";
 activeHint(text,true);
 if(state.level==="advanced")showFeedback("Hint shown. Try answering in your own Japanese or Korean sentence.");
}
function preferredMeaning(){
 try{const stored=localStorage.getItem("nextstep-conversation-meaning")||localStorage.getItem("nextstep-home-lang")||"ne";
  if([...$("meaningLanguage").options].some(o=>o.value===stored))$("meaningLanguage").value=stored;
 }catch(_){}
}
async function translateStudyText(text,source,target){
 if(source===target)return text;
 if(new TextEncoder().encode(text).length>460)throw Error("The study sentence is too long");
 const url="https://api.mymemory.translated.net/get?"+new URLSearchParams({q:text,langpair:source+"|"+target});
 const result=await fetch(url,{signal:AbortSignal.timeout(13000)});
 if(!result.ok)throw Error("Translation service unavailable");
 const obj=await result.json();
 if(Number(obj.responseStatus)!==200||obj.quotaFinished||!obj.responseData?.translatedText||
  /MYMEMORY WARNING|INVALID LANGUAGE/i.test(obj.responseData.translatedText))
  throw Error("This language may not be supported, or the translation quota was reached");
 const temp=document.createElement("textarea");temp.innerHTML=obj.responseData.translatedText;
 return temp.value;
}
async function translateInto(text,targetArea){
 if(!text||!targetArea)return;
 const target=$("meaningLanguage").value;
 targetArea.textContent="⏳ Translating within NextStep…";
 try{
  const meaning=await translateStudyText(text,state.lang,target);
  if(targetArea.isConnected)targetArea.textContent=meaning+
   (target===state.lang?"":" · Automated translation; verify important meanings.");
 }catch(e){if(targetArea.isConnected)targetArea.textContent="Translation unavailable: "+e.message+
  ". Try English, Nepali or another language.";}
}
function recognitionStart(){
 if(state.listening){stopListening();$("micStatus").textContent="Stopped recording.";return}
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Speech){
  $("micStatus").textContent="Microphone speech recognition is not available in this browser. Type instead.";
  return;
 }
 try{
  const r=new Speech();
  r.lang=loc[state.lang];r.interimResults=false;r.maxAlternatives=1;r.continuous=false;
  state.recognition=r;state.listening=true;
  $("micButton").textContent="■ Stop";
  $("micButton").setAttribute("aria-pressed","true");
  $("micStatus").textContent="🎙️ Listening…";
  r.onresult=e=>{
   if(!e.results?.[0]?.[0]?.transcript)return;
   const phrase=String(e.results[0][0].transcript).trim().slice(0,250);
   $("replyInput").value=phrase;
   $("micStatus").textContent="Recognized text is ready. Review and tap Send.";
   $("replyInput").focus();
  };
  r.onerror=e=>{
   $("micStatus").textContent=e.error==="not-allowed"?
    "Microphone access denied. Allow it in browser settings, or type.":"Speech not recognized ("+e.error+"). You can type instead.";
  };
  r.onend=()=>{
   state.listening=false;state.recognition=null;
   $("micButton").textContent="🎙️ Speak";$("micButton").setAttribute("aria-pressed","false");
  };
  r.start();
 }catch(e){
  stopListening();$("micStatus").textContent="Unable to start speech input. Use your keyboard.";
 }
}
$("messageForm").addEventListener("submit",event=>{event.preventDefault();sendText($("replyInput").value)});
$("replyInput").addEventListener("keydown",event=>{
 if(event.key==="Enter"&&!event.shiftKey&&!event.isComposing){
  event.preventDefault();$("messageForm").requestSubmit();
 }
});
$("micButton").addEventListener("click",recognitionStart);
$("hintButton").addEventListener("click",showHint);
$("useSample").addEventListener("click",()=>{
 $("replyInput").value=state.latestSample;$("replyInput").focus();
 if(state.level==="advanced")showFeedback("Sample inserted. Speak it yourself for active practice.");
});
$("sampleVoice").addEventListener("click",()=>say(state.latestSample));
$("translateSample").addEventListener("click",()=>translateInto(state.latestSample,$("translationOutput")));
$("restart").addEventListener("click",restart);
$("studyLanguage").addEventListener("change",event=>{
 if(!allowedLangs.has(event.target.value))return;
 state.lang=event.target.value;restart();
});
$("studyLevel").addEventListener("change",event=>{
 state.level=event.target.value;restart();
});
$("searchPlace").addEventListener("input",event=>{state.search=event.target.value;renderPlaces()});
$("scenarioGrid").addEventListener("click",event=>{
 const button=event.target.closest("button[data-place]");
 if(button)scenarioSelect(button.dataset.place);
});
document.querySelectorAll("[data-category]").forEach(button=>button.addEventListener("click",()=>{
 state.category=button.dataset.category;renderPlaces();
}));
document.querySelectorAll("[data-chatmode]").forEach(button=>button.addEventListener("click",()=>{
 const selected=button.dataset.chatmode;
 state.mode=selected==="guided"?"guided":"free";
 state.aiEnabled=selected==="device";
 $("enableDeviceAI").hidden=true;
 document.querySelectorAll("[data-chatmode]").forEach(btn=>{
  btn.classList.toggle("selected",btn.dataset.chatmode===selected);
  btn.setAttribute("aria-pressed",String(btn.dataset.chatmode===selected));
 });
 $("modelNote").textContent=state.aiEnabled?"Checking on-device AI capability…":state.mode==="free"?
  "Freestyle uses original local rules, not a generative AI. Your messages are not sent to a remote AI server.":
  "Guided practice with authored turns, not unrestricted AI. Responses are not certified scores.";
 restart();
 if(state.aiEnabled)updateAIMode();
}));
$("chatMessages").addEventListener("click",event=>{
 const button=event.target.closest("button");if(!button)return;
 const row=button.closest(".bubble-row");const phrase=row?.querySelector(".bubble")?.textContent;
 if(!phrase)return;
 if(button.dataset.listen)say(phrase);
 if(button.dataset.meaning)translateInto(phrase,row.querySelector(".translation"));
});
$("completion").addEventListener("click",event=>{
 const button=event.target.closest("button[data-done]");if(!button)return;
 if(button.dataset.done==="again")restart();
 else{ $("scenarioPicker").open=true;$("scenarioPicker").scrollIntoView({behavior:"smooth",block:"start"}); }
});
$("meaningLanguage").addEventListener("change",event=>{
 try{localStorage.setItem("nextstep-conversation-meaning",event.target.value)}catch(_){}
 $("translationOutput").textContent="";
});
readProgress();
if(window.NextStepLanguages?.fill){
 window.NextStepLanguages.fill($("meaningLanguage"));
}
preferredMeaning();
restart();
})();