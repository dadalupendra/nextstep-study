'use strict';
/* Check across the whole app, not Home only: retired reminder panels,
 * floating Feedback/Facebook buttons, and old Dictionary introduction. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {spawn}=require('node:child_process'),{chromium}=require('playwright-core');
const ROOT=path.resolve(process.argv[2]||'public-site');
const chrome=process.env.CHROME_PATH||['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(fs.existsSync);
if(!chrome)throw Error('Chromium required for UI regression checks');
const books=['N1/index.html','N2/master.html','N3/master.html','N4/master.html','N5/master.html','exams/index.html'];
for(const f of books){
 const html=fs.readFileSync(path.join(ROOT,f),'utf8');
 for(const x of ['daily-reminder.js','daily-reminder.css','daily-reminder-root'])assert(!html.includes(x),f+': legacy panel still included: '+x);
}
assert(!fs.readFileSync(path.join(ROOT,'dictionary/index.html'),'utf8').includes('class="dict-hero"'),'Duplicate Dictionary introduction returned');
const PORT=8815,server=spawn('python3',['-m','http.server',String(PORT),'--bind','127.0.0.1','--directory',ROOT],{stdio:'ignore'});
const pages=['/','/N1/index.html',...['N2','N3','N4','N5'].map(n=>'/'+n+'/master.html'),'/exams/','/dictionary/'];
let browser;
(async()=>{
 await new Promise(resolve=>setTimeout(resolve,800));
 browser=await chromium.launch({headless:true,executablePath:chrome,args:['--no-sandbox','--disable-dev-shm-usage']});
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const page=await ctx.newPage();
 for(const route of pages){
  const res=await page.goto('http://127.0.0.1:'+PORT+route,{waitUntil:'domcontentloaded',timeout:45000});
  assert.equal(res.status(),200,route+': page missing');
  await page.waitForTimeout(120);
  assert.equal(await page.locator('#daily-reminder-root,.ns-reminder-panel,#ns-feedback-dock').count(),0,route+': legacy floating/panel content visible');
  if(route==='/')assert.equal(await page.locator('#homeDailyChallenge').count(),1,'Daily Challenge header shortcut removed');
  if(/^\/N[1-5]\//.test(route))assert.equal(await page.locator('#itemsView').count(),1,route+': study book lost');
  if(route==='/exams/')assert.equal(await page.locator('#fulltest-root').count(),1,'Exam UI lost');
  if(route==='/dictionary/')assert.equal(await page.locator('#kanjiCanvas').count(),1,'Dictionary handwriting lost');
 }
 console.log('PASS: no redundant reminders or social overlays in Home, N1–N5, Exam or Dictionary; study features preserved.');
 await ctx.close();
})().catch(e=>{console.error('ALL-PAGES CLEAN UI TEST FAILED:',e);process.exitCode=1}).finally(async()=>{if(browser)await browser.close();server.kill()});
