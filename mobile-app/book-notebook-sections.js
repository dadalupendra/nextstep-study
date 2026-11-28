/* Original NextStep Book cards → structured handwritten Japanese notes.
 * Decorative enhancement only. Keep existing JS cards, IDs, quiz handlers, data,
 * furigana, progress, translation bindings and the 3D Kanji/Vocab experience.
 */
(()=>{'use strict';
const languages=window.NextStepLanguages;
const source=document.currentScript?.src;
const dictionary=source?new URL('../dictionary/',source):null;
const book=document.getElementById('itemsView');
const library=document.getElementById('content');
const detail=document.getElementById('detailBody');
if(!book&&!library&&!detail)return;
const make=(tag,cls,content)=>{
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(content!==undefined)el.textContent=String(content);
  return el;
};
const label={
 en:{grammar:'Grammar note',kanji:'Kanji note',vocab:'Vocabulary note',find:'🔎 Dictionary',language:'Explanation language'},
 ne:{grammar:'व्याकरण नोट',kanji:'कान्जी नोट',vocab:'शब्द नोट',find:'🔎 शब्दकोश',language:'व्याख्याको भाषा'},
 ja:{grammar:'文法ノート',kanji:'漢字ノート',vocab:'語彙ノート',find:'🔎 辞書',language:'説明の言語'},
 hi:{grammar:'व्याकरण नोट',kanji:'कांजी नोट',vocab:'शब्द नोट',find:'🔎 शब्दकोश',language:'व्याख्या की भाषा'},
 si:{grammar:'ව්‍යාකරණ සටහන',kanji:'කන්ජි සටහන',vocab:'වචන සටහන',find:'🔎 ශබ්දකෝෂය',language:'විස්තර භාෂාව'}
};
const nowLang=()=>languages?.get('ne')||'ne';
const translated=k=>(label[nowLang()]||label.en)[k];
const level=()=>location.pathname.match(/\/(N[1-5])\//i)?.[1]?.toUpperCase()||new URLSearchParams(location.search).get('level')?.toUpperCase()||'';
function kind(card){
 if(card.classList.contains('entry')){
  const pill=card.querySelector('.pill.sky')?.textContent.toLowerCase().trim();
  if(['grammar','kanji','vocab'].includes(pill))return pill;
 }
 const badge=card.querySelector(':scope > .badge')?.textContent.trim()||'';
 if(/^文法\s*#/.test(badge))return 'grammar';
 if(/^漢字\s*#/.test(badge))return 'kanji';
 if(/^語彙\s*#/.test(badge))return 'vocab';
 return '';
}
function title(card,k){
 if(card.matches('.entry'))return card.querySelector(':scope > h3')?.textContent.trim()||'';
 return k==='kanji'
  ? card.querySelector('.bigkanji')?.textContent.trim()||''
  : card.querySelector(':scope > h3')?.textContent.trim()||'';
}
function buttonForDictionary(card,k){
 if(!dictionary||card.querySelector('.ns-word-reference'))return;
 const word=title(card,k).replace(/\s+/g,' ').trim().slice(0,80);
 if(!word)return;
 const wrap=make('div','ns-word-reference');
 const span=make('span','ns-note-language');
 span.dataset.nsNoteKind=k;
 const a=make('a','ns-book-dictionary',translated('find'));
 a.href=new URL('?q='+encodeURIComponent(word),dictionary).href;
 a.title='Look up '+word+' and its readings and meanings';
 a.setAttribute('aria-label','Look up '+word+' in the Japanese dictionary');
 wrap.append(span,a);
 // Keep original buttons, translator and progress controls unchanged.
 const controls=card.querySelector(':scope > .card-actions,:scope > footer');
 if(controls)controls.before(wrap);else card.append(wrap);
}
function numberExamples(card){
 if(card.matches('.entry')){
  const blocks=[...card.querySelectorAll(':scope > p.word:has([lang=ja])')];
  blocks.forEach((block,i)=>{
   if(block.querySelector('.ns-example-index'))return;
   block.prepend(make('span','ns-example-index','例文 '+String(i+1).padStart(2,'0')));
  });
 }else{
  [...card.querySelectorAll(':scope > .example')].forEach((block,i)=>{
   if(block.querySelector('.ns-example-index'))return;
   block.prepend(make('span','ns-example-index','例文 '+String(i+1).padStart(2,'0')));
  });
 }
}
function paintOne(card){
 const k=kind(card);
 if(!k||card.dataset.nsBookKind===k)return;
 card.dataset.nsBookKind=k;
 if(k==='grammar')card.classList.add('ns-grammar-note');
 else if(k==='vocab')card.classList.add('ns-vocab-note');
 else card.classList.add('ns-kanji-note');
 if(k!=='grammar'){
  card.querySelector(':scope > .meaning')?.classList.add('ns-note-meaning');
  card.querySelector(':scope > .field')?.classList.add('ns-note-reading');
 }
 numberExamples(card);
 buttonForDictionary(card,k);
}
function updateLabels(){
 const name=languages?.names?.[nowLang()]||nowLang();
 document.querySelectorAll('.ns-note-language').forEach(e=>{
  const kind=e.dataset.nsNoteKind||'grammar';
  const next=translated(kind)+' · '+translated('language')+': '+name;
  if(e.textContent!==next)e.textContent=next;
  e.lang=nowLang();
 });
 document.querySelectorAll('.ns-book-dictionary').forEach(e=>{const value=translated('find');if(e.textContent!==value)e.textContent=value;});
}
let scheduled=false;
function decorate(){
 if(book)book.querySelectorAll('.cards > .card').forEach(paintOne);
 if(library)library.querySelectorAll('.cards > .entry').forEach(paintOne);
 updateLabels();
}
const root=book||library; // existing dynamic renderer mutates this on chapter/level change
if(root){
 const observer=new MutationObserver(()=>{
  if(scheduled)return;
  scheduled=true;queueMicrotask(()=>{scheduled=false;decorate();});
 });
 observer.observe(root,{childList:true,subtree:true});
}
if(languages)window.addEventListener(languages.event,updateLabels);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',decorate,{once:true});
else decorate();
})();
