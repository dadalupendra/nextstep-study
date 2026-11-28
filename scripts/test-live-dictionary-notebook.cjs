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
 const daily=page.locator('#ns-daily-home-shortcut');
 assert.equal(await daily.count(),1,'Home must show exactly one small Daily Challenge shortcut in header');
 assert.match(await daily.getAttribute('href'),/daily\/\?level=N[1-5]/);
 assert(await daily.evaluate(el=>el.closest('header')!==null),'Daily Challenge shortcut must be at the top');
 assert.equal(await page.locator('.ns-dictionary-feature').count(),0,'Duplicate Dictionary feature removed from Home');
 assert.equal(await page.locator('section.daily,#daily-reminder-root,.ns-reminder-panel').count(),0,'Long Daily reminder panel must not show on Home');
 assert.equal(await page.locator('#ns-feedback-dock,a.ns-facebook').count(),0,'No floating Facebook/Feedback on Home');
 assert.equal(await page.locator('.levels .level').count(),5,'All five JLPT levels must remain');
 assert.equal(await page.locator('.other-books .other-book').count(),3,'NAT/JFT/BJT must remain');
 assert.equal(await page.locator('.ns-update-action').count(),1,'Home must offer a safe design/PWA update control');
 await dictionaryLink.click();
 await page.waitForURL(/\/dictionary\/$/, {timeout:15000});
 assert.equal(await page.locator('#query').count(),1,'Dictionary typed search missing');
 assert.equal(await page.locator('#kanjiCanvas').count(),1,'Hand-drawn Kanji canvas missing');
 const dictionaryCSS=await page.evaluate(()=>{
  const root=document.querySelector('.dict-hero');
  return {background:getComputedStyle(root).backgroundColor,color:getComputedStyle(root).color,link:[...document.styleSheets].map(x=>x.href).filter(Boolean)};
 });
 assert(!/rgba?\(0, ?0, ?0/.test(dictionaryCSS.background),'Dictionary uses unreadable black background');
 assert(dictionaryCSS.link.some(x=>x.includes('dictionary.css')),'Dictionary stylesheet is not loaded');
 await page.locator('#query').fill('日');
 await page.locator('#searchForm button[type=submit]').click();
 await page.waitForFunction(()=>document.getElementById('status')?.textContent.includes('matching records;'),null,{timeout:65000});
 const cards=page.locator('#results article.dict-result');
 assert(await cards.count()>0,'Kanji search must return source-backed results, not a blank page');
 assert((await page.locator('#results').innerText()).includes('日'),'The searched Kanji should appear in results');
 assert.equal(errors.length,0,'Runtime error on dictionary: '+errors.join('; '));
 console.log('PASS dictionary: URL, visible Home button, loaded style, handwriting canvas, real Japanese search');

 await page.goto(SITE+'/N2/master.html?section=kanji',{waitUntil:'domcontentloaded',timeout:40000});
 const nav=page.locator('.ns-study-toolbar');
 await nav.waitFor({state:'visible',timeout:30000});
 assert(await nav.getByRole('button',{name:/Back/}).count()===1,'Book Back button missing');
 assert(await nav.getByRole('link',{name:/dictionary/i}).count()>=1,'Universal Dictionary link missing in reader');
 await page.locator('.triple-detail > div').first().waitFor({state:'visible',timeout:40000});
 const box=await page.locator('.triple-detail > div').first().evaluate(e=>{
  const s=getComputedStyle(e);return {bg:s.backgroundColor,fg:s.color,visible:e.getBoundingClientRect().width>30};
 });
 const rgb=(value)=>(value.match(/[\d.]+/g)||[]).slice(0,3).map(Number);
 const [r,g,b]=rgb(box.bg),[fr,fg,fb]=rgb(box.fg);
 const luminance=([r,g,b])=>[r,g,b].map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((s,v,i)=>s+[.2126,.7152,.0722][i]*v,0);
 const contrast=(Math.max(luminance([r,g,b]),luminance([fr,fg,fb]))+.05)/
 (Math.min(luminance([r,g,b]),luminance([fr,fg,fb]))+.05);
 assert(box.visible,'Multilingual explanation hidden');
 assert(contrast>=4.5,'Multilingual explanation contrast too low: '+JSON.stringify({box,contrast}));
 assert(r>215&&g>210&&b>195,'Legacy dark translation panel remains: '+JSON.stringify(box));
 assert.equal(errors.length,0,'Runtime JS error on Japanese book: '+errors.join('; '));
 console.log('PASS N2: visible Back and Dictionary links, paper translation box and WCAG 4.5:1 text contrast');
 await page.close();
})().catch(e=>{console.error('NEXTSTEP LIVE-DESIGN TEST FAIL:',e);process.exitCode=1}).finally(async()=>{
 if(browser)await browser.close().catch(()=>{});server.kill();
});
