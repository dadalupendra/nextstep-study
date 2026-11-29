/* NextStep JLPT Exam Studio and Classic view: tap any visible Japanese word
 * for dictionary meaning and pronunciation, without selecting an exam answer.
 * Never inspect hidden listening transcripts, answer keys or correctness.
 * Auto-translations are best-effort; source words remain original Japanese. */
(function(global){'use strict';
const JP=/[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff々〆ヶ]/u;
const HAN=/[\u3400-\u9fff\uf900-\ufaff々]/u;
const original=new WeakMap();
const sourceCache=new Map();
const sourceLink=word=>'../dictionary/?q='+encodeURIComponent(word);
const make=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=String(value);return n};
const language=()=>global.NextStepExamLanguage?.getLanguage?.()||global.NextStepLanguages?.get?.('ne')||'ne';
function dictionary(level){
 if(!sourceCache.has(level)){
  const task=global.NextStepExamGlossary?.load?.(level)?.then(raw=>{
   const terms=new Map();
   for(const item of raw.terms||[])if(item.word&&!terms.has(item.word))terms.set(item.word,item);
   return {terms,kanji:raw.kanji||new Map()};
  }).catch(()=>({terms:new Map(),kanji:new Map()}))||Promise.resolve({terms:new Map(),kanji:new Map()});
  sourceCache.set(level,task);
 }
 return sourceCache.get(level);
}
function segments(text,source){
 const terms=source?.terms||new Map(),kanji=source?.kanji||new Map();
 const out=[],parts=new Map();
 try{
  if(typeof Intl.Segmenter==='function')
   for(const part of new Intl.Segmenter('ja',{granularity:'word'}).segment(text))parts.set(part.index,part);
 }catch{}
 const chars=Array.from(text);
 let i=0,offset=0;
 while(i<chars.length){
  let word='',entry=null,size=0;
  for(let n=Math.min(chars.length-i,18);n>1;n--){
   const term=chars.slice(i,i+n).join('');
   if(terms.has(term)){word=term;entry=terms.get(term);size=n;break}
  }
  if(size===0&&kanji.has(chars[i])){word=chars[i];entry={...kanji.get(word),_kanji:true};size=1}
  if(size){
   out.push({text:word,interactive:true,entry});i+=size;offset+=word.length;continue;
  }
  const seg=parts.get(offset);
  if(seg){
   const chunk=seg.segment,span=Array.from(chunk).length;
   out.push({text:chunk,interactive:Boolean(seg.isWordLike)&&JP.test(chunk),entry:terms.get(chunk)||null});
   offset+=chunk.length;i+=span;continue
  }
  const char=chars[i];
  out.push({text:char,interactive:JP.test(char),entry:null});
  offset+=char.length;i++;
 }
 return out;
}
function speak(word){
 if(!('speechSynthesis'in global)||typeof global.SpeechSynthesisUtterance!=='function')return false;
 try{
  global.NextStepListeningAudio?.stop?.();
  global.speechSynthesis.cancel();
  const utterance=new global.SpeechSynthesisUtterance(word);utterance.lang='ja-JP';utterance.rate=.83;
  const voices=global.speechSynthesis.getVoices?.()||[];
  const selected=voices.find(x=>x.lang?.toLowerCase().startsWith('ja'));
  if(selected)utterance.voice=selected;
  global.speechSynthesis.speak(utterance);return true
 }catch{return false}
}
let popup=null,dialogBody=null,current=null,generation=0;
function ensureDialog(){
 if(popup?.isConnected)return popup;
 popup=make('dialog','ns-exam-word-dialog');
 popup.setAttribute('aria-label','Meaning of selected Japanese word');
 dialogBody=make('div','ns-exam-word-dialog-inner');
 popup.append(dialogBody);document.body.append(popup);
 popup.addEventListener('close',()=>{current=null;generation++});
 popup.addEventListener('click',e=>{if(e.target===popup)popup.close?.()});
 return popup
}
function reading(entry){
 if(!entry)return '';
 if(entry._kanji)return [...(entry.onyomi||[]),...(entry.kunyomi||[])].join(' · ');
 return String(entry.reading||'')
}
function meaning(entry){
 if(!entry)return '';
 const values=Array.isArray(entry.meanings)?entry.meanings:[entry.meaning||''];
 return values.filter(x=>typeof x==='string'&&x.trim()).slice(0,4).join(' · ')
}
function translatedOutput(term,entry,box,lang,seq){
 const local=meaning(entry),base=local||term,source=local?'en':'ja';
 const set=text=>{if(seq===generation&&popup.open)box.textContent=text};
 if(local&&lang==='en'){set(local);return}
 box.textContent='⏳ Translating into '+lang+'…';
 if(!global.NextStepExamLanguage?.translate&&!global.NextStepTranslate?.requestTranslation){
  set(local||'No verified local meaning; open the dictionary.');return
 }
 Promise.resolve().then(()=>(
  global.NextStepExamLanguage?.translate
   ? global.NextStepExamLanguage.translate(base,source,lang)
   : global.NextStepTranslate.requestTranslation(base,source,lang)
 )).then(value=>{
  set(String(value||'No translation returned.')+(local?'':' · Automatic translation; check context.'))
 }).catch(()=>set(local||'Automatic translation unavailable; try the dictionary.'));
}
function fillPopup(ctx){
 const {term,entry,review,question,level}=ctx;
 ensureDialog();
 const lang=language(),local=meaning(entry);
 const targetReading=question?.mode==='reading'&&question?.word?.word===term&&!review;
 const close=make('button','ns-exam-word-close','✕ Close');close.type='button';close.onclick=()=>popup.close();
 const title=make('h3','ns-exam-word-head',term);
 const readingLine=make('p','ns-exam-word-reading',targetReading?'読み方: Hidden until this reading question is answered.':
  '読み方 · '+(reading(entry)||'Not verified in this source'));
 const meaningLine=make('p','ns-exam-word-meaning');
 meaningLine.setAttribute('role','status');
 const notes=make('p','ns-exam-word-caution',local?'Dictionary source meaning; automatic translations can be inaccurate.':
  'No verified local dictionary match. Automatic translation may be inaccurate.');
 const sound=make('button','ns-exam-word-sound',targetReading?'🔒 Pronunciation after answering':'🔊 Listen · 発音');
 sound.type='button';sound.disabled=targetReading;
 sound.onclick=()=>{if(!speak(term))sound.textContent='🔇 Japanese voice unavailable on this device'};
 const dictionaryLink=make('a','ns-exam-word-link','🔎 Open Dictionary');
 dictionaryLink.href=sourceLink(term);dictionaryLink.target='_blank';dictionaryLink.rel='noopener noreferrer';
 const google=make('a','ns-exam-word-link','🌐 More translation options');
 google.href='https://translate.google.com/?'+new URLSearchParams({sl:local?'en':'ja',tl:lang,text:local||term,op:'translate'});
 google.target='_blank';google.rel='noopener noreferrer';
 const langLabel=make('p','ns-exam-word-lang','🌐 '+lang+' · selected explanation language');
 dialogBody.replaceChildren(close,title,readingLine,langLabel,meaningLine,notes,sound,dictionaryLink,google);
 const seq=++generation;
 if(!popup.open){if(typeof popup.showModal==='function')popup.showModal();else popup.setAttribute('open','')}
 translatedOutput(term,entry,meaningLine,lang,seq);
}
function openWord(term,entry,ctx){
 current={term,entry,review:ctx.review,question:ctx.question,level:ctx.level};
 fillPopup(current);
}
function decorateNode(node,source,ctx){
 if(!node)return 0;
 if(!original.has(node))original.set(node,node.textContent||'');
 const text=original.get(node);
 if(!JP.test(text))return 0;
 const tokens=segments(text,source);
 const fragment=document.createDocumentFragment();let count=0;
 for(const t of tokens){
  if(!t.interactive){fragment.append(document.createTextNode(t.text));continue}
  count++;
  const token=make('span','ns-exam-tap-word',t.text);
  token.setAttribute('role','button');token.tabIndex=0;
  token.lang='ja';token.dataset.nsWord=t.text;
  token.setAttribute('aria-label','Meaning and sound: '+t.text);
  const open=e=>{e.preventDefault();e.stopPropagation();openWord(t.text,t.entry,ctx)};
  token.addEventListener('click',open);
  token.addEventListener('keydown',e=>{
   if(e.key==='Enter'||e.key===' '){open(e)}
  });
  fragment.append(token);
 }
 node.replaceChildren(fragment);
 return count;
}
function decorate({level,question,targets=[],review=false}={}){
 if(!['N5','N4','N3','N2','N1'].includes(level))return;
 const ctx={level,question,review};
 const eligible=targets.filter(Boolean);
 // Segmenter fallback allows tap without blocking paper rendering.
 for(const node of eligible)decorateNode(node,null,ctx);
 dictionary(level).then(source=>{
  for(const node of eligible)if(node.isConnected)decorateNode(node,source,ctx);
 }).catch(()=>{});
}
document.addEventListener('nextstep-language-changed',()=>{
 if(current&&popup?.open)fillPopup(current);
});
global.NextStepExamWordTap={decorate,segments,speak};
})(window);