/* One canonical JLPT book; original N2–N5 notebooks remain available as
 * lazily embedded extra chapters. Stored notes, progress and links stay intact. */
(()=>{'use strict';
 const panel=document.getElementById('nsBookMorePanel');
 const button=document.getElementById('nsBookMoreTab');
 const frame=document.getElementById('nsBookLegacyFrame');
 const workarea=document.querySelector('.workarea');
 if(!panel||!button||!frame||!workarea)return;
 const tabs=[...document.querySelectorAll('.tabs button.tab[data-section]')];
 const setUrl=section=>{
  const url=new URL(location.href);url.searchParams.set('section',section);
  history.replaceState(history.state,'',url.href);
 };
 function onLegacyLoad(){
  try{
   const doc=frame.contentDocument;if(!doc||!doc.head)return;
   const style=doc.createElement('style');
   // Hide only redundant global navigation in the embedded notebook. The
   // original reader controls, chapter search, bookmarks and note editors stay.
   style.textContent='body > .ns-study-toolbar,body > .nextstep-home-link,body > #ns-legacy-kanji-link,body > header.top{display:none!important}';
   doc.head.append(style);
  }catch{ /* Keep reader usable if browser denies same-origin injection. */ }
 }
 function openExtra(updateAddress=true){
  panel.hidden=false;workarea.hidden=true;document.body.classList.add('ns-book-extra-open');
  button.classList.add('active');button.setAttribute('aria-expanded','true');
  tabs.forEach(tab=>tab.classList.remove('active'));
  if(!frame.getAttribute('src')){
   const legacyUrl=new URL(frame.dataset.originalSrc,location.href);
   const chosen=new URLSearchParams(location.search).get('legacyBook');
   if(['kanji','vocab','grammar'].includes(chosen))legacyUrl.searchParams.set('book',chosen);
   frame.src=legacyUrl.href;
  }
  if(updateAddress)setUrl('extra');
  panel.scrollIntoView({block:'start'});
 }
 function closeExtra(){
  if(panel.hidden)return;
  panel.hidden=true;workarea.hidden=false;document.body.classList.remove('ns-book-extra-open');
  button.classList.remove('active');button.setAttribute('aria-expanded','false');
 }
 button.addEventListener('click',()=>openExtra());
 frame.addEventListener('load',onLegacyLoad);
 for(const tab of tabs)tab.addEventListener('click',()=>{
  closeExtra();if(tab.dataset.section)setUrl(tab.dataset.section);
 });
 window.addEventListener('popstate',()=>{
  if(new URLSearchParams(location.search).get('section')==='extra')openExtra(false);
  else closeExtra();
 });
 if(new URLSearchParams(location.search).get('section')==='extra')openExtra(false);
})();
