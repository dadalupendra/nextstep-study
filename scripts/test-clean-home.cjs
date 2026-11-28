#!/usr/bin/env node
'use strict';
/* Prove requested Home cleanup in real mobile + desktop Chromium, without
 * touching saved student content, questions, reminders or Feedback service. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {spawn}=require('node:child_process'),{chromium}=require('playwright-core');
const root=path.resolve(process.argv[2]||'public-site'),port=8892;
const binary=process.env.CHROME_PATH||
 ['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(fs.existsSync);
if(!binary)throw Error('Chromium not available');
const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1','--directory',root],{stdio:'ignore'});
let browser;
(async()=>{
 await new Promise(ok=>setTimeout(ok,950));
 browser=await chromium.launch({headless:true,executablePath:binary,args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const width of [320,390,1280]){
  const ctx=await browser.newContext({viewport:{width,height:852},serviceWorkers:'block',isMobile:width<768,hasTouch:width<768});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+port+'/',{waitUntil:'domcontentloaded'});
  assert.equal(await page.locator('#homeDailyShortcut').count(),1,'One Daily Challenge link required');
  assert.equal(await page.locator('.ns-dictionary-feature').count(),0,'Duplicate dictionary promo still visible');
  assert.equal(await page.locator('.ns-reminder-panel,#daily-reminder-root,section.daily').count(),0,'Long Daily reminders section must be gone');
  assert.equal(await page.locator('#ns-feedback-dock').count(),0,'Feedback/Facebook dock must not appear on Home');
  assert.equal(await page.locator('a[href*="facebook.com"]').count(),0,'Facebook link should be absent on Home');
  assert.equal(await page.getByRole('link',{name:/Change preferences/i}).count(),0,'Home preference change button still visible');
  assert.equal(await page.locator('.ns-dict-home-header').count(),1,'Keep existing top dictionary icon');
  assert.equal(await page.locator('.level').count(),5,'Preserve N1-N5 links');
  assert.equal(await page.locator('.other-book').count(),3,'Preserve NAT/JFT/BJT books');
  assert.equal(await page.locator('.header-actions .feedback-link[href*="ai=1"]').count(),1,'Preserve AI teacher');
  assert.equal(await page.locator('.header-actions .profile-link').count(),1,'Preserve profile');
  const daily=page.locator('#homeDailyShortcut');
  assert.match(await daily.getAttribute('href'),/daily\/\?level=N2/);
  assert(await daily.isVisible(),'Daily shortcut must be visible at '+width+'px');
  const overflow=await page.evaluate(()=>({
   body:document.body.scrollWidth,document:document.documentElement.scrollWidth,
   viewport:document.documentElement.clientWidth
  }));
  assert(overflow.document<=overflow.viewport+2,'Unexpected horizontal scroll '+width+': '+JSON.stringify(overflow));
  await page.evaluate(()=>{
   localStorage.setItem('nextstep-onboarded','1');
   localStorage.setItem('nextstep-onboarding',JSON.stringify({level:'N3',goals:['kanji','daily','grammar'],minutes:40}));
  });
  await page.reload({waitUntil:'domcontentloaded'});
  assert.equal(await page.locator('#learnerHome').isVisible(),true);
  assert.match(await page.locator('#homeDailyShortcut').getAttribute('href'),/daily\/\?level=N3/);
  assert.equal(await page.locator('#learnerShortcuts a[href*="/daily/"]').count(),0,'No duplicate Daily goal shortcut on Home');
  assert.equal(await page.getByRole('link',{name:/Change preferences/i}).count(),0);
  assert.equal(errors.length,0,'JavaScript errors '+errors.join(' ; '));
  console.log('PASS '+width+'px cleaned Home: one compact Daily icon with saved level, original school books/teacher/profile, no duplicated dictionary/prefs/notifications/Feedback/Facebook; no overflow');
  await ctx.close();
 }
})().catch(e=>{console.error('CLEAN HOME TEST FAILED:',e);process.exitCode=1}).finally(async()=>{
 if(browser)await browser.close().catch(()=>{});server.kill();
});
