'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const {chromium}=require('playwright-core');
const ROOT=path.resolve(process.argv[2]||'public-site'),PORT=8924;
const browserPath=process.env.CHROME_PATH||['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(fs.existsSync);
if(!browserPath)throw Error('Chromium browser required for tests');
const server=spawn('python3',['-m','http.server',String(PORT),'--bind','127.0.0.1','--directory',ROOT],{stdio:'ignore'});
(async()=>{
 await new Promise(resolve=>setTimeout(resolve,750));
 const browser=await chromium.launch({executablePath:browserPath,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const level of ['N1','N2','N3','N4','N5']){
   const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
   const page=await ctx.newPage();
   const expected=level==='N1'?'/N1/':'/'+level+'/master.html';
   // Normal Library links must go straight to the one canonical Book.
   await page.goto('http://127.0.0.1:'+PORT+'/mobile-app/learn.html?level='+level+'&section=original',{waitUntil:'domcontentloaded'});
   await page.waitForURL(url=>url.pathname.endsWith(expected),{timeout:12000});
   assert(page.url().includes(expected),'Book should open directly, without another menu');
   assert(new URL(page.url()).searchParams.get('section')==='course',level+' should land in the integrated numbered course');
   await page.locator('#nsBankTab').waitFor({state:'visible',timeout:16000});
   await page.waitForFunction(()=>document.querySelectorAll('#nsBankList .ns-bank-word').length===20,null,{timeout:30000});
   assert.equal(await page.locator('#nsBankChapter option').count(),25,level+' requires 25 continuous lessons');
   const courseFirst=(['N5','N4','N3','N2','N1'].indexOf(level)*25+1);
   assert((await page.locator('.ns-course-focus').innerText()).includes('Lesson '+courseFirst),level+' first course lesson wrong');
   // Textbook worksheets reuse the existing 25 lessons, with one visible day navigator.
   assert.equal(await page.locator('#nsBankPanel .ns-textbook-day').count(),7,
     level+' must expose exactly seven textbook days');
   assert.equal(await page.locator('#nsBankPanel .ns-textbook-day[aria-pressed="true"]').count(),1,
     level+' must select exactly one current day');
   await page.locator('#nsBankPanel .ns-textbook-day').nth(6).click();
   await page.waitForFunction(()=>document.querySelectorAll('#nsBankList .ns-week-question').length===20,
     null,{timeout:16000});
   assert.equal(await page.locator('#nsBankList .ns-week-nav').isHidden(),true,
     level+' weekly worksheet must not show a second day navigator');
   assert.equal(await page.locator('#nsBankList .ns-week-answers[hidden]').count(),1,
     level+' answer key must start hidden');
   for(const question of await page.locator('#nsBankList .ns-week-question').all()){
     await question.locator('.ns-week-choice').first().click();
   }
   await page.locator('#nsBankList .ns-week-check').click();
   assert.equal(await page.locator('#nsBankList .ns-week-answers:not([hidden]) .ns-week-answer').count(),20,
     level+' must explain all 20 review answers');
   assert((await page.locator('#nsBankList .ns-week-result').innerText()).includes('/ 20'),
     level+' weekly score must have 20 questions');
   await page.locator('#nsBankPanel .ns-textbook-day').nth(1).click();
   assert((await page.locator('#nsBankList .ns-week-grammar').count())>0,
     level+' Day 2 must show lesson grammar without a duplicate Grammar Book');
   await page.locator('#nsBankPanel .ns-textbook-day').first().click();
   assert((await page.locator('#nsBankList .ns-week-word').count())>0,
     level+' Day 1 must show original lesson words');
   const storyControl=page.locator('#ns-reader-story-btn');
   await storyControl.waitFor({state:'visible',timeout:12000});
   assert.equal(await page.locator('.tabs #ns-reader-story-btn').count(),1,
     level+' exactly one Picture Story entry is present in the primary Book navigation');
   await storyControl.click();
   await page.locator('.ns-picture-story .ns-story-paragraph').first().waitFor({state:'visible',timeout:14000});
   assert.equal(await page.locator('.ns-picture-story .ns-story-paragraph').count(),5,
     level+' Book top Story button must open the selected lesson’s five reading paragraphs');
   assert(page.url().includes('subject=reading'),level+' Picture Story deep link must be shareable');
   assert(await page.locator('#nsCourseStoryDialog').isVisible(),level+' reader must open as dialog');
   assert.equal(await page.locator('#nsBankList .ns-picture-story').count(),0,level+' no duplicate inline story');
   await page.locator('#nsCourseStoryDialog .ns-course-story-close').click();
   await page.locator('.tabs button.tab[data-section="kanji"]').click();
   assert(await page.locator('#nsBankPanel').isVisible(),level+' Kanji must remain in the same canonical Book');
   assert((await page.locator('#nsBankList .ns-course-kanji-item').count())>0,level+' source-backed Kanji cards must appear');
   await page.locator('#nsBookLanguage').waitFor({state:'attached',timeout:12000});
   assert.equal(await page.locator('.ns-book-toolbar').count(),1,'Japanese textbook toolbar must exist');
   assert((await page.locator('#nsBookLanguage option').count())>=90,'Book should expose 90+ reader language selections');
   assert.equal(await page.locator('.ns-book-actions button').count(),3);
   assert.equal(await page.locator('body.ns-japanese-book').count(),1);
   await page.locator('#ns-reader-jump').waitFor({state:'visible',timeout:12000});
   assert.equal(await page.locator('body.ns-reader-clean').count(),1,'Simplified reading mode must be active on every book');
   assert.equal(await page.locator('.level-jump').isVisible(),false,'Duplicate level navigation must be hidden');
   assert.equal(await page.locator('.topbar').isVisible(),false,'Duplicate book header must be hidden');
   assert.equal(await page.locator('.ns-reader-options').count(),1,'All reader settings must remain available');
   // Navigation was deliberately flattened: no old hidden 'More' menu.
   // Check the actual visible destinations instead of testing the removed UI.
   // Exactly one entry for each subject, plus one compact level/language toolbar.
   for(const name of ['kanji','vocab','grammar','quiz']){
    assert.equal(await page.locator('.tabs button.tab[data-section="'+name+'"]').count(),1,
      level+' duplicated '+name+' subject button');
   }
   assert.equal(await page.locator('.tabs .ns-single-listening').count(),1,
      level+' needs one Listening destination');
   assert.equal(await page.locator('.tabs .ns-single-daily').count(),1,
      level+' needs one Daily Challenge destination');
   assert.equal(await page.locator('.tabs #ns-reader-story-btn').count(),1,
      level+' needs one Reading destination');
   assert.equal(await page.locator('#nsSingleLevel option').count(),5,
      level+' needs N5–N1 level switcher');
   assert((await page.locator('#nsSingleLanguage option').count())>=90,
      level+' needs selected-language explanations in the single Book');
   assert.equal(await page.locator('#nsSingleTextSize option').count(),3,
      level+' reader size option missing');
   assert.equal(await page.locator('.ns-reader-quick-link').count(),1,
      level+' old duplicated shortcut links must be removed');
   assert.equal(await page.locator('.ns-reader-more').count(),0,'Removed More menu must not return');
   await page.locator('#ns-reader-options > summary').click();
   assert(await page.locator('#furiganaToggle').isVisible(),'Furigana option must stay available in tools');
   assert(await page.locator('#nsBookLanguage').isVisible(),'All explanation languages must stay available in tools');
   await page.locator('#ns-reader-options > summary').click();
   await page.locator('#nsBankTab').click();
   const contents=page.locator('#nsCourseIndex');
   await contents.locator('summary').click();
   assert.equal(await page.locator('#nsCourseIndexGrid button').count(),25,
     level+' must have exactly 25 lesson entries');
   await contents.locator('summary').click();

   assert.equal(await page.locator('#nsBookMainTitle').count(),1,level+' must present only one Complete Book title');
   assert.equal(await page.locator('.hero a').filter({hasText:'Original reader'}).count(),0,level+' must not show a separate original reader button');
   assert.equal(await page.locator('.tabs button.tab[data-section="kanji"]').count(),1,level+' main book must keep native Kanji');
   if(level!=='N1'){
     const more=page.locator('#nsBookMoreTab'),inside=page.locator('#nsBookMorePanel');
     assert.equal(await more.count(),1,level+' needs integrated additional chapters');
     assert.equal(await inside.isHidden(),true,level+' legacy chapters should load on demand');
     await page.locator('#ns-reader-options > summary').click();
     await more.click();
     assert(await inside.isVisible(),level+' integrated chapter tab did not open');
     const integratedSource=await page.locator('#nsBookLegacyFrame').getAttribute('src');
     assert(integratedSource?.includes('/'+level+'/index.html?insideBook=1'),level+' legacy content must be embedded at its original level-specific path');
     assert(page.url().includes('section=extra'),level+' must deep-link integrated chapters');
     await page.locator('.tabs button.tab[data-section="vocab"]').click();
     assert(await inside.isHidden(),level+' main vocabulary should close embedded chapters');
     assert(page.url().includes('section=vocab'),level+' must restore native section deep link');
   }
   const style=await page.evaluate(()=>{
     const paper=document.querySelector('#itemsView');
     const s=getComputedStyle(paper);
     return {border:s.borderTopStyle,background:s.backgroundColor,lines:s.backgroundImage};
   });
   assert.notEqual(style.border,'none','The learning paper must have a visible notebook border');
   assert.notEqual(style.background,'rgba(0, 0, 0, 0)','The textbook must retain an opaque readable paper');
   console.log('PASS '+level+' direct Complete Books navigation without duplicate collection, textbook reader and language controls');
   await page.goto('http://127.0.0.1:'+PORT+'/mobile-app/learn.html?level='+level+'&section=vocab',{waitUntil:'domcontentloaded'});
   await page.waitForURL(url=>url.pathname.endsWith(expected)&&url.searchParams.get('section')==='vocab',{timeout:12000});
   assert(page.url().includes(expected),'Vocabulary must redirect to the same canonical level Book');
   if(level!=='N1'){
     const oldReader=level+'/index.html';
     await page.goto('http://127.0.0.1:'+PORT+'/'+oldReader,{waitUntil:'domcontentloaded',timeout:35000});
     await page.waitForURL(url=>url.pathname.endsWith('/'+level+'/master.html')&&url.searchParams.get('section')==='course',{timeout:25000});
     assert.equal(await page.locator('#nsBookMainTitle').count(),1,level+' old link must open one Complete Book');
     await page.waitForFunction(()=>document.querySelectorAll('#nsBankList .ns-bank-word').length===20,null,{timeout:30000});
     assert((await page.locator('.ns-course-focus').innerText()).includes('Lesson '+(['N5','N4','N3','N2','N1'].indexOf(level)*25+1)),level+' canonical course first lesson missing');
     await page.locator('#ns-reader-options > summary').click();
     await page.locator('#nsBookMoreTab').click();
     const framed=page.locator('#nsBookLegacyFrame');
     await framed.waitFor({state:'attached',timeout:15000});
     await page.waitForFunction(()=>document.querySelector('#nsBookLegacyFrame')?.getAttribute('src')?.includes('insideBook=1'),null,{timeout:20000});
     assert((await framed.getAttribute('src'))?.includes('insideBook=1'),level+' original lessons must stay available inside canonical book');
     await page.goto('http://127.0.0.1:'+PORT+'/'+oldReader+'?book=grammar',{waitUntil:'domcontentloaded',timeout:35000});
     await page.waitForURL(url=>url.pathname.endsWith('/'+level+'/master.html')&&url.searchParams.get('legacyBook')==='grammar',{timeout:25000});
     await page.waitForFunction(()=>document.querySelector('#nsBookLegacyFrame')?.getAttribute('src')?.includes('book=grammar'),null,{timeout:20000});
     assert((await page.locator('#nsBookLegacyFrame').getAttribute('src'))?.includes('book=grammar'),level+' legacy grammar deep link must be preserved');
   }
   await ctx.close();
  }
 }finally{await browser.close()}
})().catch(error=>{console.error('COMPLETE BOOK TEST FAILED:',error);process.exitCode=1}).finally(()=>server.kill());
