/* NextStep Study: one IN-APP Japanese dictionary.
 * N1–N5 study data remains the source of lesson entries and sample sentences.
 * On-demand KanjiAPI (KANJIDIC2/JMdict), optional Tatoeba sentences, Wikidata Japan
 * places and upstream LGPL handwriting engine expand coverage without external links.
 * No fabricated meanings, generated sentences or unverified places. */
(()=>{'use strict';
const $=id=>document.getElementById(id),langs=window.NextStepLanguages,translator=window.NextStepTranslate;
const select=$('dictLang');
if(langs?.fill)langs.fill(select,langs.get('ne'));
else {for(const [k,v] of Object.entries({ne:'नेपाली',en:'English',ja:'日本語'}))select.add(new Option(v,k));select.value='ne';}
const state={all:[],load:null,query:'',seq:0,words:[],examples:[],candidateMatches:[],candidateLimit:20,worker:null,ready:false,strokes:[],activeStroke:[],drawing:false,placeSeq:0,placeQuery:'',places:[],notes:{}};
try{state.notes=JSON.parse(localStorage.getItem('nextstep-dictionary-private-notes-v1')||'{}')||{}}catch{}
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=String(text??'');if(cls)n.className=cls;return n;};
const append=(host,tag,text,cls)=>{const n=node(tag,text,cls);host.append(n);return n;};
const current=()=>select.value||'ne';
const arr=x=>Array.isArray(x)?x:[];
const japanese=x=>String(x.character||x.word||x.pattern||x.kanji||'');
const definition=x=>arr(x.meanings).join('; ')||String(x.meaning||x.english||x.meaning_en||'');
const isKanji=s=>/[\u3400-\u9fff\u{20000}-\u{2EBEF}]/u.test(String(s||''));
const isSingle=s=>Array.from(s||'').length===1&&isKanji(s);
const looksJapanese=s=>/[\u3040-\u30ff\u3400-\u9fff]/.test(String(s||''));
const names=()=>langs?.names?.[current()]||current();
const target=()=>current();
const uniq=(xs)=>[...new Set(xs)];
const PLACE_LIMITS={minLat:24,maxLat:46,minLon:122,maxLon:154};
function show(id,yes=true){const n=$(id);if(n)n.hidden=!yes;}
function announce(id,txt){if($(id))$(id).textContent=txt;}
function button(host,label,handler,cls=''){const b=append(host,'button',label,cls);b.type='button';b.addEventListener('click',handler);return b;}
function caption(host,text){return append(host,'p',text,'dict-muted');}
function dl(host,k,v){if(v==null||v==='')return;let d=host.querySelector(':scope > dl');if(!d){d=node('dl');host.append(d);}d.append(node('dt',k),node('dd',Array.isArray(v)?v.join(' · '):v));}
function speaker(host,text){
 button(host,'🔊',()=>{if(!('speechSynthesis' in window))return;
  speechSynthesis.cancel();const a=new SpeechSynthesisUtterance(text);a.lang='ja-JP';a.rate=.82;speechSynthesis.speak(a);
 },'dict-speaker').setAttribute('aria-label','Speak Japanese: '+text);
}
function localNotes(host,key){
 const wrap=append(host,'div',undefined,'dict-private-note');
 const label=node('label','📝 My private note (saved only on this device)');const area=node('textarea');
 area.rows=2;area.maxLength=900;area.value=String(state.notes[key]||'');area.id='privateNote'+key.length;
 label.htmlFor=area.id;wrap.append(label,area);
 const status=append(wrap,'small','Not shared with other users.','dict-muted');
 button(wrap,'Save note',()=>{
  const v=area.value.trim();
  if(v)state.notes[key]=v;else delete state.notes[key];
  try{localStorage.setItem('nextstep-dictionary-private-notes-v1',JSON.stringify(state.notes));status.textContent='Saved on this device.';}
  catch{status.textContent='Browser storage is unavailable; note not saved.';}
 });
}
function readText(host,txt,from='en',label='Meaning',auto=false){
 const box=append(host,'div',undefined,'dict-meaning');
 append(box,'strong',label);
 const src=append(box,'p',txt||'No source meaning available.','dict-source');
 if(!txt)return box;
 if(from===current()){src.lang=from;return box;}
 const translation=append(box,'p','','dict-translation');
 const translate=async()=>{
  if(!translator?.requestTranslation){translation.textContent='Translation service unavailable; source meaning above.';return;}
  const lang=current();translation.textContent='⏳ Translating to '+names()+'…';
  try{const value=await translator.requestTranslation(txt,from,lang);
   if(box.isConnected&&current()===lang){translation.textContent=value;translation.lang=lang;}}
  catch(e){if(box.isConnected&&current()===lang){translation.textContent='Translation unavailable for '+lang+'; original meaning is shown above.';}}
 };
 button(box,'🌐 '+names(),translate,'dict-translate');
 if(auto&&current()!=='en')translate();
 return box;
}
async function api(url,ms=11000){
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),ms);
 try{const r=await fetch(url,{signal:ctl.signal,mode:'cors',credentials:'omit'});
  if(!r.ok)throw Error('HTTP '+r.status);return await r.json();}
 finally{clearTimeout(timer);}
}
/* Broader Japanese/English/romaji dictionary search. Jotoba exposes a free,
 * rate-limited JMdict API; it is an optional provider, never a redirect.
 * A blocked CORS request or outage must never hide local JLPT results. */
const JOTOBA_LANG={en:'English',es:'Spanish',de:'German',fr:'French',
 ru:'Russian',sv:'Swedish',nl:'Dutch',hu:'Hungarian',sl:'Slovenian'};
async function jotobaWordSearch(q,seq){
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),13000);
 try{
  const response=await fetch('https://jotoba.de/api/search/words',{
    method:'POST',mode:'cors',credentials:'omit',signal:ctl.signal,
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({query:q,language:JOTOBA_LANG[current()]||'English'})
  });
  if(!response.ok)throw Error('HTTP '+response.status);
  const data=await response.json();
  if(seq!==state.seq)return;
  const root=$('results'),items=arr(data.words);
  if(!items.length)return;
  root.hidden=false;
  const header=append(root,'h3','📗 More JMdict word matches in NextStep');
  const seen=new Set([...root.querySelectorAll('.dict-entry-word')].map(x=>x.textContent));
  let count=0;
  for(const obj of items.slice(0,35)){
   const word=String(obj?.reading?.kanji||obj?.reading?.kana||'').trim();
   if(!word||seen.has(word))continue;seen.add(word);count++;
   const reading=String(obj?.reading?.kana||'');
   const meaning=arr(obj.senses).flatMap(s=>arr(s.glosses)).slice(0,8).join('; ');
   const section=append(root,'article',undefined,'dict-result');
   const heading=append(section,'div',undefined,'dict-result-heading');
   button(heading,word,()=>lookup(word,{meaning,read:reading,source:'JMdict via Jotoba'}),'dict-entry-word');
   speaker(heading,word);
   if(reading)dl(section,'読み方',reading);
   if(meaning)readText(section,meaning,'en','Source meaning',false);
  }
  if(!count){header.remove();}else announce('status',String($('status').textContent)+' +'+count+' JMdict matches');
 }catch{
  // Local results remain unchanged if this optional provider is blocked.
 }finally{clearTimeout(timer);}
}
function dedupe(rows){
 const m=new Map();
 for(const row of rows){
  const v=row.value,k=row.type+'|'+japanese(v)+'|'+String(v.reading||'');
  if(!m.has(k))m.set(k,{...row,levels:[row.level]});
  else{const x=m.get(k);if(!x.levels.includes(row.level))x.levels.push(row.level);}
 }
 return [...m.values()];
}
function script(src){return new Promise((resolve,reject)=>{
 if(document.querySelector('script[data-n2-book-data]')){resolve();return;}
 const s=document.createElement('script');s.dataset.n2BookData='1';
 s.src=src;s.onload=resolve;s.onerror=reject;document.head.append(s);
});}
async function loadStudy(){
 if(state.load)return state.load;
 state.load=(async()=>{
  const tasks=[];
  for(const level of ['N5','N4','N3','N2','N1'])for(const type of ['kanji','grammar','vocab']){
   const file=new URL('../'+level+'/data/'+type+'.json',location.href);
   tasks.push(api(file.href,20000).then(obj=>{
    const rows=Array.isArray(obj)?obj:arr(obj?.items||obj?.words);
    return rows.filter(x=>x&&typeof x==='object').map(value=>({value,type,level}));
   }).catch(()=>[]));
  }
  let rows=(await Promise.all(tasks)).flat();
  if(!rows.some(r=>r.level==='N2'&&r.type==='vocab')){
   try{
    if(!window.NEXTSTEP_N2_DATA)await script(new URL('../N2/data.js',location.href).href);
    if(window.NEXTSTEP_N2_DATA?.level==='N2')rows.push(...arr(window.NEXTSTEP_N2_DATA.words).map((w,i)=>({
      level:'N2',type:'vocab',value:{id:w[3]||i,word:w[0],reading:w[1],meanings:[w[2]],
       examples:[{ja:w[5],en:w[6]},{ja:w[7],en:w[8]}].filter(x=>x.ja)}})));
   }catch{}
  }
  state.all=dedupe(rows);
  return state.all;
 })();
 return state.load;
}
const matches=(row,q)=>{
 const v=row.value,parts=[japanese(v),v.reading,v.romaji,v.meaning,v.meaning_ne,v.formation,
  definition(v),...arr(v.onyomi),...arr(v.kunyomi),...arr(v.words)];
 return parts.some(x=>String(x||'').toLowerCase().includes(q));
};
function matchRank(row,q){
 const k=japanese(row.value).toLowerCase();
 return k===q?0:k.startsWith(q)?1:k.includes(q)?2:3;
}
function renderExample(ex,autoTranslate=false){
 const box=node('div',undefined,'dict-sentence');
 const ja=String(ex.ja||'').trim();if(!ja)return null;
 const line=append(box,'div',undefined,'dict-japanese-line');line.lang='ja';
 // Preserve verified readings from JLPT source furigana instead of guessing them.
 function textTokens(text){
  let tokens=[];
  if(typeof Intl?.Segmenter==='function'){
   try{tokens=[...new Intl.Segmenter('ja',{granularity:'word'}).segment(text)].map(x=>({text:x.segment,word:x.isWordLike}));}catch{}
  }
  if(!tokens.length)tokens=[{text,word:true}];
  for(const t of tokens){
   if(t.word&&looksJapanese(t.text)&&Array.from(t.text).length<25)
    button(line,t.text,()=>lookup(t.text),'dict-token').lang='ja';
   else append(line,'span',t.text).lang='ja';
  }
 }
 const tagged=String(ex.furigana||''),original=tagged.replace(/\{([^|{}]+)\|([^{}]+)\}/g,(_,kanji)=>kanji);
 if(tagged.includes('{')&&original===ja){
  const pattern=/\{([^|{}]+)\|([^{}]+)\}/g;let last=0,match;
  while((match=pattern.exec(tagged))){
   if(match.index>last)textTokens(tagged.slice(last,match.index));
   const term=match[1],read=match[2],b=button(line,'',()=>lookup(term),'dict-token');
   const ruby=node('ruby');ruby.append(node('span',term),node('rt',read));
   b.append(ruby);b.lang='ja';b.title=term+' · '+read;last=pattern.lastIndex;
  }
  if(last<tagged.length)textTokens(tagged.slice(last));
 }else textTokens(ja);
 speaker(box,ja);
 if(ex.en)readText(box,String(ex.en),'en','Meaning',autoTranslate);
 else if(current()!=='ja')readText(box,ja,'ja','Japanese original',autoTranslate);
 append(box,'small',ex.origin||'NextStep JLPT source','dict-muted');
 return box;
}
function sourceExamples(q,cap=240){
 const found=new Map(),str=String(q||'');
 for(const row of state.all){
  const obj=row.value;
  for(const x of arr(obj.examples)){
   const ja=typeof x==='string'?x:String(x?.ja||'');
   if(!ja||!ja.includes(str)||found.has(ja))continue;
   const en=typeof x==='object'?String(x.en||''):'';
   found.set(ja,{ja,en,furigana:typeof x==='object'?String(x.furigana||''):'',origin:'NextStep '+row.level+' '+row.type});
   if(found.size>=cap)return [...found.values()];
  }
 }
 return [...found.values()];
}
function relatedFromStudy(q){
 const rows=state.all.filter(r=>{
  const w=japanese(r.value);return (r.type==='vocab'||r.type==='grammar')&&w!==q&&w.includes(q);
 });
 return rows.slice(0,260).map(r=>({word:japanese(r.value),read:r.value.reading||'',meaning:definition(r.value),
  source:'NextStep '+r.level+' '+r.type}));
}
function wordDetails(word,detail){
 const root=$('wordDetail');root.replaceChildren();show('wordDetail');
 append(root,'h3',word+' · '+(detail?.read||detail?.reading||'読み方・意味'));
 const field=append(root,'div',undefined,'dict-actions');speaker(field,word);
 button(field,'✍️ Search again',()=>lookup(word));
 if(detail?.source)caption(root,detail.source);
 if(detail?.reading||detail?.read)dl(root,'読み方 / Reading',detail.reading||detail.read);
 if(detail?.romaji)dl(root,'Romaji',detail.romaji);
 if(detail?.onn)dl(root,'音読み',detail.onn);
 if(detail?.kunn)dl(root,'訓読み',detail.kunn);
 if(detail?.strokes)dl(root,'画数 / Strokes',detail.strokes);
 if(detail?.radical)dl(root,'部首 / Radical',detail.radical);
 if(detail?.level)dl(root,'JLPT level',detail.level);
 if(detail?.formation)dl(root,'接続 / Formation',detail.formation);
 if(detail?.meaning)readText(root,detail.meaning,'en','Meaning / 意味',true);
 if(!detail?.meaning&&!detail?.read&&!detail?.reading&&!detail?.onn?.length&&!detail?.kunn?.length)
  caption(root,'No verified entry for this exact term yet. Try a Kanji from the suggestions or a more specific word.');
 if(detail?.ne&&current()==='ne')readText(root,detail.ne,'ne','नेपाली',false);
 localNotes(root,'word:'+word);
}
function drawExamples(q,examples,opts={}){
 const root=$('wordExamples');root.replaceChildren();show('wordExamples');
 append(root,'h3','例文 · Example Sentences');
 const all=examples.filter(x=>x?.ja&&x.ja.includes(q));
 let count=0;
 function page(){
  const chunk=all.slice(count,count+12);for(const [i,e] of chunk.entries()){const block=renderExample(e,count+i<5);if(block)root.append(block);}
  count+=chunk.length;
  more.hidden=count>=all.length;more.textContent='More source sentences ('+Math.max(0,all.length-count)+' remaining)';
 }
 if(!all.length)caption(root,'No sourced example sentences found for this exact entry. Search a related word or change your query.');
 const more=button(root,'More source sentences',page,'dict-more');page();
 button(root,'🌐 Translate all displayed sentences to '+names(),()=>{
  const nodes=[...root.querySelectorAll('.dict-sentence .dict-translate')];
  if(!nodes.length){caption(root,'All displayed sentences already use your selected language or have no translation service.');return;}
  // User-initiated, provider-limited. Cached translations are reused.
  for(const b of nodes)b.click();
  announce('status','Requested translations for '+nodes.length+' visible sentences. Availability depends on the translation provider.');
 },'dict-more');
 if(opts.online){
  const status=append(root,'p','', 'dict-muted');
  button(root,'🌐 Find more source sentences inside NextStep',async()=>{
    status.textContent='Checking Tatoeba sentence database…';
    try{
     const url=new URL('https://api.tatoeba.org/v1/sentences');url.search=new URLSearchParams({q,lang:'jpn',limit:'15','showtrans:lang':'eng'}).toString();
     const data=await api(url.href,14000);
     const rows=arr(data?.data||data?.results||data?.sentences);
     let added=0;
     for(const item of rows){
      const ja=String(item.text||item.sentence?.text||'');
      if(!ja.includes(q)||all.some(e=>e.ja===ja))continue;
      const english=arr(item.translations).flat(2).find(t=>t?.lang==='eng'||t?.language==='eng');
      all.push({ja,en:english?.text||'',origin:'Tatoeba community (check source)' });added++;
     }
     status.textContent=added?added+' more verified Japanese text results loaded.':'No additional sentences returned for this word.';
     page();
    }catch{status.textContent='Online sentence provider unavailable; existing JLPT examples remain accessible.';}
  });
 }
}
function renderRelated(word,source,opts={}){
 const root=$('wordRelated');root.replaceChildren();show('wordRelated');
 append(root,'h3','🧩 Words made with / related to 「'+word+'」');
 let all=source.filter(x=>x.word&&x.word!==word),shown=0;
 const list=append(root,'div',undefined,'dict-related-list');
 function morePage(){
  for(const x of all.slice(shown,shown+24)){
   const card=append(list,'article',undefined,'dict-related-item');
   const top=append(card,'div',undefined,'dict-related-title');
   button(top,x.word,()=>lookup(x.word,x),'dict-word-button').lang='ja';
   speaker(top,x.word);
   if(x.read)append(card,'p','読み方: '+x.read,'dict-muted');
   if(x.meaning)readText(card,x.meaning,'en','English',false);
  }
  shown=Math.min(shown+24,all.length);
  more.hidden=shown>=all.length;
  more.textContent='Show more words ('+Math.max(0,all.length-shown)+' left)';
 }
 const more=button(root,'Show more related words',morePage,'dict-more');
 if(all.length)morePage();else caption(root,'No related words in the local JLPT book data.');
 if(opts.online&&isSingle(word)){
  const status=append(root,'p','Loading complete available JMdict compound list…','dict-muted');
  api('https://kanjiapi.dev/v1/words/'+encodeURIComponent(word),15000).then(rows=>{
   if(state.query!==word)return;
   const existed=new Set([word,...all.map(x=>x.word)]);
   const remote=[];
   for(const x of arr(rows)){
    const v=arr(x.variants).find(v=>v?.written?.includes(word))||x.variants?.[0];
    if(!v||!v.written||existed.has(v.written))continue;
    const gloss=arr(x.meanings).flatMap(m=>arr(m.glosses)).slice(0,5).join('; ');
    remote.push({word:v.written,read:v.pronounced||'',meaning:gloss,source:'JMdict via KanjiAPI'});
    existed.add(v.written);
   }
   // Show newly sourced compounds first, not hidden behind hundreds of existing rows.
   if(remote.length){all=[...remote,...all];shown=0;list.replaceChildren();morePage();}
   status.textContent=remote.length+' additional unique JMdict words available.';
   more.hidden=shown>=all.length;more.textContent='Show more words ('+(all.length-shown)+' left)';
  }).catch(()=>{status.textContent='Remote compound database unavailable. Local words shown.';});
 }
}
async function lookup(raw,detail){
 const q=String(raw||'').trim().slice(0,80);if(!q)return;
 const seq=++state.seq;state.query=q;$('query').value=q;
 window.NextStepGeneralDictionary?.search(q,current(),$('dictSourceLang')?.value||'auto');
 let localDone=false,localDetail=detail||null,remoteDetail=null;
 // KanjiAPI can return a real Kanji entry while the much larger study books are loading.
 // A failed provider must not erase a valid offline or local JLPT match.
 if(isSingle(q))api('https://kanjiapi.dev/v1/kanji/'+encodeURIComponent(q),10500).then(result=>{
  if(seq!==state.seq||!result||result.kanji&&result.kanji!==q)return;
  remoteDetail={onn:arr(result.on_readings),kunn:arr(result.kun_readings),
   strokes:result.stroke_count,level:result.jlpt?'N'+result.jlpt:undefined,
   meaning:arr(result.meanings).join('; '),source:'KANJIDIC2 via KanjiAPI'};
  wordDetails(q,{...localDetail,...remoteDetail});
  if(!localDone)announce('status','Kanji found. Loading related JLPT words and example sentences…');
 }).catch(()=>{});

 const url=new URL(location.href);url.searchParams.set('q',q);history.replaceState(null,'',url.pathname+url.search);
 $('results').hidden=false;
 $('results').replaceChildren(append(document.createDocumentFragment(),'p','⏳ Checking JLPT book entries…'));
 show('wordExamples',false);show('wordRelated',false);show('wordDetail',false);
 announce('status','Searching real Japanese source data…');
 try{
  const items=await loadStudy();if(seq!==state.seq)return;
  const normalized=q.toLowerCase(),type=$('dictType')?.value||'all';
  let hits=items.filter(r=>(type==='all'||type===r.type)&&matches(r,normalized));
  // Search non-Japanese languages by translating query into English, without linking away.
  if(!hits.length&&!looksJapanese(q)&&translator?.requestTranslation&&current()!=='en'){
   try{const english=String(await translator.requestTranslation(q,current(),'en')).toLowerCase();
    if(seq!==state.seq)return;
    if(english&&english!==normalized)hits=items.filter(r=>(type==='all'||type===r.type)&&matches(r,english));}
   catch{}
  }
  hits.sort((a,b)=>matchRank(a,normalized)-matchRank(b,normalized));
  const root=$('results');root.replaceChildren();
  root.hidden=!hits.length;
 if(hits.length)append(root,'h3','📚 JLPT book entries · '+hits.length);
  const cards=hits.slice(0,30);
  for(const row of cards){
   const item=row.value,box=append(root,'article',undefined,'dict-result');
   const heading=append(box,'div',undefined,'dict-result-heading');
   button(heading,japanese(item),()=>lookup(japanese(item)), 'dict-entry-word').lang='ja';
   speaker(heading,japanese(item));
   append(box,'p',row.type.toUpperCase()+' · '+row.levels.join(' · '),'dict-muted');
   if(item.reading)dl(box,'読み方',item.reading);
   if(row.type==='kanji'){
    dl(box,'音読み',arr(item.onyomi));dl(box,'訓読み',arr(item.kunyomi));
    dl(box,'部首',item.radical);dl(box,'画数',item.strokes);
   }
   if(item.formation)dl(box,'接続 / Formation',item.formation);
   if(definition(item))readText(box,definition(item),'en','Meaning / 意味',false);
   if(item.meaning_ne&&current()==='ne')readText(box,item.meaning_ne,'ne','नेपाली',false);
   button(box,'📖 Examples · Related words',()=>lookup(japanese(item),{
    meaning:definition(item),reading:item.reading,romaji:item.romaji,onn:arr(item.onyomi),kunn:arr(item.kunyomi),
    strokes:item.strokes,radical:item.radical,formation:item.formation,level:row.levels.join(', '),
    ne:item.meaning_ne,source:'NextStep '+row.levels.join('/')+' '+row.type,
   }));
  }
  if(hits.length>cards.length)caption(root,'Showing the first '+cards.length+' of '+hits.length+' matches.');
  // General dictionary search continues even when a phrase is not part of JLPT books.
  const exact=hits.find(r=>japanese(r.value)===q);
  let data=detail|| (exact?{meaning:definition(exact.value),read:exact.value.reading,
    romaji:exact.value.romaji,onn:arr(exact.value.onyomi),kunn:arr(exact.value.kunyomi),strokes:exact.value.strokes,
    radical:exact.value.radical,formation:exact.value.formation,
    level:exact.levels.join(' · '),source:'NextStep '+exact.levels.join('/'),ne:exact.value.meaning_ne}:null);
  if(seq!==state.seq)return;
  localDetail=data;
  const hasLocal=Boolean(data||remoteDetail);
  if(hasLocal||isSingle(q))wordDetails(q,{...data,...remoteDetail,meaning:remoteDetail?.meaning||data?.meaning,
    read:data?.read||data?.reading,source:data?.source||remoteDetail?.source});
  else show('wordDetail',false);
  localDone=true;
  const samples=looksJapanese(q)?sourceExamples(q):[];
  if(looksJapanese(q)||hasLocal){
   drawExamples(q,samples,{online:looksJapanese(q)});
   renderRelated(q,relatedFromStudy(q),{online:true});
  }else{
   show('wordExamples',false);show('wordRelated',false);
  }
  announce('status',hits.length?'JLPT books: '+hits.length+' records found. General translation above is also available.':
    'General dictionary lookup is separate from the JLPT books.');
  if(looksJapanese(q)||/^[a-z]+$/i.test(q))jotobaWordSearch(q,seq).catch(()=>{});
  if(hasLocal||isSingle(q))$('wordDetail').scrollIntoView({behavior:'smooth',block:'start'});
 }catch{
  if(seq===state.seq)announce('status','Source data unavailable. Check internet and try again; no invented entries will be displayed.');
 }
}
$('searchForm').addEventListener('submit',e=>{e.preventDefault();lookup($('query').value);});
$('results').addEventListener('click',event=>{
 const example=event.target.closest('[data-dict-example]');
 if(example){$('dictType').value='all';lookup(example.dataset.dictExample);}
});
$('clearSearch').onclick=()=>{++state.seq;window.NextStepGeneralDictionary?.clear();$('query').value='';$('results').hidden=false;$('results').replaceChildren(append(document.createDocumentFragment(),'p','Search a word or phrase.'));['wordDetail','wordExamples','wordRelated'].forEach(id=>show(id,false));state.query='';announce('status','Search cleared.');};
$('dictSpeak').onclick=()=>{
 const q=$('query').value.trim();
 if(!q||!('speechSynthesis' in window))return;
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(q);
 const code=window.NextStepGeneralDictionary?.sourceLanguage(q,$('dictSourceLang')?.value||'auto')||'ja';
 u.lang=code==='en'?'en-US':code==='ne'?'ne-NP':code==='hi'?'hi-IN':code==='ja'?'ja-JP':code;
 u.rate=.88;speechSynthesis.speak(u);
};
$('dictSourceLang')?.addEventListener('change',()=>{if(state.query)lookup(state.query);});
select.addEventListener('change',()=>{
 langs?.set?.(current());
 if(state.query)lookup(state.query);
 if(state.places.length)renderPlaces(state.places);
});
window.addEventListener(langs?.event||'nextstep-meaning-language',()=>{
 if(langs?.get&&select.value!==langs.get('ne')){
  select.value=langs.get('ne');if(state.query)lookup(state.query);
  if(state.places.length)renderPlaces(state.places);
 }
});
/* Every locally available Kanji remains discoverable even if the recognizer
 * returns no useful candidates. No synthetic Kanji or guessed meanings.
 * The catalog only includes verified Kanji in the original JLPT collections. */
const catalogState={rows:[],shown:0,enabled:false};
function catalogRows(){
 const byChar=new Map();
 for(const row of state.all){
  if(row.type!=='kanji')continue;
  const character=japanese(row.value);
  if(!isSingle(character))continue;
  const old=byChar.get(character);
  if(old){
   for(const level of row.levels)if(!old.levels.includes(level))old.levels.push(level);
  }else byChar.set(character,{character,value:row.value,levels:[...row.levels]});
 }
 return [...byChar.values()];
}
function fillCatalogFilters(){
 const strokes=$('catalogStrokes'),radical=$('catalogRadical');
 const oldStrokes=strokes.value,oldRadical=radical.value;
 const strokeSet=new Set(),radicalSet=new Set();
 for(const item of catalogState.rows){
  const count=Number(item.value.strokes);
  if(Number.isInteger(count)&&count>0)strokeSet.add(count);
  const radicalValue=String(item.value.radical||'').trim();
  if(radicalValue)radicalSet.add(radicalValue);
 }
 strokes.replaceChildren(new Option('All stroke counts','all'),
  ...[...strokeSet].sort((a,b)=>a-b).map(x=>new Option(x+' strokes',String(x))));
 radical.replaceChildren(new Option('All radicals','all'),
  ...[...radicalSet].sort((a,b)=>a.localeCompare(b,'ja'))
   .map(x=>new Option(x,x)));
 if([...strokes.options].some(x=>x.value===oldStrokes))strokes.value=oldStrokes;
 if([...radical.options].some(x=>x.value===oldRadical))radical.value=oldRadical;
}
function filterCatalog(){
 const level=$('catalogLevel').value,count=$('catalogStrokes').value,rad=$('catalogRadical').value;
 return catalogState.rows.filter(item=>
  (level==='all'||item.levels.includes(level))&&
  (count==='all'||Number(item.value.strokes)===Number(count))&&
  (rad==='all'||String(item.value.radical||'')===rad));
}
function paintCatalog(reset=true){
 if(!catalogState.enabled)return;
 if(reset)catalogState.shown=0;
 const matching=filterCatalog(),root=$('kanjiCatalog');
 if(reset)root.replaceChildren();
 const end=Math.min(matching.length,catalogState.shown+72);
 for(let i=catalogState.shown;i<end;i++){
  const item=matching[i],k=item.character;
  const b=button(root,k,()=>{$('dictType').value='all';lookup(k);},'dict-candidate');
  b.lang='ja';b.title='Look up '+k+' ('+item.levels.join('/')+
    ', '+(item.value.strokes||'?')+' strokes)';
  b.setAttribute('aria-label',b.title);
 }
 catalogState.shown=end;
 const rest=matching.length-end;
 show('moreCatalog',rest>0);
 $('moreCatalog').textContent='Show more Kanji ('+rest+' remaining)';
 announce('catalogStatus',matching.length+' original N5–N1 Kanji available for these filters; '+end+' shown. Select any character to read its real words and examples.');
}
$('browseKanji').addEventListener('click',async()=>{
 announce('catalogStatus','Loading the existing Kanji books from N5 to N1…');
 try{
  await loadStudy();catalogState.rows=catalogRows();catalogState.enabled=true;
  fillCatalogFilters();paintCatalog();
 }catch{announce('catalogStatus','Kanji books could not load. Check your connection.');}
});
for(const id of ['catalogLevel','catalogStrokes','catalogRadical'])
 $(id).addEventListener('change',()=>paintCatalog());
$('resetCatalog').addEventListener('click',()=>{
 $('catalogLevel').value='all';$('catalogStrokes').value='all';
 $('catalogRadical').value='all';paintCatalog();
});
$('moreCatalog').addEventListener('click',()=>paintCatalog(false));

/* Handwriting: candidate ranking is an approximation, not a promise that any shape
 * or every kanji can be recognized. Always allow choosing or manually typing. */
const canvas=$('kanjiCanvas'),ctx=canvas.getContext('2d');
let recognitionDelay=null;
function scheduleRecognition(){
 clearTimeout(recognitionDelay);
 recognitionDelay=setTimeout(()=>{
  if(!state.strokes.length||state.drawing)return;
  try{worker();if(state.ready)findDrawing();else announce('drawStatus','Preparing handwriting suggestions…');}
  catch(e){announce('drawStatus','Automatic recognition unavailable; type the Kanji or browse the list.');}
 },850);
}
const canvasPoint=e=>{const r=canvas.getBoundingClientRect();return [
 Math.max(0,Math.min(330,(e.clientX-r.left)*330/r.width)),
 Math.max(0,Math.min(330,(e.clientY-r.top)*330/r.height))];};
function paint(){
 ctx.clearRect(0,0,330,330);
 ctx.fillStyle='#fffefa';ctx.fillRect(0,0,330,330);
 ctx.beginPath();ctx.lineWidth=1;ctx.setLineDash([6,7]);ctx.strokeStyle='#d1deea';
 ctx.moveTo(165,0);ctx.lineTo(165,330);ctx.moveTo(0,165);ctx.lineTo(330,165);ctx.stroke();
 ctx.setLineDash([]);ctx.lineWidth=8;ctx.strokeStyle='#1e334d';ctx.lineCap='round';ctx.lineJoin='round';
 for(const stroke of [...state.strokes,...(state.activeStroke.length?[state.activeStroke]:[])]){
  ctx.beginPath();stroke.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
 }
}
canvas.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse'&&e.button!==0)return;e.preventDefault();state.drawing=true;
 state.activeStroke=[canvasPoint(e)];canvas.setPointerCapture(e.pointerId);paint();
});
canvas.addEventListener('pointermove',e=>{
 if(!state.drawing)return;e.preventDefault();
 const p=canvasPoint(e),last=state.activeStroke.at(-1);
 if(Math.hypot(p[0]-last[0],p[1]-last[1])<1.8)return;
 state.activeStroke.push(p);paint();
});
function finish(){
 if(!state.drawing)return;state.drawing=false;
 if(state.activeStroke.length===1)state.activeStroke.push([state.activeStroke[0][0]+.5,state.activeStroke[0][1]+.5]);
 state.strokes.push(state.activeStroke);state.activeStroke=[];paint();scheduleRecognition();
}
canvas.addEventListener('pointerup',finish);canvas.addEventListener('pointercancel',finish);
$('undoStroke').onclick=()=>{clearTimeout(recognitionDelay);state.strokes.pop();paint();if(state.strokes.length)scheduleRecognition();else{$('candidates').replaceChildren();show('moreCandidates',false);announce('drawStatus','Draw a Kanji to see suggestions.');}};
$('clearCanvas').onclick=()=>{clearTimeout(recognitionDelay);state.strokes=[];state.activeStroke=[];state.candidateMatches=[];paint();
 $('candidates').replaceChildren();show('moreCandidates',false);announce('drawStatus','Canvas cleared. Draw one Japanese character.');};
paint();
function drawCandidates(){
 const root=$('candidates');root.replaceChildren();
 const all=state.candidateMatches;
 for(const c of all.slice(0,state.candidateLimit)){
  button(root,c,()=>{$('dictType').value='all';lookup(c);},'dict-candidate');
 }
 show('moreCandidates',all.length>state.candidateLimit);
 $('moreCandidates').textContent='Show more possible Kanji ('+(all.length-state.candidateLimit)+' remaining)';
 announce('drawStatus',all.length?all.length+' ranked possible characters; tap the correct Kanji. Shape recognition may be wrong.':
  'No confident candidates available. Try another stroke shape or use Japanese handwriting keyboard.');
}
function worker(){
 if(state.worker)return;
 if(!('Worker' in window))throw Error('Handwriting engine unsupported on this browser');
 state.worker=new Worker('./recognizer.worker.js?v=20261129-v4');
 state.worker.onmessage=e=>{
  const data=e.data||{};
  if(data.type==='ready'){state.ready=true;findDrawing();}
  if(data.type==='matches'){
   state.candidateMatches=uniq(arr(data.matches).map(x=>String(x?.hanzi||x?.character||''))
    .filter(s=>isSingle(s)));state.candidateLimit=20;drawCandidates();
  }
  if(data.type==='error')announce('drawStatus','Handwriting model unavailable: '+String(data.message||'unknown')+'. You can type the Kanji into Search.');
 };
 state.worker.onerror=()=>announce('drawStatus','Handwriting engine unavailable. Try typing or using device Kanji handwriting input.');
 state.worker.postMessage({type:'init'});
}
function findDrawing(){
 if(!state.ready)return;
 const strokes=state.strokes.map(s=>s.map(([x,y])=>[Math.round(x*255/330),Math.round(y*255/330)]));
 if(!strokes.length)return;
 announce('drawStatus','Comparing strokes with open-source character shapes…');
 state.worker.postMessage({type:'lookup',strokes,limit:60});
}
$('recognize').onclick=()=>{
 clearTimeout(recognitionDelay);
 if(!state.strokes.length){announce('drawStatus','Please draw a Kanji before searching.');return;}
 try{worker();if(state.ready)findDrawing();else announce('drawStatus','Loading handwriting model…');}
 catch(e){announce('drawStatus',String(e.message));}
};
$('moreCandidates').onclick=()=>{state.candidateLimit+=20;drawCandidates();};
/* Real places only. Wikidata entity search is just candidate discovery;
 * a place is shown only if verified Japanese country claim and coordinates exist,
 * or its location parents are verifiably in Japan. Irrelevant names are excluded. */
const WIKI='https://www.wikidata.org/w/api.php';
function wikiURL(params){const u=new URL(WIKI);u.search=new URLSearchParams({format:'json',origin:'*',...params}).toString();return u.href;}
function claimIds(entity,prop){
 return arr(entity?.claims?.[prop]).map(c=>c?.mainsnak?.datavalue?.value?.id).filter(Boolean);
}
function point(entity){
 const x=arr(entity?.claims?.P625)[0]?.mainsnak?.datavalue?.value;
 const lat=Number(x?.latitude),lon=Number(x?.longitude);
 return Number.isFinite(lat)&&Number.isFinite(lon)&&lat>=PLACE_LIMITS.minLat&&lat<=PLACE_LIMITS.maxLat&&lon>=PLACE_LIMITS.minLon&&lon<=PLACE_LIMITS.maxLon?{lat,lon}:null;
}
async function verifyCountry(entities,id,depth=0,seen=new Set()){
 const obj=entities[id];if(!obj||seen.has(id)||depth>3)return false;
 seen.add(id);
 if(claimIds(obj,'P17').includes('Q17')||id==='Q17')return true;
 // Unambiguous direct Japan parent; other ancestry requires rechecking records.
 for(const parent of claimIds(obj,'P131').slice(0,5)){
  if(parent==='Q17')return true;
  if(await verifyCountry(entities,parent,depth+1,new Set(seen)))return true;
 }
 return false;
}
async function enrichWikidata(ids){
 const map={};
 let frontier=uniq(ids);
 for(let depth=0;depth<4&&frontier.length;depth++){
  const newIds=frontier.filter(id=>/^Q[1-9]\d*$/.test(id)&&!map[id]).slice(0,50);
  if(!newIds.length)break;
  const result=await api(wikiURL({action:'wbgetentities',ids:newIds.join('|'),
   props:'labels|descriptions|claims|aliases',languages:'ja|en|ne|hi|si'}),14000);
  Object.assign(map,result.entities||{});
  frontier=uniq(newIds.flatMap(id=>claimIds(map[id],'P131'))).filter(id=>!map[id]);
 }
 return map;
}
function placeName(obj,search){
 const lang=current(),langsToTry=[lang==='ja'?'ja':'en','ja','en'];
 return langsToTry.map(l=>obj.labels?.[l]?.value).find(Boolean)||search?.label||'Unknown place';
}
function placeDescription(obj,search){return obj.descriptions?.en?.value||search?.description||'No verified description provided.';}
function renderPlaces(places){
 const root=$('places');root.replaceChildren();
 append(root,'h3','Results for: '+(state.placeQuery||'Japanese location')+' · '+places.length+' verified location(s)');
 const detail=$('placeDetail');detail.replaceChildren();show('placeDetail',false);show('placeMap',false);
 for(const p of places){
  const box=append(root,'article',undefined,'dict-result');
  append(box,'h3',placeName(p.item,p.search));
  const original=placeName(p.item,{label:p.search.label});
  if(p.item.labels?.ja?.value)caption(box,'日本語: '+p.item.labels.ja.value);
  caption(box,placeDescription(p.item,p.search));
  dl(box,'Latitude',p.coord.lat.toFixed(5));dl(box,'Longitude',p.coord.lon.toFixed(5));
  button(box,'🗾 Open full details & map here',()=>openPlace(p),'dict-place-open');
 }
 if(!places.length)caption(root,'No coordinate-verified places located in Japan for this name. Try a more specific Japanese place name.');
}
function openPlace(p){
 const host=$('placeDetail');host.replaceChildren();show('placeDetail');
 append(host,'h3','🗾 '+placeName(p.item,p.search));
 const ja=p.item.labels?.ja?.value||'',en=p.item.labels?.en?.value||'';
 if(ja)dl(host,'日本語',ja);if(en)dl(host,'English',en);
 if(p.kind)dl(host,'Place type',p.kind);
 if(p.address)dl(host,'Full Japanese address',p.address);
 dl(host,'Latitude',p.coord.lat.toFixed(6));dl(host,'Longitude',p.coord.lon.toFixed(6));
 readText(host,placeDescription(p.item,p.search),'en','Place description',true);
 append(host,'p','This Japanese place has source-backed coordinates. The map stays inside NextStep; touching the map cannot open another website.','dict-muted');
 const map=$('placeMap');map.replaceChildren();show('placeMap');
 const {lat,lon}=p.coord;
 let span=.025;
 const frame=node('iframe');
 frame.title='Map of '+placeName(p.item,p.search)+' in Japan';
 frame.loading='lazy';frame.referrerPolicy='no-referrer';
 frame.tabIndex=-1;
 // Do not permit map navigation to external pages or parent window.
 frame.setAttribute('sandbox','allow-scripts allow-same-origin');
 frame.setAttribute('aria-label','Noninteractive OpenStreetMap view; use the NextStep zoom controls');
 const controls=append(map,'div',undefined,'dict-map-controls');
 function updateMap(){
  const bbox=[lon-span,lat-span,lon+span,lat+span].join(',');
  const u=new URL('https://www.openstreetmap.org/export/embed.html');
  u.search=new URLSearchParams({bbox,layer:'mapnik',marker:lat+','+lon}).toString();
  frame.src=u.href;
 }
 button(controls,'＋ Zoom in',()=>{span=Math.max(.002,span/2);updateMap()});
 button(controls,'− Zoom out',()=>{span=Math.min(.5,span*2);updateMap()});
 button(controls,'⌖ Center',()=>{span=.025;updateMap()});
 map.append(frame);
 append(map,'small','Map data © OpenStreetMap contributors (ODbL). In-app view; no outbound result links.','dict-muted');
 updateMap();
 host.scrollIntoView({behavior:'smooth',block:'start'});
}
/* Rate-limited and user-triggered Japan-only OSM provider as fallback for
 * specific stations, towns, temples and small landmarks missing from Wikidata.
 * No autocomplete, bulk scraping or repeated background queries. */
async function searchJapanesePlacesOSM(q){
 const u=new URL('https://nominatim.openstreetmap.org/search');
 u.search=new URLSearchParams({
  q:String(q).slice(0,70),format:'jsonv2',countrycodes:'jp',
  addressdetails:'1',namedetails:'1',limit:'8',
  'accept-language':current()+',ja,en'
 }).toString();
 const rows=await api(u.href,14000);
 const places=[];
 for(const x of arr(rows)){
  if(String(x?.address?.country_code||'').toLowerCase()!=='jp')continue;
  const lat=Number(x.lat),lon=Number(x.lon);
  if(!Number.isFinite(lat)||!Number.isFinite(lon)||
     lat<PLACE_LIMITS.minLat||lat>PLACE_LIMITS.maxLat||
     lon<PLACE_LIMITS.minLon||lon>PLACE_LIMITS.maxLon)continue;
  const name=String(x.name||x.display_name||q).slice(0,250);
  const japanese=String(x.namedetails?.['name:ja']||x.namedetails?.name||name).slice(0,200);
  const address=String(x.display_name||name).slice(0,500);
  const kind=[x.category||x.class,x.type].filter(Boolean).join(' / ');
  const item={labels:{ja:{value:japanese},en:{value:name}},
    descriptions:{en:{value:address}}};
  places.push({id:'osm-'+x.osm_type+'-'+x.osm_id,item,coord:{lat,lon},
    kind,address,search:{label:name},provider:'OpenStreetMap Nominatim'});
 }
 return places;
}
$('placeForm').addEventListener('submit',async e=>{
 e.preventDefault();
 const q=$('placeQuery').value.trim().slice(0,70);
 if(!q)return;state.placeQuery=q;const turn=++state.placeSeq;
 announce('placeStatus','Finding actual Japanese locations and checking country/coordinates…');
 state.places=[];$('places').replaceChildren();show('placeDetail',false);show('placeMap',false);
 try{
  const preferred=current().replace('-CN','');
  const codes=uniq([preferred,looksJapanese(q)?'ja':'en','ja','en']).slice(0,4);
  const results=await Promise.allSettled(codes.map(language=>api(wikiURL({
   action:'wbsearchentities',type:'item',search:q,language,uselang:language,limit:'20'
  }),12000)));
  if(turn!==state.placeSeq)return;
  // If the user searched in a non-English language, try a best-effort English
  // discovery query inside this app, never a redirect to another dictionary.
  if(!results.some(x=>x.status==='fulfilled'&&arr(x.value.search).length)&&
     !looksJapanese(q)&&translator?.requestTranslation&&current()!=='en'){
    try{
      const english=await translator.requestTranslation(q,current(),'en');
      if(turn===state.placeSeq&&english&&english.toLowerCase()!==q.toLowerCase()){
        results.push({status:'fulfilled',value:await api(wikiURL({
          action:'wbsearchentities',type:'item',search:String(english).slice(0,70),
          language:'en',uselang:'en',limit:'20'}),12000)});
      }
    }catch{}
  }
  const candidates=uniq(results.flatMap(x=>x.status==='fulfilled'?arr(x.value.search):[])
   .map(x=>x.id)).slice(0,35);
  const searches=new Map(results.flatMap(x=>x.status==='fulfilled'?arr(x.value.search):[])
   .filter(x=>x?.id).map(x=>[x.id,x]));
  let found=[];
  if(candidates.length){
   const entities=await enrichWikidata(candidates);
   if(turn!==state.placeSeq)return;
   for(const id of candidates){
    const item=entities[id],coord=point(item);
    if(!coord||!await verifyCountry(entities,id))continue;
    const normalizedText=s=>String(s||'').toLowerCase()
      .normalize('NFKC').replace(/[\s‐‑–—-]+/g,'');
    const expected=normalizedText(q);
    const searchResult=searches.get(id)||{};
    const possible=[
      searchResult.label,searchResult.match?.text,
      item.labels?.en?.value,item.labels?.ja?.value,
      ...arr(item.aliases?.en).map(x=>x.value),
      ...arr(item.aliases?.ja).map(x=>x.value)
    ];
    if(!possible.some(name=>normalizedText(name).includes(expected)))continue;
    found.push({id,item,coord,search:searchResult});
   }
  }
  if(!found.length && turn===state.placeSeq){
    try{
      found=await searchJapanesePlacesOSM(q);
      // If search is in another language, use its original local name first.
      // Search again only upon a new user action to respect OSM rate limits.
    }catch{ /* Preserve the empty result and its clear status. */ }
  }
  if(turn!==state.placeSeq)return;
  const query=q.toLowerCase();
  found.sort((a,b)=>{
   const score=p=>[p.search.label,p.item.labels?.en?.value,p.item.labels?.ja?.value]
    .some(s=>String(s||'').toLowerCase()===query)?0:1;
   return score(a)-score(b);
  });
  state.places=found.slice(0,12);
  renderPlaces(state.places);
  announce('placeStatus',state.places.length+
    ' Japan location result(s), checked against verified Japan country and coordinates. No unrelated outside-Japan results or outbound links.');
 }catch(e){
  if(turn!==state.placeSeq)return;
  announce('placeStatus','Place provider unavailable. Please try again online or enter a more specific Japanese location.');
 }
});
const param=new URLSearchParams(location.search).get('q');
if(param)lookup(param.slice(0,80));
})();
