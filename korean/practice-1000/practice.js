(()=>{'use strict';
const db=window.KOREAN_BOOK, catalog=window.NextStepLanguages;
const $=id=>document.getElementById(id);
const words=Object.entries(db.categories).flatMap(([category,lines])=>lines.map(line=>{
 const [ko,en,ne,level]=line.split('|');return {ko,en,ne,level:+level,category};
}));
const byKorean=new Map(words.map(w=>[w.ko,w]));
const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[ch]));
const title='NextStep Korean Practice · ';
const count=1000;
let page=1;
const params=new URLSearchParams(location.search);
const starting=Number(params.get('page'));if(Number.isInteger(starting)&&starting>=1&&starting<=count)page=starting;
let language='ne';try{const a=localStorage.getItem('nextstep-korean-meaning')||localStorage.getItem('nextstep-home-lang');if(a&&catalog.has(a))language=a;}catch{}
function fillLanguages(){
 const select=$('language');
 for(const code of catalog.codes){const opt=document.createElement('option');opt.value=code;opt.textContent=catalog.label(code);select.append(opt);}
 select.value=language;
}
fillLanguages();
function define(w){return language==='ne'?w.ne:w.en}
function wordButton(word){
 const w=typeof word==='string'?byKorean.get(word):word;
 const ko=typeof word==='string'?word:word.ko;
 const picture=window.NextStepKoreanPictures?.[ko];
 const image=picture?'<img class="practice-picture" src="../illustrations/'+esc(picture.file)+'.svg" loading="lazy" alt="'+esc(picture.alt)+'">':'';
 return image+'<button type="button" class="word-chip" data-word="'+esc(ko)+'" lang="ko">'+esc(ko)+'</button>' +
  (w?'<span class="offline-meaning">'+esc(define(w))+'</span>':'');
}
function koreanText(text){
 // Whitespace/word segmentation is only a learning aid, not Korean morphology analysis.
 return String(text||'').split(/(\s+)/).map(token=>{
   if(/^\s+$/.test(token))return esc(token);
   if(!token)return '';
   const ko=token.replace(/^[^가-힣ㄱ-ㅎㅏ-ㅣ]+|[^가-힣ㄱ-ㅎㅏ-ㅣ]+$/g,'');
   if(!ko)return esc(token);
   const a=token.indexOf(ko);
   return esc(token.slice(0,a))+'<button class="korean-token" type="button" lang="ko" data-word="'+esc(ko)+'">'+esc(ko)+'</button>'+esc(token.slice(a+ko.length));
 }).join('');
}
function pageVocabulary(n){
 const start=((n-1)*17)%words.length;
 const selected=Array.from({length:8},(_,i)=>words[(start+i*23)%words.length]);
 const illustrated=words.filter(w=>window.NextStepKoreanPictures?.[w.ko]);
 if(illustrated.length&&!selected.some(w=>window.NextStepKoreanPictures?.[w.ko])){
  selected[0]=illustrated[(n-1)%illustrated.length];
 }
 return selected;
}
function makePage(n){
 // Deterministic, reproducible combinations; not fabricated additional source entries.
 const start=((n-1)*17)%words.length;
 const pageWords=pageVocabulary(n);
 const g=db.grammar[(n*11-11)%db.grammar.length];
 const reading=db.readings[(n*5-5)%db.readings.length];
 const dialog=db.dialogues[(n*3-3)%db.dialogues.length];
 const q=words[(start+67)%words.length];
 const choices=[q,...Array.from({length:3},(_,i)=>words[(start+91+i*13)%words.length])];
 return '<div class="page-eyebrow">LESSON PRACTICE · PAGE '+n+' / '+count+'</div>'+
  '<h2>'+title+n+'</h2>'+
  '<p class="practice-muted">Level '+Math.max(1,Math.min(6,Math.ceil(n/167)))+' · Korean pronunciation: tap 🔊 · Meaning: tap a Korean word.</p>'+
  '<button type="button" id="translatePage" class="translate-page">🌐 Translate all visible meanings and explanations to '+esc(catalog.label(language))+'</button><p class="practice-muted" id="pageTranslateStatus" role="status">Translation uses an optional third-party service; language support and quotas vary.</p>'+ 
  '<h3>📘 Eight vocabulary entries</h3><div class="words-grid">'+pageWords.map(w=>'<div class="practice-word">'+wordButton(w)+'</div>').join('')+'</div>'+
  '<h3>📝 Grammar · '+esc(g.form)+'</h3><p lang="ko">'+koreanText(g.ko)+'</p>'+
  '<p data-explain="grammar">'+esc(language==='ne'?g.ne:g.en)+'</p>'+
  '<button class="speak" data-speak="'+esc(g.ko)+'" type="button">🔊 Grammar example</button>'+
  '<h3>📖 Reading · '+esc(reading.titleKo)+'</h3><p class="korean-paragraph" lang="ko">'+koreanText(reading.ko)+'</p>'+
  '<p data-explain="reading">'+esc(language==='ne'?reading.ne:reading.en)+'</p>'+
  '<button class="speak" type="button" data-speak="'+esc(reading.ko)+'">🔊 Read aloud</button>'+
  '<h3>🗣️ Dialogue · '+esc(dialog.titleKo)+'</h3>'+
  dialog.lines.map((line,i)=>'<p class="dialogue-line"><span lang="ko">'+koreanText(line[0])+'</span><br><small data-explain="dialogue-'+i+'">'+esc(language==='ne'?line[2]:line[1])+'</small></p>').join('')+
  '<h3>✍️ Quick review</h3><p>Choose the Korean word meaning <strong>'+esc(define(q))+'</strong>.</p>'+
  '<div class="choices">'+choices.map(w=>'<button type="button" data-choice="'+esc(w.ko)+'" data-answer="'+esc(q.ko)+'">'+esc(w.ko)+'</button>').join('')+'</div>'+
  '<p id="answerFeedback" role="status"></p>'+
  '<label class="note-label">Your notes for this page<textarea id="pageNote" rows="3" maxlength="2000" placeholder="Write what you learned..."></textarea></label>'+
  '<button type="button" id="markComplete">✓ Mark page complete</button>'+
  '<p id="pageCompletion" class="practice-muted"></p>';
}
function noteKey(){return 'nextstep-korean-1000-note-'+page}
function doneKey(){return 'nextstep-korean-1000-done-'+page}
function render(){
 $('page').value=page;
 $('previous').disabled=page===1;$('next').disabled=page===count;
 $('practicePage').innerHTML=makePage(page);
 document.title='Korean Practice '+page+' / 1000 | NextStep Study';
 history.replaceState(null,'','?page='+page);
 try{$('pageNote').value=localStorage.getItem(noteKey())||'';$('pageCompletion').textContent=localStorage.getItem(doneKey())==='1'?'✓ Completed on this device':'';}catch{}
 $('wordDetails').hidden=true;
}
function move(n){if(Number.isInteger(n)&&n>=1&&n<=count){page=n;render();window.scrollTo({top:0,behavior:'instant'});}}
$('previous').onclick=()=>move(page-1);
$('next').onclick=()=>move(page+1);
$('go').onclick=()=>move(Number($('page').value));
$('page').onkeydown=e=>{if(e.key==='Enter')move(Number(e.target.value))};
$('language').onchange=()=>{language=$('language').value;try{localStorage.setItem('nextstep-korean-meaning',language);localStorage.setItem('nextstep-home-lang',language);}catch{}render()};
$('practicePage').addEventListener('input',e=>{if(e.target.id==='pageNote'){try{localStorage.setItem(noteKey(),e.target.value)}catch{}}});
$('practicePage').addEventListener('click',e=>{
 const button=e.target.closest('button');if(!button)return;
 if(button.id==='translatePage'){translatePage(button);return}
 if(button.dataset.word){showWord(button.dataset.word);return}
 if(button.dataset.speak){speak(button.dataset.speak);return}
 if(button.dataset.choice){$('answerFeedback').textContent=button.dataset.choice===button.dataset.answer?'✓ Correct · 정답입니다.':'Try again · 다시 해 보세요.';return}
 if(button.id==='markComplete'){try{localStorage.setItem(doneKey(),'1');}catch{}$('pageCompletion').textContent='✓ Completed on this device'}
});
function speak(text){
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='ko-KR';u.rate=.88;speechSynthesis.speak(u);
}
async function translate(text,source,target){
 if(source===target)return text;
 const bytes=new TextEncoder().encode(text).length;
 if(bytes>450)throw Error('Choose shorter text');
 const response=await fetch('https://api.mymemory.translated.net/get?'+new URLSearchParams({q:text,langpair:source+'|'+target}),{signal:AbortSignal.timeout(12000)});
 if(!response.ok)throw Error('Translation service unreachable');
 const result=await response.json();
 if(Number(result.responseStatus)!==200||result.quotaFinished||!result.responseData?.translatedText)throw Error('Language unavailable or quota exceeded');
 const translated=result.responseData.translatedText;
 if(/MYMEMORY WARNING/i.test(translated))throw Error('Translation quota reached');
 const box=document.createElement('textarea');box.innerHTML=translated;return box.value;
}
async function translatePage(button){
 const atPage=page,atLanguage=language;
 const status=$('pageTranslateStatus');
 if(atLanguage==='en'||atLanguage==='ne'){
  status.textContent='Curated '+(atLanguage==='ne'?'Nepali':'English')+' meanings already shown.';
  return;
 }
 button.disabled=true;status.textContent='⏳ Translating 8 words and page explanations…';
 const pageWords=pageVocabulary(atPage);
 const g=db.grammar[(atPage*11-11)%db.grammar.length];
 const reading=db.readings[(atPage*5-5)%db.readings.length];
 const dialog=db.dialogues[(atPage*3-3)%db.dialogues.length];
 const work=[
  ...pageWords.map((w,i)=>({element:document.querySelectorAll('.practice-word .offline-meaning')[i],text:w.en})),
  {element:document.querySelector('[data-explain="grammar"]'),text:g.en},
  {element:document.querySelector('[data-explain="reading"]'),text:reading.en},
  ...dialog.lines.map((line,i)=>({element:document.querySelector('[data-explain="dialogue-'+i+'"]'),text:line[1]}))
 ];
 let finished=0;
 for(const item of work){
  if(page!==atPage||language!==atLanguage)break;
  if(!item.element)continue;
  try{
   const value=await translate(item.text,'en',atLanguage);
   if(page!==atPage||language!==atLanguage)break;
   item.element.textContent=value;
   item.element.lang=atLanguage;finished++;
   status.textContent='🌐 '+finished+'/'+work.length+' pieces translated to '+catalog.label(atLanguage)+'.';
  }catch(err){
   status.textContent='Translation paused after '+finished+'/'+work.length+': '+err.message+'. Remaining content stays in English/Nepali. Try later.';
   break;
  }
 }
 button.disabled=false;
}
function showWord(text){
 const exact=byKorean.get(text);
 const panel=$('wordDetails');panel.hidden=false;panel.replaceChildren();
 const heading=document.createElement('h3');heading.textContent='🇰🇷 '+text;heading.lang='ko';
 const meanings=document.createElement('p');meanings.textContent=exact?'English: '+exact.en+' · नेपाली: '+exact.ne:'No curated dictionary entry for this exact form. Automated translation may not analyze Korean particles correctly.';
 const btn=document.createElement('button');btn.type='button';btn.textContent='🔊 Pronunciation';btn.onclick=()=>speak(text);
 const translateBtn=document.createElement('button');translateBtn.type='button';translateBtn.textContent='🌐 Translate to '+catalog.label(language);
 const out=document.createElement('p');out.setAttribute('role','status');
 translateBtn.onclick=async()=>{
  translateBtn.disabled=true;out.textContent='Translating…';
  try{
   const source=exact?'en':'ko';const value=exact?exact.en:text;
   const result=language==='en'?value:language==='ne'&&exact?exact.ne:await translate(value,source,language);
   out.textContent=result+' (machine translation when applicable)';out.lang=language;
  }catch(error){out.textContent='Translation unavailable: '+error.message+'. English/Nepali curated meanings remain available where listed.'}
  finally{translateBtn.disabled=false}
 };
 panel.append(heading,meanings,btn,translateBtn,out);
 panel.scrollIntoView({behavior:'smooth',block:'nearest'});
}
window.addEventListener('popstate',()=>{const next=Number(new URLSearchParams(location.search).get('page'));if(Number.isInteger(next)&&next>=1&&next<=count){page=next;render()}});
render();
})();