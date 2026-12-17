(function(){
"use strict";
const Engine=window.NextStepKoreanExam;
const root=document.getElementById("examRoot");
const CURRENT="nextstep-korean-exam-current-v2",HISTORY="nextstep-korean-exam-history-v1";
let explanationLang="ne";try{const requested=localStorage.getItem("nextstep-korean-meaning")||localStorage.getItem("nextstep-home-lang");if(window.NextStepLanguages?.has(requested))explanationLang=requested;}catch(_){}
const safe=(x)=>String(x==null?"":x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const load=(k,def)=>{try{const v=JSON.parse(localStorage.getItem(k));return v===null?def:v;}catch(_){return def;}};
const persist=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(_){const x=document.getElementById("examSaveNotice");if(x)x.textContent="Storage is unavailable; this session may not survive reloading.";}}
let current=load(CURRENT,null),results=load(HISTORY,[]);
let position=0,revealed=false,showReview=false;
if(!Array.isArray(results))results=[];
if(current&&(!current.exam||!Array.isArray(current.exam.questions)||!current.answers||!Number.isFinite(current.deadline)))current=null;
const buttons=(label,action,cls="btn secondary",props="")=>"<button type='button' class='"+cls+"' data-action='"+action+"' "+props+">"+safe(label)+"</button>";
const pace=q=>q.section==="listening"?"🎧 듣기 · सुनाइ":q.section==="writing"?"✍️ 쓰기 · लेखाइ":"📖 읽기 · पढाइ";
function speech(text){
  if(!("speechSynthesis" in window)||!("SpeechSynthesisUtterance" in window)){alert("This device does not support Korean text-to-speech.");return;}
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang="ko-KR";u.rate=.85;
    const v=speechSynthesis.getVoices().find(v=>v.lang&&v.lang.toLowerCase().startsWith("ko"));if(v)u.voice=v;speechSynthesis.speak(u);
  }catch(_){alert("Could not play Korean speech. Please install or enable Korean voices in your device settings.");}
}
function timeleft(){return current?Math.max(0,Math.ceil((current.deadline-Date.now())/1000)):0;}
function formatted(s){return String(Math.floor(s/3600)).padStart(2,"0")+":"+String(Math.floor(s%3600/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");}
function countAnswered(){
 return current?current.exam.questions.filter(q=>q.kind==="writing"?typeof current.answers[q.id]==="string"&&current.answers[q.id].trim():Number.isInteger(current.answers[q.id])).length:0;
}
function save(){if(current)persist(CURRENT,current);else localStorage.removeItem(CURRENT);}
function start(mode){
 const selection=document.getElementById("paper-"+mode),paper=selection?Number(selection.value)||0:0;
 const seed=paper?((Math.imul(paper,2654435761)^(mode==="TOPIK-I"?11:mode==="TOPIK-II"?22:33))>>>0):((Date.now()^Math.floor(Math.random()*0xffffffff))>>>0);
 try{
   const exam=Engine.build(mode,seed,mode==="TOPIK-II"?4:2,explanationLang==="ne"?"ne":"en");
   exam.preferredLanguage=explanationLang;
   exam.paper=paper;
   current={exam,started:Date.now(),deadline:Date.now()+exam.minutes*60000,answers:{},source:"original"};
   position=0;revealed=false;showReview=false;save();render();
 }catch(err){alert("परीक्षा बनाउन सकिएन: "+err.message);}
}
function finish(expired=false){
 if(!current)return;
 const {exam,answers}=current;
 const stats=Engine.mark(exam,answers);
 const row={date:new Date().toISOString(),mode:exam.mode,paper:exam.paper||0,seed:exam.seed,stats,expired};
 results.unshift(row);results=results.slice(0,40);
 persist(HISTORY,results);
 const complete={exam,answers,stats,expired};
 current=null;save();showReview=false;
 renderResult(complete);
}
function listCards(){
 const formats=[
  ["TOPIK-I","🎓 TOPIK I · 1–2급","듣기 30 · 읽기 40","100 मिनेट","초급 · आधारभूत"],
  ["TOPIK-II","🏫 TOPIK II · 3–6급","듣기 50 · 읽기 50 · 쓰기 4","180 मिनेट","중·고급 · मध्यम/उच्च"],
  ["EPS","👷 EPS-TOPIK","듣기 20 · 읽기 20","50 मिनेट","근로 · काम/दैनिक जीवन"]];
 let h="<h2>한국어 모의시험 · कोरियन अभ्यास परीक्षा</h2><p class='section-lead'>TOPIK / EPS ढाँचामा Korean प्रश्नहरू र नेपाली अर्थसहित मौलिक अभ्यास। आधिकारिक सरकारी प्रश्नपत्र होइन।</p>"+
 "<section class='official-exam-banner'><strong>📝 Study entirely inside NEXTSTEP</strong><p>TOPIK I, TOPIK II and EPS-TOPIK style questions are original NEXTSTEP exercises. You can study Korean vocabulary, explanations and practice sessions without leaving the app.</p>"+
 "<a class='btn secondary' href='../official-exams/index.html'>Open in-app Korean Study Hub →</a></section>"+
 "<div class='exam-format-note'><strong>Official paper-based exam structure:</strong> TOPIK I: 30 Listening + 40 Reading = 70 / 100 min; TOPIK II: 50 Listening + 50 Reading + 4 Writing = 104 / 180 min; EPS-TOPIK: 20 Listening + 20 Reading = 40 / 50 min. Vocabulary and grammar are assessed within sections, not separate extra papers.</div>";
 const codes=window.NextStepLanguages?.codes||["ne","en"];
 h+="<label for='examLang' class='exam-lang-label'>🌐 Meaning / व्याख्याको भाषा <select id='examLang'>"+codes.map(code=>"<option value='"+safe(code)+"' "+(explanationLang===code?"selected":"")+">"+safe(window.NextStepLanguages?.label(code)||code)+"</option>").join("")+"</select></label><p class='exam-hint'>Korean questions remain in Korean. Explanations use Nepali/English locally; other languages can be machine-translated on request after review.</p><div class='exam-menu'>"+formats.map(([id,title,items,time,level])=>"<article class='exam-tile' id='exam-"+safe(id)+"'><span class='tag'>"+safe(level)+"</span><h2>"+safe(title)+"</h2><strong>"+safe(items)+"</strong><p>"+safe(time)+"</p><label for='paper-"+id+"' class='exam-paper-label'>📗 연습지 · अभ्यास सेट</label><select id='paper-"+id+"'><option value='0'>🎲 랜덤 · फरक क्रम</option>"+Array.from({length:20},(_,i)=>"<option value='"+(i+1)+"'>"+String(i+1).padStart(2,"0")+"번 · अभ्यास "+(i+1)+"</option>").join("")+"</select>"+buttons("시험 시작 · परीक्षा सुरु →","start","btn","data-format='"+id+"'")+"</article>").join("")+"</div>";
 h+="<p class='notice'>अभ्यास दोहोर्याउन सकिन्छ तर प्रश्न सीमित भएकाले दोहोरिन सक्छन्। सुनाइमा उपकरणको Korean आवाज प्रयोग हुन्छ। लेखाइलाई स्वतः विश्वसनीय अङ्क दिइँदैन।</p>";
 if(results.length){h+="<section class='exam-section'><h3>이전 시험 · यस उपकरणमा सुरक्षित नतिजा</h3><ul class='exam-history'>"+results.slice(0,12).map(r=>"<li>"+safe(r.mode)+(r.paper?" · "+r.paper+"번":"")+" — "+safe(r.date.slice(0,10))+" — "+r.stats.correct+"/"+r.stats.total+" सही बहुविकल्पीय"+(r.expired?" (time expired)":"")+"</li>").join("")+"</ul>"+buttons("기록 삭제 · नतिजा मेट्नुहोस्","clear-history","btn danger")+"</section>";}
 return h;
}
function currentQuestion(){
 const {exam,answers}=current;
 const q=exam.questions[position];
 const answered=countAnswered(),remaining=timeleft();
 let h="<div class='exam-tools'><div><strong>"+safe(exam.mode)+" — 자체 연습</strong><p class='exam-meta'>"+answered+" of "+exam.questions.length+" उत्तर/ड्राफ्ट</p></div><div class='exam-clock "+(remaining<300?"warn":"")+"' id='examClock' aria-label='남은 시간 · बाँकी समय'>"+formatted(remaining)+"</div></div>";
 h+="<div class='exam-jump' aria-label='Jump to exam section'>"+["listening","reading","writing"].filter(s=>exam.sections[s]).map(s=>{
  const first=exam.questions.findIndex(x=>x.section===s);
  return "<button type='button' data-action='jump' data-position='"+first+"' aria-pressed='"+String(q.section===s)+"'>"+safe(pace({section:s}))+" · "+exam.sections[s]+"</button>";
 }).join("")+"</div>";
 h+="<article class='exam-section exam-readable'><span class='exam-q-number'>문제 "+(position+1)+" / "+exam.questions.length+" · "+safe(pace(q))+"</span><h2 style='margin-top:10px'>"+safe(q.text)+"</h2>";
 if(q.picture&&q.section!=="listening"&&/^[a-z]+$/.test(q.picture.file||"")){
  h+="<figure class='exam-picture'><img loading='lazy' alt='"+safe(q.picture.alt||"Korean vocabulary illustration")+"' src='../illustrations/"+safe(q.picture.file)+".svg' width='160' height='160'><figcaption>🖼️ Picture vocabulary · original illustration</figcaption></figure>";
 }
 if(q.kind==="writing"){
  h+="<p class='meaning'>"+safe(q.translation)+"</p><label for='writingAnswer'><strong>한국어 답안 · Korean मा लेख्नुहोस् (स्वतः जाँच हुँदैन)</strong></label>"+
    "<textarea id='writingAnswer' lang='ko' maxlength='6000' placeholder='한국어로 글을 쓰세요'>"+safe(answers[q.id]||"")+"</textarea>"+
    "<p class='exam-hint'>लेखाइ यहाँ सुरक्षित हुन्छ। स्वतः विश्वसनीय निबन्ध मूल्याङ्कन हुँदैन।</p>";
 }else{
  if(q.audio){
   h+="<div class='exam-voice-notice'>잘 듣고 맞는 답을 고르십시오. उपकरणको Korean आवाज हो, आधिकारिक रेकर्डिङ होइन। उत्तरपछि लिपि हेर्न मिल्छ।</div>"+
     buttons("▶ 한국어 듣기 · सुन्नुहोस्","play","btn")+ (Number.isInteger(answers[q.id])?buttons("대본 보기/숨기기 · लिपि","transcript","btn secondary"):"");
   if(q.hint)h+="<p class='exam-hint'><strong>"+(exam.lang==="ne"?"नेपाली अर्थ: ":"Meaning: ")+"</strong>"+safe(q.hint)+"</p>";
   if(revealed&&Number.isInteger(answers[q.id]))h+="<p class='exam-korean' lang='ko'>"+safe(q.korean)+"</p>";
  }else{
   if(q.hint)h+="<p class='exam-hint'><strong>"+(exam.lang==="ne"?"नेपाली अर्थ: ":"Meaning: ")+"</strong>"+safe(q.hint)+"</p>";
   else h+="<p class='exam-korean' lang='ko'>"+safe(q.korean)+"</p>";
  }
  h+="<div role='group' aria-label='정답 선택 · उत्तर विकल्प'>"+q.options.map((choice,i)=>
    "<button type='button' class='exam-choice' aria-pressed='"+String(answers[q.id]===i)+"' data-action='answer' data-index='"+i+"'><span>"+(i+1)+"</span>"+safe(choice)+"</button>"
  ).join("")+"</div>";
 }
 h+="<div class='exam-nav-bottom'>"+buttons("← 이전 · अघिल्लो","previous","btn secondary",position===0?"disabled":"")+
 "<span class='exam-pill'>"+safe(q.section.toUpperCase())+"</span>"+
 (position<exam.questions.length-1?buttons("다음 → अर्को","next","btn"):buttons("제출 · बुझाउनुहोस्","finish","btn"))+"</div>";
 h+="<hr class='exam-divider'><div class='exam-tools'>"+buttons("저장하고 나가기","leave","btn soft")+"<div>"+buttons("답안 제출 · उत्तर बुझाउनुहोस्","finish","btn")+"</div></div><p id='examSaveNotice' class='exam-hint' role='status'>उत्तर यही browser मा स्वतः सुरक्षित हुन्छन्। यही उपकरणबाट जारी राख्न सकिन्छ।</p></article>";
 return h;
}
function renderResult(s){
 const {exam,answers,stats,expired}=s;
 const status=expired?"समय सकियो। दिइएका उत्तर जाँचिएका छन्।":"उत्तर बुझाइयो।";
 root.innerHTML="<section class='exam-section'><h2>📊 시험 결과 · परीक्षा नतिजा</h2><p class='notice'>"+status+" यो आधिकारिक TOPIK/EPS स्कोर वा पास/फेल भविष्यवाणी होइन।</p>"+
  "<div class='exam-stat-grid'><div class='exam-stat'><b>"+stats.correct+" / "+stats.total+"</b><span>सही बहुविकल्पीय उत्तर</span></div>"+
  "<div class='exam-stat'><b>"+stats.answered+"</b><span>दिइएका बहुविकल्पीय उत्तर</span></div>"+
  "<div class='exam-stat'><b>"+stats.accuracy+"%</b><span>सही उत्तर प्रतिशत</span></div>"+
  "<div class='exam-stat'><b>"+stats.written+" / "+stats.writingTotal+"</b><span>लेखाइ अभ्यास (अङ्क नदिएको)</span></div></div>"+
  "<div class='actions'>"+buttons("해설 보기 · उत्तर र व्याख्या","review","btn secondary")+buttons("다시 시험 보기 · फेरि परीक्षा","menu","btn")+"</div>"+
  "<div id='examReview'></div></section>";
 window.lastKoreanFinished=s;
}
function reviewResult(s) {
 const el=document.getElementById("examReview");if(!el)return;
 el.innerHTML="<h3>정답 및 해설 · उत्तर र व्याख्या</h3>"+s.exam.questions.map((q,i)=>{
  const pick=s.answers[q.id];
  if(q.kind==="writing")return "<details class='exam-review'><summary>Writing "+(i+1)+" · "+safe(q.text)+"</summary>"+
   "<p>तपाईंको उत्तर: "+safe(pick||"(लेखिएको छैन)")+"</p><p>अभ्यास उदाहरण: <span lang='ko'>"+safe(q.sample)+"</span></p><p>यो उदाहरण मात्रै हो, मूल्याङ्कन गरिएको निबन्ध होइन।</p></details>";
  const target=s.exam.preferredLanguage||s.exam.lang;
  const translateNeeded=target!=="ne"&&target!=="en";
  const correct=Number.isInteger(pick)&&pick===q.correctIndex;
  return "<details class='exam-review'><summary>Q"+(i+1)+" "+safe(pace(q))+" · "+(correct?"✓ 정답":"해설 확인")+"</summary>"+
    "<p lang='ko'>"+safe(q.korean)+"</p><p>तपाईंको उत्तर: "+safe(Number.isInteger(pick)?q.options[pick]:"(उत्तर छैन)")+"</p>"+
    "<p><strong>정답 · सही:</strong> "+safe(q.options[q.correctIndex])+"</p>"+
    "<p>"+safe(s.exam.lang==="en"?(q.explanationEn||q.explanation):(q.explanationNe||q.explanation))+"</p>"+
    (translateNeeded?buttons("🌐 Translate explanation","translate-review","btn secondary","data-position='"+i+"'")+"<p class='exam-machine-translation' lang='"+safe(target)+"' role='status'></p>":"")+"</details>";
 }).join("");
}
const translationCache=new Map();
async function translateExamExplanation(text,target){
 const key=target+"|"+text;
 if(translationCache.has(key))return translationCache.get(key);
 if(!text||text.length>2500)throw Error("Explanation too long for free translation.");
 const bytes=s=>new TextEncoder().encode(s).length;
 const chunks=[];let part="";
 for(const char of text){if(bytes(part+char)>400){chunks.push(part);part="";}part+=char}
 if(part)chunks.push(part);
 if(chunks.length>6)throw Error("Explanation too long for free translation.");
 const output=[];
 for(const chunk of chunks){
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),12000);
  try{
   const response=await fetch("https://api.mymemory.translated.net/get?"+
     new URLSearchParams({q:chunk,langpair:"en|"+target}),{signal:ctrl.signal});
   if(!response.ok)throw Error("Translation service unavailable");
   const result=await response.json();
   const translated=result.responseData?.translatedText;
   if(Number(result.responseStatus)!==200||result.quotaFinished||!translated||
      /MYMEMORY WARNING/i.test(translated))throw Error("Language unavailable or quota reached.");
   const node=document.createElement("textarea");node.innerHTML=translated;
   output.push(node.value);
  }finally{clearTimeout(timer)}
 }
 const answer=output.join(" ");translationCache.set(key,answer);return answer;
}
async function translateReviewButton(b){
 const i=Number(b.dataset.position),record=window.lastKoreanFinished;
 const q=Number.isInteger(i)?record?.exam?.questions?.[i]:null;
 const target=record?.exam?.preferredLanguage;
 const out=b.closest("details")?.querySelector(".exam-machine-translation");
 if(!q||!out||!target)return;
 b.disabled=true;out.textContent="⏳ Translating inside NextStep…";
 try{out.textContent=await translateExamExplanation(q.explanationEn||q.explanation||"",target)}
 catch(err){out.textContent="Translation unavailable: "+err.message+". Original meaning remains visible above."}
 finally{b.disabled=false}
}
root.addEventListener("change",e=>{if(e.target.id==="examLang"){explanationLang=window.NextStepLanguages?.has(e.target.value)?e.target.value:"ne";try{localStorage.setItem("nextstep-korean-meaning",explanationLang);localStorage.setItem("nextstep-home-lang",explanationLang);}catch(_){}render();}});
root.addEventListener("input",e=>{
 if(e.target.id!=="writingAnswer"||!current)return;
 const q=current.exam.questions[position];if(q.kind!=="writing")return;
 current.answers[q.id]=e.target.value.slice(0,6000);save();
});
root.addEventListener("click",e=>{
 const b=e.target.closest("button[data-action]");if(!b)return;
 const action=b.dataset.action;
 if(action==="start"){
   if(current&&!confirm("नयाँ परीक्षा सुरु गर्दा पुरानो नबुझाएको उत्तर हट्छ। सुरु गर्ने?"))return;
   start(b.dataset.format);return;
 }
 if(action==="menu"){render();return;}
 if(action==="clear-history"){if(confirm("यस browser मा रहेको Korean परीक्षा इतिहास मेट्ने हो?")){results=[];persist(HISTORY,results);render();}return;}
 if(action==="translate-review"){translateReviewButton(b);return;}
 if(action==="review"){if(window.lastKoreanFinished)reviewResult(window.lastKoreanFinished);return;}
 if(!current)return;
 const q=current.exam.questions[position];
 if(action==="play"){speech(q.audio||q.korean);return;}
 if(action==="transcript"){revealed=!revealed;render();return;}
 if(action==="answer"){
   const chosen=Number(b.dataset.index);
   if(Number.isInteger(chosen)&&chosen>=0&&chosen<q.options.length){current.answers[q.id]=chosen;save();render();}
   return;
 }
 if(["previous","next","jump"].includes(action)){
   position=action==="previous"?Math.max(0,position-1):action==="next"?
     Math.min(current.exam.questions.length-1,position+1):Math.max(0,Math.min(current.exam.questions.length-1,Number(b.dataset.position)));
   revealed=false;render();return;
 }
 if(action==="finish"){
   if(confirm("अहिले परीक्षा बुझाउने? लेखाइको अङ्क दिइँदैन; बहुविकल्पीय जाँचिन्छ।"))finish(false);
   return;
 }
 if(action==="leave"){save();alert("अभ्यास सुरक्षित भयो। यही पेज र browser बाट जारी राख्नुहोस्।");location.href="../index.html";return;}
});
function render(){
 if(!current){root.innerHTML=listCards();const requested=new URLSearchParams(location.search).get("format");if(["TOPIK-I","TOPIK-II","EPS"].includes(requested)){const selected=document.getElementById("exam-"+requested);if(selected){selected.style.border="2px solid #2763bb";selected.style.boxShadow="0 6px 20px #195ab227";}}return;}
 if(timeleft()===0){finish(true);return;}
 root.innerHTML=currentQuestion();
}
setInterval(()=>{
 if(!current)return;
 if(timeleft()===0){finish(true);return;}
 const c=document.getElementById("examClock");if(c){c.textContent=formatted(timeleft());c.classList.toggle("warn",timeleft()<300);}
},1000);
render();
})();