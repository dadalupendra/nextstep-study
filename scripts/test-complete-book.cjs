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
 for(const level of ['N5','N4','N3','N2','N1']){
  const url=origin+'/'+level+'/'+(level==='N1'?'index.html':'master.html')+'?section=grammar';
  const res=await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000});
  assert.equal(res.status(),200,'Missing original '+level+' book');
  const note=page.locator('#itemsView .cards > article.ns-grammar-paper[data-ns-book-kind="grammar"]').first();
  await note.waitFor({state:'visible',timeout:80000});
  assert(await note.locator('.ns-notebook-meaning').count()===1,level+' Grammar meaning callout missing');
  assert(await note.locator('.ns-notebook-formation').count()===1,level+' Grammar formation missing');
  assert(await note.locator('.ns-notebook-example').count()>=1,level+' Japanese source examples missing');
  assert(await note.locator('.ns-example-index').count()>=1,level+' numbered grammar examples missing');
  assert(await note.locator('a.ns-book-dictionary').count()===1,level+' Dictionary lookup missing');
  const css=await page.evaluate(()=>{
   const links=[...document.querySelectorAll('link[rel=stylesheet]')];
   const notebook=links.filter(l=>l.href.includes('nextstep-notebook.css'));
   const complete=links.filter(l=>l.href.includes('complete-book.css'));
   const block=document.querySelector('#itemsView .cards > article.ns-grammar-paper');
   const elementStyle=getComputedStyle(block);
   return {notebook:notebook.length,complete:complete.length,notebookPos:links.indexOf(notebook[0]),
    completePos:links.indexOf(complete[0]),background:elementStyle.backgroundColor,hasLines:elementStyle.backgroundImage.includes('repeating-linear-gradient')};
  });
  assert.equal(css.complete,1,level+' must load the single new Book CSS once');
  assert(css.completePos>css.notebookPos,level+' new book CSS must be last, not overwritten by legacy notebook');
  assert.equal(css.hasLines,false,level+' redesigned Grammar card must not show the former lined-paper background');
  const rgb=(css.background.match(/[\d.]+/g)||[]).slice(0,3).map(Number);
  assert(rgb.length>=3&&rgb[0]>220&&rgb[1]>210&&rgb[2]>195,level+' still shows dark card '+css.background);
  const readingTools=page.locator('#ns-reader-options');
  await readingTools.locator('summary').click();
  const select=page.locator('#nsBookLanguage');await select.waitFor({state:'visible'});
  await select.selectOption('en');
  await page.waitForFunction(()=>document.querySelector('.ns-note-language')?.textContent.includes('English'),null,{timeout:15000});
  if(level==='N2'){
   const button=page.getByRole('button',{name:/Focus mode/}).first();await button.click();
   assert(await page.locator('body.ns-book-focus.ns-japanese-book').count()===1,
    'Focus must hide distractions while retaining the new notebook design');
   await button.click();
   assert(await page.locator('body.ns-japanese-book:not(.ns-book-focus)').count()===1,
    'Focus OFF must restore the chapter sidebar without old design');
   const furi=page.locator('#furiganaToggle');
   if(await furi.isChecked())await furi.uncheck();else await furi.check();
   await page.locator('#itemsView .ns-grammar-paper').first().waitFor({state:'visible',timeout:20000});
  }
  console.log('PASS '+level+' source Grammar: numbered Japanese examples, formation, selected language, dictionary and lined-paper UI');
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
