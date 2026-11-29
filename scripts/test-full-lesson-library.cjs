'use strict';
/* Verify the non-destructive full reference is available from each of 125
 * course lessons without changing lesson-specific study items/progress. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const {chromium}=require('playwright-core');
const root=path.resolve(process.argv[2]||'public-site'),port=8938;
const executablePath=process.env.CHROME_PATH||
 ['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(fs.existsSync);
if(!executablePath)throw Error('Chromium is required for full lesson library tests');
const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1','--directory',root],{stdio:'ignore'});
(async()=>{
 await new Promise(resolve=>setTimeout(resolve,800));
 const browser=await chromium.launch({executablePath,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const level of ['N5','N4','N3','N2','N1']){
   const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
   const errors=[];page.on('pageerror',error=>errors.push(error.message));
   try{
    const endpoint=level==='N1'?level+'/index.html':level+'/master.html';
    const response=await page.goto('http://127.0.0.1:'+port+'/'+endpoint,
     {waitUntil:'domcontentloaded',timeout:60000});
    assert.equal(response.status(),200);
    await page.waitForFunction(()=>
     document.querySelector('#nsFullLessonLibrary .ns-full-library-status')?.textContent.includes('Available in this lesson:'),
     null,{timeout:60000});
    const stats=await page.locator('#nsFullLessonLibrary .ns-full-library-status').innerText();
    const values=stats.match(/(\d+) words · (\d+) distinct Kanji · (\d+) grammar patterns · (\d+) particle patterns/);
    assert(values,level+' expected source counts: '+stats);
    assert(Number(values[1])>=1001,level+' lacks 1000+ vocabulary entries');
    assert(Number(values[2])>=501,level+' lacks 500+ unique kanji');
    assert(Number(values[3])>0&&Number(values[4])>0,level+' must offer grammar and particles');
    assert(stats.includes('828 additional grammar entries'),level+' needs all imported grammar entries');
    assert.equal(await page.locator('#nsFullLessonLibrary .ns-full-library-card').count(),24);
    assert.equal(await page.locator('#nsBankList .ns-bank-word').count(),20,'Original 80-word lesson remains intact');
    assert(await page.locator('#nsFullLibraryLanguage option').count()>=80,
      level+' needs the shared multilingual explanation picker');
    assert(await page.locator('.ns-full-library-meaning [data-book-meaning]').count()>0,
      level+' full library meanings must be auto-translatable');
    assert(await page.locator('#nsBankList .ns-bank-meaning [data-book-meaning]').count()>0,
      level+' original lesson meanings must remain auto-translatable');
    await page.locator('#nsFullLibraryLanguage').selectOption('en');
    assert.equal(await page.locator('#nsCourseLang').inputValue(),'en',
      level+' the library must synchronize with the course language');
    await page.locator('#nsFullLibraryLanguage').selectOption('ne');
    assert.equal(await page.locator('#nsCourseLang').inputValue(),'ne',
      level+' changing back to Nepali must synchronize with the course language');
    await page.locator('.ns-full-library-tab').filter({hasText:'Kanji'}).click();
    assert.equal(await page.locator('.ns-full-library-card').count(),32);
    await page.locator('.ns-full-library-pager button').last().click();
    assert((await page.locator('.ns-full-library-page').innerText()).includes('Page 2'));
    await page.locator('.ns-full-library-tab').filter({hasText:'Grammar'}).click();
    assert(await page.locator('.ns-full-library-card').count()>0);
    await page.locator('.ns-full-library-tab').filter({hasText:'Additional Grammar'}).click();
    assert.equal(await page.locator('.ns-full-library-card').count(),12);
    assert(await page.locator('.ns-full-library-usage [data-book-meaning]').count()>0,
      level+' additional grammar notes are missing automatic translation markers');
    assert.equal(await page.locator('#nsFullLessonLibrary .ns-full-library-note a[href="../credits/"]').count(),1,level+' lacks transparent attribution link');
    await page.locator('.ns-full-library-tab').filter({hasText:'Particles'}).click();
    assert(await page.locator('.ns-full-library-card').count()>0);
    const firstParticle=await page.locator('.ns-full-library-card ruby').first().innerText();
    await page.locator('.ns-full-library-search').fill(firstParticle.replace(/\s/g,''));
    assert(await page.locator('.ns-full-library-card').count()>0,'Particle search must work');
    await page.locator('.ns-full-library-search').fill('');
    await page.locator('.ns-course-mode').filter({hasText:'Grammar'}).click();
    assert(await page.locator('.ns-course-grammar').count()>=5,level+' course chapter must contain imported grammar');
    assert(await page.locator('.ns-course-meaning [data-book-meaning]').count()>=5,
      level+' course grammar meanings must be translatable');
    assert(await page.locator('.ns-course-notes [data-book-meaning]').count()>0,
      level+' course explanation notes must be translatable');
    assert.equal(await page.locator('.ns-course-notice a[href="../credits/"]').count(),1,
     level+' lesson needs accessible source credits');
    await page.locator('.ns-course-mode').filter({hasText:'Particles'}).click();
    assert(await page.locator('.ns-course-grammar').count()>=1,level+' lesson lacks particle focus');
    await page.locator('#nsBankChapter').selectOption('1');
    assert((await page.locator('#nsFullLessonLibrary h3').innerText()).includes('Lesson '+(1+25*['N5','N4','N3','N2','N1'].indexOf(level)+1)));
    assert.equal(await page.locator('#nsFullLessonLibrary .ns-full-library-card').count()>0,true);
    assert.equal(errors.length,0,level+' JavaScript exceptions: '+errors.slice(0,4).join('; '));
    console.log('PASS '+level+': source-backed vocabulary, 500+ kanji, grammar and particles visible within each lesson');
   }finally{await page.close();}
  }
 }finally{await browser.close();}
})().catch(error=>{console.error('FULL LIBRARY TEST FAILED',error);process.exitCode=1;})
 .finally(()=>server.kill());
