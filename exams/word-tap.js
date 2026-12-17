/* NextStep JLPT Exam Studio and Classic view: tap any visible Japanese word
 * for dictionary meaning and pronunciation, without selecting an exam answer.
 * Never inspect hidden listening transcripts, answer keys or correctness.
 * Auto-translations are best-effort; source words remain original Japanese.
 * Includes generated 2,000-word Complete Book data per JLPT level where available. */
(function(global){'use strict';
const JP=/[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff々〆ヶ]/u;
const HAN=/[\u3400-\u9fff\uf900-\ufaff々]/u;
const original=new WeakMap();
const sourceCache=new Map();
const sourceLink=word=>'../dictionary/?q='+encodeURIComponent(word);
const make=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=String(value);return n};
const language=()=>global.NextStepExamLanguage?.getLanguage?.()||global.NextStepLanguages?.get?.('ne')||'ne';
// Short common Japanese words and particles with independently authored basic glosses.
// Context decides the final meaning; these entries are hints, not answer keys.
const COMMON=[["私","わたし","I; me"],["あなた","あなた","you"],["これ","これ","this"],["それ","それ","that"],["あれ","あれ","that over there"],["この","この","this (before a noun)"],["その","その","that (before a noun)"],["あの","あの","that over there (before a noun)"],["ここ","ここ","here"],["そこ","そこ","there"],["どこ","どこ","where"],["どれ","どれ","which one"],["いつ","いつ","when"],["どう","どう","how"],["何","なに／なん","what"],["誰","だれ","who"],["今日","きょう","today"],["明日","あした／あす","tomorrow"],["昨日","きのう","yesterday"],["今","いま","now"],["朝","あさ","morning"],["昼","ひる","daytime; noon"],["夜","よる","night"],["学校","がっこう","school"],["先生","せんせい","teacher"],["学生","がくせい","student"],["です","です","polite copula; is/am/are"],["ます","ます","polite verb ending"],["でした","でした","was/were (polite past)"],["ある","ある","to exist (inanimate)"],["いる","いる","to exist (living things)"],["する","する","to do"],["ない","ない","not; absent"],["もの","もの","thing"],["こと","こと","matter; act"],["ため","ため","for; because of"],["とき","とき","time; when"],["ところ","ところ","place; point"],["だけ","だけ","only"],["から","から","from; because"],["まで","まで","until; up to"],["そして","そして","and then"],["でも","でも","but; however"],["しかし","しかし","however"],["だから","だから","therefore"],["もし","もし","if"],["もう","もう","already; anymore"],["まだ","まだ","still; not yet"],["とても","とても","very"],["は","は","topic particle (pronounced wa)"],["が","が","subject marker"],["を","を","object marker (pronounced o)"],["に","に","time/destination/indirect object marker"],["で","で","location/instrument marker"],["へ","へ","direction marker (pronounced e)"],["と","と","and; with; quotation marker"],["も","も","also; too"],["の","の","possession/linking particle"],["か","か","question marker"],["ね","ね","seeks agreement"],["よ","よ","emphasis/informing particle"]];
// Manually curated basic Nepali meanings for common words/particles.
// These are context hints, not automatic translations of entire questions.
const COMMON_NE={"私":"म / मलाई","あなた":"तपाईं / तिमी","これ":"यो","それ":"त्यो","あれ":"उता भएको त्यो","この":"यो (नामअघि)","その":"त्यो (नामअघि)","あの":"उता भएको त्यो (नामअघि)","ここ":"यहाँ","そこ":"त्यहाँ","どこ":"कहाँ","どれ":"कुनचाहिँ","いつ":"कहिले","どう":"कसरी","何":"के","誰":"को","今日":"आज","明日":"भोलि","昨日":"हिजो","今":"अहिले","朝":"बिहान","昼":"दिउँसो","夜":"रात","学校":"विद्यालय / स्कूल","先生":"शिक्षक","学生":"विद्यार्थी","です":"हो / छ (नम्र रूप)","ます":"क्रियाको नम्र अन्त्य","でした":"थियो / थिइन् (नम्र भूतकाल)","ある":"हुनु / हुनु (निर्जीव वस्तु)","いる":"हुनु / बस्नु (सजीव)","する":"गर्नु","ない":"नहुनु / छैन","もの":"वस्तु / कुरा","こと":"कुरा / काम","ため":"का लागि / कारणले","とき":"समय / बेला","ところ":"ठाउँ / अवस्था","だけ":"मात्र","から":"बाट / किनभने","まで":"सम्म","そして":"अनि / त्यसपछि","でも":"तर / तैपनि","しかし":"तर / यद्यपि","だから":"त्यसैले","もし":"यदि","もう":"पहिले नै / अब","まだ":"अझै","とても":"धेरै / एकदम","は":"विषय जनाउने निपात (उच्चारण わ)","が":"कर्ता जनाउने निपात","を":"कर्म जनाउने निपात (उच्चारण お)","に":"मा / लाई / तर्फ (सन्दर्भअनुसार)","で":"मा / द्वारा (स्थान वा साधन)","へ":"तर्फ (उच्चारण え)","と":"र / सँग / भनेर","も":"पनि","の":"को / की / का","か":"प्रश्न जनाउने निपात","ね":"हो नि? / सहमति खोज्ने","よ":"जोड दिएर जानकारी दिने"};
function dictionary(level){
 if(!sourceCache.has(level)){
  const task=(async()=>{
   const sources=await Promise.allSettled([
    global.NextStepExamGlossary?.load?.(level)||Promise.reject(Error('JLPT glossary unavailable')),
    fetch('../mobile-app/data/book-vocab-'+level+'.json',{cache:'force-cache'}).then(async response=>{
     if(!response.ok)throw Error('Course vocabulary unavailable');
     const pack=await response.json();
     if(pack.level!==level||!Array.isArray(pack.words))throw Error('Incorrect vocabulary source');
     return pack.words;
    })
   ]);
   const terms=new Map(),kanji=new Map();
   if(sources[0].status==='fulfilled'){
    const raw=sources[0].value;
    for(const item of raw.terms||[]){
     if(typeof item.word==='string'&&item.word&&!terms.has(item.word))terms.set(item.word,item);
    }
    for(const [glyph,entry] of raw.kanji||[])kanji.set(glyph,entry);
   }
   if(sources[1].status==='fulfilled'){
    for(const item of sources[1].value){
     if(typeof item.word!=='string'||!item.word.trim()||!item.reading||!Array.isArray(item.meanings)||!item.meanings.length)continue;
     if(!terms.has(item.word))terms.set(item.word,item);
    }
   }
   for(const [word,reading,meaning] of COMMON){
    if(!terms.has(word))terms.set(word,{word,reading,meanings:[meaning],_common:true});
   }
   return {terms,kanji,sourceFound:sources.some(x=>x.status==='fulfilled')};
  })();
  sourceCache.set(level,task);
 }
 return sourceCache.get(level)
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
 const set=(value,failed=false)=>{
  if(seq===generation&&popup?.open){
   box.textContent=value;
   box.lang=lang;
   box.dataset.translationStatus=failed?'error':'ready';
  }
 };
 if(local&&lang==='en'){set(local);return}
 if(lang==='ne'&&Object.prototype.hasOwnProperty.call(COMMON_NE,term)){
  set(COMMON_NE[term]+' · सन्दर्भअनुसार अर्थ फरक हुन सक्छ।');return
 }
 if(!local&&lang==='ja'){
  set('この語の確認済みの意味はまだありません。辞書で確認してください。',true);return
 }
 set('⏳ Translating inside NextStep Study ('+lang+')…');
 const translate=global.NextStepExamLanguage?.translate||global.NextStepTranslate?.requestTranslation;
 if(typeof translate!=='function'){
  set((local?local+'\n':'')+'In-app translation is unavailable on this device.',true);return
 }
 Promise.resolve().then(()=>translate(base,source,lang)).then(value=>{
  const result=String(value||'').trim();
  if(!result)throw Error('Empty translation');
  set(result+(local?'':'\n⚠ Automatic translation; check the original meaning.'));
 }).catch(e=>{
  // Stay inside the exam. The free translation API may be offline, limited or unavailable.
  set((local?local+'\n':'')+'⚠ Translation unavailable here. Check your internet connection or try again later.',true);
 });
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
 dictionaryLink.href=sourceLink(term);
 // Use the existing in-app Japanese dictionary; do not open an external translator.
 const langLabel=make('label','ns-exam-word-lang','🌐 Meaning language · अर्थको भाषा');
 const picker=make('select','ns-exam-word-select');
 picker.setAttribute('aria-label','Choose word meaning language');
 const codes=global.NextStepExamLanguage?.codes||['ne','en','ja','hi'];
 const nativeNames={ne:'नेपाली',en:'English',ja:'日本語',hi:'हिन्दी'};
 for(const code of codes){
  const option=make('option','',nativeNames[code]||code);
  option.value=code;picker.append(option);
 }
 picker.value=lang;
 if(picker.selectedIndex<0)picker.value='ne';
 picker.addEventListener('change',()=>{
  const target=picker.value;
  if(global.NextStepExamLanguage?.setLanguage)global.NextStepExamLanguage.setLanguage(target);
  else{const next=++generation;translatedOutput(term,entry,meaningLine,target,next)}
 });
 langLabel.append(picker);
 const translateButton=make('button','ns-exam-word-translate','🌐 Translate here · यहीँ अनुवाद');
 translateButton.type='button';
 translateButton.onclick=()=>{
  if(popup?.open)translatedOutput(term,entry,meaningLine,picker.value,++generation);
 };
 dialogBody.replaceChildren(close,title,readingLine,langLabel,meaningLine,translateButton,notes,sound,dictionaryLink);
 const seq=++generation;
 if(!popup.open){if(typeof popup.showModal==='function')popup.showModal();else popup.setAttribute('open','')}
 translatedOutput(term,entry,meaningLine,picker.value,seq);
}
function openWord(term,entry,ctx){
 current={term,entry,review:ctx.review,question:ctx.question,level:ctx.level};
 fillPopup(current);
 // Tapping before the asynchronously loaded word bank is ready must still
 // show the verified local meaning when that entry arrives.
 if(!entry)dictionary(ctx.level).then(source=>{
  if(!current||current.term!==term||current.level!==ctx.level||current.entry||!popup?.open)return;
  const match=source.terms.get(term);
  const glyph=source.kanji.get(term);
  if(match||glyph){
   current.entry=match||(glyph?{...glyph,_kanji:true}:null);
   fillPopup(current);
  }
 }).catch(()=>{});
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