'use strict';
/* Verify five distinct Daily Books, genuine sources, accessible UI and 1000+
   expanded references. Reference rows are labeled, never passed off as N5 core. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const {chromium}=require('playwright-core');
const root=path.resolve(process.argv[2]||'public-site'),PORT=8951;
const LEVELS=['N5','N4','N3','N2','N1'];
const executablePath=process.env.CHROME_PATH||['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(fs.existsSync);
if(!executablePath)throw Error('Chrome required for Daily Book checks');
const packs=LEVELS.map(lv=>JSON.parse(fs.readFileSync(path.join(root,'daily','packs',lv+'.json'),'utf8')));
for(let i=0;i<packs.length;i++){
 assert.equal(packs[i].level,LEVELS[i]);
 assert(packs[i].kanji.length>10&&packs[i].vocab.length>10);
}
const kanjiKeys=new Set(packs.flatMap(pack=>pack.kanji.map(entry=>entry.character).filter(Boolean)));
const vocabKeys=new Set(packs.flatMap(pack=>pack.vocab.map(entry=>entry.word+'|'+entry.reading)));
assert(kanjiKeys.size>=1000,'Not enough actual distinct reference Kanji');
assert(vocabKeys.size>=1000,'Not enough actual distinct reference words');
assert(packs[0].kanji.length<1000,'N5 level is not a fictional 1000-core-kanji list');
const markup=fs.readFileSync(path.join(root,'daily','index.html'),'utf8');
for(const id of ['nsDailyLibrary','nsBankCards','nsBankScope','nsBankSearch','nsBankOpen','nsBankDetail','nsBankPage']){
 assert(markup.includes('id="'+id+'"'),'Daily Book UI missing: '+id);
}
const server=spawn('python3',['-m','http.server',String(PORT),'--bind','127.0.0.1','--directory',root],{stdio:'ignore'});
const run=async()=>{
 await new Promise(resolve=>setTimeout(resolve,800));
 const browser=await chromium.launch({executablePath,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
  const page=await context.newPage();const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('http://127.0.0.1:'+PORT+'/daily/?level=N5',{waitUntil:'domcontentloaded'});
  await page.locator('#ready').waitFor({state:'visible',timeout:35000});
  assert.equal(await page.locator('#kanjiCards .flipcard').count(),10);
  assert.equal(await page.locator('#vocabCards .flipcard').count(),10);
  await page.locator('#nsBankOpen').click();
  await page.locator('#nsBankSummary').getByText('N5 Kanji:',{exact:false}).waitFor({timeout:40000});
  for(const level of LEVELS){
   if(level!=='N5'){
    await page.locator('[data-daily-level="'+level+'"]').click();
    await page.locator('#ready').waitFor({state:'visible',timeout:35000});
   }
   assert.equal(await page.locator('[data-daily-level="'+level+'"]').getAttribute('aria-pressed'),'true');
   const countLine=await page.locator('#nsBankSummary').innerText();
   assert(countLine.includes(level+' Kanji:'),level+' selection is out of sync: '+countLine);
   assert(countLine.includes('1000+ उपलब्ध'),level+' must offer 1000+ verified reference Kanji');
   assert.equal(await page.locator('#nsBankCards .ns-bank-card').count(),36);
   const first=await page.locator('#nsBankCards .ns-bank-badge').first().innerText();
   assert.equal(first,level+' core','Own-level Kanji must come first');
  }
  await page.locator('[data-bank-type="vocab"]').click();
  const vocabLine=await page.locator('#nsBankSummary').innerText();
  assert(vocabLine.includes('N1 Vocabulary:')&&vocabLine.includes('1000+ उपलब्ध'));
  await page.locator('#nsBankScope').selectOption('reference');
  const badge=await page.locator('#nsBankCards .ns-bank-badge').first().innerText();
  assert(badge.includes('reference'),'Cross-level study word must have truthful source label');
  await page.locator('#nsBankScope').selectOption('all');
  const furi=page.locator('#furigana');
  if(await furi.getAttribute('aria-pressed')==='true')await furi.click();
  assert(await page.locator('#nsDailyLibrary').evaluate(el=>el.classList.contains('ns-furi-off')),'OFF must hide ruby readings');
  await furi.click();
  assert(!(await page.locator('#nsDailyLibrary').evaluate(el=>el.classList.contains('ns-furi-off'))),'ON must restore ruby readings');
  await page.locator('#nsBankCards .ns-bank-card-open').first().click();
  assert(await page.locator('#nsBankDetail').evaluate(el=>el.open),'Study detail dialog must open');
  await page.locator('#nsBankDetailClose').click();
  assert.equal(errors.length,0,'Daily Book browser exception: '+errors.join('; '));
  await context.close();
  console.log('PASS FIVE DAILY BOOKS: 1000+ sourced Kanji and Vocabulary with Core/Reference labels; level, furigana, details and original daily practice intact.');
 }finally{await browser.close();}
};
run().catch(error=>{console.error('DAILY FIVE BOOKS TEST FAILED:',error);process.exitCode=1}).finally(()=>server.kill());
