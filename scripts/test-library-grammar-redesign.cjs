'use strict';
/* Browser regression for new Grammar Studio and 600 real cross-level words. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright-core'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]||'public-site'),PORT=8963;
const browserPath=process.env.CHROME_PATH||['/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/google-chrome-stable'].find(fs.existsSync);
if(!browserPath)throw Error('Chromium is required');
for(const level of ['N5','N4','N3','N2','N1']){
 const f=path.join(root,'mobile-app','data','extension-'+level+'.json');
 const pack=JSON.parse(fs.readFileSync(f,'utf8')),words=pack.words;
 assert.equal(words.length,600,level+': must contain 600 source words');
 assert.equal(new Set(words.map(w=>w.word)).size,600,'Extra words must be distinct');
 assert(words.every(w=>w.sourceLevel!==level&&w.reading&&w.meanings?.length),level+': no invented level labels/readings');
}
const server=spawn('python3',['-m','http.server',String(PORT),'--bind','127.0.0.1','--directory',root],{stdio:'ignore'});
let browser;
(async()=>{
 await new Promise(r=>setTimeout(r,850));
 browser=await chromium.launch({executablePath:browserPath,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const level of ['N5','N4','N3','N2','N1']){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+PORT+'/mobile-app/learn.html?level='+level+'&section=grammar&view=legacy',{waitUntil:'domcontentloaded',timeout:45000});
  await page.locator('.ns-g-card').first().waitFor({state:'visible',timeout:18000});
  assert((await page.locator('.ns-g-card').count())>0,level+': Grammar Studio cards missing');
  assert.equal(await page.locator('.ns-g-card').first().locator('.ns-g-meaning').count(),1,'Meaning is present');
  const expectedHanabira={N5:136,N4:124,N3:132,N2:191,N1:245};
  const total=Number((await page.locator('.section-head .pill').first().innerText()).match(/\d+/)?.[0]||0);
  assert(total>=expectedHanabira[level],level+': imported Hanabira grammar missing from main Library');
  assert((await page.locator('.ns-g-card').first().innerText()).includes('Sources & Credits'),
   level+': first grammar entry needs source attribution');
  assert.equal(await page.locator('.ns-g-card').first().locator('.ns-g-examples li').count()>=1,true,'Verified example is present');
  assert.equal(await page.locator('#extraWords').isVisible(),true,'Shared extra-word section is visible before grammar');
  assert((await page.locator('#lang option').count())>=90,'Language choice must remain');
  const pos=await page.evaluate(()=>document.querySelector('#extraWords').compareDocumentPosition(document.querySelector('#content')));
  assert(pos & 4,'Extra 600-word entry must be above long grammar cards');
  await page.locator('#extraWords .ns-extra-launch').click();
  await page.locator('#extraWords .ns-extra-item').first().waitFor({timeout:12000});
  assert.equal(await page.locator('#extraWords .ns-extra-item').count(),12,level+': extension pagination');
  await page.locator('#extraWords .ns-extra-search').fill('not-found-xxxxxxxxx');
  assert.equal(await page.locator('#extraWords .ns-extra-item').count(),0,'Search must filter extra words');
  await page.locator('#extraWords .ns-extra-search').fill('');
  assert.equal(await page.locator('#extraWords .ns-extra-item').count(),12,'Clearing search restores cards');
  assert.equal(errors.length,0,level+' browser JS errors '+errors.join('; '));
  await page.close();
  console.log('PASS '+level+' Grammar Studio, 600 real extra words, search and language selector');
 }
})().catch(e=>{console.error('GRAMMAR/600 EXTENSION UI TEST FAILED:',e);process.exitCode=1}).finally(async()=>{if(browser)await browser.close();server.kill()});
