'use strict';
/* Real book-ruby regression on source-backed N2, with global ON/OFF sync. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const {chromium}=require('playwright-core');
const root=path.resolve(process.argv[2]||'public-site'),port=8973;
const chrome=process.env.CHROME_PATH||
 ['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(fs.existsSync);
if(!chrome)throw Error('Chromium required for Kanji furigana test');
const pack=JSON.parse(fs.readFileSync(path.join(root,'mobile-app','data','book-vocab-N2.json'),'utf8'));
for(const [word,reading] of [['扇ぐ','あおぐ'],['青白い','あおじろい']]){
 const item=pack.words.find(w=>w.word===word);
 assert(item&&item.reading===reading&&item.examples?.[0]?.furigana,
  'N2 source missing verified reading/example for '+word);
}
const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1','--directory',root],{stdio:'ignore'});
async function test(){
 await new Promise(resolve=>setTimeout(resolve,750));
 const browser=await chromium.launch({executablePath:chrome,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const context=await browser.newContext({viewport:{width:1180,height:800},serviceWorkers:'block'});
  const page=await context.newPage();const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const site='http://127.0.0.1:'+port;
  await page.goto(site+'/N2/master.html?section=vocab&preview=1',{waitUntil:'domcontentloaded'});
  const control=page.locator('#nsFiveFuriganaSwitch');
  await control.waitFor({state:'visible',timeout:30000});
  await page.locator('#nsBankList .ns-bank-word').first().waitFor({state:'visible',timeout:30000});
  assert.equal(await control.getAttribute('aria-pressed'),'true','Furigana should start ON');
  await page.locator('#nsBankSearch').fill('青白い');
  const ruby=page.locator('#nsBankList .ns-bank-word-top ruby').first();
  await ruby.waitFor({state:'visible',timeout:10000});
  assert.equal(await ruby.locator('rt').textContent(),'あおじろい',
   'N2 vocabulary reading must appear above 青白い');
  const sentenceRuby=page.locator('#nsBankList .ns-bank-example ruby rt').first();
  assert(await sentenceRuby.count()>0,'N2 example sentence Kanji must have ruby');
  let display=await sentenceRuby.evaluate(e=>getComputedStyle(e).display);
  assert.notEqual(display,'none','Japanese example reading should be visible when ON');
  await control.click();
  assert.equal(await control.getAttribute('aria-pressed'),'false','Furigana toggle must turn OFF');
  assert.equal(await page.locator('#furiganaToggle').isChecked(),false);
  assert.equal(await ruby.locator('rt').evaluate(e=>getComputedStyle(e).display),'none',
   'OFF should hide Kanji reading in word');
  assert.equal(await sentenceRuby.evaluate(e=>getComputedStyle(e).display),'none',
   'OFF should hide Kanji reading in sentences');
  await control.click();
  assert.equal(await control.getAttribute('aria-pressed'),'true','Furigana toggle must turn ON');
  assert.equal(await page.locator('#furiganaToggle').isChecked(),true);
  assert.notEqual(await ruby.locator('rt').evaluate(e=>getComputedStyle(e).display),'none',
   'ON must show Kanji reading above word');
  assert.notEqual(await sentenceRuby.evaluate(e=>getComputedStyle(e).display),'none',
   'ON must show Kanji reading over examples');
  const pref=await page.evaluate(()=>JSON.parse(localStorage.getItem('nextstep-unified-prefs')||'{}'));
  assert.equal(pref.furi,true,'Furigana ON state must be stored');
  await page.locator('.ns-five-menu button').filter({hasText:'कान्जी'}).click();
  const glyph=page.locator('#nsBankList .ns-course-kanji-item summary ruby rt').first();
  await glyph.waitFor({state:'visible',timeout:30000});
  assert((await glyph.textContent()).trim().length>0,'Standalone Kanji must show a sourced ruby reading');
  await page.reload({waitUntil:'domcontentloaded'});
  await control.waitFor({state:'visible',timeout:30000});
  assert.equal(await control.getAttribute('aria-pressed'),'true','Saved Furigana preference must survive reload');
  assert.equal(errors.length,0,'Japanese Book script errors: '+errors.join('; '));
  console.log('PASS N2 Book Furigana ON/OFF: sourced word readings, sentence ruby, Kanji headings, persisted state.');
  await context.close();
 }finally{await browser.close()}
}
test().catch(e=>{console.error('FURIGANA BOOK TEST FAIL:',e);process.exitCode=1}).finally(()=>server.kill());
