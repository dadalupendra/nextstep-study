/* NextStep Daily Book — five level-focused libraries backed by N5–N1 source files.
   Own-level entries are always first; other-level entries are labeled references.
   The 20 daily cards, their IDs and progress remain unchanged. */
(()=>{'use strict';
const SOURCE=window.NextStepDailySource;
const host=document.getElementById('nsDailyLibrary');
if(!SOURCE||!host)return;
const LEVELS=['N5','N4','N3','N2','N1'],PAGE_SIZE=36;
const $=id=>document.getElementById(id);
const el=(tag,cls,content)=>{
 const node=document.createElement(tag);
 if(cls)node.className=cls;
 if(content!==undefined)node.textContent=String(content);
 return node;
};
const prefs=()=>{try{return JSON.parse(localStorage.getItem('nextstep-unified-prefs')||'{}')||{}}catch{return {}}};
const state={level:LEVELS.includes(new URLSearchParams(location.search).get('level'))?
 new URLSearchParams(location.search).get('level'):(LEVELS.includes(prefs().level)?prefs().level:'N2'),
 type:'kanji',scope:'all',query:'',page:0,pools:{},failed:[],promise:null,opened:false,
 furi:prefs().furi!==false,learned:{}};
const learnKey=level=>'nextstep-daily-library-learned-v1-'+level;
function readLearned(){
 try{state.learned=JSON.parse(localStorage.getItem(learnKey(state.level))||'{}')||{}}
 catch{state.learned={}}
}
function saveLearned(){try{localStorage.setItem(learnKey(state.level),JSON.stringify(state.learned))}catch{}}
const charKey=(row,type)=>type==='kanji'?row.character:row.word+'|'+row.reading;
const keyOf=entry=>entry.type+'|'+charKey(entry.item,entry.type);
function reading(item,type){
 if(type==='vocab')return item.reading||'';
 return [...(item.onyomi||[]),...(item.kunyomi||[])].filter(Boolean).join(' · ');
}
function summary(item){return SOURCE.getGloss(item).trim()}
function globalFuri(){
 state.furi=prefs().furi!==false;
 host.classList.toggle('ns-furi-off',!state.furi);
 host.dataset.furigana=state.furi?'on':'off';
 document.body.classList.toggle('ns-daily-furi-off',!state.furi);
}
function tagText(tag,cls,text,parent){const node=el(tag,cls,text);parent.append(node);return node}
function rubyText(item,type){
 const ruby=el('ruby','ns-daily-japanese');
 ruby.lang='ja';
 const label=type==='kanji'?item.character:item.word;
 ruby.append(document.createTextNode(label));
 const furigana=type==='vocab'?item.reading:
   (item.onyomi||[])[0]||(item.kunyomi||[])[0]||'';
 if(furigana&&furigana!==label)ruby.append(el('rt',null,furigana));
 return ruby;
}
function displayExample(node,entry){
 const input=String(entry.furigana||entry.ja||'');
 const re=/\{([^{}|]+)\|([^{}|]+)\}/g;let i=0,m;
 while((m=re.exec(input))){
  node.append(document.createTextNode(input.slice(i,m.index)));
  const ruby=el('ruby');ruby.append(document.createTextNode(m[1]),el('rt',null,m[2]));
  node.append(ruby);i=re.lastIndex;
 }
 node.append(document.createTextNode(input.slice(i)));
}
function levelRows(level,type){
 const records=[],used=new Set();
 const ordered=[level,...LEVELS.filter(lv=>lv!==level).sort((a,b)=>
  Math.abs(LEVELS.indexOf(a)-LEVELS.indexOf(level))-
  Math.abs(LEVELS.indexOf(b)-LEVELS.indexOf(level)))];
 for(const sourceLevel of ordered){
  const data=state.pools[sourceLevel];
  if(!data)continue;
  for(const item of data[type]||[]){
   const key=charKey(item,type);
   if(!key||used.has(key))continue;
   used.add(key);
   records.push({item,type,sourceLevel,core:sourceLevel===level});
  }
 }
 return records;
}
function switchLevel(target){
 if(!LEVELS.includes(target))return;
 state.level=target;state.page=0;state.query='';$('nsBankSearch').value='';
 readLearned();
 const levelSelect=$('level');
 if(levelSelect&&levelSelect.value!==target){
  levelSelect.value=target;
  levelSelect.dispatchEvent(new Event('change',{bubbles:true}));
 }
 renderLevels();
 if(state.opened)render();
}
function renderLevels(){
 host.querySelectorAll('[data-daily-level]').forEach(button=>{
  const active=button.dataset.dailyLevel===state.level;
  button.classList.toggle('active',active);
  button.setAttribute('aria-pressed',String(active));
 });
 $('nsBookCurrent').textContent=state.level;
 $('nsBankLibraryLink').href='../mobile-app/level.html?level='+state.level;
 $('nsBookDailyMessage').textContent='आजको अभ्यास: '+state.level+' · 10 Kanji + 10 Vocabulary';
 if(state.opened){
  $('nsBankSearch').setAttribute('aria-label',state.level+' study library search');
 }
}
function makeCard(entry){
 const {item,type,sourceLevel,core}=entry,card=el('article','ns-bank-card');
 const open=el('button','ns-bank-card-open');
 open.type='button';
 open.setAttribute('aria-label',(type==='kanji'?item.character:item.word)+' details · '+sourceLevel);
 const top=el('div','ns-bank-card-top');
 tagText('span','ns-bank-badge '+(core?'core':'reference'),core?state.level+' core':sourceLevel+' reference',top);
 tagText('span','ns-bank-kind',type==='kanji'?'漢字':'ことば',top);
 const word=el('div','ns-bank-term');word.append(rubyText(item,type));
 const meaning=el('p','ns-bank-meaning',summary(item).slice(0,112)||'Source meaning unavailable');
 open.append(top,word,meaning);
 open.addEventListener('click',()=>openDetails(entry));
 card.append(open);
 const bottom=el('div','ns-bank-card-foot');
 const learned=!!state.learned[keyOf(entry)];
 const mark=el('button','ns-bank-mark'+(learned?' done':''),learned?'✓ सिकेको':'○ सिक्न बाँकी');
 mark.type='button';mark.setAttribute('aria-pressed',String(learned));
 mark.addEventListener('click',()=>{
  if(state.learned[keyOf(entry)])delete state.learned[keyOf(entry)];
  else state.learned[keyOf(entry)]=true;
  saveLearned();render();
 });
 bottom.append(mark);card.append(bottom);
 return card;
}
function render(){
 if(!state.opened)return;
 renderLevels();
 const pane=$('nsBankPanel'),summaryNode=$('nsBankSummary'),cards=$('nsBankCards'),pager=$('nsBankPager');
 pane.hidden=false;cards.replaceChildren();
 host.querySelectorAll('[data-bank-type]').forEach(button=>{
  const active=button.dataset.bankType===state.type;
  button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));
 });
 if(!Object.keys(state.pools).length){
  summaryNode.textContent='स्रोतबाट शब्दहरू लोड भइरहेका छन्…';
  pager.hidden=true;return;
 }
 const records=levelRows(state.level,state.type);
 const core=records.filter(row=>row.core).length,other=records.length-core;
 let filtered=records;
 if(state.scope==='core')filtered=filtered.filter(x=>x.core);
 if(state.scope==='reference')filtered=filtered.filter(x=>!x.core);
 const term=state.query.toLocaleLowerCase().trim();
 if(term)filtered=filtered.filter(({item,type,sourceLevel})=>
  [type==='kanji'?item.character:item.word,reading(item,type),summary(item),sourceLevel]
   .join(' ').toLocaleLowerCase().includes(term));
 const totalPages=Math.max(1,Math.ceil(filtered.length/PAGE_SIZE));
 state.page=Math.min(state.page,totalPages-1);
 const pageItems=filtered.slice(state.page*PAGE_SIZE,(state.page+1)*PAGE_SIZE);
 pageItems.forEach(row=>cards.append(makeCard(row)));
 if(!pageItems.length)cards.append(el('p','ns-bank-empty','यो खोज वा फिल्टरमा कुनै शब्द भेटिएन।'));
 const missing=state.failed.length?' · नखुलेका स्रोत: '+state.failed.join(', '):'';
 const status=records.length>=1000?'1000+ उपलब्ध':'हाल '+records.length+' उपलब्ध';
 summaryNode.textContent=state.level+' '+(state.type==='kanji'?'Kanji':'Vocabulary')+
  ': '+records.length+' फरक सामग्री ('+core+' आफ्नै स्तर, '+other+
  ' reference) · '+status+' · '+filtered.length+' नतिजा'+missing;
 $('nsBankPage').textContent=(state.page+1)+' / '+totalPages;
 $('nsBankPrevious').disabled=state.page===0;
 $('nsBankNext').disabled=state.page>=totalPages-1;
 pager.hidden=filtered.length<=PAGE_SIZE;
}
function openDetails(entry){
 const {type,item,sourceLevel,core}=entry;
 const dialog=$('nsBankDetail'),content=$('nsBankDetailBody');
 content.replaceChildren();
 const title=el('h3','ns-bank-detail-title');title.append(rubyText(item,type));content.append(title);
 content.append(el('p','ns-bank-detail-source',core?'Own-level '+state.level+' study item':'Reference from '+sourceLevel+' (not a '+state.level+' core item)'));
 const pronunciation=reading(item,type);
 if(pronunciation)content.append(el('p','ns-bank-detail-reading','読み方 · '+pronunciation));
 content.append(el('p','ns-bank-detail-meaning',summary(item)));
 if(type==='kanji'){
  if(item.strokes)content.append(el('p',null,'画数 · '+item.strokes));
  if(item.radical)content.append(el('p',null,'部首 · '+item.radical));
 }else if(item.pos?.length)content.append(el('p',null,'品詞 · '+(Array.isArray(item.pos)?item.pos.join(', '):item.pos)));
 const examples=SOURCE.validExamples(item).slice(0,3);
 if(examples.length){
  content.append(el('h4',null,'例文 · Source examples'));
  for(const ex of examples){
   const p=el('p','ns-bank-detail-example');p.lang='ja';displayExample(p,ex);content.append(p);
   if(ex.en)content.append(el('p','ns-bank-detail-meaning',ex.en));
  }
 }
 const tools=el('div','ns-bank-detail-tools');
 const speak=el('button',null,'🔊 उच्चारण');speak.type='button';
 speak.addEventListener('click',()=>{
  if(!('speechSynthesis'in window))return;
  speechSynthesis.cancel();
  const utterance=new SpeechSynthesisUtterance(type==='kanji'?item.character:item.word);
  utterance.lang='ja-JP';utterance.rate=.85;speechSynthesis.speak(utterance);
 });
 const dictionary=el('a',null,'📖 Dictionary');
 dictionary.href='../dictionary/?q='+encodeURIComponent(type==='kanji'?item.character:item.word);
 tools.append(speak,dictionary);content.append(tools);
 if(typeof dialog.showModal==='function')dialog.showModal();
 else dialog.setAttribute('open','');
}
async function ensurePools(){
 if(state.promise)return state.promise;
 $('nsBankSummary').textContent='पाँचै स्तरको वास्तविक Japanese शब्द स्रोत जाँचिँदै छ…';
 state.promise=Promise.allSettled(LEVELS.map(lv=>SOURCE.load(lv))).then(rows=>{
  rows.forEach((row,i)=>{if(row.status==='fulfilled')state.pools[LEVELS[i]]=row.value;else state.failed.push(LEVELS[i]);});
  return state.pools;
 });
 return state.promise;
}
async function openBank(){
 state.opened=true;
 const button=$('nsBankOpen');button.setAttribute('aria-expanded','true');
 button.textContent='📚 पूरा सामग्री खुल्यो ✓';
 $('nsBankPanel').hidden=false;
 await ensurePools();
 render();
}
function init(){
 readLearned();renderLevels();globalFuri();
 host.querySelectorAll('[data-daily-level]').forEach(button=>
  button.addEventListener('click',()=>switchLevel(button.dataset.dailyLevel)));
 $('nsBankOpen').addEventListener('click',()=>{if(!state.opened)openBank();else{
  state.opened=false;$('nsBankPanel').hidden=true;
  $('nsBankOpen').setAttribute('aria-expanded','false');
  $('nsBankOpen').textContent='📚 पूरा Kanji + Vocabulary खोल्नुहोस्';
 }});
 host.querySelectorAll('[data-bank-type]').forEach(button=>button.addEventListener('click',()=>{
  state.type=button.dataset.bankType;state.page=0;render();
 }));
 $('nsBankScope').addEventListener('change',event=>{state.scope=event.target.value;state.page=0;render()});
 $('nsBankSearch').addEventListener('input',event=>{state.query=event.target.value;state.page=0;render()});
 $('nsBankPrevious').addEventListener('click',()=>{state.page=Math.max(0,state.page-1);render()});
 $('nsBankNext').addEventListener('click',()=>{state.page++;render()});
 $('nsBankDetailClose').addEventListener('click',()=>$('nsBankDetail').close());
 $('nsBankDetail').addEventListener('click',event=>{
  if(event.target===$('nsBankDetail'))$('nsBankDetail').close();
 });
 // Existing Daily control is the single source of truth for the chosen level.
 $('level')?.addEventListener('change',event=>{
  if(!LEVELS.includes(event.target.value)||state.level===event.target.value)return;
  state.level=event.target.value;state.query='';state.page=0;$('nsBankSearch').value='';
  readLearned();renderLevels();render();
 });
 $('furigana')?.addEventListener('click',()=>{
  state.furi=$('furigana').getAttribute('aria-pressed')==='true';
  host.classList.toggle('ns-furi-off',!state.furi);
  document.body.classList.toggle('ns-daily-furi-off',!state.furi);
 });
 window.addEventListener('storage',event=>{
  if(event.key==='nextstep-unified-prefs')globalFuri();
  if(event.key===learnKey(state.level)){readLearned();render()}
 });
 if(new URLSearchParams(location.search).get('library')==='1')openBank();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();