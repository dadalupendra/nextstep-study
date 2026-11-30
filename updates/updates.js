/* Version checks are read-only; no automatic data deletion or interrupted tests. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const currentKey='nextstep-last-seen-release';
let latest=null,registration=null,hasNew=false;
const root=new URL('../',location.href);
const status=t=>{$('update-status').textContent=t;};
async function json(path){
 const u=new URL(path,root);u.searchParams.set('check',String(Date.now()));
 const res=await fetch(u.href,{cache:'no-store'});
 if(!res.ok)throw Error('HTTP '+res.status);
 return res.json();
}
function text(id,value){$(id).textContent=value;}
async function check(){
 status('Checking for updates…');
 try{
  const data=await json('release-info.json');
  if(!/^[a-f0-9]{7,40}$/i.test(String(data.commit||'')))throw Error('Invalid release marker');
  latest=data.version;
  const previous=localStorage.getItem(currentKey);
  text('latest-version',latest);
  text('published-at',data.publishedAt?new Date(data.publishedAt).toLocaleString(): 'Unknown');
  text('local-version',previous||'First visit');
  hasNew=!!previous&&previous!==latest;
  if('serviceWorker'in navigator){
   registration=await navigator.serviceWorker.register(new URL('sw.js',root).href);
   await registration.update().catch(()=>{});
  }
  if(hasNew){
   status('A new version is available. Apply it when your study session is finished.');
   $('apply-update').hidden=false;
  }else{
   status(previous?'Your web app has the latest published version.':'Latest published version loaded. Welcome!');
   if(!previous)localStorage.setItem(currentKey,latest);
   $('apply-update').hidden=true;
  }
 }catch(err){status('Cannot check updates right now. Connect to the internet and retry.');}
}
async function roadmap(){
 try{
  const data=await json('updates.json');
  const list=$('upcoming');list.replaceChildren();
  const entries=Array.isArray(data.upcoming)?data.upcoming:[];
  for(const item of entries){
   const article=document.createElement('article');article.className='upcoming-item';
   const title=document.createElement('h3');title.textContent=String(item.title||'Untitled feature');
   const badge=document.createElement('span');badge.className='badge';badge.textContent=String(item.status||'proposed').replaceAll('-',' ');
   const detail=document.createElement('p');detail.textContent=String(item.detail||'');
   article.append(title,badge,detail);
   if(item.date){const date=document.createElement('p');date.textContent='Target: '+item.date;article.append(date);}
   list.append(article);
  }
  if(!entries.length)list.textContent='No upcoming features have been published.';
 }catch{$('upcoming').textContent='Roadmap temporarily unavailable offline.';}
}
$('check-updates').addEventListener('click',()=>{check();roadmap();});
$('apply-update').addEventListener('click',async()=>{
 if(!latest)return;
 localStorage.setItem(currentKey,latest);
 if('serviceWorker'in navigator){
  try{const reg=registration||await navigator.serviceWorker.ready;await reg.update();}catch{}
 }
 const next=new URL('../',location.href);
 next.searchParams.set('updated',latest);
 location.replace(next.href);
});
window.addEventListener('online',()=>{check();roadmap();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)check();});
setInterval(()=>{if(!document.hidden&&navigator.onLine)check();},30*60*1000);
check();roadmap();
})();