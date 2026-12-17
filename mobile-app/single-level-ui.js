/* NEXTSTEP Study — one visible N1–N5 book navigation.
 * Kept separate from source engines so existing lesson IDs, paper IDs,
 * saved notes, 3D practice, translations and mobile/offline components survive.
 */
(()=>{'use strict';
 if(window.__nsSingleLevel)return;
 const levels=['N5','N4','N3','N2','N1'];
 const level=location.pathname.match(/\/(N[1-5])\//i)?.[1]?.toUpperCase();
 const tabs=document.querySelector('nav.tabs');
 const app=window.NextStepCourseBook;
 if(!tabs||!levels.includes(level)||!app?.open)return;
 window.__nsSingleLevel=true;
 document.body.classList.add('ns-single-level');
 const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el};
 const button=(label,action,cls)=>{
  const b=make('button',cls,label);b.type='button';b.addEventListener('click',action);return b;
 };
 const root=location.pathname.includes('/N1/')?'index.html':'master.html';
 const localUrl=(n,section)=>{
  const file=n==='N1'?'index.html':'master.html';
  const dest=new URL('../'+n+'/'+file,location.href);
  const start=(levels.indexOf(n)+1)*25-24;
  dest.searchParams.set('section',section);
  if(section==='course')dest.searchParams.set('lesson',String(start));
  return dest.href;
 };
 const tools=document.getElementById('ns-reader-options');
 const toolBody=tools?.querySelector('.ns-reader-options-body');
 // Consolidate repeated shortcut cards from older book and library modules.
 tabs.querySelectorAll('.ns-reader-quick-link').forEach(el=>{
  if(el.id!=='ns-reader-story-btn')el.remove();
 });
 const story=document.getElementById('ns-reader-story-btn');
 if(story){
  story.hidden=true;story.tabIndex=-1;story.setAttribute('aria-hidden','true');
  // Existing story lessons stay in source files and their saved links still work.
 }
 const gram=tabs.querySelector('button.tab[data-section="grammar"]');
 const vocab=tabs.querySelector('button.tab[data-section="vocab"]');
 const kanji=tabs.querySelector('button.tab[data-section="kanji"]');
 const papers=tabs.querySelector('button.tab[data-section="quiz"]');
 const lesson=document.getElementById('nsBankTab');
 const legacyDay=tabs.querySelector('button[data-section="daily"]');
 if(legacyDay){legacyDay.hidden=true;legacyDay.setAttribute('aria-hidden','true');}
 if(gram)gram.textContent='📙 Grammar';
 if(vocab)vocab.textContent='📘 Vocabulary';
 if(kanji)kanji.textContent='📗 Kanji';
 if(papers)papers.textContent='📝 Exam Papers';
 if(lesson){lesson.hidden=true;lesson.tabIndex=-1;lesson.setAttribute('aria-hidden','true');}
 // One set of papers, shared between all top-level entry points.
 tabs.addEventListener('click',event=>{
  const target=event.target.closest('button.tab[data-section]');
  if(!target)return;
  const name=target.dataset.section;
  if(!['grammar','vocab','kanji','quiz'].includes(name))return;
  event.preventDefault();event.stopImmediatePropagation();
  if(name==='quiz'){location.assign(new URL('../exams/?level='+encodeURIComponent(level),location.href).href);return;}
  const extra=document.getElementById('nsBookMoreTab');
  if(extra){extra.classList.remove('active');extra.setAttribute('aria-expanded','false')}
  app.open(name);
 },true);
 // Reading and Listening remain accessible within Exam Papers.
 // Do not add another Listening or Daily card to the four-option Book menu.
 const daily=tabs.querySelector('a[href*="/daily/"]');
 if(daily){
  daily.hidden=true;daily.tabIndex=-1;daily.setAttribute('aria-hidden','true');
 }
 // Less commonly used utilities belong under Tools, not between study cards.
 const guide=tabs.querySelector('button[data-section="guide"]');
 const notes=document.getElementById('nsBookMoreTab');
 const info=tabs.querySelector('.ns-reader-book-info');
 const theme=document.getElementById('themeBtn');
 if(toolBody){
  if(guide){guide.textContent='❔ How to use';toolBody.append(guide)}
  if(notes){notes.textContent='📓 Saved notes';toolBody.append(notes)}
  if(info){info.classList.add('ns-single-book-info');toolBody.append(info)}
  const sources=make('a','ns-single-credits','Sources & Credits');
  sources.href='../credits/';toolBody.append(sources);
 }
 // This Book is the home of all study subjects; the old second Library
 // remains a compatibility / optional 3D reader, never a competing hub.
 document.querySelector('.ns-unified-book-cover .ns-book-exam-link')?.remove();
 const heroSummary=document.querySelector('.ns-book-summary');
 if(heroSummary)heroSummary.textContent='Kanji · Vocabulary · Grammar · Exam Papers';
 // One book selector exists above all N1–N5 textbooks.
 const hubLink=make('a','ns-japanese-book-back','← Japanese Books · N1–N5');
 hubLink.href='../japanese/index.html';
 hubLink.setAttribute('aria-label','Back to the five Japanese JLPT Books');
 const compact=make('div','ns-single-compact-tools');
 compact.setAttribute('role','group');compact.setAttribute('aria-label','JLPT level and reader settings');
 const levelLabel=make('label','ns-single-picker','🎓 JLPT level');
 const levelSelect=make('select','ns-single-select');
 levelSelect.id='nsSingleLevel';levelSelect.setAttribute('aria-label','Switch JLPT level');
 levels.forEach(n=>levelSelect.append(new Option(n,n)));
 levelSelect.value=level;
 levelSelect.addEventListener('change',()=>{
  const query=new URLSearchParams(location.search);
  const section=['grammar','vocab','kanji'].includes(query.get('section'))?query.get('section'):'course';
  try{localStorage.setItem('nextstep-selected-level',levelSelect.value)}catch{}
  location.assign(localUrl(levelSelect.value,section));
 });
 levelLabel.append(levelSelect);compact.append(levelLabel);
 const languages=window.NextStepLanguages;
 if(languages){
  const label=make('label','ns-single-picker ns-single-language','🌐 Meaning language');
  const select=make('select','ns-single-select');
  select.id='nsSingleLanguage';select.setAttribute('aria-label','Choose explanation language');
  languages.fill(select,languages.get());
  select.addEventListener('change',()=>languages.set(select.value));
  window.addEventListener(languages.event,()=>{
   if(select.value!==languages.get())select.value=languages.get();
  });
  label.append(select);compact.append(label);
 }
 const sizeLabel=make('label','ns-single-picker','🔠 Text size');
 const sizes=make('select','ns-single-select');sizes.id='nsSingleTextSize';
 [['small','Small'],['normal','Normal'],['large','Large']].forEach(([v,name])=>sizes.append(new Option(name,v)));
 const nativeSize=document.getElementById('readerFontSize');
 let stored='normal';try{stored=localStorage.getItem('nextstep-single-text-size')||nativeSize?.value||'normal'}catch{}
 sizes.value=['small','normal','large'].includes(stored)?stored:'normal';
 const setSize=()=>{
  document.body.dataset.nsSingleSize=sizes.value;
  if(nativeSize&&nativeSize.value!==sizes.value){
   nativeSize.value=sizes.value;nativeSize.dispatchEvent(new Event('change',{bubbles:true}));
  }
  try{localStorage.setItem('nextstep-single-text-size',sizes.value)}catch{}
 };
 sizes.addEventListener('change',setSize);setSize();sizeLabel.append(sizes);compact.append(sizeLabel);
 if(theme){
  theme.classList.remove('tab');theme.classList.add('ns-single-theme');
  theme.setAttribute('aria-label','Switch light or dark appearance');
  let selected='light';try{selected=localStorage.getItem('nextstep-single-theme')||'light'}catch{}
  const applyTheme=()=>{
   document.body.classList.toggle('ns-single-dark',selected==='dark');
   theme.textContent=selected==='dark'?'☀ Light mode':'🌙 Dark mode';
   theme.setAttribute('aria-pressed',String(selected==='dark'));
   try{localStorage.setItem('nextstep-single-theme',selected)}catch{}
  };
  theme.addEventListener('click',()=>{selected=selected==='dark'?'light':'dark';applyTheme()});
  applyTheme();compact.append(theme);
 }
 const header=document.querySelector('.ns-unified-book-cover');
 if(header){
  header.insertAdjacentElement('afterend',compact);
  compact.insertAdjacentElement('beforebegin',hubLink);
 }else{
  tabs.parentElement?.insertBefore(compact,tabs);
  compact.insertAdjacentElement('beforebegin',hubLink);
 }
 // Avoid a second, full-height Level / Book Info / Notes / How-to grid.
 // Their content is still available in Tools, and hidden sections retain handlers.
 const homeLink=document.querySelector('.level-jump');
 if(homeLink)homeLink.setAttribute('data-ns-legacy-shortcuts','true');
 const updateActive=()=>{
  const params=new URLSearchParams(location.search);
  const selected=params.get('section');
  const active=selected==='grammar'?gram:selected==='kanji'?kanji:vocab;
  for(const el of [gram,vocab,kanji]){
   if(!el)continue;
   const activeNow=el===active;
   el.setAttribute('aria-pressed',String(activeNow));
  }
 };
 // Compact app navigation replaces the competing legacy Library footer.
 const bottom=make('nav','ns-single-bottom');
 bottom.setAttribute('aria-label','NEXTSTEP primary app navigation');
 const home=make('a',null,'⌂ Home');home.href='../';
 const current=make('a','active','▦ Book');current.href=location.href;current.setAttribute('aria-current','page');
 const exams=make('a',null,'✎ Exams');exams.href='../exams/?level='+encodeURIComponent(level);
 const settings=button('⚙ Tools',()=>{
  if(!tools)return;
  tools.open=true;tools.scrollIntoView({behavior:'smooth',block:'center'});
 },'ns-single-bottom-tools');
 bottom.append(home,current,exams,settings);document.body.append(bottom);
 window.addEventListener('popstate',updateActive);
 updateActive();
})();
