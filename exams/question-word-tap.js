/* NEXTSTEP Study: tap Japanese words inside every JLPT paper question.
   Dictionary only; does not inspect answers, score or hidden listening text. */
(function(global){'use strict';
const $=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const jp=/[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff]/u;
const kanji=/[\u3400-\u9fff\uf900-\ufaff]/u;
const memory=new Map();
let dialog=null,requestId=0;
function language(){return global.NextStepExamLanguage?.getLanguage?.()||'ne'}
function speak(word){try{if(!global.speechSynthesis)return false;global.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(word);u.lang='ja-JP';u.rate=.85;global.speechSynthesis.speak(u);return true}catch{return false}}
function popup(){
 if(dialog?.isConnected)return dialog;
 dialog=$('dialog','ns-wordtap-dialog');dialog.setAttribute('aria-label','Japanese word meaning');
 document.body.append(dialog);return dialog
}
function chooseEntry(word,source){
 const match=source.terms.find(t=>t.word===word);
 if(match)return {reading:match.reading,meaning:(match.meanings||[match.meaning]).filter(Boolean).join(' · ')};
 const k=source.kanji.get(word);
 if(k)return {reading:[...(k.onyomi||[]),...(k.kunyomi||[])].join(' · '),meaning:(k.meanings||[]).join(' · ')};
 return null
}
async function show(word,level,source){
 const d=popup(),id=++requestId,entry=source?chooseEntry(word,source):null;
 const close=$('button','ns-wordtap-close','✕');close.type='button';close.addEventListener('click',()=>d.close());
 const title=$('h3','ns-wordtap-title',word);
 const reading=$('p','ns-wordtap-reading',entry?.reading?'読み方 · '+entry.reading:'');
 const meaning=$('p','ns-wordtap-meaning','');
 meaning.setAttribute('role','status');
 const sound=$('button','ns-wordtap-action','🔊 Listen');sound.type='button';sound.onclick=()=>speak(word);
 const dict=$('a','ns-wordtap-link','📖 Dictionary');
 dict.href='../dictionary/?q='+encodeURIComponent(word);dict.target='_blank';dict.rel='noopener noreferrer';
 const translateLink=$('a','ns-wordtap-link','🌐 Open translation');
 translateLink.href='https://translate.google.com/?'+new URLSearchParams({sl:entry?.meaning?'en':'ja',tl:language(),text:entry?.meaning||word,op:'translate'});
 translateLink.target='_blank';translateLink.rel='noopener noreferrer';
 d.replaceChildren(close,title,reading,meaning,sound,dict,translateLink);
 if(!d.open){try{d.showModal()}catch{d.setAttribute('open','')}}
 speak(word);
 const target=language();
 if(entry?.meaning&&target==='en'){meaning.textContent=entry.meaning;return}
 if(target==='ja'){meaning.textContent=entry?.meaning||'辞書で意味を確認してください。';return}
 meaning.textContent='⏳ '+target+'…';
 try{
  const provider=global.NextStepTranslate?.requestTranslation||global.NextStepExamLanguage?.translate;
  if(!provider)throw Error('Translation unavailable');
  const result=await provider(entry?.meaning||word,entry?.meaning?'en':'ja',target);
  if(id===requestId&&d.open)meaning.textContent=result||'No translation returned.';
 }catch{
  if(id===requestId&&d.open)meaning.textContent=entry?.meaning?
   entry.meaning+' · Translation temporarily unavailable.':
   'No verified local meaning. Use Dictionary or Open translation.';
 }
}
function splitWords(text,source){
 const known=source?.terms||[];
 const map=new Map(known.filter(x=>x.word.length>=2).map(x=>[x.word,x]));
 let segments=[];
 try{if(Intl.Segmenter)segments=Array.from(new Intl.Segmenter('ja',{granularity:'word'}).segment(text))}catch{}
 const segMap=new Map(segments.map(x=>[x.index,x]));
 const chars=Array.from(text),out=[];let i=0,offset=0;
 while(i<chars.length){
  let found='',n=0;
  for(let j=Math.min(12,chars.length-i);j>=2;j--){
   const term=chars.slice(i,i+j).join('');
   if(map.has(term)){found=term;n=j;break}
  }
  if(found){out.push({text:found,word:true});i+=n;offset+=found.length;continue}
  const seg=segMap.get(offset);
  if(seg){out.push({text:seg.segment,word:seg.isWordLike&&jp.test(seg.segment)});i+=Array.from(seg.segment).length;offset+=seg.segment.length;continue}
  const char=chars[i++];out.push({text:char,word:jp.test(char)});offset+=char.length
 }
 return out
}
function decorateTextNode(node,source,level){
 const value=node.nodeValue||'';
 if(!jp.test(value)||!node.parentNode)return;
 const frag=document.createDocumentFragment();
 for(const token of splitWords(value,source)){
  if(!token.word){frag.append(document.createTextNode(token.text));continue}
  const b=$('span','ns-wordtap-token',token.text);
  b.setAttribute('role','button');b.tabIndex=0;b.lang='ja';
  b.setAttribute('aria-label',token.text+' · show meaning');
  const open=e=>{e.preventDefault();e.stopPropagation();show(token.text,level,source)};
  b.addEventListener('click',open);
  b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){open(e)}});
  frag.append(b)
 }
 node.replaceWith(frag)
}
function decorateTarget(target,source,level){
 if(!target?.isConnected)return;
 const walker=document.createTreeWalker(target,NodeFilter.SHOW_TEXT,{
  acceptNode(node){
   const p=node.parentElement;
   if(!p||p.closest('.ns-wordtap-token,script,style,button:not(.studio-choice),.ns-exam-glossary,.ns-exam-translation'))return NodeFilter.FILTER_REJECT;
   return jp.test(node.nodeValue||'')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT
  }
 });
 const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 nodes.forEach(node=>decorateTextNode(node,source,level))
}
function decorate({level,targets=[]}){
 const source=memory.get(level);
 // Render immediately using the Japanese word segmenter; enhance matches
 // once existing verified local vocabulary has loaded.
 targets.forEach(t=>decorateTarget(t,source,level));
 if(!source&&global.NextStepExamGlossary?.load){
  global.NextStepExamGlossary.load(level).then(data=>{memory.set(level,data)}).catch(()=>{});
 }
}
global.NextStepExamWordTap={decorate};
})(window);