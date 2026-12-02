/* NEXTSTEP Complete Book course: 125 original source-based lessons across N5–N1.
 * N5 lessons 1–25, N4 26–50, N3 51–75, N2 76–100, N1 101–125.
 * Not Minna no Nihongo content and not an official JLPT syllabus.
 * Existing Master Books, their progress keys and legacy Notebook are untouched. */
(()=>{'use strict';
const root=document.getElementById('itemsView');
const tabs=document.querySelector('.tabs');
const native=document.querySelector('.workarea');
const strip=document.querySelector('.ns-reader-strip');
if(!root||!tabs||!native||!strip)return;
const level=(location.pathname.match(/\/(N[1-5])\//i)||[])[1]?.toUpperCase();
const order=['N5','N4','N3','N2','N1'];
const tier=order.indexOf(level);
if(tier<0)return;
const start=tier*25+1, finish=start+24;
const $=(t,c,value)=>{const el=document.createElement(t);if(c)el.className=c;if(value!==undefined)el.textContent=String(value);return el;};
const add=(parent,...children)=>{parent.append(...children);return parent;};
const link=(label,url)=>{const el=$('a',null,label);el.href=url;return el;};
// Translate English explanations without altering original Japanese content.
const gloss=(text,klass=null)=>{
 const el=$('span',klass,String(text||''));
 if(String(text||'').trim())el.setAttribute('data-book-meaning','');
 return el;
};
// Grammar (including particles) lives in exactly ONE top-level Grammar Book.
// Do not repeat it as a second set of chapter cards.
const sectionTypes=[
 ['words','📘 Vocabulary'],['kanji','📗 Kanji'],
 ['reading','📖 Picture Story + Listen'],['quiz','📝 Quiz']
];
const button=(label,onClick,klass)=>{const b=$('button',klass||null,label);b.type='button';b.addEventListener('click',onClick);return b;};
// Preserve the legacy lesson route and IDs, but do NOT show a competing
// Lessons 76–100 (or any level) card beside the canonical subject tabs.
const tab=button('Archived lesson route',()=>activate(),'ns-bank-tab');
tab.hidden=true;tab.tabIndex=-1;tab.setAttribute('aria-hidden','true');
tab.id='nsBankTab';tab.setAttribute('aria-controls','nsBankPanel');tab.setAttribute('aria-expanded','false');
const wordTab=tabs.querySelector('button[data-section="vocab"]');
(wordTab||tabs.lastElementChild).insertAdjacentElement('afterend',tab);
const panel=$('section','ns-bank-panel');
panel.id='nsBankPanel';panel.hidden=true;panel.setAttribute('aria-label',level+' original 25-lesson complete course');
strip.insertAdjacentElement('afterend',panel);
const h=$('h2',null,'JLPT '+level+' · Lessons '+start+'–'+finish);
const subtitle=$('p','ns-bank-desc','25 NextStep lessons · sourced Japanese · vocabulary, kanji, grammar, readings and practice. Cross-level extra words are clearly labeled; not official JLPT or publisher textbook lessons.');
const controls=$('div','ns-bank-controls');
const lab=$('label',null,'Choose lesson');
const chapter=$('select');chapter.id='nsBankChapter';chapter.setAttribute('aria-label','Choose Complete Book lesson');chapter.disabled=true;lab.append(chapter);
const searchLabel=$('label',null,'Search all 2,000 words');
const search=$('input');search.type='search';search.id='nsBankSearch';search.placeholder='学校 · がっこう · meaning';search.setAttribute('autocomplete','off');searchLabel.append(search);
controls.append(lab,searchLabel);
// A complete book needs a chapter table of contents and sequential page turns.
const lessonContents=$('details','ns-course-index');
lessonContents.id='nsCourseIndex';
lessonContents.append($('summary',null,'☷ All 25 lessons · Contents'));
const chapterGrid=$('div','ns-course-index-grid');chapterGrid.id='nsCourseIndexGrid';
lessonContents.append(chapterGrid);
const lessonTurn=$('nav','ns-course-lesson-turn');
lessonTurn.setAttribute('aria-label','Move to the previous or next Complete Book lesson');
const earlier=button('← Previous lesson',()=>moveLesson(-1),'ns-course-turn');
const later=button('Next lesson →',()=>moveLesson(1),'ns-course-turn');
lessonTurn.append(earlier,later);
const toolsPanel=$('details','ns-course-studytools');
toolsPanel.append($('summary',null,'🌐 Meaning language · ふりがな'));
const toolsBody=$('div','ns-course-studytools-body');
const languageLabel=$('label',null,'🌐 Meaning language / अर्थको भाषा');
const languageSelect=$('select');languageSelect.id='nsCourseLang';
languageSelect.setAttribute('aria-label','Choose explanation language in course');
if(window.NextStepLanguages){
 window.NextStepLanguages.fill(languageSelect);
 languageSelect.addEventListener('change',()=>window.NextStepLanguages.set(languageSelect.value));
 window.addEventListener(window.NextStepLanguages.event,()=>{
  languageSelect.value=window.NextStepLanguages.get();
 });
}else languageSelect.append(new Option('English','en'));
languageLabel.append(languageSelect);
const furiLabel=$('label','ns-course-furi-label','ふりがな / Furigana');
const courseFuri=$('input');courseFuri.type='checkbox';courseFuri.id='nsCourseFuri';
courseFuri.checked=!!document.getElementById('furiganaToggle')?.checked;
courseFuri.addEventListener('change',()=>{
 const original=document.getElementById('furiganaToggle');
 if(original&&original.checked!==courseFuri.checked){
  original.checked=courseFuri.checked;
  original.dispatchEvent(new Event('change',{bubbles:true}));
 }
 if(!panel.hidden&&['words','grammar','reading'].includes(state.mode))render();
});
furiLabel.append(courseFuri);
toolsBody.append(languageLabel,furiLabel);toolsPanel.append(toolsBody);
const status=$('p','ns-bank-summary');status.setAttribute('role','status');
const lessonTitle=$('h3','ns-course-focus');
// Every lesson has one seven-day textbook flow; source cards remain in their one canonical section.
const weekPlan=$('section','ns-textbook-week-plan');
weekPlan.setAttribute('aria-label','Seven-day Japanese textbook lesson');
const modeBar=$('nav','ns-course-subjects');modeBar.setAttribute('aria-label','Subjects in this lesson');
const content=$('div','ns-course-content');content.id='nsBankList';
const pager=$('nav','ns-bank-pager');pager.setAttribute('aria-label','Vocabulary pages and lesson navigation');
const prev=button('← Previous',()=>shift(-1));
const where=$('span',null,'');
const next=button('Next →',()=>shift(1));pager.append(prev,where,next);
const doneLine=$('div','ns-course-done');
const completion=$('p','ns-course-completion');
const complete=button('✓ Mark lesson studied',markStudied,'ns-course-complete');
doneLine.append(completion,complete);
const notice=$('p','ns-course-notice','Learning materials use attributed open/community datasets. This is independent JLPT practice, not an official examination resource. Audio uses device speech synthesis. ');
notice.append(link('Sources & Credits','../credits/'));
panel.append(h,subtitle,controls,lessonContents,toolsPanel,status,lessonTitle,weekPlan,modeBar,content,pager,doneLine,lessonTurn,notice);
// Open illustrated stories in a dedicated reader, not as another large
// inline card below the lesson subject buttons.
const storyDialog=$('dialog','ns-course-story-dialog');
storyDialog.id='nsCourseStoryDialog';
storyDialog.setAttribute('aria-label','Illustrated Japanese picture story');
const storyClose=button('✕ Close story',()=>storyDialog.close(),'ns-course-story-close');
const storyDialogBody=$('div','ns-course-story-dialog-body');
storyDialog.append(storyClose,storyDialogBody);
document.body.append(storyDialog);
storyDialog.addEventListener('close',()=>{
 if(!panel.hidden&&state.mode==='reading'){
  state.mode='words';state.day=1;setAddress();render();
 }
});
const state={status:'idle',promise:null,pack:null,kanji:[],grammar:[],allGrammar:[],lessons:[],lesson:0,mode:'words',page:0,grammarFilter:'all',grammarPage:0,grammarQuery:'',query:'',quiz:null,day:1,scope:'all',kanjiPage:0,kanjiScope:'all',kanjiQuery:'',vocabScope:'all',referenceKanji:[],referenceLoading:false};
function bookCounts(){
 return {
  level,status:state.status,kanjiCore:state.kanji.length,
  kanjiTotal:Math.max(state.kanji.length,state.referenceKanji.length),
  vocabTotal:state.pack?.words?.length||0,
  vocabCore:state.pack?.nativeCount||0,
  referenceError:state.referenceError||''
 };
}
function reportBookCounts(){
 window.dispatchEvent(new CustomEvent('nextstep-book-counts',{detail:bookCounts()}));
}
const storageKey='nextstep-course-lessons-v1-'+level;
let saved={};try{saved=JSON.parse(localStorage.getItem(storageKey)||'{}')||{};}catch{saved={};}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(saved));}catch{}}
function escWord(w){return String(w??'');}
function lessonNum(i){return start+i;}
function distribute(list){
 return Array.from({length:25},(_,i)=>{
  const left=Math.round(list.length*i/25),right=Math.round(list.length*(i+1)/25);
  return list.slice(left,right);
 });
}
function makeVocabularyLessons(pack){
 const core=pack.words.slice(0,pack.nativeCount),extras=pack.words.slice(pack.nativeCount);
 let lastCore=0,lastExtra=0;const output=[];
 for(let i=0;i<25;i++){
  const desiredCore=Math.round(core.length*(i+1)/25);
  const takeCore=desiredCore-lastCore, takeExtra=80-takeCore;
  if(takeCore<0||takeExtra<0)throw Error('Invalid sourced lesson split');
  output.push([...core.slice(lastCore,desiredCore),...extras.slice(lastExtra,lastExtra+takeExtra)]);
  lastCore=desiredCore;lastExtra+=takeExtra;
 }
 if(output.some(x=>x.length!==80)||lastCore!==core.length||lastExtra!==extras.length||
    new Set(output.flat().map(x=>x.word)).size!==2000)throw Error('Lesson word partition not unique or complete');
 return output;
}
function lessonAt(){return state.lessons[state.lesson];}
function setAddress(){
 const u=new URL(location.href);
 u.searchParams.set('section',state.mode==='grammar'?'grammar':state.scope==='all'&&state.mode==='words'?'vocab':state.scope==='all'&&state.mode==='kanji'?'kanji':'course');
 u.searchParams.set('lesson',String(lessonNum(state.lesson)));
 u.searchParams.set('day',String(state.day));
 if(state.mode==='reading')u.searchParams.set('subject','reading');
 else if(state.mode==='weekly')u.searchParams.set('subject','weekly');
 else u.searchParams.delete('subject');
 history.replaceState(history.state,'',u.href);
}
function levelTag(row){
 if(row.sourceLevel===level&&!row.review)return level+' core';
 const rank=order.indexOf(row.sourceLevel);
 return (rank>tier?'Higher-level preview':'Cross-level review')+' · '+(row.sourceLevel||'?');
}
function speech(text){
 if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window))return;
 try{speechSynthesis.cancel();const utter=new SpeechSynthesisUtterance(String(text));utter.lang='ja-JP';utter.rate=.83;speechSynthesis.speak(utter);}catch{}
}
function furigana(parent,source){
 const text=String(source||'');
 const syntax=/\{([^|{}]+)\|([^{}]+)\}/g;
 let cursor=0,match;
 while((match=syntax.exec(text))!==null){
  if(match.index>cursor)parent.append(document.createTextNode(text.slice(cursor,match.index)));
  const ruby=$('ruby',null,match[1]);ruby.append($('rt',null,match[2]));parent.append(ruby);
  cursor=syntax.lastIndex;
 }
 if(cursor<text.length)parent.append(document.createTextNode(text.slice(cursor)));
}
function sourceSentence(parent,example){
 const ja=$('p','ns-bank-example');ja.lang='ja';furigana(ja,example.furigana||example.ja);
 parent.append(ja);
 if(example.en){
  const meaning=$('p','ns-bank-example-en');
  meaning.append(gloss(example.en));
  parent.append(meaning);
 }
 parent.append(button('🔊 Hear sentence',()=>speech(example.ja),'ns-course-hear'));
}
function renderWord(word,index){
 const card=$('article','ns-bank-word');card.lang='ja';
 const header=$('div','ns-bank-word-header');
 const wordBox=$('div','ns-bank-word-top');
 const ruby=$('ruby',null,word.word);
 if(word.reading&&word.reading!==word.word)ruby.append($('rt',null,word.reading));
 wordBox.append(ruby);
 const tag=$('span','ns-bank-source'+(word.review?' ns-bank-review':''),levelTag(word));
 header.append(wordBox,tag,button('🔊',()=>speech(word.word),'ns-bank-listen'));
 card.append(header);
 const meaning=$('p','ns-bank-meaning');
 meaning.append(gloss((word.meanings||[]).slice(0,4).join(' · ')));
 card.append(meaning);
 const examples=(Array.isArray(word.examples)?word.examples:[]).filter(x=>x?.ja);
 if(examples.length){
  const details=$('details','ns-course-example');
  const summary=$('summary',null,'例文 · Example sentence');details.append(summary);
  sourceSentence(details,examples[0]);card.append(details);
 }
 const toLang=document.getElementById('nsBookLanguage')?.value||document.getElementById('targetLang')?.value||'ne';
 if(toLang!=='en'&&toLang!=='ja'){
  const u='https://translate.google.com/?sl=en&tl='+encodeURIComponent(toLang)+'&text='+encodeURIComponent((word.meanings||[]).join('; '))+'&op=translate';
  const tr=link('🌐 Meaning in selected language',u);tr.target='_blank';tr.rel='noopener noreferrer';tr.className='ns-course-translate';card.append(tr);
 }
 return card;
}
function kanjiList(words){
 const glyphs=[...new Set(words.flatMap(w=>Array.from(w.word||'').filter(c=>/\p{Script=Han}/u.test(c))))];
 const holder=$('div','ns-bank-kanji-list');
 for(const glyph of glyphs){
  const a=link(glyph,'../dictionary/?q='+encodeURIComponent(glyph));a.setAttribute('aria-label','Open '+glyph+' in Japanese dictionary');holder.append(a);
 }
 return holder;
}
function renderWords(){
 const allWords=state.scope==='all'?state.pack.words:lessonAt().words;
 // One visible Vocabulary Book: 2,000 authentic, non-duplicated words.
 // Every cross-level extra retains its actual source-level label.
 const focused=document.body.classList.contains('ns-five-only')&&state.scope==='all';
 const visibleWords=focused&&state.vocabScope==='core'
  ?allWords.filter(w=>!w.review)
  :focused&&state.vocabScope==='review'?allWords.filter(w=>w.review):allWords;
 const query=state.query.toLocaleLowerCase();
 const match=query?visibleWords.filter(w=>[w.word,w.reading,...(w.meanings||[])]
  .join(' ').toLocaleLowerCase().includes(query)):visibleWords;
 const pages=Math.max(1,Math.ceil(match.length/20));
 state.page=Math.max(0,Math.min(state.page,pages-1));
 const segment=match.slice(state.page*20,(state.page+1)*20);
 if(focused){
  const filter=$('div','ns-vocab-scope');
  filter.setAttribute('role','group');filter.setAttribute('aria-label','Vocabulary study list');
  for(const [key,title] of [
   ['all','सबै 2,000 शब्द'],['core',level+' मूल · '+state.pack.nativeCount],
   ['review','थप अभ्यास · '+state.pack.reviewCount]
  ]){
   const item=button(title,()=>{state.vocabScope=key;state.page=0;render()},
    'ns-vocab-scope-button'+(state.vocabScope===key?' active':''));
   item.setAttribute('aria-pressed',String(state.vocabScope===key));filter.append(item);
  }
  content.append(filter);
 }
 const summary=focused
  ?'जम्मा 2,000 फरक, स्रोत-आधारित Vocabulary · '+state.pack.nativeCount+' '+level+
    ' मूल + '+state.pack.reviewCount+' अन्य स्तरबाट अभ्यासका शब्द। अहिले '+match.length+' देखाइँदै।'
  :state.query?'Search across 2,000 sourced words'
   :state.scope==='all'?'All 2,000 sourced words · '+state.pack.nativeCount+' '+level+
      ' core · cross-level words labeled'
   :'80 words in this lesson · '+allWords.filter(w=>!w.review).length+
     ' '+level+' core · review words clearly labeled';
 add(content,$('p','ns-course-section-intro',summary));
 if(state.scope==='all'){
  const practice=$('div','ns-single-study-tools');
  practice.append(link('🧊 Explore 3D Vocabulary by Word Class','../mobile-app/learn.html?level='+level+'&section=vocab&view=3d'));
  content.append(practice);
 }
 // Kanji are in the one Kanji section. Do not repeat a second Kanji list
 // beneath every page of the unified Vocabulary Book.
 if(state.scope!=='all'){
  const kanji=$('section','ns-bank-kanji');
  kanji.append($('h3',null,'漢字 in these words'));
  kanji.append(kanjiList(segment));
  content.append(kanji);
 }
 const list=$('div','ns-bank-list');
 segment.forEach((row,i)=>list.append(renderWord(row,state.page*20+i)));
 if(!segment.length)list.append($('p','ns-bank-empty','No matching words. Try another Japanese word or meaning.'));
 content.append(list);
 where.textContent='Page '+(state.page+1)+' / '+pages;
 prev.disabled=state.page===0;next.disabled=state.page+1>=pages;
 pager.hidden=false;
}
// The book pack is committed, but the original five licensed datasets also
// provide an offline-safe source fallback if a GitHub Pages build is outdated.
async function loadVerifiedVocabPack(){
 const target=2000,filename='../mobile-app/data/book-vocab-'+level+'.json';
 try{
  const response=await fetch(filename,{cache:'no-cache'});
  if(!response.ok)throw Error('HTTP '+response.status);
  const pack=await response.json();
  if(pack.level!==level||pack.count!==target||!Array.isArray(pack.words)||
   pack.words.length!==target||new Set(pack.words.map(w=>w.word)).size!==target||
   !Number.isInteger(pack.nativeCount)||pack.nativeCount<1||
   pack.words.some((w,i)=>!w.word||!w.reading||!Array.isArray(w.meanings)||
    !w.meanings.length||!order.includes(w.sourceLevel)||Boolean(w.review)!==(i>=pack.nativeCount)))
   throw Error('Incomplete vocabulary book source');
  return pack;
 }catch(primaryError){
  console.warn('Published vocabulary pack unavailable, trying original level data:',primaryError);
 }
 const datasets={};
 await Promise.all(order.map(async sourceLevel=>{
  try{
   let rows;
   if(sourceLevel==='N2'){
    const r=await fetch('../N2/data.js',{cache:'no-cache'});
    if(!r.ok)throw Error('N2 HTTP '+r.status);
    const raw=await r.text(),prefix='window.NEXTSTEP_N2_DATA=';
    const start=raw.indexOf(prefix);
    if(start<0)throw Error('N2 data missing source');
    rows=JSON.parse(raw.slice(start+prefix.length).trim().replace(/;\s*$/,'')).words;
   }else{
    const r=await fetch('../'+sourceLevel+'/data/vocab.json',{cache:'no-cache'});
    if(!r.ok)throw Error(sourceLevel+' HTTP '+r.status);
    rows=await r.json();
   }
   const seen=new Set();
   datasets[sourceLevel]=(Array.isArray(rows)?rows:[]).map(row=>{
    if(!row)return null;
    const word=String(Array.isArray(row)?row[0]:row.word||'').trim();
    const reading=String(Array.isArray(row)?row[1]:row.reading||'').trim();
    const rawMeanings=Array.isArray(row)?[row[2]]:row.meanings;
    const meanings=(Array.isArray(rawMeanings)?rawMeanings:[rawMeanings])
     .filter(v=>String(v||'').trim()).map(String);
    if(!word||!reading||!meanings.length||seen.has(word))return null;
    seen.add(word);
    const rawExamples=Array.isArray(row)?
     [[5,6,9],[7,8,10]].filter(([j])=>row[j]).map(([j,e,f])=>
      ({ja:row[j],en:row[e]||'',furigana:row[f]||''})):
     Array.isArray(row.examples)?row.examples:[];
    const item={word,reading,meanings,sourceLevel};
    if(rawExamples.length)item.examples=rawExamples.filter(x=>x?.ja).slice(0,2);
    const pos=Array.isArray(row)?String(row[4]||'').split(', '):row.pos;
    if(Array.isArray(pos)&&pos.length)item.pos=pos;
    return item;
   }).filter(Boolean);
  }catch(error){datasets[sourceLevel]=[];console.warn('Study dataset missing: '+sourceLevel,error);}
 }));
 if(!datasets[level]?.length)throw Error('Cannot load original '+level+' Vocabulary data. Check the source files.');
 const words=[],seen=new Set();
 const add=(row,review)=>{
  if(words.length>=target||seen.has(row.word))return false;
  seen.add(row.word);words.push({...row,review});return true;
 };
 datasets[level].forEach(row=>add(row,false));
 const nativeCount=words.length;
 const others=order.filter(l=>l!==level).sort((a,b)=>
  Math.abs(order.indexOf(a)-tier)-Math.abs(order.indexOf(b)-tier)||
  order.indexOf(a)-order.indexOf(b));
 const offsets=Object.fromEntries(others.map(l=>[l,0]));
 while(words.length<target){
  let moved=false;
  for(const l of others){
   const pool=datasets[l]||[];
   while(offsets[l]<pool.length){
    if(add(pool[offsets[l]++],true)){moved=true;break}
   }
   if(words.length>=target)break;
  }
  if(!moved)break;
 }
 if(words.length!==target)throw Error(level+': '+words.length+
  ' verified words found, but 2000 are required. No made-up words added.');
 return {level,kind:'sourced-level-plus-cross-level-review',count:target,
  nativeCount,reviewCount:target-nativeCount,lessonSize:80,words};
}

// Every Book has a published 1,200+ source-backed reference pack.
// It is loaded ONLY for the Kanji tab, never the 20-card Daily Challenge.
async function ensureExtendedKanji(){
 if(state.referenceKanji.length>=1000||state.referenceLoading)return;
 state.referenceLoading=true;state.referenceError='';
 try{
  let pack;
  try{
   const response=await fetch('../mobile-app/data/book-kanji-'+level+'.json',{cache:'no-cache'});
   if(!response.ok)throw Error('Kanji reference HTTP '+response.status);
   pack=await response.json();
   if(pack.level!==level||!Array.isArray(pack.items)||pack.items.length<1000)
    throw Error('The Kanji reference file is incomplete');
  }catch(preparedError){
   // Only authentic N5–N1 source files. Reference levels remain attributed.
   const files=await Promise.allSettled(order.map(l=>
    fetch('../'+l+'/data/kanji.json',{cache:'no-cache'}).then(async r=>{
     if(!r.ok)throw Error(l+' source HTTP '+r.status);
     const rows=await r.json();
     if(!Array.isArray(rows))throw Error(l+' invalid source');
     return rows.map(item=>({...item,sourceLevel:l}));
    })));
   const assembled=files.filter(x=>x.status==='fulfilled')
    .flatMap(x=>x.value);
   if(assembled.length<1000)throw Error('Kanji references unavailable: '+preparedError.message);
   pack={level,items:assembled};
  }
  const seen=new Set(),items=[];
  for(const entry of [...state.kanji.map(k=>({...k,sourceLevel:level})),...pack.items]){
   const character=String(entry?.character||'').trim();
   const sourceLevel=String(entry?.sourceLevel||entry?.level||level).toUpperCase();
   if(!character||seen.has(character)||!order.includes(sourceLevel))continue;
   seen.add(character);items.push({...entry,sourceLevel});
  }
  if(items.length<1000)throw Error('Fewer than 1,000 distinct sourced Kanji were loaded');
  // Another independently loaded reader may have the full 2,383 entries already.
  if(items.length>state.referenceKanji.length)state.referenceKanji=items;
 }catch(error){
  state.referenceError=String(error?.message||error);
  console.warn('Extended Kanji source unavailable:',error);
 }finally{
  state.referenceLoading=false;
  if(state.scope==='all'&&state.mode==='kanji'&&!panel.hidden)render();
  reportBookCounts();
 }
}
// Authentic two-character compounds from the existing native-level vocabulary.
// No arbitrary Kanji pairs, invented readings, or invented translations.
let compoundState='idle',compoundIndex=new Map(),compoundTotal=0,compoundError='';
function indexVerifiedCompounds(rows){
 const index=new Map(),seen=new Set();
 const sorted=[...rows].filter(w=>w&&typeof w.word==='string'&&
  /^\p{Script=Han}{2}$/u.test(w.word)&&String(w.reading||'').trim()&&
  Array.isArray(w.meanings)&&w.meanings.some(m=>String(m).trim()))
  .sort((a,b)=>Number(b.sourceLevel===level)-Number(a.sourceLevel===level));
 for(const word of sorted){
  if(seen.has(word.word))continue;seen.add(word.word);
  for(const ch of new Set([...word.word])){
   if(!index.has(ch))index.set(ch,[]);
   index.get(ch).push(word);
  }
 }
 compoundIndex=index;compoundTotal=seen.size;
}
async function ensureCompoundIndex(retry=false){
 if(compoundState==='loading'||compoundState==='ready'||(compoundState==='partial'&&!retry))return;
 compoundState='loading';compoundError='';
 try{
  const response=await fetch('../mobile-app/data/book-2kanji-compounds.json',
   {cache:'force-cache'});
  if(!response.ok)throw Error('HTTP '+response.status);
  const pack=await response.json();
  if(pack.kind!=='sourced-two-kanji-compounds'||!Array.isArray(pack.words))
   throw Error('Compound source invalid');
  indexVerifiedCompounds(pack.words);
  compoundState='ready';
 }catch(error){
  // A missing offline add-on cannot break the Kanji Book. Fall back to the
  // same verified 2,000-word book while preserving the error explanation.
  compoundError=String(error?.message||error);
  indexVerifiedCompounds(state.pack?.words||[]);
  compoundState='partial';
 }finally{
  if(!panel.hidden&&state.status==='ready'&&state.mode==='kanji'&&state.scope==='all')render();
 }
}
function compoundPanel(character){
 const section=$('section','ns-course-compounds');
 const list=compoundIndex.get(character)||[];
 const heading=$('h4','ns-course-compounds-title',
  '二字熟語 · 2-Kanji शब्द ('+list.length+')');
 section.append(heading);
 if(compoundState==='loading'||compoundState==='idle'){
  section.append($('p','ns-course-compounds-note','पढाइका वास्तविक संयुक्त शब्द लोड हुँदैछन्…'));
  return section;
 }
 if(!list.length){
  section.append($('p','ns-course-compounds-note',
   'यो Kanji का लागि स्रोतमा पढाइ र अर्थसहितको दुई-अक्षर शब्द भेटिएन।'));
  return section;
 }
 const holder=$('div','ns-course-compound-list');section.append(holder);
 const draw=limit=>{
  holder.replaceChildren();
  list.slice(0,limit).forEach(word=>{
   const item=$('div','ns-course-compound-item');
   const row=$('div','ns-course-compound-heading');
   const japanese=link(word.word,'../dictionary/?q='+encodeURIComponent(word.word));
   japanese.lang='ja';japanese.className='ns-course-compound-word';
   const reading=$('span','ns-course-compound-reading',word.reading);reading.lang='ja';
   const source=$('small','ns-course-compound-level',
    word.sourceLevel===level?level+' मूल':'अतिरिक्त · '+(word.sourceLevel||'अन्य'));
   row.append(japanese,reading,source);
   const meaning=$('p','ns-course-compound-meaning');
   meaning.append(gloss(word.meanings.slice(0,3).join(' · ')));
   item.append(row,meaning);
   holder.append(item);
  });
 };
 draw(8);
 if(list.length>8){
  const more=button('सबै '+list.length+' संयुक्त शब्द देखाउनुहोस्',()=>{
   draw(list.length);more.remove();
  },'ns-course-compound-more');
  section.append(more);
 }
 return section;
}
function showKanji(){
 const global=state.scope==='all';
 if(global&&compoundState==='idle'&&state.status==='ready')void ensureCompoundIndex();
 if(global&&state.referenceKanji.length<1000&&!state.referenceLoading&&!state.referenceError)void ensureExtendedKanji();
 const all=global&&state.kanjiScope==='all'&&state.referenceKanji.length?
  state.referenceKanji:global?state.kanji:lessonAt().kanji;
 if(global&&state.referenceKanji.length>state.kanji.length){
  const selector=$('div','ns-single-kanji-filter');
  selector.setAttribute('role','group');selector.setAttribute('aria-label','Kanji study source');
  for(const [key,label] of [
   ['all','सबै स्रोतका Kanji · '+state.referenceKanji.length],
   ['level',level+' मुख्य Kanji · '+state.kanji.length]
  ]){
   const option=button(label,()=>{
    state.kanjiScope=key;state.kanjiPage=0;render();
   },'ns-single-kanji-filter-button'+(state.kanjiScope===key?' active':''));
   option.setAttribute('aria-pressed',String(state.kanjiScope===key));
   selector.append(option);
  }
  content.append(selector);
 }
 // This is ONE Kanji section. Core level characters come first; other source
 // levels are explicitly marked as references and never counted as level core.
 if(global){
  const note=$('p','ns-course-section-intro',
   state.referenceKanji.length>state.kanji.length
    ?level+' मुख्य Kanji: '+state.kanji.length+' · जम्मा '+state.referenceKanji.length+
     ' फरक Kanji (N5–N1 स्रोत). थप Kanji अन्य स्तरका Reference हुन्; '+level+' को आधिकारिक सूची होइन।'
    :level+' मुख्य Kanji: '+state.kanji.length+
     (state.referenceError?' · 1,000+ अतिरिक्त स्रोत लोड भएन। तल फेरि प्रयास गर्नुहोस्।':' · अन्य स्तरका Reference Kanji लोड हुँदै छन्…'));
  note.id='nsKanjiCountNotice';
  content.append(note);
  const compoundSummary=$('p','ns-course-compounds-summary',
   compoundState==='ready'
    ?'स्रोतमा '+compoundTotal+' वटा अर्थ र reading भएका वास्तविक दुई-Kanji संयुक्त शब्द उपलब्ध छन्। Kanji खोल्नुहोस्।'
    :compoundState==='partial'
     ?'मुख्य संयुक्त-शब्द स्रोत उपलब्ध छैन; पुस्तकका '+compoundTotal+' प्रमाणित शब्द देखाइएका छन्।'
     :'दुई-Kanji संयुक्त शब्दहरू तयार हुँदै छन्…');
  content.append(compoundSummary);
  if(compoundState==='partial')content.append(button('संयुक्त शब्द पुनः लोड गर्नुहोस्',
   ()=>void ensureCompoundIndex(true),'ns-bank-retry'));

  if(state.referenceError)content.append(button('↻ अतिरिक्त Kanji फेरि लोड गर्नुहोस्',()=>{state.referenceError='';void ensureExtendedKanji()},'ns-bank-retry'));
 }
 const foundQuery=String(state.kanjiQuery||'').trim().toLocaleLowerCase();
 const matched=foundQuery?all.filter(k=>
  [k.character,k.sourceLevel||k.level||level,
   ...(k.meanings||[]),...(k.onyomi||[]),...(k.kunyomi||[]),
   ...(k.words||[])].join(' ').toLocaleLowerCase().includes(foundQuery)):all;
 if(global){
  const searchBox=$('label','ns-course-kanji-search-label','कान्जी खोज्नुहोस् · Kanji search');
  const field=$('input','ns-course-kanji-search');
  field.type='search';field.id='nsKanjiSearch';
  field.placeholder='漢字 · かんじ · English meaning';
  field.value=state.kanjiQuery;field.autocomplete='off';
  field.addEventListener('input',()=>{
   const cursor=field.selectionStart;
   state.kanjiQuery=field.value;state.kanjiPage=0;render();
   const next=document.getElementById('nsKanjiSearch');
   if(next){next.focus({preventScroll:true});try{next.setSelectionRange(cursor,cursor)}catch{}}
  });
  searchBox.append(field);content.append(searchBox);
  if(foundQuery)content.append($('p','ns-course-kanji-result-count',matched.length+' मिल्ने Kanji'));
 }
 const pages=Math.max(1,Math.ceil(matched.length/20));
 state.kanjiPage=Math.max(0,Math.min(state.kanjiPage,pages-1));
 const items=matched.slice(state.kanjiPage*20,(state.kanjiPage+1)*20);
 if(state.scope==='all'){
  const tools=$('div','ns-single-study-tools');
  tools.append(link('🧊 3D Kanji + Compounds','../mobile-app/learn.html?level='+level+'&section=kanji&view=3d'));
  content.append(tools);
 }
 const grid=$('div','ns-course-kanji-grid');
 for(const k of items){
  const details=$('details','ns-course-kanji-item');
  const head=$('summary');
  // Put a sourced common reading directly above each standalone Kanji.
  // Keep <strong> limited to the glyph for existing study and dictionary links.
  const glyphRuby=$('ruby','ns-course-kanji-ruby');
  glyphRuby.append($('strong',null,k.character));
  const readingCandidate=[...(k.kunyomi||[]),...(k.onyomi||[])]
   .map(x=>String(x||'').trim()).find(Boolean);
  const primaryReading=readingCandidate?.split(/[.．]/u)[0]?.trim();
  if(primaryReading)glyphRuby.append($('rt',null,primaryReading));
  head.append(glyphRuby,gloss((k.meanings||[]).slice(0,2).join(' · ')));
  if(global&&state.kanjiScope==='all')head.append($('small','ns-course-kanji-source',
   (k.sourceLevel||k.level||level)===level?level+' core':'Cross-level '+(k.sourceLevel||k.level||'?')));
  details.append(head);
  const readings=[...(k.onyomi||[]),...(k.kunyomi||[])].join(' ・ ');
  details.append($('p',null,'読み方 · '+(readings||'Not supplied')));
  details.append($('p',null,'Radical: '+(k.radical||'—')+' · Strokes: '+(k.strokes??'—')));
  const terms=(k.words||[]).slice(0,8);
  if(state.scope==='all')details.append(compoundPanel(k.character));
  else if(terms.length)details.append($('p',null,'熟語 · '+terms.join('、')));
  details.append(button('🔊 Hear',()=>speech(k.character),'ns-course-hear'));
  details.append(link('🔎 Dictionary','../dictionary/?q='+encodeURIComponent(k.character)));
  grid.append(details);
 }
 if(!items.length)grid.append($('p',null,'मिल्ने Kanji भेटिएन। अक्षर वा अर्थ फेरि खोज्नुहोस्।'));
 content.append(grid);
 if(pages>1){
  const navigation=$('nav','ns-course-grammar-pages');
  navigation.setAttribute('aria-label','Kanji pages');
  const previous=button('← Previous',()=>{state.kanjiPage--;render()},'ns-course-grammar-page');
  const next=button('Next →',()=>{state.kanjiPage++;render()},'ns-course-grammar-page');
  previous.disabled=state.kanjiPage===0;next.disabled=state.kanjiPage===pages-1;
  navigation.append(previous,$('span',null,'Page '+(state.kanjiPage+1)+' / '+pages),next);
  content.append(navigation);
 }
 pager.hidden=true;
}
function showGrammar(){
 // All existing level Grammar + extra licensed patterns + foundational
 // particles are indexed and de-duplicated in this ONE canonical book.
 const title=$('p','ns-course-section-intro','📙 '+level+' Grammar Book · All patterns, formation, full meanings and examples together. Every pattern appears once.');
 content.append(title);
 const controls=$('div','ns-course-grammar-controls');
 const field=$('label','ns-course-grammar-search-label','🔎 Search all Grammar');
 const input=$('input','ns-course-grammar-search');input.type='search';
 input.placeholder='〜は · meaning · pattern · usage';
 input.value=state.grammarQuery;input.setAttribute('aria-label','Search every grammar pattern in this level');
 input.addEventListener('input',()=>{state.grammarQuery=input.value;state.grammarPage=0;updateGrammarList()});
 field.append(input);controls.append(field);
 // A lesson selector is only a filter within the same book, not a second
 // lesson Grammar or a separate "All Grammar" screen.
 const lab=$('label','ns-course-grammar-filter-label','📖 Find patterns by lesson');
 const select=$('select','ns-course-grammar-filter');select.id='nsGrammarLessonFilter';
 select.setAttribute('aria-label','Filter the unified Grammar Book by lesson');
 select.append(new Option('All '+level+' grammar · one book','all'));
 for(let i=0;i<25;i++){
  const number=lessonNum(i);
  select.append(new Option('Lesson '+number, String(number)));
 }
 select.value=state.grammarFilter;
 select.addEventListener('change',()=>{state.grammarFilter=select.value;state.grammarPage=0;updateGrammarList()});
 lab.append(select);controls.append(lab);
 content.append(controls);
 const count=$('p','ns-course-grammar-count');count.setAttribute('role','status');content.append(count);
 const grid=$('div','ns-course-grammar-grid');content.append(grid);
 const navigation=$('nav','ns-course-grammar-pages');navigation.setAttribute('aria-label','Grammar book pages');
 const back=button('← Previous',()=>{state.grammarPage--;updateGrammarList()},'ns-course-grammar-page');
 const where=$('span','ns-course-grammar-page-index');
 const forward=button('Next →',()=>{state.grammarPage++;updateGrammarList()},'ns-course-grammar-page');
 navigation.append(back,where,forward);content.append(navigation);
 function updateGrammarList(){
  const source=state.allGrammar;
  const query=state.grammarQuery.trim().toLocaleLowerCase();
  const selected=state.grammarFilter==='all'?source:source.filter(g=>g.lessonNumbers?.includes(Number(state.grammarFilter)));
  const matched=query?selected.filter(g=>
   [g.pattern,g.meaning,g.formation,g.notes,...(g.examples||[]).flatMap(ex=>[ex.ja,ex.en])]
    .filter(Boolean).join(' ').toLocaleLowerCase().includes(query)):selected;
  const pageSize=12,total=Math.max(1,Math.ceil(matched.length/pageSize));
  state.grammarPage=Math.max(0,Math.min(state.grammarPage,total-1));
  const slice=matched.slice(state.grammarPage*pageSize,(state.grammarPage+1)*pageSize);
  count.textContent=matched.length+' unique grammar patterns'+
   (state.grammarFilter==='all'?' · full '+level+' book':' · Lesson '+state.grammarFilter)+
   (matched.length!==source.length?' · '+source.length+' total in this book':'');
  grid.replaceChildren();
  for(const g of slice){
   const article=$('article','ns-course-grammar ns-course-grammar-paper');
   // Some imported patterns end with Latin romaji, e.g. "(~omake ni)".
   // Keep the real Japanese grammar title prominent and show that reading
   // separately rather than making a huge mixed-script heading.
   const sourcePattern=String(g.pattern||'');
   const trailing=sourcePattern.match(/^(.*[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}].*?)\s*[（(]([^()（）]*[a-zA-Z][^()（）]*)[）)]\s*$/u);
   const headline=trailing?trailing[1].trim():sourcePattern;
   const romanized=trailing?trailing[2].trim():String(g.romaji||'').trim();
   article.append($('h4',null,headline));
   if(romanized)article.append($('p','ns-course-grammar-romaji','Reading · '+romanized));
   const locations=$('p','ns-course-grammar-location');
   const lessons=(g.lessonNumbers||[]).map(n=>'Lesson '+n);
   locations.textContent=lessons.length?lessons.join(' · '):'🔹 Fundamental particle / prerequisite';
   article.append(locations);
   const meaning=$('section','ns-course-grammar-meaning-box');
   meaning.append($('strong',null,'Meaning'));
   const desc=$('p','ns-course-meaning');desc.append(gloss(g.meaning||'Meaning not available in source'));
   meaning.append(desc);article.append(meaning);
   if(g.formation){
    const formula=$('section','ns-course-formation');
    formula.append($('strong',null,'接続 · Formation'));
    const value=$('p',null,g.formation);value.lang='ja';
    formula.append(value);article.append(formula);
   }
   if(g.notes){
    const details=$('details','ns-course-example ns-course-grammar-usage');
    details.append($('summary',null,'📖 Usage explanation'));
    const explanation=$('p','ns-course-notes');explanation.append(gloss(g.notes));
    details.append(explanation);article.append(details);
   }
   const examples=(g.examples||[]).filter(x=>x&&x.ja);
   if(examples.length)article.append($('h5','ns-course-grammar-examples-title','例文 · All '+examples.length+' example'+(examples.length===1?'':'s')));
   let extra=null;
   // Show one complete sentence immediately; other examples are still
   // accessible in an expandable section, without four huge repeated cards.
   const visibleExamples=1;
   if(examples.length>visibleExamples){
    extra=$('details','ns-course-example ns-course-grammar-more-examples');
    extra.append($('summary',null,'＋ अरू '+(examples.length-visibleExamples)+' उदाहरण · More examples'));
   }
   for(const [i,ex] of examples.entries()){
    const sample=$('div','ns-course-grammar-sample');
    sample.append($('span','ns-course-grammar-sample-num','例文 '+String(i+1).padStart(2,'0')));
    sourceSentence(sample,ex);
    if(i<visibleExamples)article.append(sample);else extra.append(sample);
   }
   if(extra)article.append(extra);
   grid.append(article);
  }
  if(!slice.length)grid.append($('p','ns-course-empty','No matching grammar patterns. Clear the search or choose All grammar.'));
  where.textContent='Page '+(state.grammarPage+1)+' / '+total;
  back.disabled=state.grammarPage===0;forward.disabled=state.grammarPage>=total-1;
  navigation.hidden=total<=1;
 }
 updateGrammarList();
 pager.hidden=true;
}
function showReading(){
 // Story content lives only inside the on-demand reader dialog.
 // Keep original sourced reading examples and listening controls.
 storyDialogBody.replaceChildren();
 const story=window.NextStepStorybook;
 if(story?.render){
  story.render(storyDialogBody,{level,lessonNumber:lessonNum(state.lesson),lesson:lessonAt(),words:state.pack?.words||[]});
 }else{
  storyDialogBody.append($('p','ns-course-section-intro','Illustrated story is temporarily unavailable. Original practice sentences remain below.'));
 }
 const extras=$('details','ns-course-reading-extras');
 extras.append($('summary',null,'📚 Extra source example sentences'));
 const sentences=[],seen=new Set(),items=lessonAt();
 for(const g of items.grammar){for(const ex of g.examples||[]){
  if(ex?.ja&&!seen.has(ex.ja)){sentences.push(ex);seen.add(ex.ja)}
 }}
 for(const w of items.words){for(const ex of w.examples||[]){
  if(ex?.ja&&!seen.has(ex.ja)){sentences.push(ex);seen.add(ex.ja)}
 }}
 for(const [i,ex] of sentences.slice(0,12).entries()){
  const card=$('article','ns-course-reading');
  card.append($('h4',null,'例文 '+(i+1)));
  sourceSentence(card,ex);extras.append(card);
 }
 if(!sentences.length)extras.append($('p',null,'No additional source example sentences available for this lesson.'));
 storyDialogBody.append(extras);
 const exam=link('📖 JLPT Reading practice','../exams/?level='+level+'#paper-collection');
 exam.className='ns-course-translate';storyDialogBody.append(exam);
 if(!storyDialog.open){
  if(typeof storyDialog.showModal==='function')storyDialog.showModal();
  else storyDialog.setAttribute('open','');
 }
 pager.hidden=true;
}
function quizItems(count=10){
 const pool=lessonAt().words.filter(w=>w.meanings?.length);
 const examples=[];
 for(let i=0;i<Math.min(count,pool.length);i++){
  const target=pool[(i*7)%pool.length];
  const distractors=pool.filter(w=>w.word!==target.word&&w.meanings?.[0]!==target.meanings[0]);
  const options=[target,...distractors.slice(i*3,i*3+3)];
  if(options.length!==4)continue;
  const reordered=[options[(i+1)%4],options[(i+2)%4],options[(i+3)%4],options[i%4]];
  examples.push({word:target.word,reading:target.reading,meaning:target.meanings[0],options:reordered});
 }
 return examples;
}
function showQuiz(){
 const weekly=state.day===7;
 const questions=quizItems(weekly?20:10);
 if(!state.quiz||state.quiz.lesson!==state.lesson||state.quiz.day!==state.day){
  state.quiz={lesson:state.lesson,day:state.day,answers:{},revealed:false};
 }
 content.append($('p','ns-course-section-intro',
  weekly
   ?'7日目 · まとめの問題：20 source-backed vocabulary questions. This is original practice, not an official JLPT paper.'
   :'6日目 · 復習：10 source-backed vocabulary questions. Select one answer for each question.'));
 questions.forEach((q,i)=>{
  const card=$('section','ns-course-question');
  card.append($('h4',null,(i+1)+'. 「'+q.word+'」の意味はどれですか。'));
  const opts=$('div','ns-course-options');
  const feedback=$('p','ns-course-feedback');
  feedback.setAttribute('aria-live','polite');
  q.options.forEach((opt,j)=>{
   const a=button((j+1)+'. '+(opt.meanings?.[0]||opt.word),()=>{
    if(state.quiz.answers[i]!==undefined)return;
    state.quiz.answers[i]=opt.word;
    const correct=opt.word===q.word;
    feedback.textContent=(correct?'✅ Correct':'❌ Review')+' · '+q.word+' ('+(q.reading||'—')+') = '+q.meaning;
    feedback.dataset.correct=String(correct);
    [...opts.children].forEach(b=>b.disabled=true);
   },'ns-course-option');
   if(state.quiz.answers[i]!==undefined){
    a.disabled=true;
    if(opt.word===state.quiz.answers[i])a.setAttribute('data-selected','true');
   }
   opts.append(a);
  });
  if(state.quiz.answers[i]!==undefined){
   const ok=state.quiz.answers[i]===q.word;
   feedback.textContent=(ok?'✅ Correct':'❌ Review')+' · '+q.word+' ('+(q.reading||'—')+') = '+q.meaning;
   feedback.dataset.correct=String(ok);
  }
  card.append(opts,feedback);content.append(card);
 });
 const result=$('p','ns-course-score');
 result.setAttribute('role','status');
 const answers=$('details','ns-textbook-answers');
 answers.hidden=!state.quiz.revealed;
 const answersTitle=$('summary',null,'解答・解説 · Answer Key');
 const answersList=$('ol','ns-textbook-answer-list');
 questions.forEach((q,i)=>{
  const correctIndex=q.options.findIndex(opt=>opt.word===q.word);
  const item=$('li',null,(i+1)+'. '+(correctIndex+1)+'番 · '+q.word+'（'+(q.reading||'—')+'） = ');
  item.append(gloss(q.meaning));
  answersList.append(item);
 });
 answers.append(answersTitle,answersList);
 const score=()=>{
  const answered=Object.keys(state.quiz.answers).length;
  let right=0;
  questions.forEach((q,i)=>{if(state.quiz.answers[i]===q.word)right++;});
  result.textContent='得点 / Score: '+right+' / '+questions.length+' · Answered '+answered+' / '+questions.length;
  return {right,answered};
 };
 const check=button('✓ 採点 · Check & Show Answer Key',()=>{
  const {right,answered}=score();
  const key=String(lessonNum(state.lesson)),previous=saved[key]||{};
  const grading=weekly?{weeklyScore:right,weeklyAnswered:answered}:{score:right,answered};
  saved[key]={...previous,...grading,updated:new Date().toISOString()};
  save();
  state.quiz.revealed=true;
  answers.hidden=false;answers.open=true;
 },'ns-course-check');
 const retry=button('↻ もう一度 · Try Again',()=>{
  state.quiz={lesson:state.lesson,day:state.day,answers:{},revealed:false};
  render();
 },'ns-textbook-retry');
 content.append(check,retry,result,answers);
 if(state.quiz.revealed)score();
 pager.hidden=true;
}
const dailyTextbookStages=[
 ['単語','Vocabulary'],['文法','Grammar'],['漢字','Kanji'],
 ['読解・聴解','Read & listen'],['語彙練習','Vocabulary quiz'],
 ['文法練習','Grammar quiz'],['まとめ','20 Questions']
];
function renderWeekPlan(){
 const heading=$('h4','ns-textbook-week-heading','第'+lessonNum(state.lesson)+'課 · 7日間の学習');
 const info=$('p','ns-textbook-week-sub','1日目〜7日目 · Learn → Read → Listen → Test');
 const grid=$('div','ns-textbook-week-days');
 dailyTextbookStages.forEach(([ja,en],index)=>{
  const day=index+1;
  const active=state.day===day;
  const b=button(day+'日目 · '+ja+' / '+en,()=>openTextbookDay(day),
   'ns-textbook-day'+(active?' active':''));
  b.setAttribute('aria-pressed',String(active));
  b.setAttribute('aria-label','Day '+day+': '+en);
  grid.append(b);
 });
 weekPlan.replaceChildren(heading,info,grid);
}
function openTextbookDay(day){
 if(!Number.isInteger(day)||day<1||day>7)return;
 state.day=day;
 state.mode='weekly';
 state.quiz=null;
 if(storyDialog.open)storyDialog.close();
 setAddress();activate();
}

function setMode(mode){
 state.mode=mode;state.page=0;state.grammarPage=0;
 if(mode==='words')state.day=1;
 else if(mode==='kanji')state.day=2;
 else if(mode==='grammar')state.day=3;
 else if(mode==='reading'&&![4,5].includes(state.day))state.day=4;
 else if(mode==='quiz'&&![6,7].includes(state.day))state.day=6;
 if(mode!=='reading'&&storyDialog.open)storyDialog.close();
 if(mode==='grammar')state.grammarFilter='all';
 setAddress();activate();
}
function shift(amount){
 if(state.mode!=='words')return;
 state.page=Math.max(0,state.page+amount);render();
 panel.scrollIntoView({behavior:'smooth',block:'start'});
}
function moveLesson(direction){
 if(state.status!=='ready')return;
 const target=state.lesson+direction;
 if(target>=0&&target<25){setLesson(target);return;}
 const adjacent=tier+(direction<0?-1:1);
 if(adjacent<0||adjacent>=order.length)return;
 const nextLevel=order[adjacent],globalLesson=direction<0?start-1:finish+1;
 const path='../'+nextLevel+'/'+(nextLevel==='N1'?'':'master.html');
 location.assign(path+'?section=course&lesson='+globalLesson);
}
function refreshLessonNavigation(){
 earlier.disabled=(tier===0&&state.lesson===0);
 later.disabled=(tier===order.length-1&&state.lesson===24);
 earlier.textContent=state.lesson===0&&tier>0?'← '+order[tier-1]+' Lesson '+(start-1):'← Previous lesson';
 later.textContent=state.lesson===24&&tier<order.length-1?
   'Next → '+order[tier+1]+' Lesson '+(finish+1):'Next lesson →';
 for(const button of chapterGrid.querySelectorAll('button[data-course-lesson]')){
  const i=Number(button.dataset.courseLesson);
  button.classList.toggle('active',i===state.lesson);
  button.classList.toggle('studied',!!saved[String(lessonNum(i))]?.studied);
  button.setAttribute('aria-current',i===state.lesson?'step':'false');
 }
}
function setLesson(i){
 state.lesson=Math.min(24,Math.max(0,i));
 state.page=0;state.grammarPage=0;state.grammarQuery='';state.grammarFilter='all';state.query='';search.value='';state.quiz=null;
 state.day=state.mode==='grammar'?3:1;
 state.scope='lesson';state.kanjiPage=0;
 if(state.mode==='grammar')state.grammarFilter=String(lessonNum(state.lesson));
 else if(state.mode!=='weekly')state.mode='words';
 setAddress();render();panel.scrollIntoView({block:'start'});
}
function markStudied(){
 const key=String(lessonNum(state.lesson)),old=saved[key]||{};
 saved[key]={...old,studied:!old.studied,updated:new Date().toISOString()};
 save();renderCompletion();
}
function renderCompletion(){
 const key=String(lessonNum(state.lesson)),isDone=!!saved[key]?.studied;
 const finished=Object.values(saved).filter(v=>v?.studied).length;
 completion.textContent=finished+' / 25 lessons marked studied';
 complete.textContent=isDone?'✓ Studied · Undo':'○ Mark this lesson studied';
 refreshLessonNavigation();
}
function render(){
 if(panel.hidden)return;
 const isGrammar=state.mode==='grammar';
 panel.classList.toggle('ns-bank-grammar-view',isGrammar);
 const canonical=state.scope==='all';
 panel.classList.toggle('ns-global-reference',canonical);
 panel.classList.toggle('ns-bank-kanji-view',canonical&&state.mode==='kanji');
 panel.classList.toggle('ns-bank-vocab-view',canonical&&state.mode==='words');
 // All 25 lesson records survive in their original files, routes and
 // progress keys. The visible Book has one subject view, not a second
 // numbered-lesson navigation with duplicate Vocabulary/Kanji cards.
 for(const element of [lessonContents,lessonTurn,weekPlan,modeBar,lessonTitle,doneLine]){
  element.hidden=canonical;
 }
 lab.hidden=canonical;
 controls.hidden=canonical&&state.mode!=='words';
 h.textContent=isGrammar?'JLPT '+level+' · Grammar':state.scope==='all'&&state.mode==='words'?'JLPT '+level+' · Vocabulary':state.scope==='all'&&state.mode==='kanji'?'JLPT '+level+' · Kanji':'JLPT '+level+' · Lessons '+start+'–'+finish;
 subtitle.textContent=isGrammar
  ?'All original JLPT '+level+' grammar patterns, particles, formation and examples in one searchable book.'
  :canonical&&state.mode==='words'
   ?'One Vocabulary Book · all 2,000 unique sourced words, readings, meanings and available sentences. Cross-level review words are labeled.'
   :canonical&&state.mode==='kanji'
    ?'One Kanji Book · all verified N5–N1 source characters in one list. Each character appears once; level core and cross-level references are clearly labeled.'
    :'Original legacy study lessons remain available through saved links without adding duplicate main-menu cards.';
 if(state.status==='error'){status.textContent='Source files unavailable. Check internet and retry.';content.replaceChildren(button('↻ Retry',()=>{state.status='idle';state.promise=null;load()},'ns-bank-retry'));pager.hidden=true;return;}
 if(state.status!=='ready'){status.textContent='Loading sourced 125-lesson curriculum…';content.replaceChildren();pager.hidden=true;return;}
 const lesson=lessonAt();
 chapter.value=String(state.lesson);
 renderWeekPlan();
 lessonTitle.textContent='Lesson '+lessonNum(state.lesson)+' · '+(lesson.grammar[0]?.pattern||level+' Core Japanese')+' · '+level;
 const core=lesson.words.filter(w=>!w.review).length;
 status.textContent=state.mode==='grammar'
  ?level+' Grammar Book · '+state.allGrammar.length+' unique patterns, all chapters and foundational particles in one place'
  :canonical&&state.mode==='words'
   ?'Vocabulary · '+state.pack.words.length+' unique words · '+state.pack.nativeCount+' '+level+' core · '+state.pack.reviewCount+' labeled cross-level review'
   :canonical&&state.mode==='kanji'
    ?'Kanji · '+(state.kanjiScope==='all'&&state.referenceKanji.length?state.referenceKanji.length:state.kanji.length)+
      ' unique characters · '+state.kanji.length+' '+level+' core'
    :'Lesson '+lessonNum(state.lesson)+' / '+finish+' · 80 words ('+core+' '+level+' core) · '+lesson.kanji.length+' Kanji · '+lesson.grammar.length+' Grammar patterns';
 modeBar.replaceChildren(...sectionTypes.map(([mode,label])=>{
  const b=button(label,()=>setMode(mode),'ns-course-mode'+(mode===state.mode?' active':''));
  b.setAttribute('aria-pressed',String(mode===state.mode));return b;
 }));

 content.replaceChildren();
 if(state.mode==='words')renderWords();
 else if(state.mode==='kanji')showKanji();
 else if(state.mode==='grammar')showGrammar();
 else if(state.mode==='reading')showReading();
 else if(state.mode==='weekly'){
  const weekly=window.NextStepTextbook;
  if(weekly?.render){
   weekly.render(content,{level,lessonNumber:lessonNum(state.lesson),
    lesson,allGrammar:state.allGrammar,sourceWords:state.pack?.words||[],
    day:state.day,externalNav:true,
    onDayChange:openTextbookDay,
    openStory:()=>window.NextStepCourseBook?.openStory?.()});
  }else content.append($('p','ns-course-section-intro','Seven-day textbook exercise module unavailable. Refresh and try again.'));
  pager.hidden=true;
 }
 else showQuiz();
 const cross=$('div','ns-course-cross');
 if(!canonical&&!isGrammar&&state.lesson===0&&tier>0){
  const previous=order[tier-1],last=start-1;
  cross.append(link('← '+previous+' Lesson '+last,'../'+previous+'/'+(previous==='N1'?'':'master.html')+'?section=course&lesson='+last));
 }
 if(!canonical&&!isGrammar&&state.lesson===24&&tier<4){
  const nextLevel=order[tier+1],num=finish+1;
  cross.append(link('Next level → '+nextLevel+' Lesson '+num,'../'+nextLevel+'/'+(nextLevel==='N1'?'':'master.html')+'?section=course&lesson='+num));
 }
 content.append(cross);
 renderCompletion();
}
async function load(){
 if(state.promise)return state.promise;
 state.status='loading';render();
 state.promise=(async()=>{
  try{
   const [pack,kr,gr]=await Promise.all([
    loadVerifiedVocabPack(),
    fetch('./data/kanji.json',{cache:'no-cache'}),
    fetch('./data/grammar.json',{cache:'no-cache'})
   ]);
   if(!kr.ok||!gr.ok)throw Error('Course data HTTP status '+[kr.status,gr.status].join('/'));
   const [kanji,grammar]=await Promise.all([kr.json(),gr.json()]);
   if(pack.level!==level||pack.count!==2000||pack.words?.length!==2000||
      new Set(pack.words.map(w=>w.word)).size!==2000||
      !Array.isArray(kanji)||!kanji.length||!Array.isArray(grammar)||!grammar.length)throw Error('Incomplete or mismatched lesson source');
   const words=makeVocabularyLessons(pack),kanjiParts=distribute(kanji),grammarParts=distribute(grammar);
   // Hanabira is an additive and optional source. Failure to load it must
   // never hide the existing book or break the learner's lesson progress.
   let hanabira=[],particles=[];
   try{
    const hr=await fetch('../mobile-app/data/hanabira-grammar-'+level+'.json',{cache:'no-cache'});
    if(!hr.ok)throw Error('HTTP '+hr.status);
    const rows=await hr.json();
    hanabira=window.NextStepHanabiraGrammar?.adapt(rows,level)||[];
   }catch(error){console.warn('Hanabira grammar unavailable:',error);}
   try{
    const source=level==='N5'?grammar:await (async()=>{
     const pr=await fetch('../N5/data/grammar.json',{cache:'no-cache'});
     if(!pr.ok)throw Error('HTTP '+pr.status);
     return pr.json();
    })();
    particles=source.filter(g=>Array.isArray(g.tags)&&g.tags.includes('particle'));
   }catch(error){console.warn('Particle reference unavailable:',error);}
   const hanabiraParts=distribute(hanabira);
   // Consolidate real source records rather than dropping a duplicate's
   // examples, formation, reading or explanations. The first source wording
   // is kept; all distinct supplementary facts and samples are retained.
   const canonicalPattern=value=>String(value||'').normalize('NFKC')
    .replace(/[～〜~]/g,'〜').replace(/\s+/g,'').trim();
   const entries=[];
   for(let i=0;i<25;i++){
    const chapterNumber=lessonNum(i);
    for(const row of [...grammarParts[i],...hanabiraParts[i]]){
     entries.push({...row,lessonNumbers:[chapterNumber]});
    }
   }
   for(const row of particles){
    entries.push({...row,lessonNumbers:[],foundation:level!=='N5'});
   }
   const merged=new Map();
   for(const row of entries){
    const key=canonicalPattern(row.pattern);
    if(!key)continue;
    let record=merged.get(key);
    if(!record){
     record={...row,pattern:String(row.pattern).trim(),meaning:'',
      formation:'',notes:'',lessonNumbers:[],examples:[],sourceNames:[]};
     merged.set(key,record);
    }
    for(const [name,fieldSeparator] of [['meaning',' · '],['formation',' / '],['notes','\n\n']]){
     const value=String(row[name]||'').trim();
     if(value&&!record[name].split(fieldSeparator).includes(value)){
      record[name]=record[name]?record[name]+fieldSeparator+value:value;
     }
    }
    for(const ex of row.examples||[]){
     if(!ex?.ja)continue;
     const found=record.examples.find(e=>e.ja.trim()===ex.ja.trim());
     if(!found)record.examples.push({...ex});
     else{
      for(const field of ['en','furigana','romaji']){
       if(!found[field]&&ex[field])found[field]=ex[field];
      }
     }
    }
    for(const number of row.lessonNumbers||[]){
     if(!record.lessonNumbers.includes(number))record.lessonNumbers.push(number);
    }
    const label=String(row.source||'NextStep / OpenJLPT');
    if(!record.sourceNames.includes(label))record.sourceNames.push(label);
    if(row.foundation)record.foundation=true;
   }
   state.pack=pack;state.kanji=kanji;state.grammar=grammar;
   state.allGrammar=[...merged.values()];
   state.lessons=Array.from({length:25},(_,i)=>({
    words:words[i],kanji:kanjiParts[i],
    grammar:state.allGrammar.filter(g=>g.lessonNumbers.includes(lessonNum(i))),
    particles:particles.length?[particles[i%particles.length]]:[]
   }));
   state.status='ready';
   chapter.replaceChildren(...state.lessons.map((lesson,i)=>{
    return new Option('Lesson '+String(lessonNum(i)).padStart(3,'0')+' · '+(lesson.grammar[0]?.pattern||level),String(i));
   }));
   chapter.disabled=false;
   chapterGrid.replaceChildren(...state.lessons.map((lesson,i)=>{
    const title=lesson.grammar[0]?.pattern||level+' Japanese';
    const item=button('Lesson '+lessonNum(i)+' · '+title,()=>{
     setLesson(i);lessonContents.open=false;
    },'ns-course-index-item');
    item.dataset.courseLesson=String(i);
    item.setAttribute('aria-label','Open Lesson '+lessonNum(i));
    return item;
   }));
  }catch(e){console.warn('NextStep Complete Course:',e);state.status='error';}
  finally{state.promise=null;render();reportBookCounts();if(state.status==='ready'&&state.referenceKanji.length<1000&&!state.referenceLoading)void ensureExtendedKanji();}
 })();
 return state.promise;
}
function activate(){
 courseFuri.checked=!!document.getElementById('furiganaToggle')?.checked;
 if(window.NextStepLanguages)languageSelect.value=window.NextStepLanguages.get();
 const extras=document.getElementById('nsBookMorePanel');
 if(extras)extras.hidden=true;
 document.body.classList.remove('ns-book-extra-open');
 native.hidden=true;panel.hidden=false;document.body.classList.add('ns-bank-active');
 tab.setAttribute('aria-expanded','true');
 tabs.querySelectorAll('button.tab.active,#nsBookMoreTab.active').forEach(el=>el.classList.remove('active'));
 const preferred=state.mode==='grammar'?tabs.querySelector('button.tab[data-section="grammar"]'):
  state.scope==='all'&&state.mode==='words'?tabs.querySelector('button.tab[data-section="vocab"]'):
  state.scope==='all'&&state.mode==='kanji'?tabs.querySelector('button.tab[data-section="kanji"]'):tab;
 if(tab.classList.contains('active')&&preferred!==tab)tab.classList.remove('active');
 if(preferred&&!preferred.classList.contains('active'))preferred.classList.add('active');
 const query=new URLSearchParams(location.search);
 const numeric=Number(query.get('lesson'));
 if(numeric>=start&&numeric<=finish)state.lesson=numeric-start;
 setAddress();render();if(state.status==='idle')load();
}
function deactivate(){
 panel.hidden=true;
 if(storyDialog.open)storyDialog.close();document.body.classList.remove('ns-bank-active');
 tab.classList.remove('active');tab.setAttribute('aria-expanded','false');
 native.hidden=false;
}
// Historic lesson links remain functional, but the tab is intentionally
// hidden from the main UI. Saved lesson IDs and study history remain intact.
tab.addEventListener('click',()=>{state.mode='words';state.scope='lesson';state.day=1;activate();});
// The native engine may finish loading after the course opens and reactivate
// its old Grammar tab. Keep only ONE active Book tab at a time.
const navSync=new MutationObserver(()=>{
 if(panel.hidden)return;
 const preferred=state.mode==='grammar'?tabs.querySelector('button.tab[data-section="grammar"]'):
  state.scope==='all'&&state.mode==='words'?tabs.querySelector('button.tab[data-section="vocab"]'):
  state.scope==='all'&&state.mode==='kanji'?tabs.querySelector('button.tab[data-section="kanji"]'):tab;
 tabs.querySelectorAll('button.tab.active').forEach(old=>{
  if(old!==preferred)old.classList.remove('active');
 });
 if(preferred&&!preferred.classList.contains('active'))preferred.classList.add('active');
});
navSync.observe(tabs,{subtree:true,attributes:true,attributeFilter:['class']});
// Be the single primary click router for these three visible subjects.
// Capture before the older native tab handlers, even if the optional
// single-level navigation enhancement fails to initialize.
tabs.addEventListener('click',event=>{
 const target=event.target.closest('button.tab[data-section]');
 if(!target)return;
 const name=target.dataset.section;
 if(['grammar','vocab','kanji'].includes(name)){
  event.preventDefault();event.stopImmediatePropagation();
  window.NextStepCourseBook?.open(name);
  return;
 }
 if(name==='quiz'){
  event.preventDefault();event.stopImmediatePropagation();
  location.assign('../exams/?level='+level);
  return;
 }
 deactivate();
},true);
chapter.addEventListener('change',()=>setLesson(Number(chapter.value)||0));
search.addEventListener('input',()=>{
 state.query=search.value.trim();state.page=0;state.mode='words';state.day=1;render();
});
const furi=document.getElementById('furiganaToggle');
furi?.addEventListener('change',()=>{if(!panel.hidden&&state.mode==='reading')render();});
const params=new URLSearchParams(location.search);
const startSection=params.get('section');
const firstDay=Number(params.get('day'));
const legacyStudy=(params.get('subject')==='reading'||params.get('subject')==='weekly'||
 params.get('subject')==='quiz'||(Number.isInteger(firstDay)&&firstDay>=2&&firstDay<=7&&
 startSection==='course'));
// Plain ?section=course&lesson=76 bookmarks open the single Vocabulary Book;
// explicit lesson-day/reading/quiz routes still preserve the older exercises.
if((!startSection||startSection==='course'||startSection==='wordbank')&&!legacyStudy){
 state.mode='words';state.scope='all';state.day=1;
}
if(startSection==='vocab'||startSection==='kanji'){
 state.mode=startSection==='vocab'?'words':'kanji';state.scope='all';
}else if(params.get('subject')==='weekly'){
 state.scope='lesson';state.mode='weekly';state.day=Number.isInteger(firstDay)&&firstDay>=1&&firstDay<=7?firstDay:1;
}else if(startSection==='grammar'||['grammar','particles'].includes(params.get('subject'))){
 state.mode='grammar';state.day=3;state.scope='all';
}else if(params.get('subject')==='reading'){
 state.scope='lesson';state.mode='reading';state.day=firstDay===5?5:4;
}else if(legacyStudy&&Number.isInteger(firstDay)&&firstDay>=1&&firstDay<=7){
 state.scope='lesson';state.day=firstDay;
 state.mode=({1:'words',2:'kanji',3:'grammar',4:'reading',5:'reading',6:'quiz',7:'quiz'})[firstDay];
 if(firstDay===3){
  const initialLesson=Number(params.get('lesson'));
  state.grammarFilter=String(initialLesson>=start&&initialLesson<=finish?initialLesson:start);
 }
}
if(!startSection||['course','wordbank','grammar','kanji','vocab'].includes(startSection))activate();
// One canonical Book owns the story view; top navigation merely opens it.
window.NextStepCourseBook={
 summary:bookCounts,
 open(section){
  if(section==='papers'){location.assign('../exams/?level='+level);return}
  if(section==='lesson'){state.scope='all';state.mode='words';state.day=1}
  else if(section==='vocab'){state.scope='all';state.mode='words';state.day=1}
  else if(section==='kanji'){state.scope='all';state.mode='kanji';state.day=2}
  else if(section==='grammar'){state.scope='all';state.mode='grammar';state.day=3;state.grammarFilter='all';state.grammarPage=0;state.grammarQuery=''}
  else if(section==='reading'){state.scope='lesson';state.mode='reading';state.day=4}
  else return;
  state.page=0;state.kanjiPage=0;state.query='';search.value='';
  activate();panel.scrollIntoView({block:'start',behavior:'smooth'});
 },
 openStory(){
  state.mode='reading';state.day=4;activate();
  panel.scrollIntoView({block:'start',behavior:'smooth'});
 },
 currentLesson:()=>lessonNum(state.lesson),
 // Read-only, source-backed summary for regression checks; no learner
 // profile, answers, history or private information is exposed.
 // Reuse all cross-level Kanji previously shown in the duplicate reference.
 // They stay in the same Kanji tab and are shown only once per character.
 setSupplementaryKanji(rows){
  if(!Array.isArray(rows))return;
  const found=new Set(),supplementary=[];
  for(const entry of [...state.kanji.map(k=>({...k,sourceLevel:level})),...rows]){
   // 1000+ can be shown only by including authentic other-level references.
   // Keep provenance and label each external source; do not call it level core.
   const sourceLevel=String(entry?.sourceLevel||entry?.level||level).toUpperCase();
   if(!order.includes(sourceLevel))continue;
   const character=String(entry?.character||'').trim();
   if(!character||found.has(character))continue;
   found.add(character);supplementary.push({...entry,sourceLevel});
  }
  // Do not replace a complete 2,383-character reference with an incomplete source.
  if(supplementary.length>state.referenceKanji.length)state.referenceKanji=supplementary;
  if(state.scope==='all'&&state.mode==='kanji'&&!panel.hidden)render();
 },
 grammarSummary:()=>state.allGrammar.map(g=>({
  pattern:g.pattern,meaning:g.meaning,formation:g.formation,
  notes:g.notes,lessonNumbers:[...(g.lessonNumbers||[])],
  exampleCount:(g.examples||[]).length
 }))
};
})();