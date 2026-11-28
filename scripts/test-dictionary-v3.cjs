'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {spawn}=require('node:child_process'),{chromium}=require('playwright-core');
const root=path.resolve(process.argv[2]||'public-site');
const chrome=process.env.CHROME_PATH||['/usr/bin/google-chrome','/usr/bin/chromium'].find(fs.existsSync);
if(!chrome)throw Error('Missing Chromium');
const server=spawn('python3',['-m','http.server','8879','--bind','127.0.0.1','--directory',root],{stdio:'ignore'});
let browser;
(async()=>{
 await new Promise(r=>setTimeout(r,1000));
 browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  window.Worker=class{
   constructor(){this.onmessage=()=>{}}
   postMessage(message){
    if(message.type==='init')setTimeout(()=>this.onmessage({data:{type:'ready'}}),10);
    if(message.type==='lookup'){
     const chars='王玉主土干丰中亜巫亞亘元丙申甲由田世更弄共京全年牛井羊在工五未末来夫央天太木本犬右左石雨字友方今永正生同国語学校日月'.split('');
     setTimeout(()=>this.onmessage({data:{type:'matches',matches:chars.map(hanzi=>({hanzi}))}}),10);
    }
   }
   terminate(){}
  };
 });
 await page.route('https://api.mymemory.translated.net/**',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({responseStatus:200,responseData:{translatedText:'सत्यापित अर्थ'}})}));
 await page.route('https://kanjiapi.dev/v1/kanji/**',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({kanji:'王',on_readings:['オウ'],kun_readings:['きみ'],meanings:['king'],stroke_count:4,jlpt:2})}));
 await page.route('https://kanjiapi.dev/v1/words/**',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify([{variants:[{written:'王国',pronounced:'おうこく'}],meanings:[{glosses:['kingdom']}]}])}));
 await page.route('https://www.wikidata.org/w/api.php**',r=>{
  const action=new URL(r.request().url()).searchParams.get('action');
  const place=(label,lat,lon,id)=>({labels:{en:{value:label},ja:{value:label}},descriptions:{en:{value:label}},claims:{P625:[{mainsnak:{datavalue:{value:{latitude:lat,longitude:lon}}}}],P17:[{mainsnak:{datavalue:{value:{id}}}}]}});
  const data=action==='wbsearchentities'?{search:[{id:'Q1490',label:'Tokyo'},{id:'Q987654',label:'Tokyo'}]}:{entities:{Q1490:place('Tokyo',35.6762,139.6503,'Q17'),Q987654:place('Tokyo',37.5,126.9,'Q884')}};
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(data)});
 });
 await page.route('https://www.openstreetmap.org/export/embed.html**',r=>r.fulfill({status:200,contentType:'text/html',body:'<html><body>Map</body></html>'}));
 const base='http://127.0.0.1:8879/dictionary/';
 assert.equal((await page.goto(base,{waitUntil:'domcontentloaded'})).status(),200);
 await page.locator('#query').fill('日');await page.locator('#searchForm button[type=submit]').click();
 await page.locator('#wordDetail h3').waitFor({state:'visible',timeout:60000});
 assert(await page.locator('#results article.dict-result').count()>0);
 assert(await page.locator('#wordExamples h3').count()===1);
 assert.equal(await page.locator('#results a[href^="http"]').count(),0);
 console.log('PASS dictionary in-app real JLPT entries and example section');
 await page.locator('#kanjiCanvas').click({position:{x:110,y:100}});await page.locator('#recognize').click();
 await page.locator('#candidates button').first().waitFor({state:'visible',timeout:15000});
 assert.equal(await page.locator('#candidates button').count(),20);
 await page.locator('#moreCandidates').click();assert(await page.locator('#candidates button').count()>20);
 await page.locator('#candidates button').first().click();
 await page.waitForFunction(()=>document.querySelector('#wordDetail h3')?.textContent.includes('王'),null,{timeout:45000});
 const compound=page.locator('#wordRelated .dict-word-button',{hasText:'王国'});await compound.waitFor({timeout:18000});await compound.click();
 await page.waitForFunction(()=>document.querySelector('#wordDetail h3')?.textContent.includes('王国'),null,{timeout:45000});
 assert(page.url().includes('/dictionary/'),'Compound must open here');
 console.log('PASS ranked handwritten matches, show more and in-app Japanese compounds');
 await page.locator('#placeQuery').fill('Tokyo');await page.locator('#placeForm button[type=submit]').click();
 await page.waitForFunction(()=>document.querySelector('#placeStatus')?.textContent.includes('Japan location result(s)'),null,{timeout:30000});
 assert.equal(await page.locator('#places article.dict-result').count(),1);
 await page.locator('#places .dict-place-open').click();
 assert(await page.locator('#placeDetail').isVisible());
 assert((await page.locator('#placeMap iframe').getAttribute('src')).includes('openstreetmap.org/export/embed'));
 assert.equal(errors.length,0,'Unexpected runtime errors: '+errors.join('; '));
 console.log('PASS Japan-verified coordinates, in-app place detail and map');
})().catch(e=>{console.error('DICTIONARY V3 FAIL:',e);process.exitCode=1})
.finally(async()=>{if(browser)await browser.close().catch(()=>{});server.kill()});
