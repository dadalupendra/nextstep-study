/* NextStep Study mobile UI; original courses and progress remain the source of truth. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const root=new URL('../',location.href);
const levels=['N5','N4','N3','N2','N1'];
const icons={
 search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>',
 languages:'<path d="m5 8 6 6m-7 0 6-6 2-3H3m5-2v3m5 9 5-10 5 10m-8-3h6"/>',
 'arrow-left':'<path d="m12 19-7-7 7-7M5 12h14"/>',
 'chevron-right':'<path d="m9 18 6-6-6-6"/>',
 'book-open':'<path d="M12 7c-2-2-5-3-9-3v15c4 0 7 1 9 3m0-15c2-2 5-3 9-3v15c-4 0-7 1-9 3M12 7v15"/>',
 layers:'<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
 sliders:'<path d="M4 7h9m4 0h3M4 17h3m4 0h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
 headphones:'<path d="M3 14v-3a9 9 0 0 1 18 0v3M3 14v4a3 3 0 0 0 3 3h2v-8H6a3 3 0 0 0-3 3m18-2v4a3 3 0 0 1-3 3h-2v-8h2a3 3 0 0 1 3 3"/>',
 'clipboard-check':'<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 4.5h6V2H9v2.5Zm0 11 2 2 4-4"/>',
 home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V10Z"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4m8-4v4M3 10h18m-13 4h.01m4 0h.01m4 0h.01"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 flame:'<path d="M12 22c5 0 8-3 8-8 0-4-2-7-5-10 0 4-2 5-3 6-1-3-3-5-5-7 0 4-3 7-3 11 0 5 3 8 8 8Z"/>',
 'book-text':'<path d="M12 7c-2-2-5-3-9-3v15c4 0 7 1 9 3m0-15c2-2 5-3 9-3v15c-4 0-7 1-9 3M12 7v15M6 9h3m-3 4h3m6-4h3m-3 4h3"/>',
 'file-text':'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z M14 2v6h6 M8 13h8M8 17h8"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>'
};
document.querySelectorAll('[data-icon]').forEach(host=>{
 const name=host.getAttribute('data-icon');if(!Object.hasOwn(icons,name))return;
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 svg.innerHTML=icons[name];host.classList.add('ns-icon');host.append(svg);
});
function read(key){try{return localStorage.getItem(key)}catch{return null}}
function json(key){try{return JSON.parse(read(key)||'null')}catch{return null}}
function store(key,value){try{localStorage.setItem(key,value)}catch{}}
let level=new URLSearchParams(location.search).get('level')||read('nextstep-selected-level')||json('nextstep-onboarding')?.level||'N3';
if(!levels.includes(level))level='N3';
const start={N5:1,N4:26,N3:51,N2:76,N1:101};
function bookURL(section,globalLesson){
 const url=new URL('../'+level+'/'+(level==='N1'?'index.html':'master.html'),location.href);
 url.searchParams.set('section',section);
 if(Number.isFinite(globalLesson))url.searchParams.set('lesson',String(globalLesson));
 return url.href;
}
function learnURL(section){
 const url=new URL('../mobile-app/learn.html',location.href);
 url.searchParams.set('level',level);url.searchParams.set('section',section);
 return url.href;
}
function examURL(){return new URL('../exams/?level='+level,location.href).href}
function recentStudy(){
 const last=json('nextstep-ui-last-study-'+level);
 const saved=json('nextstep-course-lessons-v1-'+level)||{};
 const rows=Object.entries(saved).filter(([n,v])=>Number(n)>=start[level]&&Number(n)<start[level]+25&&v?.studied&&v?.updated);
 rows.sort((a,b)=>String(b[1].updated).localeCompare(String(a[1].updated)));
 if(rows.length){
  const absolute=Number(rows[0][0]);
  return {lesson:absolute,section:'course',recent:true};
 }
 if(last&&Number.isInteger(last.lesson)&&last.lesson>=start[level]&&last.lesson<start[level]+25){
  return {lesson:last.lesson,section:['course','kanji','vocab','grammar'].includes(last.section)?last.section:'course',recent:true};
 }
 return {lesson:start[level],section:'course',recent:false};
}
let study=recentStudy();
function localNum(absolute){return absolute-start[level]+1}
function labelLevel(){document.querySelectorAll('[data-study-level]').forEach(x=>x.textContent=level)}
// Verified source totals, including visibly labeled cross-level references.
const bookTotals={
 N5:{kanji:1200,coreKanji:84,vocab:2000,coreVocab:674},
 N4:{kanji:1200,coreKanji:169,vocab:2000,coreVocab:630},
 N3:{kanji:1200,coreKanji:387,vocab:2000,coreVocab:1659},
 N2:{kanji:1200,coreKanji:398,vocab:2000,coreVocab:1778},
 N1:{kanji:1345,coreKanji:1345,vocab:2000,coreVocab:2000}
};
function updateBookCoverage(){
 const d=bookTotals[level];if(!d)return;
 const summary=document.getElementById('nsLevelSourceSummary');
 if(summary)summary.textContent='📗 '+d.kanji.toLocaleString()+' Kanji ('+d.coreKanji+
  ' '+level+' मूल + '+(d.kanji-d.coreKanji)+' Reference) · 📘 '+
  d.vocab.toLocaleString()+' Vocabulary ('+d.coreVocab+' मूल + '+
  (d.vocab-d.coreVocab)+' Reference)';
 const kanji=document.querySelector('[data-source-count="kanji"]');
 if(kanji)kanji.textContent=d.kanji.toLocaleString()+' वास्तविक Kanji · '+d.coreKanji+' '+level+' मुख्य';
 const vocab=document.querySelector('[data-source-count="vocab"]');
 if(vocab)vocab.textContent=d.vocab.toLocaleString()+' वास्तविक शब्द · '+d.coreVocab+' '+level+' मुख्य';
}
function updateLinks(){
 labelLevel();
 updateBookCoverage();
 document.querySelectorAll('[data-daily-library]').forEach(a=>{
  a.href=new URL('../daily/?level='+level+'&library=1',location.href).href;
 });
 document.querySelectorAll('[data-link]').forEach(a=>{
  const key=a.dataset.link;
  let target;
  if(key==='home')target=new URL('./home.html',location.href).href;
  else if(key==='books')target=new URL('./books.html',location.href).href;
  else if(key==='daily')target=new URL('../daily/?level='+level,location.href).href;
  else if(key==='exam')target=new URL('./exams.html',location.href).href;
  else if(key==='japanese-book')target=new URL('./books.html',location.href).href;
  else if(key==='korean-book')target=new URL('../korean/index.html',location.href).href;
  else if(key==='profile')target=new URL('../account/',location.href).href;
  else if(key==='dictionary')target=new URL('../dictionary/',location.href).href;
  else if(key==='kanji')target=bookURL('kanji');
  else if(key==='vocab')target=bookURL('vocab');
  else if(key==='grammar')target=bookURL('grammar');
  else if(key==='reading')target=learnURL('reading');
  else if(key==='listening')target=learnURL('listening');
  else if(key==='papers')target=examURL();
  else if(key==='challenge')target=new URL('../daily/?level='+level,location.href).href;
  else if(key==='more')target=new URL('./level.html?level='+level,location.href).href;
  else if(key==='continue')target=bookURL(study.section,study.lesson);
  if(target)a.href=target;
 });
 document.querySelectorAll('[data-level-link]').forEach(a=>{
  const lv=a.dataset.levelLink;
  if(levels.includes(lv))a.href=new URL('./level.html?level='+lv,location.href).href;
 });
 document.querySelectorAll('[data-exam-level]').forEach(a=>{
  const lv=a.dataset.examLevel;
  if(levels.includes(lv))a.href=new URL('../exams/?level='+lv,location.href).href;
 });
 document.querySelectorAll('[data-subject]').forEach(a=>{
  const subject=a.dataset.subject;
  if(subject==='exam'){a.href=examURL();return;}
  if(subject==='story'){
    const url=new URL(bookURL('course',start[level]));
    url.searchParams.set('subject','reading');
    a.href=url.href;return;
  }
  if(['kanji','vocab','grammar'].includes(subject))a.href=bookURL(subject);
 });
 document.querySelectorAll('[data-continue-lesson]').forEach(x=>x.textContent='Lesson '+localNum(study.lesson));
 document.querySelectorAll('[data-study-kicker]').forEach(x=>x.textContent=study.recent?'अन्तिम अध्ययन':'सुरु गर्ने पाठ');
 document.querySelectorAll('[data-continue-label]').forEach(x=>x.textContent=study.recent?'जारी राख्नुहोस्':'पढाइ सुरु गर्नुहोस्');
 document.querySelectorAll('[data-level-chip]').forEach(b=>{
  const active=b.dataset.levelChip===level;b.setAttribute('aria-pressed',String(active));
 });
}
document.querySelectorAll('[data-level-chip]').forEach(button=>button.addEventListener('click',()=>{
 level=button.dataset.levelChip;store('nextstep-selected-level',level);
 const prefs=json('nextstep-onboarding');if(prefs&&typeof prefs==='object')store('nextstep-onboarding',JSON.stringify({...prefs,level}));
 const unified=json('nextstep-unified-prefs');if(unified&&typeof unified==='object')store('nextstep-unified-prefs',JSON.stringify({...unified,level}));
 study=recentStudy();updateLinks();
}));
document.querySelectorAll('[data-subject]').forEach(a=>a.addEventListener('click',()=>{
 const key=a.dataset.subject;
 if(!['kanji','vocab','grammar','story'].includes(key))return;
 store('nextstep-ui-last-study-'+level,JSON.stringify({lesson:study.lesson,section:key==='story'?'course':key}));
}));
document.querySelectorAll('[data-link]').forEach(a=>a.addEventListener('click',()=>{
 const section=a.dataset.link;
 if(['kanji','vocab','grammar','continue'].includes(section)){
  store('nextstep-ui-last-study-'+level,JSON.stringify({lesson:study.lesson,section:section==='continue'?study.section:section}));
 }
}));
function japanToday(d=new Date()){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d);
 const fields=Object.fromEntries(parts.map(p=>[p.type,p.value]));
 return fields.year+'-'+fields.month+'-'+fields.day;
}
function renderDaily(){
 const mobile=json('nextstep-mobile-v1')||{};
 const sessions=Array.isArray(mobile.sessions)?mobile.sessions:[];
 const today=japanToday();
 const todayMinutes=Math.max(0,Math.round(sessions.filter(s=>s?.date===today).reduce((sum,s)=>sum+(Number(s?.min)||0),0)));
 const target=Math.max(1,Math.min(1440,Number(read('nextstep-daily-target-minutes'))||Number(json('nextstep-onboarding')?.minutes)||30));
 let streak=0;const days=new Set(sessions.filter(s=>Number(s?.min)>0&&typeof s?.date==='string').map(s=>s.date));
 let d=new Date();
 if(!days.has(japanToday(d)))d.setDate(d.getDate()-1);
 while(streak<366&&days.has(japanToday(d))){streak++;d.setDate(d.getDate()-1)}
 const text=$('dailyMinutes'),bar=$('dailyFill'),meter=$('dailyProgress'),badge=$('streakDays');
 if(text)text.textContent=todayMinutes+' / '+target+' min';
 if(bar)bar.style.width=Math.min(100,100*todayMinutes/target)+'%';
 if(meter){meter.setAttribute('aria-valuenow',String(Math.min(target,todayMinutes)));meter.setAttribute('aria-valuemax',String(target));}
 if(badge)badge.textContent=streak+' दिन';
 const note=$('dailyNote');if(note&&todayMinutes>=target)note.textContent='आजको अध्ययन लक्ष्य पूरा भयो।';
}
const dialog=$('nsLanguageDialog'),langPicker=$('nsLanguageSelect');
const i18n=window.NextStepHomeI18n;
function renderLanguageStatus(chosen){
 const note=$('nsLanguageStatus');
 if(!note)return;
 const fallback=Boolean(i18n&&!i18n.supported.includes(chosen));
 note.textContent=fallback
  ?'This language is saved for word meanings where supported. The Home interface currently displays English.'
  :'';
 note.hidden=!fallback;
}
if(dialog&&langPicker){
 const langs=window.NextStepLanguages;
 if(langs?.fill)langs.fill(langPicker);
 else [['ne','नेपाली'],['en','English'],['ja','日本語'],['hi','हिन्दी'],['ko','한국어']].forEach(([code,name])=>langPicker.add(new Option(name,code)));
 const current=()=>i18n?.getSaved()||read('nextstep-home-lang')||json('nextstep-unified-prefs')?.lang||'ne';
 const launch=$('openLanguage');
 if(launch)launch.addEventListener('click',()=>{
  const saved=current();
  if(Array.from(langPicker.options).some(o=>o.value===saved))langPicker.value=saved;
  renderLanguageStatus(langPicker.value);
  dialog.showModal();
 });
 const dismiss=$('closeLanguage');
 if(dismiss)dismiss.addEventListener('click',()=>dialog.close());
 langPicker.addEventListener('change',()=>renderLanguageStatus(langPicker.value));
 const save=$('saveLanguage');
 if(save)save.addEventListener('click',()=>{
  const chosen=langPicker.value;
  if(langs?.set)langs.set(chosen);
  store('nextstep-home-lang',chosen);
  const prefs=json('nextstep-unified-prefs')||{};
  store('nextstep-unified-prefs',JSON.stringify({...prefs,lang:chosen}));
  // Update the actual on-screen labels, not just the language selector.
  i18n?.apply(chosen);
  window.dispatchEvent(new CustomEvent('nextstep-meaning-language',{detail:chosen}));
  dialog.close();
 });
 renderLanguageStatus(current());
}
updateLinks();renderDaily();i18n?.apply(i18n.getSaved());
window.addEventListener('pageshow',()=>i18n?.apply(i18n.getSaved()));
window.addEventListener('storage',event=>{
 if(event.key==='nextstep-home-lang'||event.key==='nextstep-unified-prefs')i18n?.apply(i18n.getSaved());
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)renderDaily()});
if('serviceWorker'in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('../sw.js').catch(()=>{}));}
})();