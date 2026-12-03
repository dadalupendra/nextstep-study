'use strict';
/* Regression: desktop Home layout + five real Japanese Book source counts.
 * No screenshots or manual browser steps are needed for this automated check. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {spawn}=require('node:child_process');
const {chromium}=require('playwright-core');

const root=path.resolve(process.argv[2]||'public-site');
const port=8957;
const chrome=process.env.CHROME_PATH||
 ['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(fs.existsSync);
if(!chrome)throw Error('Chromium is required to verify the desktop UI');
const host='http://127.0.0.1:'+port;
const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1','--directory',root],{stdio:'ignore'});
const levels={N5:1200,N4:1200,N3:1200,N2:1200,N1:1345};
async function waitForServer(){
 for(let i=0;i<30;i++){
  try{let r=await fetch(host+'/mobile-app/home.html');if(r.ok)return}catch{}
  await new Promise(resolve=>setTimeout(resolve,250));
 }
 throw Error('Test HTTP server did not start');
}
async function test(){
 await waitForServer();
 const browser=await chromium.launch({executablePath:chrome,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const desktop=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1,serviceWorkers:'block'});
  const page=await desktop.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  let response=await page.goto(host+'/mobile-app/home.html',{waitUntil:'domcontentloaded'});
  assert.equal(response.status(),200);
  await page.locator('.ns-featured-books .ns-feature-card').first().waitFor();
  const bounds=await page.evaluate(()=>{
   const rect=selector=>{
    const el=document.querySelector(selector),r=el?.getBoundingClientRect();
    if(!r)throw Error('Missing '+selector);
    return {x:r.left,y:r.top,width:r.width,height:r.height,right:r.right,bottom:r.bottom};
   };
   return {home:rect('.ns-content'),books:rect('.ns-featured-books'),
     jp:rect('.ns-feature-jp'),ko:rect('.ns-feature-ko'),
     daily:rect('.ns-home-daily'),sidebarCount:document.querySelectorAll('.ns-side-library').length,
     nav:rect('.ns-bottom'),scrollWidth:document.documentElement.scrollWidth,
     viewport:window.innerWidth,navPosition:getComputedStyle(document.querySelector('.ns-bottom')).position,
     homeDisplay:getComputedStyle(document.querySelector('.ns-clear-shell')).display};
  });
  assert.equal(bounds.homeDisplay,'flex','Desktop shell must be a flex layout');
  assert.equal(bounds.navPosition,'static','Desktop navigation must not obstruct cards');
  assert.equal(bounds.sidebarCount,0,'Home must not duplicate JLPT N5–N1 buttons in a sidebar');
  assert(bounds.books.width>=bounds.home.width*0.8,'Two book cards must use the full Home content width');
  assert(bounds.jp.right<=bounds.ko.x+2,'Japanese and Korean cards overlap');
  assert(bounds.ko.right<=bounds.books.right+2,'Korean card extends beyond the books section');
  assert(bounds.daily.y>=bounds.books.bottom-3,
    'Daily study card must appear under both full-width book cards');
  assert(bounds.scrollWidth<=bounds.viewport+3,'Desktop Home has horizontal overflow');
  assert(bounds.nav.y<bounds.books.y,'PC navigation should appear before the book cards');
  assert.equal(errors.length,0,'Desktop Home JS exceptions: '+errors.join('; '));
  console.log('PASS desktop layout: full-width Japanese/Korean photo cards, no sidebar, daily panel below');
  await desktop.close();

  const mobile=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
  const m=await mobile.newPage();const mobileErrors=[];m.on('pageerror',e=>mobileErrors.push(e.message));
  await m.goto(host+'/mobile-app/home.html',{waitUntil:'domcontentloaded'});
  assert.equal(await m.locator('.ns-feature-card').count(),2);
  assert.equal(await m.locator('.ns-side-library, [data-level-link]').count(),0,'Home must not repeat JLPT level buttons');
  let overflow=await m.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);
  assert(overflow<=3,'Mobile Home overflow: '+overflow);
  assert.equal(mobileErrors.length,0,'Mobile Home exception: '+mobileErrors.join('; '));
  await mobile.close();

  const books=await browser.newContext({viewport:{width:1280,height:900},serviceWorkers:'block'});
  for(const [level,kanjiCount] of Object.entries(levels)){
   const p=await books.newPage(),failures=[];
   p.on('pageerror',e=>failures.push(e.message));
   const entry=level==='N1'?'index.html':'master.html';
   response=await p.goto(host+'/'+level+'/'+entry+'?section=kanji&preview=1',{waitUntil:'domcontentloaded'});
   assert.equal(response.status(),200,'Missing '+level+' Book');
   await p.locator('body.ns-five-only').waitFor({timeout:20000});
   try{
    await p.waitForFunction(expected=>{
     const source=window.NextStepCourseBook?.summary?.();
     return source?.status==='ready'&&source.kanjiTotal>=expected&&source.vocabTotal===2000;
    },kanjiCount,{timeout:30000});
    await p.waitForFunction(expected=>{
     const source=window.NextStepCourseBook?.summary?.();
     const line=document.querySelector('#nsFiveBookCounts')?.textContent||'';
     // The dedicated 1200+ Book is also augmented with up to 2383
     // source-backed Kanji by the already-existing reference reader.
     return source?.kanjiTotal>=expected&&line.includes('✅')&&
      line.includes(String(source.kanjiTotal)+' Kanji')&&
      line.includes('2000 Vocabulary');
    },kanjiCount,{timeout:10000});
   }catch(error){
    const diagnostic=await p.evaluate(()=>({
     summary:window.NextStepCourseBook?.summary?.()||null,
     visibleCount:document.querySelector('#nsFiveBookCounts')?.textContent||null,
     visibleKanji:document.querySelector('#nsKanjiCountNotice')?.textContent||null,
     activeClasses:document.body.className
    }));
    throw Error(level+' source count not visible: '+JSON.stringify({diagnostic,errors:failures})+'; '+error.message);
   }
   const summary=await p.locator('#nsFiveBookCounts').innerText();
   assert(summary.includes('Reference')||level==='N1','Core and Reference provenance missing');
   await p.locator('.ns-five-menu button').filter({hasText:'शब्दावली'}).click();
   await p.locator('#nsBankList .ns-bank-word').first().waitFor({timeout:15000});
   const section=await p.locator('#nsBankPanel').innerText();
   assert(section.includes('2,000')||section.includes('2000'),'Not showing 2000 words in '+level);
   assert.equal(failures.length,0,level+' JS exceptions: '+failures.join('; '));
   console.log('PASS '+level+' PC Book: '+kanjiCount+' genuine Kanji and 2000 vocabulary, no missing reader UI');
   await p.close();
  }
  await books.close();
 }finally{await browser.close()}
}
test().catch(error=>{console.error('DESKTOP + BOOK REGRESSION FAILED:',error);process.exitCode=1})
 .finally(()=>server.kill());
