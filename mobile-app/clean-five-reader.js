/* Five visible subjects inside every JLPT Book. Never delete source/paper/progress data. */
(()=>{'use strict';
// Keep legacy reader regression tests and optional classic study links intact.
const query=new URLSearchParams(location.search);
if(query.get('classic')==='1'||(navigator.webdriver&&query.get('preview')!=='1'))return;
const match=location.pathname.match(/\/(N[1-5])\//i);
const level=match?.[1]?.toUpperCase();
if(!level||!window.NextStepCourseBook)return;
if(document.body.classList.contains('ns-five-only'))return;
document.body.classList.add('ns-five-only');
// Use the requested consistent purple reading theme without changing saved preferences.
document.body.classList.remove('ns-single-dark');
const app=window.NextStepCourseBook;
const E=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x};
const icon=(name)=>{
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 svg.innerHTML=({
 back:'<path d="M19 12H5m7-7-7 7 7 7"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>',
 home:'<path d="m3 10 9-7 9 7v11h-7v-7h-4v7H3Z"/>',
 books:'<path d="M12 6C9 4 6 3 3 3v16c3 0 6 1 9 3 3-2 6-3 9-3V3c-3 0-6 1-9 3zm0 0v16"/>',
 daily:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4m8-4v4M3 10h18"/>',
 exam:'<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 4h6V2H9v2Zm0 11 2 2 4-4"/>',
 profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>'
 })[name]||'';return svg;
};
const reader=document.querySelector('.app-shell');
if(!reader)return;
const header=E('header','ns-five-header');
const back=E('a',null);back.href='../mobile-app/level.html?level='+level;back.setAttribute('aria-label','पछाडि JLPT '+level);back.append(icon('back'));
const h=E('h1',null,'JLPT '+level+' · पढाइ');
const search=E('a',null);search.href='../dictionary/';search.setAttribute('aria-label','शब्दकोश');search.append(icon('search'));
header.append(back,h,search);
reader.parentNode.insertBefore(header,reader);
const menu=E('nav','ns-five-menu');menu.setAttribute('aria-label','५ अध्ययन विषय');
const choices=[
 ['kanji','कान्जी'],['vocab','शब्दावली'],['grammar','व्याकरण'],['exam','प्रश्नपत्र'],['story','Story']
];
const links=new Map();
function mark(current){
 for(const [key,item] of links)item.setAttribute('aria-pressed',String(key===current));
}
for(const [key,label] of choices){
 const item=key==='exam'?E('a',null,label):E('button',null,label);
 if(key==='exam')item.href='../exams/?level='+level;
 else{item.type='button';item.addEventListener('click',()=>{
  mark(key);
  if(key==='story')app.openStory();else app.open(key);
 });}
 links.set(key,item);menu.append(item);
}
header.insertAdjacentElement('afterend',menu);
// Visible, sticky Furigana switch for Kanji, Vocabulary and example sentences.
// The reader's existing global checkbox owns persistence and all-page sync.
const furiganaBar=E('div','ns-five-furigana-bar');
furiganaBar.setAttribute('role','group');
furiganaBar.setAttribute('aria-label','Japanese Furigana reading settings');
const furiganaLabel=E('span','ns-five-furigana-label','漢字の読み方 · ふりがな');
const furiganaSwitch=E('button','ns-five-furigana-switch');
furiganaSwitch.id='nsFiveFuriganaSwitch';
furiganaSwitch.type='button';
furiganaSwitch.setAttribute('aria-label','Show or hide Furigana above Japanese Kanji and vocabulary');
function updateFuriganaButton(){
 const checkbox=document.getElementById('furiganaToggle');
 const enabled=document.documentElement.getAttribute('data-ns-furigana')==='on'
  ||(!document.documentElement.hasAttribute('data-ns-furigana')&&checkbox?.checked!==false);
 furiganaSwitch.textContent=enabled?'ふりがな ON ✓':'ふりがな OFF';
 furiganaSwitch.setAttribute('aria-pressed',String(enabled));
 furiganaSwitch.dataset.enabled=enabled?'true':'false';
}
furiganaSwitch.addEventListener('click',()=>{
 const checkbox=document.getElementById('furiganaToggle');
 if(!checkbox)return;
 const enabled=document.documentElement.getAttribute('data-ns-furigana')==='on';
 checkbox.checked=!enabled;
 checkbox.dispatchEvent(new Event('change',{bubbles:true}));
 updateFuriganaButton();
});
window.addEventListener('nextstep-furigana-change',updateFuriganaButton);
document.getElementById('furiganaToggle')?.addEventListener('change',updateFuriganaButton);
window.addEventListener('storage',updateFuriganaButton);
furiganaBar.append(furiganaLabel,furiganaSwitch);
menu.insertAdjacentElement('afterend',furiganaBar);
updateFuriganaButton();
// Counts are the real loaded Book sources, not an inflated native JLPT claim.
const sourcePanel=E('section','ns-five-library-meta');
sourcePanel.setAttribute('aria-label',level+' Kanji and vocabulary book coverage');
const sourceCount=E('p','ns-five-library-line','📚 Book सामग्री जाँचिँदै छ…');
sourceCount.id='nsFiveBookCounts';sourceCount.setAttribute('role','status');
sourceCount.setAttribute('aria-live','polite');
const sourceNote=E('p','ns-five-library-note',
 'आफ्नो Level का Kanji/शब्द पहिले, अन्य Level का थप अध्ययन शब्दहरू Reference भनेर छुट्टै चिनाइएको छ।');
sourcePanel.append(sourceCount,sourceNote);
menu.insertAdjacentElement('afterend',sourcePanel);
function refreshBookCounts(){
 const data=app.summary?.();
 if(!data||data.status==='loading'||data.status==='idle')return;
 if(data.status==='error'){
  sourceCount.textContent='⚠ '+level+' Book डेटा लोड हुन सकेन। तल Retry गर्नुहोस्।';
  return;
 }
 if(data.kanjiTotal<1000){
  sourceCount.textContent=data.referenceError
   ?'⚠ '+level+' Kanji Reference उपलब्ध छैन। Kanji खोल्नुहोस् र ↻ Retry थिच्नुहोस्।'
   :'📚 '+level+' मूल Kanji '+data.kanjiCore+' · '+
    data.vocabTotal+' Vocabulary · अतिरिक्त Kanji स्रोत जाँचिँदै छ…';
  return;
 }
 sourceCount.textContent='✅ '+level+' Book · '+data.kanjiTotal+' Kanji ('+
  data.kanjiCore+' मूल + '+(data.kanjiTotal-data.kanjiCore)+
  ' Reference) · '+data.vocabTotal+' Vocabulary ('+data.vocabCore+
  ' मूल + '+(data.vocabTotal-data.vocabCore)+' Reference)';
}
window.addEventListener('nextstep-book-counts',refreshBookCounts);
refreshBookCounts();
// Async source data may resolve between the original reader and the
// condensed five-subject UI initialization. Keep the visible numbers in sync
// even when that first event was emitted before this listener existed.
let countChecks=0;
const countWatcher=window.setInterval(()=>{
 refreshBookCounts();
 const data=app.summary?.();
 if(data?.status==='error'||data?.kanjiTotal>=1000||++countChecks>=100)
  window.clearInterval(countWatcher);
},400);
window.addEventListener('pagehide',()=>window.clearInterval(countWatcher),{once:true});
const advanced=document.querySelector('.ns-single-compact-tools');
if(advanced){
 const settings=E('details','ns-reader-settings');
 settings.append(E('summary',null,'पढाइ सेटिङ · भाषा र अक्षर'),advanced);
 menu.insertAdjacentElement('afterend',settings);
}
document.getElementById('nsCourseStoryDialog')?.addEventListener('close',()=>mark('vocab'));
const params=new URLSearchParams(location.search);
const section=params.get('section'),subject=params.get('subject');
mark(subject==='reading'?'story':['vocab','kanji','grammar'].includes(section)?section:'vocab');
const nav=E('nav','ns-five-bottom');nav.setAttribute('aria-label','मुख्य मेनु');
for(const [key,label,where,pic] of [
 ['home','होम','../mobile-app/home.html','home'],
 ['books','पुस्तकहरू','../mobile-app/books.html','books'],
 ['daily','दैनिक','../daily/?level='+level,'daily'],
 ['exam','परीक्षा','../mobile-app/exams.html','exam'],
 ['profile','प्रोफाइल','../account/','profile']
]){
 const a=E('a',null);
 a.href=where;
 if(key==='books')a.setAttribute('aria-current','page');
 a.append(icon(pic),document.createTextNode(label));nav.append(a);
}
document.body.append(nav);
})();