#!/usr/bin/env node
'use strict';
/* Korean original-textbook / 1000 practice-page navigation regression.
   Real browser + local static assets; does not call third-party translations. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {spawn}=require('node:child_process'),{chromium}=require('playwright-core');
const root=path.resolve(process.argv[2]||'public-site');
const chrome=process.env.CHROME_PATH||['/usr/bin/chromium','/usr/bin/google-chrome','/usr/bin/google-chrome-stable'].find(fs.existsSync);
if(!chrome)throw Error('Chromium is required');
for(const file of ['korean/practice-1000/index.html','korean/practice-1000/practice.js','korean/practice-1000/practice.css','korean/official-exams/index.html','korean/multilingual.js']){
 assert(fs.statSync(path.join(root,file)).isFile(),'Missing Korean expansion asset: '+file);
}
const official=fs.readFileSync(path.join(root,'korean/official-exams/index.html'),'utf8');
assert(official.includes('../exam/index.html?format=TOPIK-I')&&official.includes('../exam/index.html?format=TOPIK-II')&&official.includes('../exam/index.html?format=EPS'), 'In-app Korean exam study hub must link to three NextStep original exams');
const pageSource=fs.readFileSync(path.join(root,'korean/practice-1000/practice.js'),'utf8');
assert(pageSource.includes('const count=1000')&&pageSource.includes('translatePage(button)'));
const port=8974,server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1','--directory',root],{stdio:'ignore'});
let browser;
(async()=>{
 await new Promise(r=>setTimeout(r,900));
 browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const n of [1,500,1000]){
  const res=await page.goto('http://127.0.0.1:'+port+'/korean/practice-1000/index.html?page='+n,{waitUntil:'domcontentloaded'});
  assert.equal(res.status(),200);
  assert.equal(await page.locator('#page').inputValue(),String(n));
  assert.equal(await page.locator('.practice-word').count(),8,'Eight vocabulary entries on every sample page');
  assert((await page.locator('.practice-picture').count())>=1,'Every practice page needs an original vocabulary illustration');
  assert.equal(await page.locator('#language option').count(),165,'165 supported picker language codes');
  assert((await page.locator('.korean-token').count())>0,'Korean passage words clickable');
  assert(await page.locator('#translatePage').isVisible());
 }
 await page.locator('.practice-word .word-chip').first().click();
 assert(await page.locator('#wordDetails').isVisible(),'Tap-to-meaning must open');
 await page.goto('http://127.0.0.1:'+port+'/korean/index.html',{waitUntil:'domcontentloaded'});
 assert.equal(await page.locator('#meaningLang option').count(),165,'Korean main reader needs all 165 language choices');
 await page.locator('#navigation [data-tab="vocab"]').click();
 assert((await page.locator('.word-card').count())>0,'Original Korean vocabulary must remain');
 assert((await page.locator('.korean-vocab-picture').count())>=1,'Korean Book must show source-backed picture cards');
 assert.equal(errors.length,0,'Browser script errors: '+errors.join('; '));
 console.log('PASS Korean practice pages, 165 language choices, tap meanings, in-app study hub and original book');
})().catch(e=>{console.error('KOREAN EXPANSION FAILED:',e);process.exitCode=1})
 .finally(async()=>{if(browser)await browser.close();server.kill()});
