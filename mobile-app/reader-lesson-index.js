/* Display the actual Kanji or word names in every native lesson without
 * changing the original lesson IDs, paging, saved progress or book dataset. */
(()=>{'use strict';
 const box=document.getElementById('itemsView');
 const tabs=document.querySelector('.tabs');
 if(!box||!tabs)return;
 const nav=document.createElement('section');nav.id='nsCurrentLessonIndex';
 nav.className='ns-lesson-contents';nav.setAttribute('aria-label','Words and Kanji in current lesson');
 box.insertAdjacentElement('beforebegin',nav);
 let queued=false;
 function update(){
  queued=false;
  const active=tabs.querySelector('button.tab.active')?.dataset.section||'kanji';
  if(!['kanji','vocab','grammar'].includes(active)){
   nav.hidden=true;return;
  }
  const cards=[...box.querySelectorAll('.cards > article.card')];
  if(!cards.length){nav.hidden=true;return}
  nav.hidden=false;nav.replaceChildren();
  const h=document.createElement('h2');
  h.textContent=(active==='kanji'?'漢字 · Kanji':active==='vocab'?'語彙 · Vocabulary':'文法 · Grammar')+
    ' · '+cards.length+' items in this lesson';
  nav.append(h);
  const list=document.createElement('div');list.className='ns-lesson-contents-grid';
  cards.slice(0,100).forEach((card,i)=>{
   const target=active==='kanji'?card.querySelector('.bigkanji'):
      card.querySelector('h3');
   if(!target)return;
   const word=(target.innerText||target.textContent||'').trim().slice(0,55);
   if(!word)return;
   const button=document.createElement('button');button.type='button';
   button.className='ns-lesson-contents-entry';
   button.textContent=(i+1)+'. '+word;
   button.addEventListener('click',()=>card.scrollIntoView({behavior:'smooth',block:'start'}));
   list.append(button);
  });
  nav.append(list);
 }
 function schedule(){
  if(queued)return;queued=true;
  requestAnimationFrame(update);
 }
 new MutationObserver(schedule).observe(box,{childList:true,subtree:false});
 tabs.addEventListener('click',()=>requestAnimationFrame(schedule));
 schedule();
})();
