/* NextStep Study: independently generated post-JLPT-season practice.
 * Adds bonus cards without changing 20 established papers or their saved IDs.
 * Only the JSON published by the site's scheduled deployment enables a pack.
 */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const root=$('post-jlpt-root'),level=$('studio-level');
if(!root||!level)return;
let sessions=[],upcoming=null,lastMessage='',lastRead=0;
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const hasPaper=n=>sessions.some(s=>s.practicePaper===n);
const sessionOf=n=>sessions.find(s=>s.practicePaper===n)||null;
const title=n=>{const s=sessionOf(n);return s?s.title+' · Bonus Practice':'Paper '+String(n).padStart(2,'0');};
function optionFor(session){
 const select=$('studio-paper');
 if(!select||[...select.options].some(o=>o.value===String(session.practicePaper)))return;
 select.add(new Option(session.title+' Bonus Practice',String(session.practicePaper)));
}
function render(){
 root.replaceChildren();
 const collection=$('paper-collection'),active=String(level.value||'N5');
 if(!collection||collection.hidden||(!sessions.length&&!upcoming)){root.hidden=true;return}
 root.hidden=false;
 if(!sessions.length){
  root.append(el('p','post-jlpt-next','🗓 Next independent practice release: '+upcoming.date+' · 21:00 JST · Not a real JLPT exam paper'));
  return;
 }
 root.append(el('h3',null,'✨ New After-JLPT Practice'));
 root.append(el('p','post-jlpt-note','Unofficial original practice · Separate from Papers 01–20 · Each pack has 100 questions'));
 const cards=el('div','post-jlpt-cards');
 for(const entry of [...sessions].reverse().slice(0,4)){
  const b=el('button','post-jlpt-card');
  b.type='button';b.setAttribute('aria-label','Open '+active+' '+entry.title+' independent bonus practice');
  b.append(el('strong',null,entry.title+' · '+active),el('span',null,'100 practice questions · Kanji / Vocabulary · Grammar · Reading · Listening'),el('small',null,'Not actual JLPT questions or official exam audio'),el('b',null,'Start Bonus Practice →'));
  b.addEventListener('click',()=>{
   if(!window.NextStepExamStudio){lastMessage='Exam Studio is unavailable';return}
   document.body.classList.add('fulltest-testing');
   $('exam-studio').hidden=false;
   window.NextStepExamStudio.open(active,entry.practicePaper);
  });
  cards.append(b);
 }
 root.append(cards);
 if(upcoming)root.append(el('p','post-jlpt-next','Next independent practice: '+upcoming.date+' · 21:00 JST'));
}
async function refresh(){
 const now=Date.now();
 // This is a static public file. Re-fetch while the app remains open, but
 // never contact any official test site, crawl exam papers or store PII.
 if(now-lastRead<60000)return;lastRead=now;
 try{
  const response=await fetch('./post-jlpt/packs.json',{cache:'no-store',credentials:'same-origin'});
  if(!response.ok)throw Error('Pack manifest unavailable');
  const data=await response.json(),available=Array.isArray(data.releases)?data.releases:[];
  upcoming=data.nextRelease&&/^\d{4}-\d{2}-\d{2}$/.test(data.nextRelease.date)?data.nextRelease:null;
  sessions=available.filter(s=>s&&/^\d{4}-(07|12)$/.test(String(s.id||''))&&
   s.kind==='independent-nextstep-practice'&&Number.isInteger(s.practicePaper)&&
   s.practicePaper>=21&&s.practicePaper<=50&&new Date(s.releaseAt).getTime()<=now);
  sessions.forEach(optionFor);
  render();
 }catch(e){lastMessage='Practice releases unavailable offline';if(!sessions.length)root.hidden=true}
}
window.NextStepPostJLPT={hasPaper,sessionOf,title,refresh,get sessions(){return sessions.slice();}};
const head=$('current-level');
if(head){new MutationObserver(render).observe(head,{childList:true,characterData:true,subtree:true});}
level.addEventListener('change',render);
window.addEventListener('nextstep-jlpt-level-selected',render);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
setInterval(refresh,15*60*1000);
refresh();
})();
