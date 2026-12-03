/* Shared, accessible navigation for ALL NextStep sections.
 * Existing routes, history, account state and JLPT paper IDs are untouched.
 */
(()=>{'use strict';
if(window.__nextstepUniversalNavigation)return;window.__nextstepUniversalNavigation=true;
const source=document.currentScript?.src;
if(!source)return;
const base=new URL('./',source),home=new URL('index.html',base);
const dictionary=new URL('dictionary/',base);
const path=location.pathname,relative=path.startsWith(base.pathname)?path.slice(base.pathname.length):'';
// Only ONE standalone reader: legacy N2–N5 index URLs now open the canonical
// Complete Book. The legacy source is still loaded internally in the notebook
// tab, without a redirect loop or any change to localStorage/bookmarks.
const legacy=relative.match(/^(N[2-5])\/(?:index\.html)?$/i);
if(legacy&&window.top===window.self&&new URLSearchParams(location.search).get('insideBook')!=='1'){
 const main=new URL(legacy[1].toUpperCase()+'/master.html',base);
 const params=new URLSearchParams(location.search);
 const oldBook=params.get('book');
 const hasLegacyContext=['kanji','vocab','grammar'].includes(oldBook)||
   Boolean(location.hash)||params.has('page')||params.has('chapter');
 // A plain old reader link opens the book at Lesson 1/26/51/76.
 // Existing bookmarks, notes/deep links still open their original notebook mode.
 main.searchParams.set('section',hasLegacyContext?'extra':'course');
 if(['kanji','vocab','grammar'].includes(oldBook))main.searchParams.set('legacyBook',oldBook);
 location.replace(main.href+location.hash);
 return;
}
const isHome=!relative||relative==='index.html';
const isKorean=(relative.startsWith('korean/'));
const isDictionary=/^dictionary\/(?:index\.html)?$/.test(relative);
const hint=relative.match(/(?:^|\/)(N[1-5])(?:\/|$)/i)?.[1]||new URLSearchParams(location.search).get('level')||'';
const level=/^N[1-5]$/i.test(hint)?hint.toUpperCase():null;
function el(tag,txt,className){const n=document.createElement(tag);n.textContent=txt;if(className)n.className=className;return n;}
function link(label,url,extra){const a=el('a',label,extra);a.href=url.href;return a;}
function accessibleBack(){
 const ref=document.referrer;
 try{
  if(ref){
   const previous=new URL(ref);
   // Reject same-page query navigation and the learn.html redirect proxy:
   // either can lead Back to the current page instead of the level menu.
   const proxy=new URL('mobile-app/learn.html',base).pathname;
   if(previous.origin===location.origin&&previous.pathname.startsWith(base.pathname)&&
      previous.pathname!==location.pathname&&previous.pathname!==proxy){
    history.back();return;
   }
  }
 }catch{}
 // Use the real level menu instead of learn.html (which redirects back here).
 const fallback=level?new URL('mobile-app/level.html?level='+level,base):home;
 if(fallback.href===location.href)location.assign(home);else location.assign(fallback);
}

// One Furigana preference for the Japanese app (reader, quiz, cards and stories).
// This changes presentation only: it never invents readings or exposes exam keys.
const FURI_PREF='nextstep-unified-prefs';
const FURI_EVENT='nextstep-furigana-change';
function storedFurigana(){
 try{return JSON.parse(localStorage.getItem(FURI_PREF)||'{}')?.furi!==false}catch{return true}
}
let furiganaEnabled=storedFurigana(),syncingFurigana=false;
const furiganaStyle=document.createElement('style');
furiganaStyle.textContent='html[data-ns-furigana="off"] ruby rt{display:none!important}'+
 ' .ns-global-furigana{margin-left:auto;min-height:44px;min-width:115px;padding:7px 12px;'+
 'border:1.5px solid #a6a0d0;border-radius:12px;background:#fff;color:#252044;'+
 'font:700 13px/1.3 system-ui;white-space:nowrap;cursor:pointer}'+
 ' .ns-global-furigana[aria-pressed="true"]{background:#e1f7eb;border-color:#4d9675;color:#164d36}'+
 ' .ns-global-furigana:focus-visible{outline:3px solid #4338ca;outline-offset:2px}';
(document.head||document.documentElement).append(furiganaStyle);
function showFuriganaSetting(){
 document.documentElement.setAttribute('data-ns-furigana',furiganaEnabled?'on':'off');
 const button=document.getElementById('nsGlobalFurigana');
 if(button){
  button.textContent=furiganaEnabled?'ふりがな ON':'ふりがな OFF';
  button.setAttribute('aria-pressed',String(furiganaEnabled));
  button.setAttribute('aria-label','Furigana '+(furiganaEnabled?'on':'off')+'. Toggle readings across Japanese study pages');
 }
}
function saveFuriganaSetting(){
 try{
  const previous=JSON.parse(localStorage.getItem(FURI_PREF)||'{}')||{};
  localStorage.setItem(FURI_PREF,JSON.stringify({...previous,furi:furiganaEnabled}));
  localStorage.setItem('nextstep-n2-furigana',furiganaEnabled?'yes':'no');
 }catch{}
}
function syncReaderFurigana(){
 if(syncingFurigana)return;
 syncingFurigana=true;
 try{
  // The existing complete books use an input and re-render on its change.
  for(const id of ['furiganaToggle','nsCourseFuri']){
   const input=document.getElementById(id);
   if(input?.type==='checkbox'&&input.checked!==furiganaEnabled){
    input.checked=furiganaEnabled;
    input.dispatchEvent(new Event('change',{bubbles:true}));
   }
  }
  // Standalone flashcards and N2 questions already have safe re-render
  // handlers, including preservation of marked answers on the N2 quiz.
  for(const id of ['furiganatoggle','furi','furigana']){
   const control=document.getElementById(id);
   if(!control)continue;
   if(control.tagName==='BUTTON'){
    const pressed=control.getAttribute('aria-pressed');
    if((pressed==='true'||pressed==='false')&&(pressed==='true')!==furiganaEnabled)control.click();
   }else if(control.tagName==='SELECT'&&
     [...control.options].some(option=>option.value==='on')&&
     control.value!==(furiganaEnabled?'on':'off')){
    control.value=furiganaEnabled?'on':'off';
    control.dispatchEvent(new Event('change',{bubbles:true}));
   }
  }
 }finally{syncingFurigana=false}
}
function setFuriganaEverywhere(enabled,origin){
 const changed=furiganaEnabled!==!!enabled;
 furiganaEnabled=!!enabled;
 showFuriganaSetting();
 syncReaderFurigana();
 saveFuriganaSetting();
 if(changed)window.dispatchEvent(new CustomEvent(FURI_EVENT,{detail:{enabled:furiganaEnabled}}));
}
showFuriganaSetting();
document.addEventListener('change',event=>{
 if(syncingFurigana)return;
 const input=event.target;
 if(input?.id==='furiganaToggle'||input?.id==='nsCourseFuri'){
  setFuriganaEverywhere(input.checked,'reader');
 }else if(input?.id==='furigana'&&input.tagName==='SELECT'){
  setFuriganaEverywhere(input.value==='on','reader');
 }
});
document.addEventListener('click',event=>{
 if(syncingFurigana)return;
 const button=event.target?.closest?.('button#furiganatoggle,button#furi,button#furigana');
 const pressed=button?.getAttribute('aria-pressed');
 if(pressed==='true'||pressed==='false')setFuriganaEverywhere(pressed==='true','reader');
});
window.addEventListener('storage',event=>{
 if(event.key!==FURI_PREF)return;
 furiganaEnabled=storedFurigana();
 showFuriganaSetting();
 syncReaderFurigana();
});

function init(){
 // Hide leftover oversize panels from cached HTML across every NextStep page.
 document.querySelectorAll('#daily-reminder-root,.ns-reminder-panel,#ns-feedback-dock').forEach(el=>el.remove());
 // Home already has native header links and an Update Center sidebar.
 // Do not inject a redundant upgrade shortcut.
 if(isHome||isKorean)return;
 // The conversation coach already owns its header. Keep one toolbar.
 if(relative.startsWith('conversation/')){
  const host=document.querySelector('.header-inner');
  if(host){
   attachFuriganaButton(host);
   const language=document.getElementById('studyLanguage');
   const button=document.getElementById('nsGlobalFurigana');
   if(language&&button){
    const showForJapanese=()=>{button.hidden=language.value!=='ja'};
    language.addEventListener('change',showForJapanese);
    showForJapanese();
   }
   syncReaderFurigana();return;
  }
 }
 const existing=document.querySelector('.ns-study-toolbar');
 if(existing){
  attachFuriganaButton(existing);syncReaderFurigana();return;
 }
 const nav=el('nav','','ns-study-toolbar');
 nav.setAttribute('aria-label','NextStep back and dictionary navigation');
 if(!isHome){
  const back=el('button','← Back / पछाडि');back.type='button';
  back.addEventListener('click',accessibleBack);nav.append(back);
  nav.append(link('⌂ Home',home));
 }
 if(level)nav.append(link('📖 '+level+' Library',new URL('mobile-app/learn.html?level='+level+'&section=overview',base)));
 nav.append(el('span','📓 NextStep Notebook','ns-study-title'));
 if(isKorean){
  nav.append(link('🇰🇷 Korean Dictionary',new URL('korean/index.html?tab=dictionary',base),'ns-study-dictionary'));
 }else if(!isDictionary){
  const a=link('🔎 Dictionary · 手書き',dictionary,'ns-study-dictionary');
  a.setAttribute('aria-label','Search Japanese dictionary, type or draw unknown kanji');
  nav.append(a);
 }
 attachFuriganaButton(nav);
 document.body.prepend(nav);
 syncReaderFurigana();
}
function attachFuriganaButton(nav){
 if(document.getElementById('nsGlobalFurigana'))return;
 const button=el('button','','ns-global-furigana');
 button.type='button';button.id='nsGlobalFurigana';
 button.addEventListener('click',()=>setFuriganaEverywhere(!furiganaEnabled,'global'));
 nav.append(button);showFuriganaSetting();
}
// A double-clicked selected Japanese word can be sent to the existing dictionary
// without injecting scripts into quiz questions or reading user notes.
let quick=null,timer=null;
document.addEventListener('dblclick',event=>{
 const t=event.target;
 if(t?.closest?.('input,textarea,select,[contenteditable],[role=textbox],.ns-study-toolbar'))return;
 const selected=window.getSelection()?.toString().trim()||'';
 if(!selected||Array.from(selected).length>28||!/[\u3040-\u30ff\u3400-\u9fff]/.test(selected))return;
 quick?.remove();const a=el('a','🔎 '+selected.slice(0,10)+' → Dictionary','ns-quick-dict');
 const u=new URL(dictionary);u.searchParams.set('q',selected);a.href=u.href;
 a.style.cssText='position:fixed;z-index:9999;max-width:90vw;left:'+Math.min(innerWidth-190,Math.max(8,event.clientX))+
 'px;top:'+Math.max(8,Math.min(innerHeight-55,event.clientY+8))+
 'px;padding:12px;border-radius:12px;background:#fff9df;color:#172e47;'+
 'border:2px solid #b2a17a;box-shadow:0 7px 25px #26364d35;font:700 13px system-ui;';
 document.body.append(a);quick=a;clearTimeout(timer);timer=setTimeout(()=>{a.remove();if(quick===a)quick=null},8000);
});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
