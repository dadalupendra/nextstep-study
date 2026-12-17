/* NEXTSTEP Study — original textbook-style seven-day exercises.
 * Reuses the current lesson's sourced vocabulary/kanji/grammar and the
 * existing single Picture Story reader. No copyrighted textbook pages.
 * Does not alter existing chapter IDs, lessons, answer keys or progress.
 */
(function(global){
 'use strict';
 const DAYS=[
  ['ことば','📘','Words'],['文法','📙','Grammar'],
  ['漢字','✍️','Kanji'],['読解・聴解','📖','Read & listen'],
  ['語彙練習','📝','Vocabulary quiz'],['文法練習','🧩','Grammar quiz'],
  ['総復習','🎯','Final review']
 ];
 const pick=(tag,cls,text)=>{
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(text!==undefined)el.textContent=String(text);
  return el;
 };
 const button=(label,action,cls)=>{
  const el=pick('button',cls||'',label);el.type='button';
  if(action)el.addEventListener('click',action);
  return el;
 };
 const take=(list,n)=>Array.isArray(list)?list.filter(Boolean).slice(0,n):[];
 const unique=(list)=>[...new Set(list.filter(Boolean).map(x=>String(x).trim()).filter(Boolean))];
 const meaning=entry=>Array.isArray(entry?.meanings)?entry.meanings[0]:entry?.meaning||'';
 const speak=text=>{
  if(!('speechSynthesis' in global)||!('SpeechSynthesisUtterance' in global))return;
  try{
   global.speechSynthesis.cancel();
   const utter=new SpeechSynthesisUtterance(String(text||''));utter.lang='ja-JP';utter.rate=.85;
   global.speechSynthesis.speak(utter);
  }catch(e){/* Speech synthesis is optional. */}
 };
 const gloss=(text)=>{
  const span=pick('span',null,text||'');
  if(String(text||'').trim())span.setAttribute('data-book-meaning','');
  return span;
 };
 const explain=(host,text)=>{
  const line=pick('p','ns-week-explanation');
  line.append(gloss(text||''));host.append(line);
 };
 const getStore=level=>{
  try{return JSON.parse(localStorage.getItem('nextstep-weekbook-v1-'+level)||'{}')||{};}
  catch(e){return {};}
 };
 const saveStore=(level,store)=>{
  try{localStorage.setItem('nextstep-weekbook-v1-'+level,JSON.stringify(store));}catch(e){}
 };
 const shuffle=(items,seed)=>{
  const result=items.slice();let n=(seed>>>0)||1;
  for(let i=result.length-1;i>0;i--){
   n=(Math.imul(n,1664525)+1013904223)>>>0;
   const j=n%(i+1);[result[i],result[j]]=[result[j],result[i]];
  }
  return result;
 };
 function examples(lesson,limit){
  const found=[],seen=new Set();
  for(const entry of [...(lesson.grammar||[]),...(lesson.words||[])]){
   for(const ex of entry?.examples||[]){
    if(!ex?.ja||seen.has(ex.ja))continue;
    seen.add(ex.ja);found.push(ex);
    if(found.length>=limit)return found;
   }
  }
  return found;
 }
 function studyWord(word,index){
  const card=pick('article','ns-week-word');
  const title=pick('h4','ns-week-word-title');
  title.append(pick('span','ns-week-num',String(index+1).padStart(2,'0')));
  const ruby=pick('ruby',null,word.word);
  if(word.reading&&word.reading!==word.word)ruby.append(pick('rt',null,word.reading));
  title.append(ruby);title.append(button('🔊',()=>speak(word.word),'ns-week-hear'));
  card.append(title);
  const english=pick('p','ns-week-meaning');english.append(gloss(unique(word.meanings||[]).slice(0,3).join(' · ')));
  card.append(english);
  if(word.examples?.length&&word.examples[0]?.ja){
   const details=pick('details','ns-week-source-example');
   details.append(pick('summary',null,'例文を見る · Example'));
   details.append(pick('p',null,word.examples[0].ja));
   if(word.examples[0].en)explain(details,word.examples[0].en);
   details.append(button('🔊 聞く',()=>speak(word.examples[0].ja),'ns-week-hear'));
   card.append(details);
  }
  return card;
 }
 function studyGrammar(entry,index){
  const card=pick('article','ns-week-grammar');
  card.append(pick('h4',null,(index+1)+'. '+entry.pattern));
  const m=pick('p','ns-week-meaning');m.append(gloss(entry.meaning||''));card.append(m);
  if(entry.formation)card.append(pick('p','ns-week-form','形 · '+entry.formation));
  for(const ex of take(entry.examples,2)){
   if(!ex.ja)continue;
   const row=pick('div','ns-week-example');
   row.append(pick('p',null,ex.ja));
   if(ex.en)explain(row,ex.en);
   row.append(button('🔊 聞く',()=>speak(ex.ja),'ns-week-hear'));
   card.append(row);
  }
  return card;
 }
 function questionList(ctx,kind,count,offset){
  const rows=[];
  const words=(ctx.lesson.words||[]).filter(w=>w?.word&&meaning(w));
  const grammar=(ctx.lesson.grammar||[]).filter(g=>g?.pattern&&meaning(g));
  const allGrammar=uniqueBy([...(ctx.lesson.grammar||[]),...(ctx.allGrammar||[])].filter(g=>g?.pattern&&meaning(g)),'pattern');
  const allWords=(ctx.sourceWords||words).filter(w=>w?.word&&meaning(w));
  function fill(pool,all,number,type){
   const ordered=uniqueBy([...pool,...all],type==='word'?'word':'pattern');
   for(let i=0;i<ordered.length&&number>0;i++){
    const answer=ordered[(i*7+offset)%ordered.length];
    const correct=meaning(answer);
    const distractors=unique(all.map(meaning)).filter(v=>v!==correct).slice((i*3)%Math.max(1,all.length));
    const remaining=unique(all.map(meaning)).filter(v=>v!==correct);
    const candidates=unique([...distractors,...remaining]).slice(0,3);
    if(candidates.length<3)continue;
    const choices=shuffle([correct,...candidates],ctx.lessonNumber*1009+offset*47+i*17);
    rows.push({
     prompt:type==='word'?'「'+answer.word+'」の意味はどれですか。':'「'+answer.pattern+'」の意味はどれですか。',
     choices,answer:correct,
     explain:(type==='word'?(answer.word+'（'+(answer.reading||answer.word)+'）'):answer.pattern)+' — '+correct+
      (type==='grammar'&&answer.formation?' · '+answer.formation:''),
     example:(answer.examples||[]).find(ex=>ex?.ja)?.ja||'',
     type
    });
    number--;
   }
  }
  if(kind==='word')fill(words,allWords,count,'word');
  else if(kind==='grammar')fill(grammar,allGrammar,count,'grammar');
  else{
   fill(words,allWords,Math.ceil(count/2),'word');
   fill(grammar,allGrammar,Math.floor(count/2),'grammar');
  }
  return shuffle(rows,ctx.lessonNumber+offset*997).slice(0,count);
 }
 function uniqueBy(rows,key){
  const found=new Set();
  return rows.filter(row=>{
   const value=String(row?.[key]||'').trim();
   if(!value||found.has(value))return false;
   found.add(value);return true;
  });
 }
 function renderQuiz(host,ctx,kind,count,day,record,save,draw){
  const questions=questionList(ctx,kind,count,day);
  if(!questions.length){
   host.append(pick('p','ns-week-empty','This lesson has insufficient sourced answer choices for a reliable exercise.'));
   return;
  }
  const msg=pick('p','ns-week-instructions',day===7?
   'まとめの問題 · Answer all questions, then check the key. Suggested study time: 20 minutes.':
   'いちばんいいものを一つえらんでください。 · Choose the best answer.');
  host.append(msg);
  const selections=Array(questions.length).fill(null),items=[];
  for(const [i,q] of questions.entries()){
   const card=pick('article','ns-course-question ns-week-question');
   card.append(pick('h4',null,(i+1)+'. '+q.prompt));
   const opts=pick('div','ns-course-options ns-week-options');
   const choices=q.choices.map((option,j)=>{
    const item=button(String(j+1)+'. '+option,()=>{
     selections[i]=j;
     choices.forEach((b,index)=>{b.classList.toggle('ns-week-selected',index===j);b.setAttribute('aria-pressed',String(index===j));});
    },'ns-course-option ns-week-choice');
    item.setAttribute('aria-pressed','false');
    if(q.type==='word'||q.type==='grammar')item.setAttribute('data-book-meaning','');
    opts.append(item);return item;
   });
   card.append(opts);host.append(card);items.push({card,choices,q});
  }
  const feedback=pick('p','ns-week-result');
  feedback.setAttribute('role','status');
  const answerKey=pick('section','ns-week-answers');
  answerKey.hidden=true;
  answerKey.append(pick('h4',null,'答え・解説 · Answer key & explanations'));
  questions.forEach((q,i)=>{
   const row=pick('div','ns-week-answer');
   const answerIndex=q.choices.indexOf(q.answer)+1;
   row.append(pick('strong',null,(i+1)+'. '+answerIndex+' — '));
   const detail=pick('span',null,'');detail.append(gloss(q.explain));row.append(detail);
   if(q.example)row.append(pick('p','ns-week-answer-example',q.example));
   answerKey.append(row);
  });
  const action=pick('div','ns-week-actions');
  const submit=button('✓ 採点する · Check answers',()=>{
   if(selections.some(n=>n===null)){
    feedback.textContent='まだ答えていない問題があります。 · Answer all '+questions.length+' questions first.';
    return;
   }
   let score=0;
   items.forEach(({card,choices,q},i)=>{
    const correct=q.choices.indexOf(q.answer);
    if(selections[i]===correct)score++;
    choices.forEach((item,index)=>{
     item.disabled=true;item.classList.toggle('ns-week-correct',index===correct);
     item.classList.toggle('ns-week-wrong',index===selections[i]&&index!==correct);
    });
   });
   feedback.textContent='結果 '+score+' / '+questions.length+' · '+(score===questions.length?'🎉 Excellent!':'Review your answers below.');
   record.scores=record.scores||{};
   record.scores[day]={score,total:questions.length,updated:new Date().toISOString()};
   record.done=record.done||{};
   record.done[day]=true;
   save();submit.disabled=true;reveal.disabled=true;answerKey.hidden=false;
   draw();
  },'ns-week-check');
  const reveal=button('📖 答え・解説を見る',()=>{
   answerKey.hidden=!answerKey.hidden;
   reveal.setAttribute('aria-expanded',String(!answerKey.hidden));
  },'ns-week-reveal');
  reveal.setAttribute('aria-expanded','false');
  action.append(submit,reveal);
  host.append(action,feedback,answerKey);
  if(record.scores?.[day]){
   const prev=record.scores[day];
   host.prepend(pick('p','ns-week-history','Previous result: '+prev.score+' / '+prev.total+' · You can practice again.'));
  }
 }
 function render(host,ctx){
  if(!host||!ctx?.lesson||!ctx?.level)return;
  const level=ctx.level,number=ctx.lessonNumber;
  const store=getStore(level);
  const key=String(number);
  const record=store[key]&&typeof store[key]==='object'?store[key]:{done:{},scores:{},day:1};
  if(!store[key])store[key]=record;
  let current=Math.min(7,Math.max(1,Number(ctx.day)||Number(record.day)||1));
  const save=()=>saveStore(level,store);
  const main=pick('section','ns-weekbook');
  main.setAttribute('aria-label','Seven-day textbook practice for Lesson '+number);
  const header=pick('header','ns-week-header');
  header.hidden=!!ctx.externalNav; // Course already shows the same lesson title above.
  header.append(pick('div','ns-week-eyebrow','第'+number+'課 · NEXTSTEP STUDY'));
  header.append(pick('h3',null,'7日間の日本語トレーニング'));
  header.append(pick('p',null,level+' · Lesson '+number+' · Original textbook-style practice using your existing course materials'));
  main.append(header);
  const nav=pick('nav','ns-week-nav');nav.setAttribute('aria-label','Choose practice day');nav.hidden=!!ctx.externalNav;
  const body=pick('div','ns-week-body');
  const progress=pick('p','ns-week-progress');progress.setAttribute('role','status');
  main.append(nav,progress,body);
  host.append(main);
  function navigate(day){
   if(typeof ctx.onDayChange==='function'){ctx.onDayChange(day);return;}
   current=day;displayDay();
  }
  function displayDay(){
   record.day=current;save();
   nav.replaceChildren();
   DAYS.forEach(([jp,icon,en],i)=>{
    const day=i+1;
    const b=button(icon+' '+day+'日目',()=>navigate(day),'ns-week-day'+(day===current?' active':''));
    b.setAttribute('aria-label','Day '+day+' · '+en);
    b.setAttribute('aria-pressed',String(day===current));
    b.title=jp+' / '+en;
    if(record.done?.[day])b.classList.add('complete');
    nav.append(b);
   });
   const done=Object.values(record.done||{}).filter(Boolean).length;
   progress.textContent='✓ '+done+' / 7 days completed · '+level+' Lesson '+number;
   body.replaceChildren();
   const [jp,icon,en]=DAYS[current-1];
   body.append(pick('h4','ns-week-day-heading',icon+' '+current+'日目 · '+jp));
   body.append(pick('p','ns-week-day-desc',en));
   const section=pick('div','ns-week-study');
   body.append(section);
   if(current===1){
    section.append(pick('p','ns-course-section-intro','New words with furigana, pronunciation, source meanings and example sentences.'));
    const grid=pick('div','ns-week-word-grid');
    take(ctx.lesson.words,8).forEach((word,i)=>grid.append(studyWord(word,i)));
    section.append(grid);
   }else if(current===2){
    section.append(pick('p','ns-course-section-intro','Study the original grammar explanations and sentence examples. The full grammar index stays in the single Grammar Book.'));
    const selection=take(ctx.lesson.grammar,4);
    if(!selection.length)section.append(pick('p','ns-week-empty','See the single Grammar Book for patterns used in this lesson.'));
    selection.forEach((g,i)=>section.append(studyGrammar(g,i)));
   }else if(current===3){
    section.append(pick('p','ns-course-section-intro','漢字を見て、読み方と意味を復習しましょう。'));
    const grid=pick('div','ns-week-kanji-grid');
    take(ctx.lesson.kanji,8).forEach((k,i)=>{
     const cell=pick('article','ns-week-kanji');
     cell.append(pick('span','ns-week-num',i+1));
     cell.append(pick('h5',null,k.character||''));
     cell.append(button('🔊 聞く',()=>speak(k.character),'ns-week-hear'));
     const details=pick('details','ns-week-source-example');
     details.append(pick('summary',null,'読み方・意味を見る'));
     details.append(pick('p',null,'音 '+(k.onyomi||[]).join('・')+' ／ 訓 '+(k.kunyomi||[]).join('・')));
     const m=pick('p','ns-week-meaning');m.append(gloss((k.meanings||[]).slice(0,3).join(' · ')));details.append(m);
     cell.append(details);grid.append(cell);
    });
    if(!grid.children.length)grid.append(pick('p','ns-week-empty','No level-specific Kanji in this lesson. Continue with the Kanji list.'));
    section.append(grid);
   }else if(current===4){
    const scene=pick('div','ns-week-scene');
    scene.append(pick('div','ns-week-scene-figures','🧑‍🎓　📚　🏫'));
    scene.append(pick('p',null,'例文を読んで、声に出してみましょう。'));
    section.append(scene);
    for(const [i,ex] of examples(ctx.lesson,4).entries()){
     const bubble=pick('div','ns-week-bubble');
     bubble.append(pick('span','ns-week-bubble-icon',i%2?'👨‍🏫':'👩‍🎓'));
     const dialogue=pick('div');
     dialogue.append(pick('p','ns-week-japanese',ex.ja));
     if(ex.en)explain(dialogue,ex.en);
     dialogue.append(button('🔊 読み上げ',()=>speak(ex.ja),'ns-week-hear'));
     bubble.append(dialogue);section.append(bubble);
    }
    if(!examples(ctx.lesson,1).length)section.append(pick('p','ns-week-empty','No source sentences in this lesson.'));
    section.append(button('📖 絵のあるストーリーを読む・聞く',()=>ctx.openStory?.(),'ns-week-story-link'));
   }else if(current===5){
    renderQuiz(section,ctx,'word',5,5,record,save,updateProgress);
   }else if(current===6){
    renderQuiz(section,ctx,'grammar',5,6,record,save,updateProgress);
   }else{
    renderQuiz(section,ctx,'mixed',20,7,record,save,updateProgress);
   }
   if(current<=4){
    const finish=button(record.done?.[current]?'✓ 学習済み · Undo':'○ この日の学習を完了',()=>{
     record.done=record.done||{};record.done[current]=!record.done[current];
     save();displayDay();
    },'ns-week-mark');
    section.append(finish);
   }
   const bottom=pick('div','ns-week-bottom');
   const previous=button('← 前の日',()=>navigate(Math.max(1,current-1)),'ns-week-previous');
   const next=button('次の日 →',()=>navigate(Math.min(7,current+1)),'ns-week-next');
   previous.disabled=current===1;next.disabled=current===7;
   bottom.append(previous,next);body.append(bottom);
  }
  function updateProgress(){
   const done=Object.values(record.done||{}).filter(Boolean).length;
   progress.textContent='✓ '+done+' / 7 days completed · '+level+' Lesson '+number;
   [...nav.children].forEach((node,i)=>node.classList.toggle('complete',!!record.done?.[i+1]));
  }
  displayDay();
 }
 global.NextStepTextbook={render,DAYS};
})(window);
