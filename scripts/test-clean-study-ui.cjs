#!/usr/bin/env node
'use strict';
/* NextStep clean UI regression: verify the published files and, optionally,
 * follow the real phone-size navigation in Chromium. No fake content or network APIs.
 */
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||'public-site');
const browserRequested=process.argv.includes('--browser');
function read(file){return fs.readFileSync(path.join(root,file),'utf8')}
function count(source,pattern){return [...source.matchAll(pattern)].length}
const levels=['N5','N4','N3','N2','N1'];
const names=['home','books','level','exams'];
for(const name of names){
 const html=read('mobile-app/'+name+'.html');
 assert(html.includes('nextstep-ui.css'),'Missing standalone style: '+name);
 assert(html.includes('nextstep-ui.js'),'Missing mobile navigation script: '+name);
 assert(html.includes('nextstep-i18n.js'),'Missing live UI translation script: '+name);
 assert(!html.includes('data-ns-navigation='),'Duplicate global navigation: '+name);
 assert(!html.includes('data-ns-current-design='),'Old global theme conflicts with '+name);
 const nav=html.match(/<nav class="ns-bottom"[\s\S]*?<\/nav>/)?.[0]||'';
 assert.equal(count(nav,/data-link=/g),5,'Five tabs only: '+name);
}
const home=read('mobile-app/home.html');
assert.equal(count(home,/class="ns-feature-card/g),2,'Home needs exactly Japanese + Korean');
assert(home.includes('data-link="dictionary"')&&home.includes('data-link="daily"'),'Top study tools are missing');
assert.equal(count(home,/data-level-link="N[1-5]"/g),0,'Home should not duplicate JLPT levels beside the country photo cards');
assert(!home.includes('class="ns-side-library"'),'Obsolete JLPT sidebar should be removed');
const books=read('mobile-app/books.html');
assert.equal(count(books,/data-level-link="N[1-5]"/g),5,'Books should list five levels only');
const level=read('mobile-app/level.html');
for(const name of ['kanji','vocab','grammar','exam','story'])assert(level.includes('data-subject="'+name+'"'),'Missing subject: '+name);
assert.equal(count(level,/data-subject=/g),5,'Exactly five study options per JLPT book');
const exams=read('mobile-app/exams.html');
assert.equal(count(exams,/data-exam-level=/g),5,'Exam chooser must show N5–N1 only');
assert(!exams.includes('data-exam-level="Korean"'),'Exam chooser must not duplicate Korean exams');
const paperView=read('exams/fulltest-ui.js'),legacyExam=read('exams/index.html');
assert(paperView.includes("location.assign(new URL('../mobile-app/exams.html',location.href).href)"),
 'Paper-list Back must return to one clean Exam level chooser');
assert(legacyExam.includes('data-nextstep-exam-entry')&&legacyExam.includes("location.replace(new URL('../mobile-app/exams.html',location.href).href)"),
 'Legacy no-level exam must redirect to the clean Exam chooser');
new (require('node:vm').Script)(paperView,{filename:'fulltest-ui.js'});
const homeJS=read('mobile-app/nextstep-ui.js'),readerJS=read('mobile-app/clean-five-reader.js');
const readerCSS=read('mobile-app/clean-five-reader.css');
new (require('node:vm').Script)(homeJS,{filename:'nextstep-ui.js'});
new (require('node:vm').Script)(read('mobile-app/nextstep-i18n.js'),{filename:'nextstep-i18n.js'});
assert(homeJS.includes('i18n?.apply(chosen)'),'Apply language must translate actual screen text');
new (require('node:vm').Script)(readerJS,{filename:'clean-five-reader.js'});
assert(homeJS.includes("subject','reading'"),'Story deep-link is not connected');
assert(readerJS.includes("app.openStory()"),'Story open action is missing');
assert(readerCSS.includes('.ns-study-toolbar'),'Duplicate legacy study toolbar not hidden');
const kanjiBook=read('mobile-app/book-word-bank.js');
assert(kanjiBook.includes('const sourceLevel=String(entry?.sourceLevel||entry?.level||level).toUpperCase()'),
  'Kanji reference must keep the true source level');
assert(kanjiBook.includes('supplementary.push({...entry,sourceLevel})'),
  'Cross-level references must be clearly tagged and deduplicated');
assert(kanjiBook.includes("field.id='nsKanjiSearch'"),
  'Every Book must offer a searchable Kanji list');
assert(readerCSS.includes('#nsKanjiCountNotice'),
  'Kanji core vs cross-level total must be readable');
const compounds=JSON.parse(read('mobile-app/data/book-2kanji-compounds.json'));
assert(compounds.count>0&&compounds.words.length===compounds.count,
 'Two-Kanji compound index must contain genuine sourced words');
const n5Kanji=new Set(JSON.parse(read('mobile-app/data/book-kanji-N5.json')).items.map(k=>k.character));
const compoundSample=compounds.words.find(w=>[...w.word].some(ch=>n5Kanji.has(ch)));
assert(compoundSample,'No two-Kanji compound matches the N5 Book reference');
const compoundGlyph=[...compoundSample.word].find(ch=>n5Kanji.has(ch));
assert(kanjiBook.includes("'ns-vocab-scope'"),'The Book must offer all/core/review vocabulary filters');
assert(kanjiBook.includes("book-2kanji-compounds.json"),'Kanji cards must load genuine double-Kanji vocabulary');

for(const n of levels){
 const html=read(n+'/'+(n==='N1'?'index.html':'master.html'));
 assert(html.includes('clean-five-reader.css')&&html.includes('clean-five-reader.js'),
  'Five-section reader is missing: '+n);
 if(html.includes('data-ns-current-design=')){
  assert(html.lastIndexOf('clean-five-reader.css')>html.lastIndexOf('data-ns-current-design='),
    'Purple reader CSS must load after the old global stylesheet: '+n);
 }
}
console.log('PASS clean NextStep structure: two books, N5–N1, five subjects, exam-only and Kanji source isolation.');
if(!browserRequested)process.exit(0);
const {spawn}=require('node:child_process');
const {chromium}=require('playwright-core');
const chrome=process.env.CHROME_PATH||['/usr/bin/chromium','/usr/bin/google-chrome','/usr/bin/google-chrome-stable'].find(fs.existsSync);
if(!chrome)throw Error('Chromium is required for real 390px browser testing');
const port=8987,base='http://127.0.0.1:'+port;
const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1','--directory',root],{stdio:'ignore'});
let browser;
(async()=>{
 await new Promise(resolve=>setTimeout(resolve,900));
 browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
 const errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 async function visit(url){
  const response=await page.goto(base+url,{waitUntil:'domcontentloaded',timeout:20000});
  assert.equal(response.status(),200,'HTTP 200 '+url);
 }
 async function noOverflow(label){
  const width=await page.evaluate(()=>document.documentElement.scrollWidth);
  assert(width<=392,'Horizontal overflow on '+label+': '+width+' px');
 }
 await visit('/mobile-app/home.html');
 assert.equal(await page.locator('.ns-feature-card').count(),2);
 // Switching language must change the actual Home labels and persist on reload.
 await page.locator('#openLanguage').click();
 assert((await page.locator('#nsLanguageSelect option').count())>=150,'Full language catalog missing');
 await page.locator('#nsLanguageSelect').selectOption('en');
 await page.locator('#saveLanguage').click();
 assert.equal((await page.locator('#booksTitle').innerText()).trim(),'Start learning');
 assert.equal((await page.locator('#nsCurrentLocale').innerText()).trim(),'EN');
 await page.reload({waitUntil:'domcontentloaded'});
 assert.equal((await page.locator('#booksTitle').innerText()).trim(),'Start learning','Saved UI language lost after reload');
 await page.locator('#openLanguage').click();
 await page.locator('#nsLanguageSelect').selectOption('ja');
 await page.locator('#saveLanguage').click();
 assert.equal((await page.locator('#booksTitle').innerText()).trim(),'学習を始めましょう','Japanese Home text did not change');
 await page.locator('#openLanguage').click();
 await page.locator('#nsLanguageSelect').selectOption('fr');
 assert(await page.locator('#nsLanguageStatus').isVisible(),'Unsupported language fallback must be disclosed');
 await page.locator('#saveLanguage').click();
 assert.equal((await page.locator('#booksTitle').innerText()).trim(),'Start learning','Fallback to English must be explicit');
 await page.locator('#openLanguage').click();
 await page.locator('#nsLanguageSelect').selectOption('ne');
 await page.locator('#saveLanguage').click();
 assert.equal((await page.locator('#booksTitle').innerText()).trim(),'पढ्न सुरु गर्नुहोस्');

 await noOverflow('Home');
 await page.locator('.ns-feature-jp').click();
 await page.waitForURL(/\/mobile-app\/books\.html/);
 assert.equal(await page.locator('.ns-level-list>a').count(),5);
 await noOverflow('Books');
 await page.locator('[data-level-link="N5"]').last().click();
 await page.waitForURL(/\/mobile-app\/level\.html\?level=N5/);
 await page.waitForFunction(()=>document.querySelector('[data-study-level]')?.textContent==='N5');
 assert.equal(await page.locator('.ns-five-subjects>a').count(),5);
 for(const subject of ['kanji','vocab','grammar','exam','story']){
  const url=await page.locator('[data-subject="'+subject+'"]').getAttribute('href');
  assert(url&&url.includes('N5'),'N5 '+subject+' must use only N5 content');
 }
 await noOverflow('N5 chooser');
 // Preview=1 bypasses the old test-only classic-reader guard.
 await visit('/N5/master.html?section=kanji&preview=1');
 await page.waitForFunction(()=>document.body.classList.contains('ns-five-only'),null,{timeout:15000});
 assert.equal(await page.locator('.ns-five-menu > *').count(),5);
 assert(await page.locator('.ns-study-toolbar').isHidden(),'Old toolbar is still visible');
 await page.locator('.ns-reader-settings>summary').click();
 assert(await page.locator('#nsSingleLanguage').isVisible(),'Language controls must be reachable');
 await page.waitForFunction(()=>{
   const note=document.querySelector('#nsKanjiCountNotice')?.textContent||'';
   const match=note.match(/जम्मा\s+(\d+)\s+फरक Kanji/);
   return match&&Number(match[1])>=1000;
 },null,{timeout:30000});
 assert.equal(await page.locator('.ns-single-kanji-filter-button').count(),2,
  'One Kanji section needs all-source and core switches');
 await page.locator('#nsKanjiSearch').fill('日');
 await page.waitForFunction(()=>document.querySelector('.ns-course-kanji-result-count'));
 await page.locator('#nsKanjiSearch').fill('');
  await noOverflow('N5 Kanji');
 // The same Kanji card expands genuine two-character words with readings and meanings.
 await page.waitForFunction(()=>document.querySelector('.ns-course-compounds-summary')
  ?.textContent.includes('स्रोतमा'),null,{timeout:30000});
 await page.locator('#nsKanjiSearch').fill(compoundGlyph);
 const chosen=page.locator('.ns-course-kanji-item').filter({
  has:page.locator('summary strong').filter({hasText:compoundGlyph})
 }).first();
 await chosen.locator('summary').first().click();
 await chosen.locator('.ns-course-compound-item').first().waitFor({state:'visible',timeout:10000});
 assert((await chosen.locator('.ns-course-compound-meaning').first().innerText()).trim().length>0,
  'Two-Kanji compound meaning is missing');
 assert((await chosen.locator('.ns-course-compound-reading').first().innerText()).trim().length>0,
  'Two-Kanji compound reading is missing');
 await page.locator('.ns-five-menu button').filter({hasText:'शब्दावली'}).click();
 await page.locator('.ns-vocab-scope-button').first().waitFor({state:'visible',timeout:15000});
 assert.equal(await page.locator('.ns-vocab-scope-button').count(),3,
  'Vocabulary needs All / native core / cross-level review controls');
 assert((await page.locator('.ns-vocab-scope-button').first().innerText()).includes('2,000'),
  'Main Vocabulary must show all 2,000 genuine words rather than only native entries');
 assert.equal(await page.locator('#nsBankList .ns-bank-word').count(),20);
 await noOverflow('N5 2000-word Vocabulary');

 await visit('/mobile-app/exams.html');
 assert.equal(await page.locator('[data-exam-level]').count(),5);
 await noOverflow('Exam chooser');
 // A paper level's Back must go to the NEW chooser, never the old built-in grid.
 await page.locator('[data-exam-level="N2"]').click();
 await page.waitForURL(url=>url.pathname==='/exams/'&&url.searchParams.get('level')==='N2',{timeout:15000});
 await page.locator('.fulltest-back').waitFor({state:'visible',timeout:15000});
 await page.locator('.fulltest-back').click();
 await page.waitForURL(url=>url.pathname==='/mobile-app/exams.html',{timeout:15000});
 assert.equal(await page.locator('[data-exam-level]').count(),5,'Paper Back must return to the five-level clean Exam page');
 await noOverflow('Exam Back');
 // Direct visits to the old no-level route are also redirected for learners.
 await visit('/exams/?preview=1');
 await page.waitForURL(url=>url.pathname==='/mobile-app/exams.html',{timeout:15000});
 assert.equal(await page.locator('[data-exam-level]').count(),5);
 assert.equal(errors.length,0,'Browser exceptions: '+errors.join('; '));
 console.log('PASS 390px browser navigation, N5 reader, reachable language settings, exam chooser, no overflow.');
})().catch(err=>{console.error('CLEAN STUDY UI BROWSER TEST FAILED:',err);process.exitCode=1})
.finally(async()=>{if(browser)await browser.close();server.kill()});
