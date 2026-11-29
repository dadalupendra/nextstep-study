/* NextStep 2000-word book bank — original sources + transparent cross-level review.
 * This panel is read-only alongside, not a replacement for, the native Kanji
 * and Vocabulary lessons, progress keys, saved notes or chapter tests. */
(() => {'use strict';
const book=document.getElementById('itemsView');
const tabs=document.querySelector('.tabs');
const native=document.querySelector('.workarea');
const strip=document.querySelector('.ns-reader-strip');
if(!book||!tabs||!native||!strip)return;
const level=(location.pathname.match(/\/(N[1-5])\//i)||[])[1]?.toUpperCase();
if(!level)return;
const make=(tag,cls,value)=>{
 const el=document.createElement(tag);
 if(cls)el.className=cls;
 if(value!==undefined)el.textContent=value;
 return el;
};
const bankTab=make('button','ns-bank-tab','📖 2000 Words');
bankTab.type='button';bankTab.id='nsBankTab';
bankTab.setAttribute('aria-controls','nsBankPanel');
bankTab.setAttribute('aria-expanded','false');
bankTab.setAttribute('aria-label','Browse 2000 sourced vocabulary words in this book');
const vocabularyTab=tabs.querySelector('[data-section="vocab"]');
(vocabularyTab||tabs.lastElementChild).insertAdjacentElement('afterend',bankTab);
const panel=make('section','ns-bank-panel');
panel.id='nsBankPanel';panel.hidden=true;
panel.setAttribute('aria-label',level+' 2000-word vocabulary study bank');
strip.insertAdjacentElement('afterend',panel);
const heading=make('h2',null,level+' · Vocabulary & Kanji Lessons');
const desc=make('p','ns-bank-desc','2,000 distinct words with readings and meanings. Original-level words first; revision words are labeled by source JLPT level. Not an official JLPT list.');
const controls=make('div','ns-bank-controls');
const chapLabel=make('label',null,'Lesson');
const chapter=make('select');chapter.id='nsBankChapter';chapter.disabled=true;
chapter.setAttribute('aria-label','Choose vocabulary lesson');
chapLabel.append(chapter);
const findLabel=make('label',null,'Search Japanese / meaning');
const search=make('input');search.type='search';search.id='nsBankSearch';
search.placeholder='例：学校・がっこう・study';
search.setAttribute('autocomplete','off');
findLabel.append(search);
controls.append(chapLabel,findLabel);
const summary=make('p','ns-bank-summary');summary.setAttribute('role','status');
const kanjiBox=make('section','ns-bank-kanji');kanjiBox.setAttribute('aria-label','Kanji used in this lesson');
const results=make('div','ns-bank-list');results.id='nsBankList';
const pager=make('nav','ns-bank-pager');pager.setAttribute('aria-label','Word bank lesson pages');
const prev=make('button',null,'← Previous');prev.type='button';
const next=make('button',null,'Next →');next.type='button';
const where=make('span',null,'');
pager.append(prev,where,next);
panel.append(heading,desc,controls,summary,kanjiBox,results,pager);
const state={records:[],page:0,query:'',status:'idle',loading:null};
function play(word){
 if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window))return;
 window.speechSynthesis.cancel();
 const phrase=new SpeechSynthesisUtterance(word);phrase.lang='ja-JP';phrase.rate=.85;
 const voice=window.speechSynthesis.getVoices().find(x=>/^ja([-_]|$)/i.test(x.lang||''));
 if(voice)phrase.voice=voice;
 window.speechSynthesis.speak(phrase);
}
function wordCard(entry){
 const card=make('article','ns-bank-word');card.setAttribute('lang','ja');
 const header=make('div','ns-bank-word-header');
 const top=make('div','ns-bank-word-top');
 const ruby=make('ruby',null,entry.word);
 if(entry.reading){const rt=make('rt',null,entry.reading);ruby.append(rt);}
 top.append(ruby);
 const source=entry.sourceLevel===level?level+' · Core':'Review from '+entry.sourceLevel;
 const tag=make('span','ns-bank-source'+(entry.review?' ns-bank-review':''),source);
 const listen=make('button','ns-bank-listen','🔊');listen.type='button';
 listen.setAttribute('aria-label','Hear '+entry.word+' in Japanese');
 listen.addEventListener('click',()=>play(entry.word));
 header.append(top,tag,listen);
 card.append(header);
 const meaning=make('p','ns-bank-meaning',(entry.meanings||[]).slice(0,3).join(' · '));
 meaning.setAttribute('data-book-meaning','');
 meaning.dataset.sourceEn=meaning.textContent;
 card.append(meaning);
 const example=Array.isArray(entry.examples)?entry.examples.find(x=>x?.ja):null;
 if(example){
  const ja=make('p','ns-bank-example',example.ja);ja.lang='ja';card.append(ja);
  if(example.en){
   const en=make('p','ns-bank-example-en',example.en);
   en.setAttribute('data-book-meaning','');
   en.dataset.sourceEn=example.en;
   card.append(en);
  }
 }
 return card;
}
function kanjiIndex(rows){
 kanjiBox.replaceChildren();
 const glyphs=[...new Set(rows.flatMap(row=>Array.from(row.word||'').filter(c=>/\p{Script=Han}/u.test(c))))];
 if(!glyphs.length){kanjiBox.hidden=true;return;}
 kanjiBox.hidden=false;
 kanjiBox.append(make('h3',null,'漢字 · Kanji appearing in this lesson ('+glyphs.length+')'));
 const list=make('div','ns-bank-kanji-list');
 glyphs.forEach(char=>{
  const a=make('a',null,char);
  a.href='../dictionary/?q='+encodeURIComponent(char);
  a.setAttribute('aria-label','Find '+char+' in the Japanese Dictionary');
  list.append(a);
 });
 kanjiBox.append(list);
}
function updateChapterSelect(pages){
 const values=[...chapter.options].map(o=>o.value);
 const wanted=Array.from({length:pages},(_,i)=>String(i));
 if(values.join('|')!==wanted.join('|')){
  chapter.replaceChildren(...wanted.map((value,i)=>new Option('Lesson '+String(i+1).padStart(2,'0'),value)));
 }
 chapter.disabled=false;chapter.value=String(state.page);
}
function render(){
 if(!panel.isConnected||panel.hidden)return;
 if(state.status==='error'){
  summary.textContent='Word Bank unavailable. Check internet and retry.';
  results.replaceChildren();
  const retry=make('button','ns-bank-retry','↻ Retry');retry.type='button';
  retry.addEventListener('click',()=>{state.status='idle';load()});results.append(retry);
  kanjiBox.hidden=true;pager.hidden=true;return;
 }
 if(state.status!=='ready'){
  summary.textContent='Loading the verified vocabulary source…';
  results.replaceChildren();kanjiBox.hidden=true;pager.hidden=true;return;
 }
 const filtered=state.query?state.records.filter(w=>
  [w.word,w.reading,...(w.meanings||[])].join(' ').toLocaleLowerCase().includes(state.query.toLocaleLowerCase())
 ):state.records;
 const pages=Math.max(1,Math.ceil(filtered.length/25));
 state.page=Math.min(state.page,pages-1);updateChapterSelect(pages);
 const first=state.page*25,part=filtered.slice(first,first+25);
 const nativeCount=state.records.filter(w=>!w.review).length;
 summary.textContent=filtered.length+' words · '+nativeCount+' native '+level+
   ' + '+(state.records.length-nativeCount)+' sourced review · Lesson '+(state.page+1)+' / '+pages;
 results.replaceChildren(...part.map(wordCard));
 if(!part.length)results.append(make('p','ns-bank-empty','No matching words. Try another search.'));
 kanjiIndex(part);
 pager.hidden=false;where.textContent=(state.page+1)+' / '+pages;
 prev.disabled=state.page===0;next.disabled=state.page>=pages-1;
}
async function load(){
 if(state.loading)return state.loading;
 state.status='loading';render();
 state.loading=(async()=>{
  try{
   const response=await fetch('../mobile-app/data/book-vocab-'+level+'.json?v=20261129-2000',{cache:'no-cache'});
   if(!response.ok)throw Error('HTTP '+response.status);
   const pack=await response.json();
   if(pack.level!==level||pack.count!==2000||!Array.isArray(pack.words)||pack.words.length!==2000)
    throw Error('Vocabulary pack not complete');
   if(new Set(pack.words.map(w=>w.word)).size!==2000)
    throw Error('Vocabulary contains duplicated words');
   state.records=pack.words;state.status='ready';
  }catch(err){console.warn('NextStep Book Bank:',err);state.status='error'}
  finally{state.loading=null;render()}
 })();
 return state.loading;
}
function activate(){
 const extra=document.getElementById('nsBookMorePanel');
 if(extra)extra.hidden=true;
 document.body.classList.remove('ns-book-extra-open');
 native.hidden=false;
 panel.hidden=false;document.body.classList.add('ns-bank-active');
 bankTab.classList.add('active');bankTab.setAttribute('aria-expanded','true');
 tabs.querySelectorAll('button.tab.active').forEach(x=>x.classList.remove('active'));
 bankTab.scrollIntoView({block:'nearest'});
 render();
 if(state.status==='idle')load();
}
function deactivate(){
 panel.hidden=true;document.body.classList.remove('ns-bank-active');
 bankTab.classList.remove('active');bankTab.setAttribute('aria-expanded','false');
 native.hidden=false;
}
bankTab.addEventListener('click',activate);
tabs.addEventListener('click',event=>{
 if(event.target.closest('[data-section],#nsBookMoreTab'))deactivate();
});
chapter.addEventListener('change',()=>{
 state.page=Number(chapter.value)||0;render();panel.scrollIntoView({block:'start'});
});
search.addEventListener('input',()=>{
 state.query=search.value.trim();state.page=0;render();
});
prev.addEventListener('click',()=>{state.page--;render();panel.scrollIntoView({block:'start'})});
next.addEventListener('click',()=>{state.page++;render();panel.scrollIntoView({block:'start'})});
if(new URLSearchParams(location.search).get('section')==='wordbank')activate();
})();
