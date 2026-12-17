'use strict';
/* Verify real generated sources and browser-rendered chapter lists in all five
 * Complete Books. No artificial or repeated vocabulary passes this test. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const {chromium}=require('playwright-core');
const root=path.resolve(process.argv[2]||'public-site'),port=8934;
const executablePath=process.env.CHROME_PATH||
 ['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(fs.existsSync);
if(!executablePath)throw Error('Chromium is required for the word bank acceptance test');
const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1','--directory',root],{stdio:'ignore'});
(async()=>{
 await new Promise(resolve=>setTimeout(resolve,800));
 const browser=await chromium.launch({executablePath,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const level of ['N5','N4','N3','N2','N1']){
   const filename=path.join(root,'mobile-app','data','book-vocab-'+level+'.json');
   const pack=JSON.parse(fs.readFileSync(filename,'utf8'));
   assert.equal(pack.level,level);
   assert.equal(pack.count,2000);
   assert.equal(pack.words.length,2000);
   assert.equal(new Set(pack.words.map(w=>w.word)).size,2000);
   assert.equal(pack.nativeCount+pack.reviewCount,2000);
   assert(pack.words.every((w,i)=>w.word&&w.reading&&Array.isArray(w.meanings)&&w.meanings.length>0&&
     w.sourceLevel&&(i<pack.nativeCount?w.sourceLevel===level:w.sourceLevel!==level)),
     level+' bad word or source-level provenance');
   const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
   const errors=[];page.on('pageerror',err=>errors.push(err.message));
   try{
    const entry=level==='N1'?level+'/index.html':level+'/master.html';
    const response=await page.goto('http://127.0.0.1:'+port+'/'+entry,
      {waitUntil:'domcontentloaded',timeout:60000});
    assert.equal(response.status(),200);
    await page.locator('#nsBankPanel').waitFor({state:'visible',timeout:16000});
    await page.waitForFunction(()=>document.querySelectorAll('#nsBankList .ns-bank-word').length===20,
      null,{timeout:30000});
    assert.equal(await page.locator('#nsBankPanel').isVisible(),true);
    // Main Book opens the ONE Vocabulary page: no duplicate Lessons card,
    // 25 old lesson records remain behind compatibility links only.
    assert.equal(await page.locator('#nsBankTab').isVisible(),false,
      level+' must not show duplicate numbered Lessons next to Vocabulary/Kanji');
    assert(await page.locator('#nsBankPanel').evaluate(el=>el.classList.contains('ns-global-reference')),
      level+' must open one canonical subject view');
    assert((await page.locator('#nsBankPanel > h2').innerText()).includes('Vocabulary'),
      level+' must use one Vocabulary title');
    assert.equal(await page.locator('#nsBankPanel .ns-bank-kanji').count(),0,
      level+' Kanji entries must not repeat inside global Vocabulary');
    // Exercise old lesson data without advertising a second Book tab.
    await page.evaluate(()=>document.getElementById('nsBankTab').click());
    await page.waitForFunction(()=>document.querySelectorAll('#nsBankList .ns-bank-word').length===20,
      null,{timeout:30000});
    assert.equal(await page.locator('#nsBankChapter option').count(),25);
    await page.locator('#nsCourseIndex summary').click();
    assert.equal(await page.locator('#nsCourseIndexGrid button').count(),25,level+' needs a 25-chapter table of contents');
    await page.locator('#nsCourseIndex summary').click();
    await page.locator('.ns-course-studytools summary').click();
    assert((await page.locator('#nsCourseLang option').count())>=90,level+' course meaning languages missing');
    const originalFuri=await page.locator('#furiganaToggle').isChecked();
    await page.locator('#nsCourseFuri').setChecked(!originalFuri);
    assert.equal(await page.locator('#furiganaToggle').isChecked(),!originalFuri,level+' course furigana did not sync');
    await page.locator('#nsCourseFuri').setChecked(originalFuri);
    await page.locator('.ns-course-studytools summary').click();
    const first=await page.locator('#nsBankList .ns-bank-word-top').first().innerText();
    assert(first.includes(pack.words[0].word),level+' first native/source word missing');
    assert(await page.locator('#nsBankPanel .ns-bank-kanji-list a').count()>0,
      level+' Kanji used in first vocabulary lesson are missing');
    await page.locator('#nsBankChapter').selectOption('1');
    await page.waitForFunction((expected)=>
      !!document.querySelector('#nsBankList .ns-bank-word-top')?.textContent.includes(expected),
      pack.words[Math.round(pack.nativeCount/25)].word,{timeout:12000});
    // Lesson 2 starts at round(nativeCount / 25), not a constant index.
    // N4's smaller native corpus means word[51] can belong to lesson 3.
    const secondLessonWord=pack.words[Math.round(pack.nativeCount/25)].word;
    await page.locator('#nsBankSearch').fill(secondLessonWord);
    await page.waitForFunction(expected=>
      !!Array.from(document.querySelectorAll('#nsBankList .ns-bank-word-top'))
       .find(el=>el.textContent.includes(expected)),
      secondLessonWord,{timeout:15000});
    await page.locator('#nsBankSearch').fill('');
    const globalStart=['N5','N4','N3','N2','N1'].indexOf(level)*25+1;
    assert((await page.locator('.ns-course-focus').innerText()).includes('Lesson '+(globalStart+1)),level+' chapter global numbering mismatch');
    await page.locator('#nsBankChapter').selectOption('24');
    assert((await page.locator('.ns-course-focus').innerText()).includes('Lesson '+(globalStart+24)),level+' final lesson number wrong');
    await page.locator('.ns-course-turn').first().click();
    assert((await page.locator('.ns-course-focus').innerText()).includes('Lesson '+(globalStart+23)),level+' previous chapter failed');
    await page.locator('.ns-course-turn').last().click();
    assert((await page.locator('.ns-course-focus').innerText()).includes('Lesson '+(globalStart+24)),level+' next chapter failed');
    await page.locator('.ns-course-mode').filter({hasText:'Kanji'}).click();
    await page.locator('.ns-course-kanji-item').first().waitFor({state:'visible',timeout:15000});
    // Grammar is now ONE top-level book, not a duplicate lesson subject.
    assert.equal(await page.locator('.ns-course-mode').filter({hasText:'Grammar'}).count(),0,
      level+' must not repeat Grammar inside the lesson navigation');
    assert.equal(await page.locator('.ns-course-mode').filter({hasText:'Particles'}).count(),0,
      level+' particles belong inside the same Grammar Book');
    // Top tabs sit below the sticky Back/Home toolbar on phones. Return to
    // the top like a learner would instead of clicking through an overlay.
    await page.evaluate(()=>window.scrollTo(0,0));
    await page.waitForTimeout(200);
    await page.locator('.tabs button.tab[data-section="grammar"]').click();
    await page.locator('#nsBankPanel .ns-course-grammar').first().waitFor({state:'visible',timeout:15000});
    assert.equal(await page.locator('#nsGrammarLessonFilter').inputValue(),'all',
      level+' top Grammar tab should open the complete merged reference');
    await page.evaluate(()=>document.getElementById('nsBankTab').click());
    // The old Reading tab was renamed to Picture Story + Listen. Its content
    // now opens a five-paragraph original story; source examples remain in a
    // collapsible appendix rather than cluttering the primary reader.
    await page.locator('.ns-course-mode').filter({hasText:'Picture Story + Listen'}).click();
    await page.locator('.ns-picture-story .ns-story-paragraph').first().waitFor({state:'visible',timeout:15000});
    assert.equal(await page.locator('.ns-picture-story .ns-story-paragraph').count(),5,
      level+' story must contain all five distinct paragraphs');
    assert((await page.locator('.ns-picture-story .ns-story-token').count())>20,
      level+' Japanese story words must be individually clickable');
    assert.equal(await page.locator('.ns-picture-story .ns-story-speak-all').count(),1,
      level+' story audio must be available');
    assert.equal(await page.locator('.ns-course-reading-extras').count(),1,
      level+' source reading examples must remain available without duplication');
    assert(await page.locator('#nsCourseStoryDialog').isVisible(),level+' story must open in a dedicated reader');
    assert.equal(await page.locator('#nsBankList .ns-picture-story').count(),0,level+' no second inline story card');
    await page.locator('#nsCourseStoryDialog .ns-course-story-close').click();
    assert(await page.locator('#nsCourseStoryDialog').isHidden(),level+' reader must close cleanly');
    await page.locator('.ns-course-mode').filter({hasText:'Quiz'}).click();
    assert.equal(await page.locator('.ns-course-question').count(),10);
    await page.locator('.ns-course-question').first().locator('.ns-course-option').first().click();
    await page.locator('.ns-course-check').click();
    assert((await page.locator('.ns-course-score').innerText()).includes('Score:'),level+' quiz result missing');
    await page.locator('.ns-course-complete').click();
    const stored=await page.evaluate(l=>JSON.parse(localStorage.getItem('nextstep-course-lessons-v1-'+l)||'{}'),level);
    assert(stored[String(globalStart+24)]?.studied,level+' course progress not saved');
    await page.locator('.tabs button.tab[data-section="kanji"]').click();
    await page.locator('#nsBankList .ns-course-kanji-item').first().waitFor({state:'visible',timeout:15000});
    assert(await page.locator('#nsBankPanel').isVisible(),level+' all Kanji must open inside one textbook');
    assert(await page.locator('#nsBankPanel').evaluate(el=>el.classList.contains('ns-global-reference')),
      level+' all-Kanji view must share the canonical source');
    assert.equal(await page.locator('#nsCurrentLessonIndex .ns-lesson-contents-entry').count(),0,
      level+' duplicate chapter index should stay removed');
    assert.equal(await page.locator('.tabs button.tab[data-section="kanji"]').count(),1,
      level+' Kanji entry must occur only once');
    assert.equal(errors.length,0,level+' JS runtime exception: '+errors.slice(0,3).join('; '));
    console.log('PASS '+level+': one visible Vocabulary/Kanji Book, no duplicate Lessons card, 2000 sourced words, preserved 25 legacy lesson records');
   } finally {await page.close();}
  }
 } finally {await browser.close();}
})().catch(e=>{console.error('WORD BANK TEST FAILED',e);process.exitCode=1}).finally(()=>server.kill());
