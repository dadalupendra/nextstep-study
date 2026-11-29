(function(){
"use strict";
const Engine=window.NextStepKoreanExam;
const root=document.getElementById("examRoot");
const CURRENT="nextstep-korean-exam-current-v1",HISTORY="nextstep-korean-exam-history-v1";
const safe=(x)=>String(x==null?"":x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const load=(k,def)=>{try{const v=JSON.parse(localStorage.getItem(k));return v===null?def:v;}catch(_){return def;}};
const persist=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(_){const x=document.getElementById("examSaveNotice");if(x)x.textContent="Storage is unavailable; this session may not survive reloading.";}}
let current=load(CURRENT,null),results=load(HISTORY,[]);
let position=0,revealed=false,showReview=false;
if(!Array.isArray(results))results=[];
if(current&&(!current.exam||!Array.isArray(current.exam.questions)||!current.answers||!Number.isFinite(current.deadline)))current=null;
const buttons=(label,action,cls="btn secondary",props="")=>"<button type='button' class='"+cls+"' data-action='"+action+"' "+props+">"+safe(label)+"</button>";
const pace=q=>q.section==="listening"?"🎧 Listening":q.section==="writing"?"✍️ Writing":"📖 Reading";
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
 const seed=(Date.now()^Math.floor(Math.random()*0xffffffff))>>>0;
 try{
   const exam=Engine.build(mode,seed,mode==="TOPIK-II"?4:2);
   current={exam,started:Date.now(),deadline:Date.now()+exam.minutes*60000,answers:{},source:"original"};
   position=0;revealed=false;showReview=false;save();render();
 }catch(err){alert("Could not prepare the exam: "+err.message);}
}
function finish(expired=false){
 if(!current)return;
 const {exam,answers}=current;
 const stats=Engine.mark(exam,answers);
 const row={date:new Date().toISOString(),mode:exam.mode,seed:exam.seed,stats,expired};
 results.unshift(row);results=results.slice(0,40);
 persist(HISTORY,results);
 const complete={exam,answers,stats,expired};
 current=null;save();showReview=false;
 renderResult(complete);
}
function listCards(){
 const formats=[
  ["TOPIK-I","🎓 TOPIK I · Level 1–2","Listening 30 · Reading 40","100 minutes","Beginner"],
  ["TOPIK-II","🏫 TOPIK II · Level 3–6","Listening 50 · Reading 50 · Writing 4","180 minutes","Intermediate / Advanced"],
  ["EPS","👷 EPS-TOPIK","Listening 20 · Reading 20","50 minutes","Work and daily life"]];
 let h="<h2>Choose a practice exam</h2><p class='section-lead'>Full-length PBT-style question counts and timers. These are independent, repeatable NextStep exercises using an expanding curated item bank, not real government question papers.</p>";
 h+="<div class='exam-menu'>"+formats.map(([id,title,items,time,level])=>"<article class='exam-tile'><span class='tag'>"+safe(level)+"</span><h2>"+safe(title)+"</h2><strong>"+safe(items)+"</strong><p>"+safe(time)+"</p>"+buttons("Start new exam →","start","btn","data-format='"+id+"'")+"</article>").join("")+"</div>";
 h+="<p class='notice'>Unlimited attempts ≠ unlimited prewritten questions. Each attempt reshuffles verified learning items. Repetitions may occur between attempts. Hearing requires a Korean voice on your device; Writing responses need human feedback for reliable grades.</p>";
 if(results.length){h+="<section class='exam-section'><h3>Previous attempts saved on this device</h3><ul class='exam-history'>"+results.slice(0,12).map(r=>"<li>"+safe(r.mode)+" — "+safe(r.date.slice(0,10))+" — "+r.stats.correct+"/"+r.stats.total+" auto-graded correct"+(r.expired?" (time expired)":"")+"</li>").join("")+"</ul>"+buttons("Clear exam history","clear-history","btn danger")+"</section>";}
 return h;
}
function currentQuestion(){
 const {exam,answers}=current;
 const q=exam.questions[position];
 const answered=countAnswered(),remaining=timeleft();
 let h="<div class='exam-tools'><div><strong>"+safe(exam.mode)+" — Original practice</strong><p class='exam-meta'>"+answered+" of "+exam.questions.length+" answered / drafted</p></div><div class='exam-clock "+(remaining<300?"warn":"")+"' id='examClock' aria-label='Time remaining'>"+formatted(remaining)+"</div></div>";
 h+="<div class='exam-jump' aria-label='Jump to exam section'>"+["listening","reading","writing"].filter(s=>exam.sections[s]).map(s=>{
  const first=exam.questions.findIndex(x=>x.section===s);
  return "<button type='button' data-action='jump' data-position='"+first+"' aria-pressed='"+String(q.section===s)+"'>"+safe(pace({section:s}))+" · "+exam.sections[s]+"</button>";
 }).join("")+"</div>";
 h+="<article class='exam-section exam-readable'><span class='exam-q-number'>Question "+(position+1)+" / "+exam.questions.length+" · "+safe(pace(q))+"</span><h2 style='margin-top:10px'>"+safe(q.text)+"</h2>";
 if(q.kind==="writing"){
  h+="<p class='meaning'>"+safe(q.translation)+"</p><label for='writingAnswer'><strong>Your Korean written answer (not auto-graded)</strong></label>"+
    "<textarea id='writingAnswer' lang='ko' maxlength='6000' placeholder='한국어로 글을 쓰세요'>"+safe(answers[q.id]||"")+"</textarea>"+
    "<p class='exam-hint'>Draft is saved locally. This exam does not claim to evaluate Korean essays automatically.</p>";
 }else{
  if(q.audio){
   h+="<div class='exam-voice-notice'>Listen carefully. Text-to-speech is synthesized on your device, not official exam audio. Korean transcript can be shown after answering.</div>"+
     buttons("▶ Play Korean audio","play","btn")+ (Number.isInteger(answers[q.id])?buttons("Show / hide transcript","transcript","btn secondary"):"");
   if(revealed&&Number.isInteger(answers[q.id]))h+="<p class='exam-korean' lang='ko'>"+safe(q.korean)+"</p>";
  }else{
   h+="<p class='exam-korean' lang='ko'>"+safe(q.korean)+"</p>";
  }
  h+="<div role='group' aria-label='Answer choices'>"+q.options.map((choice,i)=>
    "<button type='button' class='exam-choice' aria-pressed='"+String(answers[q.id]===i)+"' data-action='answer' data-index='"+i+"'><span>"+(i+1)+"</span>"+safe(choice)+"</button>"
  ).join("")+"</div>";
 }
 h+="<div class='exam-nav-bottom'>"+buttons("← Previous","previous","btn secondary",position===0?"disabled":"")+
 "<span class='exam-pill'>"+safe(q.section.toUpperCase())+"</span>"+
 (position<exam.questions.length-1?buttons("Next →","next","btn"):buttons("Submit exam","finish","btn"))+"</div>";
 h+="<hr class='exam-divider'><div class='exam-tools'>"+buttons("Save & leave session","leave","btn soft")+"<div>"+buttons("Submit all answers","finish","btn")+"</div></div><p id='examSaveNotice' class='exam-hint' role='status'>Your answers auto-save in this browser. You can come back using this URL on the same device.</p></article>";
 return h;
}
function renderResult(s){
 const {exam,answers,stats,expired}=s;
 const status=expired?"Time expired. Your answered questions were checked.":"Session submitted.";
 root.innerHTML="<section class='exam-section'><h2>📊 Practice Exam Review</h2><p class='notice'>"+status+" Not an official TOPIK/EPS score, grade or pass/fail prediction.</p>"+
  "<div class='exam-stat-grid'><div class='exam-stat'><b>"+stats.correct+" / "+stats.total+"</b><span>Auto-graded correct</span></div>"+
  "<div class='exam-stat'><b>"+stats.answered+"</b><span>Multiple-choice answered</span></div>"+
  "<div class='exam-stat'><b>"+stats.accuracy+"%</b><span>Multiple-choice accuracy</span></div>"+
  "<div class='exam-stat'><b>"+stats.written+" / "+stats.writingTotal+"</b><span>Writing attempted (ungraded)</span></div></div>"+
  "<div class='actions'>"+buttons("Review every answer","review","btn secondary")+buttons("Start another exam","menu","btn")+"</div>"+
  "<div id='examReview'></div></section>";
 window.lastKoreanFinished=s;
}
function reviewResult(s) {
 const el=document.getElementById("examReview");if(!el)return;
 el.innerHTML="<h3>Answer explanations</h3>"+s.exam.questions.map((q,i)=>{
  const pick=s.answers[q.id];
  if(q.kind==="writing")return "<details class='exam-review'><summary>Writing "+(i+1)+" · "+safe(q.text)+"</summary>"+
   "<p>Your answer: "+safe(pick||"(not attempted)")+"</p><p>Illustrative model: <span lang='ko'>"+safe(q.sample)+"</span></p><p>This is an example, not a graded model essay.</p></details>";
  const correct=Number.isInteger(pick)&&pick===q.correctIndex;
  return "<details class='exam-review'><summary>Q"+(i+1)+" "+safe(pace(q))+" · "+(correct?"✓ Correct":"Review answer")+"</summary>"+
    "<p lang='ko'>"+safe(q.korean)+"</p><p>Your choice: "+safe(Number.isInteger(pick)?q.options[pick]:"(not answered)")+"</p>"+
    "<p><strong>Correct:</strong> "+safe(q.options[q.correctIndex])+"</p><p>"+safe(q.explanation)+"</p></details>";
 }).join("");
}
root.addEventListener("input",e=>{
 if(e.target.id!=="writingAnswer"||!current)return;
 const q=current.exam.questions[position];if(q.kind!=="writing")return;
 current.answers[q.id]=e.target.value.slice(0,6000);save();
});
root.addEventListener("click",e=>{
 const b=e.target.closest("button[data-action]");if(!b)return;
 const action=b.dataset.action;
 if(action==="start"){
   if(current&&!confirm("Start a new exam? Current unsent answers will be lost."))return;
   start(b.dataset.format);return;
 }
 if(action==="menu"){render();return;}
 if(action==="clear-history"){if(confirm("Clear only Korean exam history on this browser?")){results=[];persist(HISTORY,results);render();}return;}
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
   if(confirm("Submit the exam now? Writing will remain ungraded, and multiple-choice answers will be checked."))finish(false);
   return;
 }
 if(action==="leave"){save();alert("Session saved. Use this same page and browser to continue.");location.href="../index.html";return;}
});
function render(){
 if(!current){root.innerHTML=listCards();return;}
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