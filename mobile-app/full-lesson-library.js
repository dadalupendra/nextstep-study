/* NextStep Study — non-destructive full reference library in every course lesson.
 * The source-based 80-word lesson curriculum, native books, IDs, quiz and
 * progress stay untouched. Source entries are shared, never duplicated.
 * Not an official JLPT level list. */
(()=>{'use strict';
const panel=document.getElementById('nsBankPanel');
const chapter=document.getElementById('nsBankChapter');
if(!panel||!chapter||document.getElementById('nsFullLessonLibrary'))return;
const level=(location.pathname.match(/\/(N[1-5])\//i)||[])[1]?.toUpperCase();
const levels=['N5','N4','N3','N2','N1'];
const tier=levels.indexOf(level);
if(tier<0)return;
const start=tier*25+1;
const make=(tag,className,content)=>{
 const el=document.createElement(tag);
 if(className)el.className=className;
 if(content!==undefined)el.textContent=String(content);
 return el;
};
const button=(label,fn,cls)=>{
 const el=make('button',cls,label);
 el.type='button';el.addEventListener('click',fn);return el;
};
// Translate English explanations only; preserve Japanese originals, furigana and quizzes.
const gloss=(text,cls=null)=>{
 const el=make('span',cls,text);
 if(String(text||'').trim())el.setAttribute('data-book-meaning','');
 return el;
};
const host=make('section','ns-full-library');
host.id='nsFullLessonLibrary';
host.setAttribute('aria-label','Full vocabulary kanji grammar and particles reference in this lesson');
const heading=make('h3',null,'📚 Full study library');
const intro=make('p','ns-full-library-intro',
 'Every lesson can open the full sourced reference bank. The lesson-focused Kanji, Words, Grammar, Reading and Quiz below remain unchanged.');
const languageControl=make('label','ns-full-library-language','🌐 Explanation language · ');
const languageSelect=make('select','ns-full-library-language-select');
languageSelect.id='nsFullLibraryLanguage';
languageSelect.setAttribute('aria-label','Choose language for meanings and explanations');
if(window.NextStepLanguages){
 window.NextStepLanguages.fill(languageSelect);
 languageSelect.addEventListener('change',()=>window.NextStepLanguages.set(languageSelect.value));
 window.addEventListener(window.NextStepLanguages.event,()=>{languageSelect.value=window.NextStepLanguages.get();});
}else languageSelect.append(new Option('English','en'));
languageControl.append(languageSelect);
const status=make('p','ns-full-library-status','Loading verified Japanese source materials…');
status.setAttribute('role','status');status.setAttribute('aria-live','polite');
const tabs=make('nav','ns-full-library-tabs');
tabs.setAttribute('aria-label','Complete reference subjects');
const searchLabel=make('label','ns-full-library-searchlabel','Search all entries in this subject');
const search=make('input','ns-full-library-search');
search.type='search';search.placeholder='漢字 · がっこう · 〜は · meaning';
search.setAttribute('autocomplete','off');searchLabel.append(search);
const list=make('div','ns-full-library-list');
const pager=make('nav','ns-full-library-pager');
pager.setAttribute('aria-label','Reference library pages');
const prev=button('← Previous',()=>pageBy(-1));
const pageText=make('span','ns-full-library-page','');
const next=button('Next →',()=>pageBy(1));
pager.append(prev,pageText,next);
const note=make('p','ns-full-library-note',
 'Community and Creative Commons learning sources. Independent JLPT study content. ');
note.append(make('a','ns-full-library-dictionary','Sources & Credits'));
note.querySelector('a').href='../credits/';
host.append(heading,intro,languageControl,status,tabs,searchLabel,list,pager,note);
(document.getElementById('nsCourseIndex')||panel.querySelector('.ns-bank-controls')||panel).insertAdjacentElement('afterend',host);
const state={kind:'words',page:0,loaded:false,loading:null,warning:'',source:{words:[],kanji:[],grammar:[],particles:[],hanabira:[]}};
const titles={words:'📘 Vocabulary',kanji:'📗 Kanji',grammar:'📙 Grammar (All)',particles:'🔹 Particles',hanabira:'📒 Additional Grammar'};
const pageSize={words:24,kanji:32,grammar:12,particles:12,hanabira:12};
function pageBy(delta){state.page+=delta;render();host.scrollIntoView({block:'start',behavior:'smooth'});}
function lessonTitle(){
 const index=Number(chapter.value)||0;
 heading.textContent='📚 Lesson '+(start+index)+' · Full Vocabulary, Kanji, Grammar & Particles';
}
function voice(text){
 if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window))return;
 try{window.speechSynthesis.cancel();const utter=new SpeechSynthesisUtterance(String(text));utter.lang='ja-JP';utter.rate=.85;window.speechSynthesis.speak(utter);}catch{}
}
function speechButton(text){
 const b=button('🔊 Hear',()=>voice(text),'ns-full-library-speak');
 b.setAttribute('aria-label','Listen to '+text);return b;
}
function entryLevel(row){
 const src=row.sourceLevel||row.level||level;
 return src===level?'Source '+src:'Cross-level '+src;
}
function addExample(card,row){
 const examples=(Array.isArray(row.examples)?row.examples:[]).filter(x=>x&&x.ja);
 if(!examples.length)return;
 const details=make('details','ns-full-library-example');
 details.append(make('summary',null,'例文 · Source example'));
 for(const ex of examples.slice(0,2)){
  details.append(make('p','ns-full-library-japanese',ex.ja));
  if(ex.en){
   const translated=make('p','ns-full-library-example-meaning');
   translated.append(gloss(ex.en));details.append(translated);
  }
 }
 card.append(details);
}
function renderItem(row){
 const card=make('article','ns-full-library-card');
 let jp='',reading='',meaning='',formation='';
 if(state.kind==='words'){
  jp=row.word||'';reading=row.reading||'';meaning=(row.meanings||[]).slice(0,5).join(' · ');
 }else if(state.kind==='kanji'){
  jp=row.character||'';reading=[...(row.onyomi||[]),...(row.kunyomi||[])].join(' ・ ');
  meaning=(row.meanings||[]).slice(0,5).join(' · ');
 }else{
  jp=row.pattern||'';meaning=row.meaning||'';
  formation=row.formation||'';
 }
 const title=make('div','ns-full-library-card-title');
 const ruby=make('ruby',null,jp);ruby.lang='ja';
 if(reading&&reading!==jp&&document.getElementById('furiganaToggle')?.checked)ruby.append(make('rt',null,reading));
 title.append(ruby,make('small','ns-full-library-level',entryLevel(row)),speechButton(jp));
 card.append(title);
 if(reading&&!document.getElementById('furiganaToggle')?.checked)card.append(make('p','ns-full-library-reading','読み方 · '+reading));
 if(meaning){
  const translated=make('p','ns-full-library-meaning');
  translated.append(gloss(meaning));card.append(translated);
 }
 if(formation){
  const formula=make('p','ns-full-library-formation');
  formula.append('接続 · ',gloss('Formation'),': ',document.createTextNode(formation));
  card.append(formula);
 }
 if(row.notes){
  const d=make('details','ns-full-library-example');
  d.append(make('summary',null,'Usage notes'));
  const explanation=make('p','ns-full-library-usage');
  explanation.append(gloss(row.notes));d.append(explanation);card.append(d);
 }
 addExample(card,row);
 if(state.kind==='kanji'||state.kind==='words'){
  const a=make('a','ns-full-library-dictionary','🔎 Dictionary');
  a.href='../dictionary/?q='+encodeURIComponent(jp);card.append(a);
 }
 return card;
}
function searchable(row){
 return [
  row.word,row.reading,row.character,row.pattern,row.meaning,row.formation,row.notes,
  ...(row.meanings||[]),...(row.onyomi||[]),...(row.kunyomi||[])
 ].filter(Boolean).join(' ').toLocaleLowerCase();
}
function setKind(kind){
 state.kind=kind;state.page=0;search.value='';render();
}
function render(){
 lessonTitle();
 tabs.replaceChildren(...Object.keys(titles).map(key=>{
  const el=button(titles[key]+(state.loaded?' ('+state.source[key].length+')':''),
   ()=>setKind(key),'ns-full-library-tab'+(state.kind===key?' active':''));
  el.setAttribute('aria-pressed',String(state.kind===key));return el;
 }));
 if(!state.loaded){
  list.replaceChildren();
  pager.hidden=true;
  return;
 }
 const q=search.value.trim().toLocaleLowerCase();
 const items=q?state.source[state.kind].filter(row=>searchable(row).includes(q)):state.source[state.kind];
 const maxPage=Math.max(1,Math.ceil(items.length/pageSize[state.kind]));
 state.page=Math.max(0,Math.min(state.page,maxPage-1));
 const slice=items.slice(state.page*pageSize[state.kind],(state.page+1)*pageSize[state.kind]);
 list.replaceChildren(...slice.map(renderItem));
 if(!slice.length)list.append(make('p',null,'No matching source entries. Try another search.'));
 const label=(state.warning?'⚠ Some sources unavailable. ':'')+
  'Available in this lesson: '+state.source.words.length+' words · '+
  state.source.kanji.length+' distinct Kanji · '+
  state.source.grammar.length+' grammar patterns · '+
  state.source.particles.length+' particle patterns · '+
  state.source.hanabira.length+' additional grammar entries. ';
 status.textContent=label+(items.length===state.source[state.kind].length?'':'Filtered: '+items.length+'. ')+
  'This is a shared reference library; the focused lesson content follows below.';
 pageText.textContent='Page '+(state.page+1)+' / '+maxPage+' · '+items.length+' entries';
 prev.disabled=state.page===0;next.disabled=state.page+1>=maxPage;
 pager.hidden=items.length<=pageSize[state.kind];
}
const fetchJson=async url=>{
 const r=await fetch(url,{cache:'no-cache'});
 if(!r.ok)throw Error(url+': HTTP '+r.status);
 return r.json();
};
function uniqueRows(rows,key){
 const seen=new Set();return rows.filter(row=>{
  const id=String(row?.[key]||'').trim();
  if(!id||seen.has(id))return false;
  seen.add(id);return true;
 });
}
async function load(){
 if(state.loading)return state.loading;
 state.loading=(async()=>{
  const ordered=[level,...levels.filter(l=>l!==level)];
  const jobs=[
   {type:'words',level,url:'../mobile-app/data/book-vocab-'+level+'.json'},
   ...ordered.flatMap(l=>[
    {type:'kanji',level:l,url:'../'+l+'/data/kanji.json'},
    {type:'grammar',level:l,url:'../'+l+'/data/grammar.json'}
   ]),
   ...ordered.map(l=>({
    type:'hanabira',level:l,url:'../mobile-app/data/hanabira-grammar-'+l+'.json'
   }))
  ];
  const results=await Promise.allSettled(jobs.map(job=>fetchJson(job.url)));
  const all={words:[],kanji:[],grammar:[],hanabira:[]};
  const failures=[];
  results.forEach((result,i)=>{
   const job=jobs[i];
   if(result.status!=='fulfilled'){failures.push(job.url);return;}
   const data=result.value;
   const entries=job.type==='words'?data?.words:
    job.type==='hanabira'?(window.NextStepHanabiraGrammar?.adapt(data,job.level)||[]):data;
   if(!Array.isArray(entries)){failures.push(job.url);return;}
   for(const item of entries){
    if(!item||typeof item!=='object')continue;
    all[job.type].push({...item,sourceLevel:item.sourceLevel||item.level||job.level});
   }
  });
  state.source.words=uniqueRows(all.words,'word');
  state.source.kanji=uniqueRows(all.kanji,'character');
  state.source.hanabira=uniqueRows(all.hanabira,'id');
  // Primary Hanabira explanations are retained; include non-identical original
  // OpenJLPT grammar as well. Never overwrite the source files themselves.
  state.source.grammar=uniqueRows([...state.source.hanabira,...all.grammar],'pattern');
  state.source.particles=uniqueRows(all.grammar,'pattern').filter(g=>Array.isArray(g.tags)&&g.tags.includes('particle'));
  state.warning=failures.join(', ');
  state.loaded=true;
  if(!state.source.words.length||!state.source.kanji.length||!state.source.grammar.length){
   status.textContent='⚠ Full library source missing. Original lesson is still available below. Retry loading.';
   list.replaceChildren(button('↻ Retry',()=>{state.loading=null;state.loaded=false;load()},'ns-full-library-retry'));
   pager.hidden=true;
  }else render();
 })().catch(e=>{
  state.loaded=false;
  status.textContent='⚠ Full reference could not load: '+(e.message||e)+'. Existing lesson content remains below.';
  list.replaceChildren(button('↻ Retry',()=>{state.loading=null;load()},'ns-full-library-retry'));
 });
 return state.loading;
}
search.addEventListener('input',()=>{state.page=0;render();});
chapter.addEventListener('change',lessonTitle);
document.getElementById('nsCourseIndexGrid')?.addEventListener('click',()=>requestAnimationFrame(lessonTitle));
document.querySelector('.ns-course-lesson-turn')?.addEventListener('click',()=>requestAnimationFrame(lessonTitle));
const focus=document.querySelector('.ns-course-focus');
if(focus)new MutationObserver(lessonTitle).observe(focus,{childList:true,subtree:true});
document.getElementById('furiganaToggle')?.addEventListener('change',()=>{if(state.loaded)render();});
lessonTitle();render();
if(!panel.hidden)load();
document.getElementById('nsBankTab')?.addEventListener('click',()=>{
 if(window.NextStepLanguages)languageSelect.value=window.NextStepLanguages.get();
 load();
});
})();