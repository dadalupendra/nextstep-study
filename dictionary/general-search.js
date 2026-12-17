/* General dictionary lookup for ALL user-entered words and short phrases.
 * JLPT study records are handled separately by dictionary.js.
 * Uses free English dictionary definitions plus existing MyMemory translations,
 * not invented words, definitions, or pretend search results.
 */
(()=>{'use strict';
const root=document.getElementById('generalResults');
const sourcePicker=document.getElementById('dictSourceLang');
const languageAPI=window.NextStepLanguages;
const translateAPI=window.NextStepTranslate;
const MAX_CHARS=80;
let turn=0;
const el=(tag,content,cls)=>{const n=document.createElement(tag);if(content!=null)n.textContent=String(content);if(cls)n.className=cls;return n;};
const add=(parent,tag,content,cls)=>{const n=el(tag,content,cls);parent.append(n);return n;};
const known=code=>languageAPI?.names?.[code]||code;
function sourceLanguage(value,preference='auto'){
 if(preference!=='auto')return preference;
 const text=String(value||'');
 if(/[\u3040-\u30ff]/u.test(text)||/[\u3400-\u9fff]/u.test(text))return 'ja';
 if(/[\u0900-\u097f]/u.test(text))return 'ne';
 if(/[\uac00-\ud7af]/u.test(text))return 'ko';
 if(/[\u0b80-\u0bff]/u.test(text))return 'ta';
 if(/[\u0600-\u06ff]/u.test(text))return 'ar';
 if(/[\u0e00-\u0e7f]/u.test(text))return 'th';
 if(/[A-Za-z]/.test(text))return 'en';
 return null;
}
function fillLanguages(){
 if(!sourcePicker)return;
 const options=[new Option('Auto (approximate)','auto')];
 for(const [code,name] of Object.entries(languageAPI?.names||{en:'English',ja:'日本語',ne:'नेपाली'}))options.push(new Option(name,code));
 sourcePicker.replaceChildren(...options);
 try{const saved=localStorage.getItem('nextstep-dict-input-lang-v1');
   if(saved&&options.some(opt=>opt.value===saved))sourcePicker.value=saved;}catch{}
 sourcePicker.addEventListener('change',()=>{
  try{localStorage.setItem('nextstep-dict-input-lang-v1',sourcePicker.value);}catch{}
 });
}
fillLanguages();
function clear(){++turn;if(root){root.replaceChildren();root.hidden=true;}}
async function englishEntry(query){
 if(!/^[A-Za-z][A-Za-z'-]{0,44}$/.test(query))return null;
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),11000);
 try{
  const url='https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(query.toLowerCase());
  const response=await fetch(url,{signal:ctrl.signal,mode:'cors',credentials:'omit'});
  if(response.status===404)return null;
  if(!response.ok)throw Error('Dictionary service unavailable');
  const value=await response.json(),first=Array.isArray(value)?value[0]:null;
  if(!first)return null;
  const defs=[];
  for(const group of (Array.isArray(first.meanings)?first.meanings:[])){
   for(const definition of (Array.isArray(group.definitions)?group.definitions:[])){
    if(typeof definition.definition==='string'&&definition.definition.trim()){
     defs.push({part:String(group.partOfSpeech||''),text:definition.definition.trim(),example:String(definition.example||'')});
     if(defs.length>=4)break;
    }
   }
   if(defs.length>=4)break;
  }
  return defs.length||first.phonetic?{word:String(first.word||query),phonetic:String(first.phonetic||''),
   definitions:defs,source:'Free Dictionary API'}:null;
 }finally{clearTimeout(timer);}
}
async function translate(text,from,to){
 if(from===to)return text;
 if(!translateAPI?.requestTranslation)throw Error('Translation provider unavailable');
 try{
  const result=String(await translateAPI.requestTranslation(text,from,to)||'').trim();
  if(!result)throw Error('Empty translation');
  return result;
 }catch(err){
  if(from==='en'||to==='en'||/quota|limit|429|unavailable|network/i.test(String(err?.message||'')))throw err;
  const intermediate=String(await translateAPI.requestTranslation(text,from,'en')||'').trim();
  if(!intermediate)throw err;
  return String(await translateAPI.requestTranslation(intermediate,'en',to)||'').trim();
 }
}
function pronounceJapanese(text,host){
 const btn=add(host,'button','🔊 Japanese pronunciation');
 btn.type='button';
 btn.addEventListener('click',()=>{
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;
  speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang='ja-JP';utterance.rate=.9;
  speechSynthesis.speak(utterance);
 });
}
function showTranslation(parent,lang,text,sourceCode){
 const card=add(parent,'div',null,'dict-general-translation');
 add(card,'span',known(lang),'dict-general-label');
 const val=add(card,'div',text,'dict-general-value');val.lang=lang;
 if(lang==='ja')pronounceJapanese(text,card);
 add(card,'small','Machine translation · Verify before relying on it','dict-muted');
 if(lang==='ja'&&/[\u3040-\u30ff\u3400-\u9fff]/u.test(text)&&text.length<=35){
  const open=add(card,'button','📖 Look up Japanese');
  open.type='button';open.addEventListener('click',()=>{const q=document.getElementById('query');if(q)q.value=text;
   document.getElementById('dictType').value='all';document.getElementById('searchForm').requestSubmit();});
 }
}
function showDefinitions(parent,data){
 const box=add(parent,'section',null,'dict-general-definitions');
 add(box,'h4','English dictionary · '+data.word);
 if(data.phonetic)add(box,'div','Pronunciation: '+data.phonetic,'dict-muted');
 for(const x of data.definitions){
  const item=add(box,'div',null,'dict-general-definition');
  if(x.part)add(item,'strong',x.part+' · ');
  add(item,'span',x.text);
  if(x.example)add(item,'p','Example: '+x.example,'dict-muted');
 }
 add(box,'small','Source: Free Dictionary API','dict-muted');
}
async function search(query,targetCode='ne',inputCode='auto'){
 const value=String(query||'').trim().slice(0,MAX_CHARS);
 const id=++turn;
 if(!root)return;
 root.hidden=false;root.replaceChildren();
 if(!value){clear();return;}
 const source=sourceLanguage(value,inputCode);
 add(root,'h3','🌐 General Dictionary · Translation');
 add(root,'div',value,'dict-general-query');
 const info=add(root,'p',source?
   'Input: '+known(source)+(inputCode==='auto'?' (estimated)':'')+' · Output: '+known(targetCode):
   'Select the input language above to translate this text.','dict-general-language');
 if(!source){
  add(root,'p','The input language could not be identified. Choose it from the Input language menu.','dict-general-error');
  return;
 }
 const progress=add(root,'p','Looking up definitions and translations…','dict-muted');
 const translationTargets=[...new Set([source==='ja'?'en':'ja',targetCode])].filter(code=>code!==source);
 const resultPromises=translationTargets.map(async code=>{
  try{return {code,text:await translate(value,source,code)};}
  catch(error){return {code,error:true};}
 });
 const dictionaryPromise=source==='en'?englishEntry(value).catch(()=>null):Promise.resolve(null);
 const [translations,dict]=await Promise.all([Promise.all(resultPromises),dictionaryPromise]);
 if(id!==turn)return;
 progress.remove();
 const found=translations.filter(x=>x.text&&!x.error);
 for(const item of found)showTranslation(root,item.code,item.text,source);
 if(dict)showDefinitions(root,dict);
 if(!found.length&&!dict){
  add(root,'p','No verified definition or translation could be loaded. Check your connection, choose the correct input language, or try again.','dict-general-error');
  const retry=add(root,'button','↻ Retry general lookup');retry.type='button';
  retry.addEventListener('click',()=>search(value,targetCode,sourcePicker?.value||'auto'));
 }else if(found.length<translationTargets.length){
  add(root,'p','Some translations were unavailable for the selected language pair. Available results are shown.','dict-general-empty');
 }
}
window.NextStepGeneralDictionary={search,clear,sourceLanguage};
})();
