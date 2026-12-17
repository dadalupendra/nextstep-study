/* NextStep Python Study Lab: Python builds authentic JSON, browser runs offline.
   Quiz scores stay in localStorage; no online account or AI API is implied. */
(()=>{'use strict';
const el=id=>document.getElementById(id);
const storageKey='nextstep-python-study-lab-progress-v1';
let questions=[],index=0,correct=0,answered=false,started=false;
let currentLevel='N5',currentKind='vocab',today='',history=[];
function jstDate(){
 const parts=new Intl.DateTimeFormat('en',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const x=Object.fromEntries(parts.filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
 return x.year+'-'+x.month+'-'+x.day;
}
function seededRandom(seedText){
 let h=2166136261;
 for(let i=0;i<seedText.length;i++)h=Math.imul(h^seedText.charCodeAt(i),16777619);
 return ()=>{
  h+=0x6d2b79f5;
  let t=h;
  t=Math.imul(t^(t>>>15),t|1);
  t^=t+Math.imul(t^(t>>>7),t|61);
  return ((t^(t>>>14))>>>0)/4294967296;
 };
}
function shuffled(source,seed){
 const result=[...source],random=seededRandom(seed);
 for(let i=result.length-1;i>0;i--){let j=Math.floor(random()*(i+1));[result[i],result[j]]=[result[j],result[i]]}
 return result;
}
function safeHistory(){
 try{const value=JSON.parse(localStorage.getItem(storageKey)||'[]');return Array.isArray(value)?value.filter(v=>v&&typeof v==='object').slice(-50):[]}
 catch(_){return []}
}
function saveHistory(){
 try{localStorage.setItem(storageKey,JSON.stringify(history.slice(-50)))}
 catch(_){el('progressSummary').textContent='Browser storage unavailable; progress cannot be saved.'}
}
function renderHistory(){
 let attempts=history.length,allCorrect=history.reduce((n,x)=>n+Number(x.score||0),0),allQuestions=history.reduce((n,x)=>n+Number(x.total||0),0);
 el('progressSummary').textContent=attempts?(attempts+' sessions · '+allCorrect+' / '+allQuestions+' correct across this device'):'No practice completed yet.';
 const area=el('history');area.replaceChildren();
 for(const x of history.slice(-8).reverse()){
  const row=document.createElement('div');row.className='history-item';
  const label=document.createElement('strong');label.textContent=x.date+' · '+x.level+' '+(x.kind==='kanji'?'Kanji':'Vocabulary');
  const value=document.createElement('span');value.textContent=x.score+' / '+x.total+' correct';
  row.append(label,value);area.append(row);
 }
}
function showQuestion(){
 const q=questions[index];
 answered=false;
 el('quizSection').hidden=false;el('finish').hidden=true;
 el('questionNumber').textContent='Question '+(index+1)+' / '+questions.length;
 el('progress').max=questions.length;el('progress').value=index;
 el('scoreNow').textContent=correct+' correct';
 el('word').textContent=q.term;el('reading').textContent=q.reading||'';
 el('provenance').textContent=q.crossLevelReview?'Cross-level review · source '+q.sourceLevel:'Book level '+q.level;
 el('feedback').textContent='';el('feedback').className='answer-feedback';
 el('micFeedback').textContent='';
 el('next').disabled=true;
 const area=el('answers');area.replaceChildren();
 q.options.forEach((option,position)=>{
  const button=document.createElement('button');button.type='button';button.className='answer';
  button.textContent=(position+1)+'. '+option;button.dataset.option=String(position);
  button.addEventListener('click',()=>pick(position));area.append(button);
 });
}
function pick(choice){
 if(answered)return;
 answered=true;const q=questions[index],isCorrect=choice===q.correctIndex;
 if(isCorrect)correct++;
 for(const button of el('answers').querySelectorAll('button')){
  const position=Number(button.dataset.option);button.disabled=true;
  if(position===q.correctIndex)button.classList.add('correct');
  else if(position===choice)button.classList.add('wrong');
 }
 const target=el('feedback');target.className='answer-feedback '+(isCorrect?'success':'error');
 target.textContent=(isCorrect?'✅ Correct!':'❌ Correct answer: '+q.options[q.correctIndex])+'.';
 el('scoreNow').textContent=correct+' correct';el('progress').value=index+1;
 el('next').disabled=false;el('next').textContent=index===questions.length-1?'Finish Quiz ✓':'Next question →';
}
function finish(){
 el('quizSection').hidden=true;el('finish').hidden=false;
 el('finalScore').textContent=correct+' / '+questions.length+' correct';
 history.push({date:today,level:currentLevel,kind:currentKind,score:correct,total:questions.length});
 history=history.slice(-50);saveHistory();renderHistory();el('finish').scrollIntoView({behavior:'smooth',block:'start'});
}
async function start(){
 const level=el('level').value,kind=el('kind').value;
 if(!/^N[1-5]$/.test(level)||!['vocab','kanji'].includes(kind))return;
 const status=el('loadStatus');status.textContent='Loading Python-generated '+level+' '+kind+' practice…';
 el('start').disabled=true;
 try{
  const response=await fetch(new URL('./packs/'+level+'-'+kind+'.json',location.href),{cache:'no-cache'});
  if(!response.ok)throw Error('Pack unavailable (HTTP '+response.status+')');
  const data=await response.json();
  if(data.schema!==1||data.level!==level||data.kind!==kind||!Array.isArray(data.questions)||data.questions.length<10)throw Error('Invalid practice pack');
  for(const q of data.questions){
   if(!q.term||!Array.isArray(q.options)||q.options.length!==4||
     new Set(q.options).size!==4||!Number.isInteger(q.correctIndex)||q.correctIndex<0||q.correctIndex>3)
     throw Error('Invalid source-backed question');
  }
  currentLevel=level;currentKind=kind;today=jstDate();
  questions=shuffled(data.questions,level+'|'+kind+'|'+today).slice(0,10);
  index=0;correct=0;started=true;
  status.textContent='Ready · 10 sourced practice questions · '+level+' · '+kind;
  showQuestion();el('quizSection').scrollIntoView({behavior:'smooth',block:'start'});
 }catch(e){
  status.textContent='Practice data unavailable: '+e.message+'. Reload the published page and try again.';
 }finally{el('start').disabled=false}
}
function speak(){
 const text=questions[index]?.term;
 if(!text)return;
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){
  el('micFeedback').textContent='Audio playback is not supported on this device.';return;
 }
 try{
  speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='ja-JP';u.rate=.85;
  const voice=speechSynthesis.getVoices().find(v=>v.lang?.toLowerCase().startsWith('ja'));
  if(voice)u.voice=voice;
  speechSynthesis.speak(u);
 }catch(_){el('micFeedback').textContent='Japanese voice is unavailable in this browser.'}
}
function microphone(){
 if(!started||!questions[index])return;
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Speech){el('micFeedback').textContent='Speech recognition is unavailable. You can listen and use the answers.';return}
 try{
  const recognition=new Speech();recognition.lang='ja-JP';recognition.interimResults=false;recognition.maxAlternatives=1;
  el('micFeedback').textContent='Listening... say the Japanese word.';
  recognition.onresult=event=>{
   const heard=event.results?.[0]?.[0]?.transcript||'';
   const q=questions[index];
   const normalize=v=>String(v||'').replace(/[\s\p{P}\p{S}]/gu,'');
   const matches=normalize(heard)===normalize(q.term)||normalize(heard)===normalize(q.reading);
   el('micFeedback').textContent='Recognized: '+heard+(matches?' · matches the written word.':' · compare with the displayed word.');
  };
  recognition.onerror=()=>{el('micFeedback').textContent='Microphone input failed or permission denied. Type and audio remain available.'};
  recognition.start();
 }catch(_){el('micFeedback').textContent='Unable to activate the microphone here.'}
}
function exportProgress(){
 const blob=new Blob([JSON.stringify({schema:1,app:'NextStep Study',localOnly:true,history},null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='nextstep-practice-progress.json';a.click();
 setTimeout(()=>URL.revokeObjectURL(url),500);
}
el('setupForm').addEventListener('submit',event=>{event.preventDefault();start()});
el('next').addEventListener('click',()=>{if(!answered)return;if(++index>=questions.length)finish();else showQuestion()});
el('again').addEventListener('click',()=>start());
el('speak').addEventListener('click',speak);
el('microphone').addEventListener('click',microphone);
el('exportHistory').addEventListener('click',exportProgress);
today=jstDate();el('todayLabel').textContent='JST '+today;
history=safeHistory();renderHistory();
})();