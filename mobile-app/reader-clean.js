/* One readable NextStep JLPT book interface, N1–N5.
 * The existing book engines, chapter data, saved progress, PDFs and legacy notes
 * are deliberately untouched. Only the visible interface is consolidated. */
(()=>{'use strict';
 const $=id=>document.getElementById(id);
 const book=$('itemsView'),lessonNav=$('lessonNav'),tabbar=document.querySelector('.tabs');
 const workarea=document.querySelector('.workarea'),study=$('studyView');
 if(!book||!lessonNav||!tabbar||!workarea||!study)return;
 document.body.classList.add('ns-reader-clean');
 const level=(location.pathname.match(/\/(N[1-5])\//i)||[])[1]||'N2';
 const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
 const sectionName=()=>document.querySelector('.tabs button.tab.active')?.dataset.section||'kanji';
 const readingSections=new Set(['kanji','vocab','grammar']);
 const readerBar=make('section','ns-reader-strip');
 readerBar.setAttribute('aria-label','Complete Book chapter navigation');
 const firstRow=make('div','ns-reader-row');
 const lessonLabel=make('label','ns-reader-chapter-label','Chapter');
 const chapterPicker=make('select','ns-reader-jump');
 chapterPicker.id='ns-reader-jump';chapterPicker.setAttribute('aria-label','Choose chapter in this book');chapterPicker.disabled=true;
 chapterPicker.append(new Option('Loading chapters…',''));
 lessonLabel.append(chapterPicker);
 const allLessons=make('button','ns-reader-index-btn','☷ Contents');
 allLessons.id='ns-reader-index-btn';allLessons.type='button';allLessons.setAttribute('aria-expanded','false');
 allLessons.setAttribute('aria-controls','lessonNav');
 const options=make('details','ns-reader-options');
 options.id='ns-reader-options';
 const summary=make('summary',null,'⚙️ Tools');options.append(summary);
 const optionsBody=make('div','ns-reader-options-body');options.append(optionsBody);
 const more=make('details','ns-reader-more');
 const moreTitle=make('summary',null,'⋯ More');more.append(moreTitle);
 const morePanel=make('div','ns-reader-more-links');more.append(morePanel);
 const addLink=(label,href)=>{const a=make('a',null,label);a.href=href;morePanel.append(a);return a};
 addLink('📖 Reading practice','../exams/?level='+level+'#paper-collection');
 addLink('🎧 Listening practice','../exams/?level='+level+'#paper-collection');
 addLink('📝 20 Exam Papers','../exams/?level='+level);
 addLink('📅 Daily Challenge','../daily/?level='+level);
 addLink('📚 Switch JLPT Level','../mobile-app/learn.html?level='+level+'&section=overview');
 const guide=make('button',null,'❔ How to use');guide.type='button';
 guide.addEventListener('click',()=>{document.querySelector('.tabs button[data-section="guide"]')?.click();more.open=false});
 morePanel.append(guide);
 const stats=document.querySelector('.ns-unified-book-cover .stats');
 if(stats){
  const about=make('details','ns-reader-about');
  about.append(make('summary',null,'Book contents & counts'));
  about.append(stats);morePanel.append(about);
 }
 const theme=$('themeBtn');if(theme){
  const themeRow=make('div','ns-reader-more-theme');
  themeRow.append(make('span',null,'Appearance'));
  themeRow.append(theme);morePanel.append(themeRow);
 }
 firstRow.append(lessonLabel,allLessons,options,more);
 readerBar.append(firstRow);
 const current=make('p','ns-reader-current','Select a topic to start reading.');
 const chapterSummary=$('chapterSummary');if(chapterSummary)current.append(chapterSummary);
 readerBar.append(current);
 tabbar.insertAdjacentElement('afterend',readerBar);
 const controlbar=document.querySelector('.controlbar');
 if(controlbar)optionsBody.append(controlbar);
 const languageBar=document.querySelector('.ns-book-toolbar');
 if(languageBar)optionsBody.append(languageBar);
 const target=$('targetLang');if(target){target.classList.add('ns-reader-internal-lang');
   document.querySelector('label[for="targetLang"]')?.classList.add('ns-reader-internal-lang');
 }
 // The visible explanation language control is nsBookLanguage; the old targetLang
 // stays in the DOM for the original translation engine and is synchronized by
 // japanese-book.js. Never clear or replace stored language preferences.
 const hiddenLegacy=tabbar.querySelector('button[data-section="daily"]');
 if(hiddenLegacy){hiddenLegacy.hidden=true;hiddenLegacy.setAttribute('aria-hidden','true')}
 const notesTab=$('nsBookMoreTab');
 if(notesTab)notesTab.textContent='📓 Notes';
 allLessons.addEventListener('click',()=>{
  const expanded=document.body.classList.toggle('ns-reader-show-index');
  allLessons.setAttribute('aria-expanded',String(expanded));
  allLessons.textContent=expanded?'✕ Hide lessons':'☷ Contents';
  if(expanded)lessonNav.scrollIntoView({block:'nearest',behavior:'smooth'});
 });
 chapterPicker.addEventListener('change',()=>{
  const button=lessonNav.querySelector('button[data-lesson="'+chapterPicker.value+'"]');
  if(button){button.click();document.body.classList.remove('ns-reader-show-index');
   allLessons.setAttribute('aria-expanded','false');allLessons.textContent='☷ Contents';
   book.scrollIntoView({block:'start',behavior:'smooth'});}
 });
 lessonNav.addEventListener('click',event=>{
  if(event.target.closest('button[data-lesson]')){
   document.body.classList.remove('ns-reader-show-index');allLessons.setAttribute('aria-expanded','false');
   allLessons.textContent='☷ Contents';
  }
 });
 // Keep the native lesson selectors as the only source of truth. Reflect them
 // into a compact mobile picker when the source book engine re-renders them.
 function syncPicker(){
  const buttons=[...lessonNav.querySelectorAll('button[data-lesson]')];
  if(!buttons.length){
   chapterPicker.replaceChildren(new Option('Choose Kanji, Words or Grammar',''));
   chapterPicker.disabled=true;lessonLabel.hidden=true;allLessons.hidden=true;
   return;
  }
  lessonLabel.hidden=false;allLessons.hidden=false;chapterPicker.disabled=false;
  const selected=buttons.find(b=>b.classList.contains('active'))?.dataset.lesson||'0';
  const oldValues=[...chapterPicker.options].map(o=>o.value).join(',');
  const newValues=buttons.map(b=>b.dataset.lesson).join(',');
  if(oldValues!==newValues){
   chapterPicker.replaceChildren(...buttons.map(b=>{
    const n=b.querySelector('span')?.textContent.trim()||'Lesson '+(Number(b.dataset.lesson)+1);
    const progress=b.querySelector('small')?.textContent.trim()||'';
    return new Option(n+(progress?' · '+progress:''),b.dataset.lesson);
   }));
  }
  chapterPicker.value=selected;
 }
 const observer=new MutationObserver(syncPicker);
 observer.observe(lessonNav,{childList:true,subtree:true});
 syncPicker();
 tabbar.addEventListener('click',event=>{
  const target=event.target.closest('[data-section],#nsBookMoreTab');
  if(!target)return;
  more.open=false;options.open=false;document.body.classList.remove('ns-reader-show-index');
  allLessons.setAttribute('aria-expanded','false');allLessons.textContent='☷ Contents';
 });
 const bottom=$('bottomNav');
 if(bottom)bottom.addEventListener('click',event=>{
  if(!event.target.closest('[data-navto]'))return;
  // Core engine moves chapters synchronously; keep the learner at the new
  // page instead of forcing them through the whole header again.
  requestAnimationFrame(()=>book.scrollIntoView({block:'start',behavior:'smooth'}));
 });
 // Make the original notes/old reader available only by explicit action.
 // The legacy iframe is never preloaded nor duplicated in the main chapter.
})();
