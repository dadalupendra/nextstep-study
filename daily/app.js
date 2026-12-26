/* NextStep Daily 3D cards — no demo content, no quiz duplicates. */
(()=>{'use strict';
// A missing helper should present a useful retry, not crash before the
// language chooser is populated or leave "Loading…" on screen forever.
if(!window.NextStepDailySource||!window.NextStepLanguages||!window.NextStepMeanings||!window.NextStepKanjiCompounds){
 window.NextStepDailyBoot?.failed('Some required JavaScript files are unavailable.');
 return;
}
const API=window.NextStepDailySource,COMPOUNDS=window.NextStepKanjiCompounds,LEVELS=API.LEVELS;
const languages=window.NextStepLanguages, NAMES=languages.names, mark=window.NextStepMeanings.mark;
const $=id=>document.getElementById(id),getName=x=>{try{return new Intl.DisplayNames(['en'],{type:'language'}).of(x)||x}catch{return x}};
const WORD_CLASS={'n':'Noun / 名詞','n-adv':'Adverbial noun','n-pr':'Proper noun','n-t':'Temporal noun','pron':'Pronoun / 代名詞','adv':'Adverb / 副詞','adj-i':'I-adjective / イ形容詞','adj-na':'Na-adjective / ナ形容詞','v1':'Ichidan verb / 一段動詞','vs':'Suru verb','v5u':'Godan verb','v5r':'Godan verb','v5k':'Godan verb','v5s':'Godan verb','v5m':'Godan verb','v5t':'Godan verb','v5g':'Godan verb','vi':'Intransitive verb','vt':'Transitive verb','prt':'Particle / 助詞','conj':'Conjunction / 接続詞','int':'Interjection / 感動詞','exp':'Expression / 表現','ctr':'Counter / 助数詞','num':'Number','suf':'Suffix','pref':'Prefix'};
const safeStorage={read(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}},write(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const sharedKey='nextstep-unified-prefs',savedPrefs=safeStorage.read(sharedKey)||{};
const url=new URL(location.href);
let level=LEVELS.includes(url.searchParams.get('level'))?url.searchParams.get('level'):(LEVELS.includes(savedPrefs.level)?savedPrefs.level:'N2');
let language=languages.get();
// Daily starts in the requested readable light style. The optional Daily-only
// theme is independent of the user's other book reader appearance preference.
let dark=safeStorage.read('nextstep-daily-dark-v1')===true,furigana=savedPrefs.furi!==false,filter='all',day=API.tokyoDay(),loaded=null,cards=[],progress={},current=null,detailSerial=0;
const text=(tag,str,cls)=>{const n=document.createElement(tag);if(cls)n.className=cls;n.textContent=str??'';return n};
const brief=item=>API.getGloss(item);
const reading=(item,type)=>type==='kanji'?[...(item.onyomi||[]),...(item.kunyomi||[])].join(' · '):item.reading||'';
const entryName=card=>card.type==='kanji'?card.item.character:card.item.word;
const marker=card=>card.id;
function progressKey(){return 'nextstep-3d-daily-v1-'+level+'-'+day}
function readProgress(){progress=safeStorage.read(progressKey())||{}}
function persist(){safeStorage.write(progressKey(),progress)}
function savePrefs(){safeStorage.write(sharedKey,{...savedPrefs,lang:language,level,furi:furigana})}
function applyPrefs(){
 document.body.classList.toggle('dark',dark);
 $('theme').textContent=dark?'Light mode':'Dark mode';
 $('furigana').textContent=furigana?'ON':'OFF';
 $('furigana').setAttribute('aria-pressed',String(furigana));
 $('lang').value=language;$('level').value=level;$('filter').value=filter;
}
function element(tag,cls){const x=document.createElement(tag);if(cls)x.className=cls;return x}
function appendRow(container,label,value,isMeaning=false){
 if(value===null||value===undefined||value===''||(Array.isArray(value)&&!value.length))return;
 const wrap=element('div','detail-group');const field=text('span',Array.isArray(value)?value.join(' · '):String(value));wrap.append(text('strong',label),isMeaning?mark(field):field);container.append(wrap)
}
function formatWordClass(value){
 const parts=Array.isArray(value)?value:String(value||'').split(',');
 return parts.map(x=>{const key=String(x).trim();return WORD_CLASS[key]||key}).filter(Boolean).join(', ')
}
function kanjiRelated(card){
 const related=COMPOUNDS.fromCurrent(card.item.character,level,loaded);
 return related
}
function showFurigana(node,item){
 // Source furigana uses {漢字|かんじ}; untrusted HTML is never inserted.
 const original=String(item.furigana||item.ja||'');
 if(!furigana||!item.furigana){node.textContent=item.ja||'';return}
 const re=/\{([^{}|]+)\|([^{}|]+)\}/g;let previous=0,match;
 while((match=re.exec(original))){
  node.append(document.createTextNode(original.slice(previous,match.index)));
  const ruby=document.createElement('ruby');ruby.textContent=match[1];ruby.append(text('rt',match[2]));node.append(ruby);previous=match.index+match[0].length;
 }
 node.append(document.createTextNode(original.slice(previous)))
}
function flipCard(card){
 const wrap=element('article','flipcard'+(progress[marker(card)]?' learned-card':''));
 wrap.dataset.card=marker(card);
 const flip=element('button','flip-button');flip.type='button';flip.setAttribute('aria-label','Flip '+entryName(card)+' study card');
 flip.setAttribute('aria-pressed','false');
 const inner=element('div','flip-inner');
 const front=element('div','face front '+card.type);
 // A learner should see the reading and meaning without flipping first.
 const readingText=reading(card.item,card.type);
 const compactReading=readingText.length>56?readingText.slice(0,53)+'…':readingText;
 const gloss=brief(card.item);
 const meaningNode=mark(text('small',gloss,'ns-card-meaning'));
 front.append(
  text('small',(card.type==='kanji'?'KANJI':'VOCAB')+' · '+level),
  text('div',entryName(card),'word'),
  text('div',compactReading||'—','ns-card-reading'),
  meaningNode
 );
 const back=element('div','face back');back.append(text('small','読み方 · Reading'),text('div',reading(card.item,card.type),'meaning'),mark(text('small',brief(card.item))));
 inner.append(front,back);flip.append(inner);
 const flipNow=()=>{wrap.classList.toggle('flipped');flip.setAttribute('aria-pressed',String(wrap.classList.contains('flipped')))};
 flip.onclick=()=>{if(card.type==='kanji')openDetails(card);else flipNow()};
 const actions=element('div','card-actions');const open=element('button','details');open.textContent=card.type==='kanji'?'सम्बन्धित शब्द':'विवरण';open.onclick=()=>openDetails(card);
 if(card.type==='kanji'){const turn=element('button','card-turn');turn.type='button';turn.textContent='पल्टाउनुहोस्';turn.setAttribute('aria-label','Flip '+entryName(card)+' kanji card');turn.onclick=flipNow;actions.append(turn)}
 const learn=element('button','learned'+(progress[marker(card)]?' active':''));learn.textContent=progress[marker(card)]?'✓ सिकेँ':'+ सिक्ने';
 learn.setAttribute('aria-pressed',String(!!progress[marker(card)]));
 learn.onclick=()=>{if(progress[marker(card)])delete progress[marker(card)];else progress[marker(card)]=true;persist();render();};
 actions.append(open,learn);wrap.append(flip,actions);return wrap
}
function streak(){
 let days=0;const d=new Date(day+'T00:00:00Z');
 for(let i=0;i<365;i++){
  const k='nextstep-3d-daily-v1-'+level+'-'+d.toISOString().slice(0,10);
  const record=safeStorage.read(k)||{};
  if(Object.keys(record).length>=20)days++;else if(i>0||Object.keys(progress).length<20)break;
  d.setUTCDate(d.getUTCDate()-1)
 }
 return days
}
function render(){
 if(!loaded)return;
 const total=cards.length,learned=cards.filter(x=>progress[marker(x)]).length;
 $('day').textContent=day+' · Tokyo';
 $('count').textContent=total+' आजका कार्ड';
 $('learned').textContent=learned+'/'+total+' सिकेको';
 $('streak').textContent=streak()+' दिन लगातार';
 for(const type of ['kanji','vocab']){
  const container=$(type+'Cards');container.replaceChildren();
  const subset=cards.filter(x=>x.type===type&&(filter==='all'||filter===type||filter==='pending'&&!progress[marker(x)]));
  subset.forEach(x=>container.append(flipCard(x)));
  if(!subset.length)container.append(text('p',filter==='pending'?'All '+type+' cards learned today!':'No cards match this filter.','placeholder'));
  $(type+'Section').hidden=(filter!=='all'&&filter!=='pending'&&filter!==type);
 }
}
function detailEnglish(card,related){
 const item=card.item,parts=[
  'Japanese '+(card.type==='kanji'?'Kanji':'Vocabulary')+': '+entryName(card),
  'Reading: '+(reading(item,card.type)||'Not provided'),
  'Definition: '+brief(item)
 ];
 if(card.type==='kanji'){
  if(item.onyomi?.length)parts.push('On-yomi (Chinese-derived reading): '+item.onyomi.join(', '));
  if(item.kunyomi?.length)parts.push('Kun-yomi (Japanese reading): '+item.kunyomi.join(', '));
  if(item.radical)parts.push('Radical: '+item.radical);
  if(item.strokes)parts.push('Stroke count: '+item.strokes);
  if(item.words?.length)parts.push('Other associated kanji compounds: '+item.words.slice(0,10).join(', '));
  if(related.length)parts.push('Related real vocabulary with this Kanji: '+related.slice(0,6).map(w=>w.word+' ('+w.reading+') — '+brief(w)).join('; '))
 }else{
  const pos=formatWordClass(item.pos||item.part_of_speech);if(pos)parts.push('Part of speech: '+pos);
  if(item.romaji)parts.push('Romaji: '+item.romaji);
 }
 for(const [i,ex] of API.validExamples(item).slice(0,3).entries()){
  if(ex.en)parts.push('Example '+(i+1)+' meaning: '+ex.en);
  parts.push('Japanese example '+(i+1)+': '+ex.ja);
 }
 return parts.join('\n')
}

function appendCompoundExplorer(card,root,serial){
 const title=text('h3','📚 Words containing 「'+card.item.character+'」 — all available JLPT levels');
 root.append(title);
 const status=text('p','Searching the existing N5–N1 vocabulary sources…','small');
 status.setAttribute('role','status');root.append(status);
 const list=element('div','compound-results');root.append(list);
 const more=element('button','action light compound-more');more.type='button';more.hidden=true;
 root.append(more);
 const show=(words,checked,missing)=>{
  if(serial!==detailSerial||!root.isConnected)return;
  let visible=24;
  const renderWords=()=>{
   list.replaceChildren();
   if(!words.length)list.append(text('p','No compound word is available in the checked source files. This is not a claim that the Kanji has no other Japanese compounds.','placeholder'));
   for(const word of words.slice(0,visible)){
    const row=element('article','compound-entry');
    const head=element('div','compound-head');
    const name=text('strong',word.word,'compound-word');
    const kana=text('span',word.reading||'Reading unavailable','compound-reading');
    const badge=text('span',(word.levels||[]).join(' · '),'compound-levels');
    head.append(name,kana,badge);row.append(head);
    if(API.getGloss(word))row.append(mark(text('p',API.getGloss(word),'compound-meaning')));
    const exampleList=API.validExamples(word).slice(0,2);
    if(exampleList.length){
      const box=element('div','compound-examples');
      for(const example of exampleList){
        const line=element('div','compound-example');
        const jp=text('p','');jp.lang='ja';showFurigana(jp,example);line.append(jp);
        if(example.en)line.append(mark(text('p',example.en,'small'),{ja:example.ja}));
        box.append(line);
      }
      row.append(box);
    }else row.append(text('p','No verified complete example sentence in this source.','small'));
    const action=element('button','action indigo compound-translate');action.type='button';
    action.textContent='📖 Full details + '+(NAMES[language]||getName(language));
    action.setAttribute('aria-label','Open full details and translate '+word.word);
    action.onclick=()=>openDetails({type:'vocab',level,item:word,id:level+'-vocab-'+word.word+'|'+word.reading});
    row.append(action);list.append(row);
   }
   more.hidden=visible>=words.length;
   if(!more.hidden)more.textContent='Show more words ('+visible+'/'+words.length+') →';
  };
  more.onclick=()=>{visible=Math.min(words.length,visible+24);renderWords()};
  status.textContent='Found '+words.length+' unique source-backed words · '+checked.join(', ')+(missing.length?' · Could not load: '+missing.join(', '):'')+'.';
  renderWords();
  if(window.NextStepOfflineAI)window.NextStepOfflineAI.setRelated(words);
 };
 // Display the current level immediately, then expand to all available levels.
 show(COMPOUNDS.fromCurrent(card.item.character,level,loaded),[level],[]);
 COMPOUNDS.all(card.item.character,level,loaded).then(result=>{
  show(result.words,result.checked,result.unavailable);
 }).catch(error=>{
  if(serial===detailSerial&&status.isConnected)status.textContent='Could not load other levels: '+error.message+'. Current-level vocabulary remains available.';
 });
}

function openDetails(card){
 current=card;
 const serial=++detailSerial;
 const item=card.item,related=card.type==='kanji'?kanjiRelated(card):[];
 $('detailLabel').textContent=level+' · '+(card.type==='kanji'?'Kanji detail':'Vocabulary detail');
 const root=$('detailBody');root.replaceChildren();root.append(text('h2',entryName(card),'detail-main'));
 const grid=element('div','detail-grid');
 appendRow(grid,'読み方 / Reading',reading(item,card.type));
 appendRow(grid,'Meaning / 意味',brief(item),true);
 if(card.type==='vocab'){
  appendRow(grid,'Part of speech / 品詞',formatWordClass(item.pos||item.part_of_speech));
  appendRow(grid,'Romaji',item.romaji);
 }else{
  appendRow(grid,'音読み / On-yomi',item.onyomi);
  appendRow(grid,'訓読み / Kun-yomi',item.kunyomi);
  appendRow(grid,'部首 / Radical',item.radical);
  appendRow(grid,'画数 / Strokes',item.strokes);
  appendRow(grid,'Other compounds / 関連熟語',item.words);
 }
 root.append(grid);
 const examples=API.validExamples(item).slice(0,5);
 root.append(text('h3','📝 Full Japanese example sentences'));
 const exRoot=element('div','examples');
 if(!examples.length)exRoot.append(text('p','No verified full example sentence is supplied for this entry.','small'));
 examples.forEach((ex,i)=>{
  const block=element('div','detail-group');block.append(text('strong','Example '+(i+1)+' / 例文'));
  const japanese=text('p','');japanese.lang='ja';showFurigana(japanese,ex);block.append(japanese);
  if(ex.en)block.append(mark(text('p',ex.en),{ja:ex.ja}));exRoot.append(block)
 });root.append(exRoot);
 if(card.type==='kanji')appendCompoundExplorer(card,root,serial);
 root.append(text('p','Source-backed details only. Translation is generated automatically and may need correction.','small'));
 if(window.NextStepOfflineAI)window.NextStepOfflineAI.select(card,{level,language,related,progress});
 $('translate').textContent='🌍 Explain everything in '+(NAMES[language]||getName(language));
 $('translated').hidden=true;$('translated').textContent='';
 if(!$('detail').open)$('detail').showModal();
 // Offline AI starts with source-backed facts. Online translation is only on explicit request.
 if(language!=='en'&&!navigator.onLine){$('translated').hidden=false;$('translated').textContent='Offline mode: use the AI Teacher below for local explanations. The separate machine-translation service needs internet.'}
}
async function translateCurrent(){
 if(!current)return;
 const target=language,source=detailEnglish(current,current.type==='kanji'?kanjiRelated(current):[]);
 const out=$('translated'),button=$('translate');
 out.hidden=false;out.textContent='⏳ Translating meaning, grammar categories, examples and related words…';button.disabled=true;
 try{
  const translated=await window.NextStepTranslate.requestTranslation(source,'en',target);
  if(target===language)out.textContent=translated
 }catch(e){
  out.textContent='Translation unavailable: '+e.message+'. Original Japanese and English details remain visible. ';
  const a=text('a','🌐 Open Google Translate ↗','action');a.href='https://translate.google.com/?'+new URLSearchParams({sl:'en',tl:target,text:source.slice(0,4500),op:'translate'});
  a.target='_blank';a.rel='noopener noreferrer';out.append(a)
 }finally{button.disabled=false}
}
function speak(){
 if(!current||!('speechSynthesis'in window))return;
 speechSynthesis.cancel();const msg=new SpeechSynthesisUtterance(entryName(current));msg.lang='ja-JP';msg.rate=.8;
 const japanese=speechSynthesis.getVoices().find(x=>x.lang.toLowerCase().startsWith('ja'));if(japanese)msg.voice=japanese;
 speechSynthesis.speak(msg)
}
async function load(){
 $('ready').hidden=true;$('status').hidden=false;$('status').className='loader';$('status').textContent='Loading original '+level+' Kanji and vocabulary sources…';
 url.searchParams.set('level',level);history.replaceState(null,'',url.pathname+url.search);
 try{
  const selected=level;
  loaded=await API.load(selected);cards=API.dayCards(selected,day,loaded,10);readProgress();render();
  $('ready').hidden=false;$('status').hidden=true;
  // The 20 daily cards are intentionally a practice subset. Read the actual
  // sourced level totals, without inflating them to a fictional target.
  const counter=$('nsSourceCounts'),heading=$('nsCurrentLevel'),library=$('nsFullLevelLink');
  if(heading)heading.textContent=selected;
  if(library)library.href='../mobile-app/level.html?level='+encodeURIComponent(selected);
  if(counter){
   const base=loaded.kanji.length+' Kanji · '+loaded.vocab.length+' Vocabulary';
   counter.textContent=base+' · Grammar जाँचिँदै छ…';
   fetch('../'+selected+'/data/grammar.json',{cache:'force-cache'})
    .then(async res=>{if(!res.ok)throw Error('Source '+res.status);return res.json()})
    .then(rows=>{
     if(selected!==level||!counter.isConnected)return;
     counter.textContent=base+' · '+(Array.isArray(rows)?rows.length+' Grammar':'Grammar संख्या उपलब्ध छैन');
    }).catch(()=>{
     if(selected===level&&counter.isConnected)counter.textContent=base+' · Grammar संख्या उपलब्ध छैन';
    });
  }
  window.NextStepDailyBoot?.done();
  if(url.searchParams.get('ai')==='1'){
    const kanji=cards.find(item=>item.type==='kanji')||cards[0];
    if(kanji){
      openDetails(kanji);
      requestAnimationFrame(()=>document.getElementById('offlineAI')?.scrollIntoView({block:'nearest',behavior:'instant'}));
    }
    url.searchParams.delete('ai');
    history.replaceState(null,'',url.pathname+url.search);
  }
 }catch(e){
  window.NextStepDailyBoot?.done();
  loaded=null;$('status').className='placeholder';$('status').replaceChildren();
  $('status').append(text('strong','⚠ Study source unavailable'),text('p',e.message),text('p','No duplicate or demo entries were added. Check your connection and retry.'));
  const retry=text('button','↻ Retry','action');retry.onclick=load;$('status').append(retry)
 }
}

async function prepareOffline(){
 const button=$('saveOffline'),status=$('offlineStatus');
 if(!('caches'in window)){status.textContent='This browser does not support offline caching.';return}
 button.disabled=true;
 const base=new URL('./',location.href);
 const relative=[
  'index.html','style.css?v=5','clean-study.css?v=20261202-clean2','library.css?v=20261202-book1','library.js?v=20261202-book1','boot.js?v=1','data.js?v=5','app.js?v=20261202-clean2','compounds.js?v=4','offline-ai.js?v=1',
  '../mobile-app/shared-languages.js','../mobile-app/translate.js?v=2','../mobile-app/book-meanings.js',
  './packs/'+level+'.json?v=20261129-packs1'
 ];
 // Cache all possible level-specific entry URLs, but only the selected level's
 // large study data files. A device can download more levels when chosen.
 for(const lv of LEVELS)relative.push('?level='+lv);
 let success=0,failed=[];
 try{
  const store=await caches.open('nextstep-daily-offline-v1');
  for(const path of relative){
   const url=new URL(path,base);
   try{
    const response=await fetch(url,{cache:'no-cache'});
    if(!response.ok)throw Error('HTTP '+response.status);
    await store.put(url,response.clone());success++;
   }catch(error){failed.push(path)}
   status.textContent='Saving offline files: '+success+'/'+relative.length+'…';
  }
  const essential=['index.html','style.css?v=5','clean-study.css?v=20261202-clean2','library.css?v=20261202-book1','library.js?v=20261202-book1','boot.js?v=1','data.js?v=5','app.js?v=20261202-clean2','compounds.js?v=4','offline-ai.js?v=1','../mobile-app/shared-languages.js','../mobile-app/book-meanings.js','./packs/'+level+'.json?v=20261129-packs1'];
  const done=essential.every(path=>!failed.includes(path));
  status.textContent=done?'✅ '+level+' offline pack saved ('+success+' files). Open this page once while online; use it offline after caching.':
   '⚠ Some required files were not cached ('+failed.join(', ')+'). Please retry with internet.';
 }catch(error){status.textContent='Offline cache unavailable: '+error.message}
 finally{button.disabled=false}
}

function init(){
 languages.fill($('lang'),language);
 applyPrefs();
 $('level').onchange=e=>{level=e.target.value;savePrefs();load()};
 $('lang').onchange=e=>languages.set(e.target.value);
 window.addEventListener(languages.event,e=>{language=e.detail;$('lang').value=language;if(window.NextStepOfflineAI)window.NextStepOfflineAI.setLanguage(language);$('translated').hidden=true;
   if(current)$('translate').textContent='🌍 Explain everything in '+NAMES[language]});
 $('filter').onchange=e=>{filter=e.target.value;render()};
 $('theme').onclick=()=>{dark=!dark;safeStorage.write('nextstep-daily-dark-v1',dark);applyPrefs()};
 $('furigana').onclick=()=>{furigana=!furigana;savePrefs();applyPrefs();if(current)openDetails(current)};
 $('close').onclick=()=>$('detail').close();
 $('detail').addEventListener('click',e=>{if(e.target===$('detail'))$('detail').close()});
 $('translate').onclick=translateCurrent;$('speak').onclick=speak;
 $('saveOffline').onclick=prepareOffline;
 if(window.NextStepOfflineAI)window.NextStepOfflineAI.initialize();
 if('serviceWorker'in navigator)navigator.serviceWorker.register('../sw.js',{scope:'../'}).catch(()=>{});
 load()
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();