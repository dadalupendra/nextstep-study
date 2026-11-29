'use strict';
/* Browser smoke-test REAL published study packs, not mocked placeholder data. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const {chromium}=require('playwright-core');
const root=path.resolve(process.argv[2]||'public-site'),PORT=8946;
const executablePath=process.env.CHROME_PATH||['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(fs.existsSync);
if(!executablePath)throw Error('Chromium required for real Daily Challenge checks');
const server=spawn('python3',['-m','http.server',String(PORT),'--bind','127.0.0.1','--directory',root],{stdio:'ignore'});
const run=async()=>{
 await new Promise(resolve=>setTimeout(resolve,700));
 const browser=await chromium.launch({executablePath,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const level of ['N5','N4','N3','N2','N1']){
   const saved=JSON.parse(fs.readFileSync(path.join(root,'daily','packs',level+'.json'),'utf8'));
   assert.equal(saved.level,level);
   assert(saved.kanji.length>=10&&saved.vocab.length>=10);
   const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
   const page=await ctx.newPage();
   const errors=[];page.on('pageerror',error=>errors.push(error.message));
   const missing=[];page.on('response',res=>{if(res.url().includes('/daily/')&&res.status()>=400)missing.push([res.status(),res.url()])});
   try{
    const response=await page.goto('http://127.0.0.1:'+PORT+'/daily/?level='+level,{waitUntil:'domcontentloaded'});
    assert.equal(response.status(),200);
    await page.locator('#ready').waitFor({state:'visible',timeout:35000});
    assert.equal(await page.locator('#status').isHidden(),true,level+' loading message must go away');
    assert.equal(await page.locator('#kanjiCards .flipcard').count(),10,level+' Daily 10 Kanji missing');
    assert.equal(await page.locator('#vocabCards .flipcard').count(),10,level+' Daily 10 Vocabulary missing');
    assert(await page.locator('#lang option').count()>=90,level+' all language choices must load');
    assert.equal(await page.locator('#level').inputValue(),level);
    assert.deepEqual(missing,[],level+' required daily scripts/packs missing');
    assert.equal(errors.length,0,level+' browser exceptions: '+errors.join('; '));
    if(level==='N2'){
      await page.locator('#vocabCards .flip-button').first().click();
      assert.equal(await page.locator('#vocabCards .flipcard.flipped').count(),1);
      await page.locator('#kanjiCards .flip-button').first().click();
      assert.equal(await page.locator('#detail[open]').count(),1,'N2 Kanji details must open');
      await page.locator('#close').click();
    }
    console.log('PASS REAL DAILY '+level+': 10+10 cards, mobile load, languages, no errors');
   }finally{await ctx.close()}
  }
 }finally{await browser.close()}
};
run().catch(error=>{console.error('REAL DAILY SOURCE TEST FAILED:',error);process.exitCode=1}).finally(()=>server.kill());
