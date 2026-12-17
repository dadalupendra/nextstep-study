'use strict';
/* One Grammar Book across N5-N1: no duplicate native/course cards, no extra
 * Grammar catalog in the Vocabulary/Kanji reference, while preserving all
 * source-based lesson content and the selected explanation language. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const {chromium}=require('playwright-core');
const root=path.resolve(process.argv[2]||'public-site'),port=8938;
const executablePath=process.env.CHROME_PATH||
 ['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(fs.existsSync);
if(!executablePath)throw Error('Chromium is required for unified Grammar Book tests');
const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1','--directory',root],{stdio:'ignore'});
(async()=>{
 await new Promise(resolve=>setTimeout(resolve,800));
 const browser=await chromium.launch({executablePath,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const [tier,level] of ['N5','N4','N3','N2','N1'].entries()){
   const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
   const errors=[];page.on('pageerror',error=>errors.push(error.message));
   try{
    const endpoint=level==='N1'?level+'/index.html':level+'/master.html';
    const res=await page.goto('http://127.0.0.1:'+port+'/'+endpoint+
     '?section=course&lesson='+(tier*25+1)+'&subject=grammar',
     {waitUntil:'domcontentloaded',timeout:60000});
    assert.equal(res.status(),200);
    await page.waitForFunction(()=>
     document.querySelector('.ns-course-grammar-paper') &&
     document.querySelector('#nsFullLessonLibrary .ns-full-library-status')?.textContent.includes('Available in this lesson:'),
     null,{timeout:60000});
    assert(await page.locator('#nsBankPanel').isVisible(),level+' book not visible');
    assert(await page.locator('.workarea').isHidden(),level+' duplicate original Grammar panel must stay hidden');
    assert.equal(await page.locator('#nsFullLessonLibrary .ns-full-library-tab').count(),2,
     level+' must have only Vocabulary and Kanji reference tabs');
    assert.equal(await page.locator('#nsFullLessonLibrary .ns-full-library-tab').filter({hasText:'Grammar'}).count(),0);
    // The reference vocabulary and kanji still exist but stay hidden while
    // the learner uses the top-level Grammar Book.
    const stats=await page.locator('#nsFullLessonLibrary .ns-full-library-status').textContent();
    const counts=stats.match(/(\d+) words · (\d+) distinct Kanji/);
    assert(counts,level+' missing original source-backed reference counts: '+stats);
    assert(Number(counts[1])>=1001&&Number(counts[2])>=501,
      level+' reference materials incomplete');
    assert.equal(await page.locator('#nsFullLessonLibrary .ns-full-library-card').count(),24);
    assert.equal(await page.locator('#nsFullLessonLibrary').isVisible(),false,
      level+' must hide the duplicate Vocabulary/Kanji reference page inside the single Grammar Book');
    assert.equal(await page.locator('.ns-course-mode').filter({hasText:'Grammar'}).count(),0,
      level+' must not duplicate Grammar inside the numbered Lessons');
    assert.equal(await page.locator('.ns-course-mode').filter({hasText:'Particles'}).count(),0,
      level+' particle references belong to the single Grammar Book');
    assert.equal(await page.locator('.ns-course-grammar-scope').count(),0,
      level+' no second This lesson / All Grammar navigation');
    assert(await page.locator('.ns-course-grammar-paper').count()>=3,level+' all grammar must remain');
    const first=page.locator('.ns-course-grammar-paper').first();
    assert.equal(await first.locator('.ns-course-formation').count(),1);
    assert.equal(await first.locator('.ns-course-meaning').count(),1);
    assert(await page.locator('.ns-course-meaning [data-book-meaning]').count()>=3,
      level+' grammar explanations must support chosen language');
    assert(await page.locator('.ns-course-grammar-sample').count()>=1,
      level+' original Japanese examples must be kept');
    // The compact canonical navigation owns the meaning-language selector.
    // If that enhancement is unavailable, the original course control stays usable.
    const compact=page.locator('#nsSingleLanguage');
    const usingCompact=await compact.count()>0 && await compact.isVisible();
    if(!usingCompact)await page.locator('.ns-course-studytools summary').click();
    const lang=usingCompact?compact:page.locator('#nsCourseLang');
    assert.equal(await lang.locator('option').count()>=80,true,
      level+' needs all languages in the canonical Grammar Book');
    await lang.selectOption('en');
    assert.equal(await page.locator('#nsFullLibraryLanguage').inputValue(),'en');
    await lang.selectOption('ne');
    assert.equal(await page.locator('#nsFullLibraryLanguage').inputValue(),'ne');
    const filter=page.locator('#nsGrammarLessonFilter');
    assert.equal(await filter.inputValue(),'all');
    assert.equal(await page.locator('.ns-course-grammar-paper').count(),12,
      level+' must paginate the full merged Grammar reference');
    assert((await page.locator('.ns-course-grammar-count').innerText()).includes('unique grammar patterns'));
    // Verify the full licensed + original Grammar data is present exactly
    // once, preserving original meanings, formation and all examples.
    const combined=await page.evaluate(()=>window.NextStepCourseBook.grammarSummary());
    const normal=value=>String(value||'').normalize('NFKC')
      .replace(/[～〜~]/g,'〜').replace(/\s+/g,'').trim();
    const actual=new Map(combined.map(g=>[normal(g.pattern),g]));
    assert.equal(actual.size,combined.length,level+' must have zero duplicate Grammar cards');
    const originals=JSON.parse(fs.readFileSync(path.join(root,level,'data','grammar.json'),'utf8'));
    const extraFile=path.join(root,'mobile-app','data','hanabira-grammar-'+level+'.json');
    const additional=JSON.parse(fs.readFileSync(extraFile,'utf8'));
    for(const source of originals){
      const present=actual.get(normal(source.pattern));
      assert(present,level+' original pattern missing: '+source.pattern);
      if(source.meaning)assert(present.meaning.includes(source.meaning),level+' original meaning lost');
      if(source.formation)assert(present.formation.includes(source.formation),level+' original formation lost');
      if(source.notes)assert(present.notes.includes(source.notes),level+' original usage notes lost');
      assert(present.exampleCount>=(source.examples||[]).filter(x=>x.ja).length,
        level+' source examples missing for '+source.pattern);
    }
    for(const extra of additional){
      const pattern=String(extra.title||'').trim();
      if(pattern&&extra.short_explanation){
        const present=actual.get(normal(pattern));
        assert(present,level+' supplementary pattern missing: '+pattern);
        assert(present.meaning.includes(String(extra.short_explanation).trim()),
          level+' supplementary meaning missing: '+pattern);
      }
    }
    const foundation=JSON.parse(fs.readFileSync(path.join(root,'N5','data','grammar.json'),'utf8'));
    for(const row of foundation.filter(r=>Array.isArray(r.tags)&&r.tags.includes('particle'))){
      assert(actual.has(normal(row.pattern)),level+' foundational particle missing: '+row.pattern);
    }
    assert((await page.locator('.ns-course-grammar-count').innerText()).includes(String(combined.length)),
      level+' combined Grammar count incorrect');

    await page.locator('.ns-course-grammar-pages button').last().click();
    assert((await page.locator('.ns-course-grammar-page-index').innerText()).includes('Page 2'));
    await filter.selectOption(String(tier*25+2));
    assert(await page.locator('.ns-course-grammar-paper').count()>=1,
      level+' filtering must keep associated patterns in the same Book');
    await filter.selectOption('all');
    assert.equal(await page.locator('.ns-course-grammar-paper').count(),12);
    assert(await page.locator('.tabs button.tab[data-section="grammar"].active').isVisible(),
      level+' top Grammar tab should remain the single selected entry');
    assert(await page.locator('#nsBankPanel').isVisible());
    assert(await page.locator('.workarea').isHidden());
    assert.equal(await page.locator('#nsFullLessonLibrary .ns-full-library-note a[href="../credits/"]').count(),1);
    assert.equal(errors.length,0,level+' JS exceptions: '+errors.slice(0,4).join('; '));
    console.log('PASS '+level+': one Grammar Book, one Formation, full source catalog, and synchronized language choice');
   }finally{await page.close();}
  }
 }finally{await browser.close();}
})().catch(error=>{console.error('UNIFIED GRAMMAR BOOK TEST FAILED',error);process.exitCode=1;})
 .finally(()=>server.kill());
