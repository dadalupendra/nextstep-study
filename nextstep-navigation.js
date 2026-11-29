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
   if(previous.origin===location.origin&&previous.pathname.startsWith(base.pathname)&&previous.href!==location.href){
    history.back();return
   }
  }
 }catch{}
 const fallback=level?new URL('mobile-app/learn.html?level='+level+'&section=overview',base):home;
 if(fallback.href===location.href)location.assign(home);else location.assign(fallback);
}
function addSafeUpdateCheck(){
 const header=document.querySelector('.header-actions');
 if(!header||header.querySelector('.ns-update-action'))return;
 const button=el('button','↻ Update Design','ns-update-action');
 button.type='button';button.title='Check the published notebook assets and reload without clearing saved progress';
 button.addEventListener('click',async()=>{
  button.disabled=true;button.textContent='Checking…';
  try{
   if(!navigator.onLine)throw Error('Offline — connect to internet first.');
   const asset=new URL('nextstep-notebook.css',base);
   asset.searchParams.set('update_check',String(Date.now()));
   const response=await fetch(asset,{cache:'no-store'});
   if(!response.ok)throw Error('The latest notebook CSS is not published (HTTP '+response.status+').');
   const stylesheet=await response.text();
   if(!stylesheet.includes('--note-paper'))throw Error('GitHub Pages returned an older stylesheet.');
   const registration=await navigator.serviceWorker?.getRegistration?.(base.href);
   if(registration)await registration.update();
   const next=new URL(location.href);next.searchParams.set('refresh',String(Date.now()));
   location.assign(next.href);
  }catch(error){
   button.disabled=false;button.textContent='↻ Retry Update';
   const notice=el('span',String(error.message||'Unable to check published site.'),'ns-update-status');
   notice.setAttribute('role','status');notice.style.cssText='font-size:12px;max-width:240px;color:#8b3349';
   header.querySelector('.ns-update-status')?.remove();header.append(notice);
  }
 });
 header.append(button);
}
function init(){
 // Hide leftover oversize panels from cached HTML across every NextStep page.
 document.querySelectorAll('#daily-reminder-root,.ns-reminder-panel,#ns-feedback-dock').forEach(el=>el.remove());
 // Home already has a Dictionary link. Add a safe, explicit PWA update check
 // without deleting localStorage/IndexedDB or saved learning progress.
 if(isHome){addSafeUpdateCheck();return}
 if(document.querySelector('.ns-study-toolbar'))return;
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
 document.body.prepend(nav);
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
