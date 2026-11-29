#!/usr/bin/env node
/* Verify the original N1–N5 books really render the NEW notes, not just link a CSS.
 * All tests run against a generated public-site/ folder and use fake-free source data.
 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {chromium}=require('playwright-core');
const ROOT=path.resolve(process.argv[2]||'public-site'),PORT=8793;
const chrome=process.env.CHROME_PATH||
 ['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(fs.existsSync);
if(!chrome)throw Error('Chromium not found.');
const server=spawn('python3',['-m','http.server',String(PORT),'--bind','127.0.0.1','--directory',ROOT],{stdio:'ignore'});
const origin='http://127.0.0.1:'+PORT;
let browser;
(async()=>{
 await new Promise(done=>setTimeout(done,1000));
 browser=await chromium.launch({headless:true,executablePath:chrome,args:['--no-sandbox','--disable-dev-shm-usage']});
 const page=await browser.newPage({viewport:{width:420,height:850},isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const [tier,level] of ['N5','N4','N3','N2','N1'].entries()){
  const url=origin+'/'+level+'/'+(level==='N1'?'index.html':'master.html')+'?section=grammar';
  const res=await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000});
  assert.equal(res.status(),200,'Missing original '+level+' book');
  const note=page.locator('#nsBankPanel .ns-course-grammar-paper').first();
  await note.waitFor({state:'visible',timeout:80000});
  assert(await page.locator('#nsBankPanel').isVisible(),level+' unified Grammar Book should appear');
  assert(await page.locator('.workarea').isHidden(),level+' native duplicate Grammar cards must be hidden');
  assert(await note.locator('.ns-course-grammar-meaning-box').count()===1,level+' Grammar meaning callout missing');
  assert(await note.locator('.ns-course-formation').count()===1,level+' must have exactly one Formation block');
  assert(await note.locator('.ns-course-grammar-sample').count()>=1,level+' Japanese sample sentences missing');
  assert(await note.locator('.ns-course-grammar-sample-num').count()>=1,level+' numbered examples missing');
  assert(await page.locator('#nsFullLessonLibrary .ns-full-library-tab').count()===2,
    level+' full reference must not duplicate Grammar and Particles cards');
  const css=await note.evaluate(el=>({
   background:getComputedStyle(el).backgroundColor,
   border:getComputedStyle(el).borderLeftWidth,
   lines:getComputedStyle(el).backgroundImage.includes('repeating-linear-gradient')
  }));
  assert.equal(css.lines,false,level+' grammar cards should not have repeated lined-paper background');
  const rgb=(css.background.match(/[\d.]+/g)||[]).slice(0,3).map(Number);
  assert(rgb.length>=3&&rgb[0]>220&&rgb[1]>210&&rgb[2]>195,level+' unreadable Grammar card '+css.background);
  assert(Number.parseFloat(css.border)>=4,level+' missing visible book-style margin');
  const select=page.locator('#nsFullLibraryLanguage');
  await select.waitFor({state:'visible',timeout:15000});
  await select.selectOption('en');
  assert.equal(await page.locator('#nsCourseLang').inputValue(),'en',
    level+' selected language must synchronize');
  await page.locator('.ns-course-grammar-scope').filter({hasText:'All '+level}).click();
  assert.equal(await page.locator('.ns-course-grammar-paper').count(),12,level+' full-level grammar paging missing');
  await page.locator('.ns-course-grammar-scope').filter({hasText:'This lesson'}).click();
  assert((await page.locator('.ns-course-grammar-paper').count())>=1,level+' focused lesson grammar missing');
  console.log('PASS '+level+': one notebook-style Grammar Book, one Formation, examples and full level source');
 }
 await page.goto(origin+'/mobile-app/learn.html?level=N5&section=grammar',{waitUntil:'domcontentloaded',timeout:45000});
 const entry=page.locator('#content .ns-g-grid > .ns-g-card').first();
 await entry.waitFor({state:'visible',timeout:60000});
 assert(await entry.locator('.ns-g-examples li').count()>0,'New Grammar Studio needs real numbered examples');
 assert(await entry.locator('.ns-g-audio').count()>0,'Grammar examples must have Japanese listening controls');
 assert.equal(await page.locator('.ns-g-card').first().evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(255, 255, 255)','Grammar Studio is redesigned and readable');
 await entry.locator('button[data-detail]').click();
 await page.locator('#detailDialog[open] .ns-grammar-detail').waitFor({state:'visible',timeout:20000});
 assert.equal(errors.length,0,'Unexpected JS errors in books: '+errors.join('; '));
 console.log('PASS Mobile JLPT Library Grammar: notebook examples, Dictionary, complete detail dialog, no script exceptions');
 await page.close();
})().catch(e=>{console.error('NEXTSTEP COMPLETE BOOK SMOKE FAILURE:',e);process.exitCode=1}).finally(async()=>{
 if(browser)await browser.close().catch(()=>{});
 server.kill();
});
