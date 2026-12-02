#!/usr/bin/env node
/* Real Chromium smoke test: catch runtime errors that previous static-only checks missed.
 * Uses the existing generated public-site/ bundle, with no real-account sign-in.
 */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {spawn}=require('node:child_process');
const {chromium}=require('playwright-core');
const ROOT=path.resolve(process.argv[2]||'public-site');
const CHROME=process.env.CHROME_PATH||
 ['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(fs.existsSync);
if(!CHROME)throw Error('Chromium not found.');
const PORT=8789;
const SITE='http://127.0.0.1:'+PORT;
const server=spawn('python3',['-m','http.server',String(PORT),'--bind','127.0.0.1','--directory',ROOT],{stdio:'ignore'});
let browser;
(async()=>{
 await new Promise(resolve=>setTimeout(resolve,950));
 browser=await chromium.launch({headless:true,executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage']});
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 const home=await page.goto(SITE+'/',{waitUntil:'domcontentloaded',timeout:25000});
 assert.equal(home.status(),200,'Home must return HTTP 200');
 const dictionaryLink=page.locator('a.ns-dict-home-header');
 assert.equal(await dictionaryLink.count(),1,'Home header must show a clear Dictionary button');
 assert.equal(await page.locator('#ns-update-link[href="./updates/"]').count(),1,'Home must link to the real Updates Center; obsolete Update Design button must not return');
 await dictionaryLink.click();
 await page.waitForURL(/\/dictionary\/$/, {timeout:15000});
 assert.equal(await page.locator('#query').count(),1,'Dictionary typed search missing');
 assert.equal(await page.locator('#kanjiCanvas').count(),1,'Hand-drawn Kanji canvas missing');
 assert.equal(await page.locator('.dict-hero').count(),0,'Redundant dictionary introduction must stay removed');
 assert.equal(await page.locator('#searchTitle').count(),1,'Dictionary needs one clear search title');
 assert.equal(await page.getByText('No results yet.').count(),0,'Do not display confusing empty-results text before a search');
 assert.equal(await page.locator('#results button[data-dict-example]').count(),3,'Tappable sample Kanji should guide first search');
 const dictionaryCSS=await page.evaluate(()=>{
  const root=document.querySelector('.dict-search');
  return {background:getComputedStyle(root).backgroundColor,color:getComputedStyle(root).color,link:[...document.styleSheets].map(x=>x.href).filter(Boolean)};
 });
 assert(!/rgba?\(0, ?0, ?0/.test(dictionaryCSS.background),'Dictionary uses unreadable black background');
 assert(dictionaryCSS.link.some(x=>x.includes('dictionary.css')),'Dictionary stylesheet is not loaded');
 await page.locator('#query').fill('日');
 await page.locator('#searchForm button[type=submit]').click();
 // Match actual source-backed Japanese cards, independent of translated status message.
 await page.locator('#results article.dict-result').first().waitFor({state:'visible',timeout:65000});
 const cards=page.locator('#results article.dict-result');
 assert(await cards.count()>0,'Kanji search must return source-backed results, not a blank page');
 assert((await page.locator('#results').innerText()).includes('日'),'The searched Kanji should appear in results');
 assert.equal(errors.length,0,'Runtime error on dictionary: '+errors.join('; '));
 console.log('PASS dictionary: URL, visible Home button, loaded style, handwriting canvas, real Japanese search');

 await page.goto(SITE+'/N2/master.html?section=kanji&preview=1',{waitUntil:'domcontentloaded',timeout:40000});
 // Current learner UI: validate its one visible, level-scoped Kanji book,
 // not the archived native .triple-detail panel intentionally hidden by design.
 await page.locator('body.ns-five-only .ns-five-header').waitFor({state:'visible',timeout:30000});
 assert.equal(await page.locator('.ns-five-menu > *').count(),5,'Exactly five subjects must appear in the N2 reader');
 assert.equal(await page.locator('.ns-five-header a[aria-label="शब्दकोश"]').count(),1,'Dictionary button missing from study header');
 assert.equal(await page.locator('.ns-five-header a[aria-label^="पछाडि"]').count(),1,'Book back button missing');
 const studyCard=page.locator('#nsBankPanel .ns-course-kanji-item').first();
 await studyCard.waitFor({state:'visible',timeout:40000});
 // Mobile emulation sometimes resolves the element's visibility before
 // the final layout frame gives the details card its full width.
 await studyCard.scrollIntoViewIfNeeded();
 await page.waitForFunction(()=>{
  const card=document.querySelector('#nsBankPanel .ns-course-kanji-item');
  return card&&card.getBoundingClientRect().width>30;
 },null,{timeout:15000});
 const box=await studyCard.evaluate(e=>{
  const style=getComputedStyle(e);return {bg:style.backgroundColor,fg:style.color,visible:e.getBoundingClientRect().width>30};
 });
 const rgb=(value)=>(value.match(/[\d.]+/g)||[]).slice(0,3).map(Number);
 const [r,g,b]=rgb(box.bg),[fr,fg,fb]=rgb(box.fg);
 const luminance=([r,g,b])=>[r,g,b].map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((s,v,i)=>s+[.2126,.7152,.0722][i]*v,0);
 const contrast=(Math.max(luminance([r,g,b]),luminance([fr,fg,fb]))+.05)/
 (Math.min(luminance([r,g,b]),luminance([fr,fg,fb]))+.05);
 assert(box.visible,'Visible Kanji study card is hidden');
 assert(contrast>=4.5,'Multilingual explanation contrast too low: '+JSON.stringify({box,contrast}));
 assert(r>215&&g>210&&b>195,'Unreadable dark study card remains: '+JSON.stringify(box));
 assert.equal(errors.length,0,'Runtime JS error on Japanese book: '+errors.join('; '));
 console.log('PASS N2: five sections, visible Kanji card, back/dictionary controls and WCAG 4.5:1 contrast');
 await page.close();
})().catch(e=>{console.error('NEXTSTEP LIVE-DESIGN TEST FAIL:',e);process.exitCode=1}).finally(async()=>{
 if(browser)await browser.close().catch(()=>{});server.kill();
});
