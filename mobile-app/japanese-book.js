/* Read existing level Master Books as a Japanese-style textbook.
 * The book, lesson navigation, answer keys and study data remain untouched.
 * Selected-language explanations are opt-in; free translation has limits.
 */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const book=document.getElementById('itemsView'),study=$('studyView'),control=$('targetLang');
if(!book||!study)return;
document.body.classList.add('ns-japanese-book');
const level=(location.pathname.match(/\/(N[1-5])\//)||[])[1]||'JLPT';
let generation=0,busy=false,scheduled=false;
const create=(tag,cls,str)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(str!==undefined)el.textContent=str;return el};
const toolbar=create('section','ns-book-toolbar');
toolbar.setAttribute('aria-label','Japanese textbook reading and language options');
toolbar.append(create('h2','ns-book-title','📖 '+level+' 日本語教科書 · Complete Book'));
toolbar.append(create('p','ns-book-subtitle','原文の日本語を残したまま、章ごとに学習できます。 Read Kanji, Vocabulary, Grammar, examples and lessons in a familiar Japanese textbook layout.'));
const actions=create('div','ns-book-actions');
const selectLabel=create('label',null,'🌐 Meaning language / अर्थको भाषा ');
const langSelect=create('select');langSelect.id='nsBookLanguage';langSelect.setAttribute('aria-label','Select textbook explanation language');
const languages=window.NextStepLanguages;
languages.fill(langSelect);
if(control)languages.fill(control);
selectLabel.append(langSelect);actions.append(selectLabel);
const translateChapter=create('button','ns-book-primary','🌐 Translate visible lesson');translateChapter.type='button';
const stop=create('button',null,'■ Stop');stop.type='button';stop.hidden=true;
const focusBtn=create('button',null,'📖 Focus mode OFF');focusBtn.type='button';focusBtn.setAttribute('aria-pressed','false');
const status=create('p','ns-book-state','Choose a language for meanings and example translations. Missing translations use MyMemory online.');
status.id='nsBookStatus';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
actions.append(translateChapter,stop,focusBtn);
toolbar.append(actions,status);
study.insertBefore(toolbar,$('itemsView'));
langSelect.onchange=()=>languages.set(langSelect.value);
control?.addEventListener('change',()=>languages.set(control.value));
window.addEventListener(languages.event,({detail:code})=>{
 langSelect.value=code;
 if(control)control.value=code;
 generation++;
 status.textContent='Meaning language: '+languages.names[code];
 book.querySelectorAll('.ns-lesson-translation').forEach(block=>{block.hidden=true;block.replaceChildren()});
 book.querySelectorAll('.ns-chapter-trans-btn').forEach(button=>{button.textContent='🌐 Translate full item · '+code});
});
focusBtn.onclick=()=>{
 // Preserve the same notebook design in both modes. Focus only hides the sidebar;
 // it must never flip the entire old theme back on.
 const on=document.body.classList.toggle('ns-book-focus');
 focusBtn.setAttribute('aria-pressed',String(on));
 focusBtn.textContent=on?'📖 Focus mode ON':'📖 Focus mode OFF';
};
function selectedEnglish(card){
 const source=[...card.querySelectorAll('h3,.meaning,.card-info,.field,.en,.small,.badge')];
 const out=[],seen=new Set();
 for(const x of source){
  const original=x.cloneNode(true);
  for(const field of original.querySelectorAll('[data-source-en]'))field.textContent=field.dataset.sourceEn;
  const text=String(original.dataset.sourceEn||original.textContent||'').replace(/\s+/g,' ').trim();
  if(!text||seen.has(text))continue;
  seen.add(text);out.push(text)
 }
 return out.join('\n').slice(0,1700)
}
function selectedJapanese(card){
 const text=[...card.querySelectorAll('.example .ja')].map(e=>e.textContent.trim()).filter(Boolean);
 return [...new Set(text)].slice(0,3).join('\n')
}
async function translateCard(card){
 if(!card.isConnected)throw Error('This chapter changed; reopen the lesson.');
 const block=card.querySelector('.ns-lesson-translation');
 const button=card.querySelector('.ns-chapter-trans-btn');
 if(!block||!button)return;
 const language=langSelect.value;
 const english=selectedEnglish(card),japanese=selectedJapanese(card);
 button.disabled=true;block.hidden=false;
 try{
  if(language==='ja'){
   block.textContent=japanese||'日本語の例文は、この教材にありません。 English meanings remain above as supplied in the original source.';
   return
  }
  if(language==='en'){
   block.textContent=english||'No original English explanation supplied.';
   return
  }
  if(!navigator.onLine)throw Error('Translation requires internet.');
  const request=window.NextStepTranslate?.requestTranslation;
  if(!request)throw Error('Translation provider is not available.');
  block.textContent='⏳ Translating source details and Japanese example sentences…';
  const answers=[];
  if(english)answers.push(await request(english,'en',language));
  if(japanese)answers.push(await request(japanese,'ja',language));
  if(language!==langSelect.value)return;
  block.textContent=answers.filter(Boolean).join('\n\n')||'No translatable detail was available.';
 }catch(e){
  if(language!==langSelect.value)return;
  block.replaceChildren(create('span',null,'Machine translation unavailable: '+String(e.message||e)+'. Original text remains above. '));
  const text=[english,japanese].filter(Boolean).join('\n').slice(0,3800);
  if(text){const link=create('a',null,'Open Google Translate ↗');link.href='https://translate.google.com/?'+new URLSearchParams({sl:'auto',tl:language,text,op:'translate'});link.target='_blank';link.rel='noopener noreferrer';block.append(link)}
  throw e
 }finally{button.disabled=false}
}
function decorate(){
 const cards=book.querySelectorAll('.cards > .card');
 for(const card of cards){
  if(card.dataset.nsBookTranslated==='1')continue;
  card.dataset.nsBookTranslated='1';
  const button=create('button','ns-chapter-trans-btn','🌐 Translate full item · '+langSelect.value);
  button.type='button';
  const translation=create('div','ns-lesson-translation');translation.hidden=true;translation.setAttribute('role','status');
  button.onclick=()=>translateCard(card).catch(()=>{});
  card.append(button,translation)
 }
}
const observer=new MutationObserver(()=>{if(scheduled)return;scheduled=true;queueMicrotask(()=>{scheduled=false;decorate()})});
observer.observe(book,{childList:true,subtree:true});
decorate();
translateChapter.onclick=async()=>{
 if(busy)return;
 const cards=[...book.querySelectorAll('.cards > .card')];
 if(!cards.length){status.textContent='Open a Kanji, Vocabulary or Grammar lesson first.';return}
 busy=true;translateChapter.disabled=true;stop.hidden=false;const token=++generation;let completed=0,failed=0;
 try{
  for(const card of cards){
   if(token!==generation||!card.isConnected)break;
   status.textContent='Translating current lesson: '+completed+'/'+cards.length+' items · '+langSelect.value;
   try{await translateCard(card);completed++}
   catch{failed++;if(failed>=2&&completed===0){status.textContent='Free translation provider is unavailable. Translate individual items or use the external link.';break}}
  }
  if(token===generation)status.textContent='Current lesson: '+completed+' translated · '+failed+' unavailable. Original Japanese and chapter content preserved.'
 }finally{busy=false;translateChapter.disabled=false;stop.hidden=true}
};
stop.onclick=()=>{generation++;status.textContent='Stopped after the current item. Earlier translations remain on the page.'};
})();
