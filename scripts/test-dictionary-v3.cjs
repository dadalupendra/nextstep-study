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
 await page.route('https://api.dictionaryapi.dev/api/v2/entries/en/**',r=>{
  const word=decodeURIComponent(r.request().url().split('/').pop()||'');
  if(word!=='hello'){r.fulfill({status:404,contentType:'application/json',body:'{}'});return}
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify([{
   word:'hello',phonetic:'/həˈləʊ/',
   meanings:[{partOfSpeech:'exclamation',definitions:[{definition:'used as a greeting',example:'Hello, everyone!'}]}]
  }])});
 });
 await page.route('https://kanjiapi.dev/v1/kanji/**',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({kanji:'王',on_readings:['オウ'],kun_readings:['きみ'],meanings:['king'],stroke_count:4,jlpt:2})}));
 await page.route('https://kanjiapi.dev/v1/words/**',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify([{variants:[{written:'王国',pronounced:'おうこく'}],meanings:[{glosses:['kingdom']}]}])}));
 await page.route('https://www.wikidata.org/w/api.php**',r=>{
  const requestURL=new URL(r.request().url());
  const action=requestURL.searchParams.get('action');
  if(requestURL.searchParams.get('search')==='Shin-Okubo'&&action==='wbsearchentities'){
   r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({search:[]})});return;
  }
  const place=(label,lat,lon,id)=>({labels:{en:{value:label},ja:{value:label}},descriptions:{en:{value:label}},claims:{P625:[{mainsnak:{datavalue:{value:{latitude:lat,longitude:lon}}}}],P17:[{mainsnak:{datavalue:{value:{id}}}}]}});
  const data=action==='wbsearchentities'?{search:[{id:'Q1490',label:'Tokyo'},{id:'Q987654',label:'Tokyo'}]}:{entities:{Q1490:place('Tokyo',35.6762,139.6503,'Q17'),Q987654:place('Tokyo',37.5,126.9,'Q884')}};
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(data)});
 });
 await page.route('https://www.openstreetmap.org/export/embed.html**',r=>r.fulfill({status:200,contentType:'text/html',body:'<html><body>Map</body></html>'}));
 await page.route('https://nominatim.openstreetmap.org/search**',r=>r.fulfill({
  status:200,contentType:'application/json',body:JSON.stringify([
   {osm_type:'node',osm_id:123,name:'Shin-Okubo Station',lat:'35.7015',lon:'139.7003',
    display_name:'Shin-Okubo Station, Shinjuku, Tokyo, Japan',
    category:'railway',type:'station',address:{country_code:'jp'},
    namedetails:{'name:ja':'新大久保駅'}},
   {osm_type:'node',osm_id:456,name:'Unrelated Place',lat:'37.5',lon:'126.9',
    display_name:'Unrelated station outside Japan',address:{country_code:'kr'}}
  ])}));

 const base='http://127.0.0.1:8879/dictionary/';
 assert.equal((await page.goto(base,{waitUntil:'domcontentloaded'})).status(),200);
 assert.equal(await page.getByText('No results yet.').count(),0,'Dictionary should not show a meaningless empty-state warning');
 assert.equal(await page.locator('#results button[data-dict-example]').count(),3,'Quick real-term lookups must be available');
 assert((await page.locator('#dictLang option').count())>=90,'All supported explanation languages must be selectable');
 assert.equal(await page.locator('.dict-catalog').count(),1);
 assert(await page.locator('.dict-catalog').evaluate(n=>Boolean(n.compareDocumentPosition(document.querySelector('.dict-results')) & Node.DOCUMENT_POSITION_PRECEDING)), 'Kanji catalog must follow results rather than hide them');
 // General lookups must work even without a single match in N1–N5 study books.
 await page.locator('#dictSourceLang').selectOption('en');
 await page.locator('#query').fill('Hello Nepal');
 await page.locator('#searchForm button[type=submit]').click();
 await page.waitForFunction(()=>document.querySelector('#generalResults')?.innerText.includes('सत्यापित अर्थ'),null,{timeout:24000});
 assert(await page.locator('#generalResults').isVisible(),'Unlisted English phrases need general search results');
 assert((await page.locator('#generalResults').innerText()).includes('Japanese'),'Japanese translation should appear for an English phrase');
 assert(!(await page.locator('#results').innerText()).includes('0 matching JLPT records'),'Never show the misleading zero-JLPT banner for general phrases');
 await page.locator('#query').fill('hello');
 await page.locator('#searchForm button[type=submit]').click();
 await page.locator('#generalResults .dict-general-definitions').waitFor({state:'visible',timeout:24000});
 assert((await page.locator('#generalResults').innerText()).includes('used as a greeting'),'General English word definitions need verified source text');
 console.log('PASS general phrase translation and non-JLPT English dictionary');
 await page.locator('#query').fill('日');await page.locator('#searchForm button[type=submit]').click();
 await page.locator('#wordDetail h3').waitFor({state:'visible',timeout:60000});
 assert(await page.locator('#results article.dict-result').count()>0);
 assert(await page.locator('#wordDetail').isVisible(),'Search opens selected definition before the list');
 await page.locator('#dictLang').selectOption('ne');
 assert.equal(await page.locator('#dictLang').inputValue(),'ne');
 assert(await page.locator('#wordDetail').isVisible(),'Changing explanation language preserves selected Kanji');
 assert(await page.locator('#wordExamples h3').count()===1);
 assert.equal(await page.locator('#results a[href^="http"]').count(),0);
 console.log('PASS dictionary in-app real JLPT entries and example section');
 await page.locator('#browseKanji').click();
 await page.waitForFunction(()=>document.querySelector('#catalogStatus')?.textContent.includes('original N5'),null,{timeout:35000});
 await page.locator('#catalogLevel').selectOption('N5');
 await page.locator('#catalogStrokes').selectOption('4');
 await page.locator('#catalogRadical').selectOption('日');
 assert(await page.locator('#kanjiCatalog button').count()>0,'Real matching Kanji must be selectable from full catalog');
 assert((await page.locator('#kanjiCatalog').innerText()).includes('日'));
 await page.locator('#kanjiCatalog button').first().click();
 await page.waitForFunction(()=>document.querySelector('#wordDetail h3')?.textContent.includes('日'),null,{timeout:45000});
 console.log('PASS all original Kanji catalog filtered by JLPT level, strokes, radical and in-app lookup');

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
 assert.equal(await page.locator('#placeMap iframe').getAttribute('sandbox'),'allow-scripts allow-same-origin');
 assert.equal(await page.locator('#placeMap iframe').evaluate(el=>getComputedStyle(el).pointerEvents),'none');
 const originalMap=await page.locator('#placeMap iframe').getAttribute('src');
 await page.locator('.dict-map-controls button').first().click();
 assert.notEqual(await page.locator('#placeMap iframe').getAttribute('src'),originalMap);
 await page.locator('#placeQuery').fill('Shin-Okubo');
 await page.locator('#placeForm button[type=submit]').click();
 await page.waitForFunction(()=>document.querySelector('#places h3')?.textContent.includes('Results for: Shin-Okubo'),null,{timeout:30000});
 await page.waitForFunction(()=>document.querySelector('#placeStatus')?.textContent.includes('Japan location result(s)'),null,{timeout:30000});
 assert.equal(await page.locator('#places article.dict-result').count(),1,'Fallback must exclude overseas results');
 const placeOutput=await page.locator('#places').innerText();
 console.log('Japan fallback visible candidates:',placeOutput.slice(0,850));
 assert(placeOutput.includes('Shin-Okubo')||placeOutput.includes('新大久保'),
  'Expected a sourced Shin-Okubo result, got: '+placeOutput.slice(0,800));
 assert(!(await page.locator('#places').innerText()).includes('Unrelated'));
 await page.locator('#places .dict-place-open').click();
 assert((await page.locator('#placeMap iframe').getAttribute('src')).includes('openstreetmap.org'));
 console.log('PASS Japan-only station fallback, on-page map controls and no external navigation');

 assert.equal(errors.length,0,'Unexpected runtime errors: '+errors.join('; '));
 console.log('PASS Japan-verified coordinates, in-app place detail and map');
})().catch(e=>{console.error('DICTIONARY V3 FAIL:',e);process.exitCode=1})
.finally(async()=>{if(browser)await browser.close().catch(()=>{});server.kill()});
