#!/usr/bin/env node
'use strict';
/* Visual/navigation regression: Home must be compact, without duplicate panels,
 * notifications UI or floating Feedback/Facebook controls. Original study routes stay.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {spawn}=require('node:child_process');
const {chromium}=require('playwright-core');
const root=path.resolve(process.argv[2]||'public-site');
const chrome=process.env.CHROME_PATH||
 ['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(fs.existsSync);
if(!chrome)throw Error('Chromium browser not available');
const port=8835,server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1','--directory',root],{stdio:'ignore'});
let browser;
(async()=>{
 await new Promise(ok=>setTimeout(ok,900));
 browser=await chromium.launch({headless:true,executablePath:chrome,args:['--no-sandbox','--disable-dev-shm-usage']});
 const base='http://127.0.0.1:'+port;
 for(const width of [390,1200]){
  const context=await browser.newContext({viewport:{width,height:850},isMobile:width<600,hasTouch:width<600,serviceWorkers:'block'});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   localStorage.setItem('nextstep-onboarded','yes');
   localStorage.setItem('nextstep-onboarding',JSON.stringify({level:'N3',goals:['kanji','vocab'],minutes:30}));
   localStorage.setItem('nextstep-selected-level','N3');
  });
  const res=await page.goto(base+'/',{waitUntil:'domcontentloaded'});
  assert.equal(res.status(),200);
  const daily=page.locator('#homeDailyShortcut');
  assert.equal(await daily.count(),1,'Home must have exactly one compact Daily Challenge shortcut');
  await daily.waitFor({state:'visible',timeout:18000});
  assert.match(await daily.getAttribute('href'),/\/daily\/\?level=N3$/,'Daily Challenge must use the selected JLPT level');
  assert.equal(await page.locator('.ns-dictionary-feature').count(),0,'Duplicated dictionary advertising card still present');
  assert.equal(await page.locator('a.ns-dict-home-header').count(),1,'Keep existing top Dictionary icon');
  assert.equal(await page.locator('section.daily,#daily-reminder-root,.ns-reminder-panel').count(),0,'Long Daily Challenge/reminder panel returned');
  assert.equal(await page.locator('#ns-feedback-dock').count(),0,'Floating Facebook/Feedback options must be removed');
  assert.equal(await page.getByText('Change preferences',{exact:true}).count(),0,'Preferences shortcut should be hidden from Home');
  assert.equal(await page.locator('#learnerHome').isVisible(),true,'Personalized Home must remain available');
  assert.equal(await page.locator('#levels a.level').count(),5,'Keep all JLPT levels');
  assert.equal(await page.locator('.other-books a.other-book').count(),3,'Keep NAT/JFT/BJT books');
  assert.equal(await page.locator('a[href="./daily/?level=N2&ai=1"]').count(),1,'Preserve AI Teacher');
  assert.equal(await page.locator('.profile-link').count(),1,'Preserve Profile');
  assert.equal(await page.locator('.ns-update-action').count(),1,'Preserve safe update check');
  const links=await page.locator('a#homeDailyShortcut').evaluate(el=>({rect:el.getBoundingClientRect().toJSON(),height:getComputedStyle(el).minHeight}));
  assert(links.rect.width>45&&links.rect.height>=44,'Daily Challenge shortcut must have accessible tap target');
  await page.locator('#lang').selectOption('ne');
  assert.match(await page.locator('#levelHeading').innerText(),/JLPT/,'Home must still translate');
  await daily.click();
  await page.waitForURL(/\/daily\/\?level=N3/,{timeout:10000});
  assert.equal((await page.locator('body').count()),1);
  assert.equal(errors.length,0,'Homepage JS error: '+errors.join(' | '));
  console.log('PASS '+width+'px compact Home: Dictionary icon and only one top Daily Challenge, no duplicate sections, prefs/Feedback/Facebook removed, study/profile intact');
  await context.close();
 }
})().catch(err=>{console.error('COMPACT HOME TEST FAILED:',err);process.exitCode=1;})
 .finally(async()=>{if(browser)await browser.close().catch(()=>{});server.kill()});
