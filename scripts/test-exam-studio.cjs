'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const fs=require('node:fs'),path=require('node:path');
const {spawn}=require('node:child_process');
const ROOT=path.resolve(process.argv[2]||'public-site');
const CHROME=process.env.CHROME_PATH||['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(f=>fs.existsSync(f));
if(!CHROME)throw Error('Chromium is required for studio UI tests');
const PORT=8793,server=spawn('python3',['-m','http.server',String(PORT),'--bind','127.0.0.1','--directory',ROOT],{stdio:'ignore'});
const vocabulary=Array.from({length:180},(_,i)=>({word:'単語'+i,reading:'たんご'+i,meanings:['word '+i],level:'N5',examples:[{ja:'単語'+i+'を読みます。'}]}));
const grammar=Array.from({length:100},(_,i)=>({pattern:'〜例文'+i,meaning:'example '+i,examples:[{ja:'この例文'+i+'は勉強のためです。'}]}));
let browser;
(async()=>{
 await new Promise(ok=>setTimeout(ok,800));
 browser=await chromium.launch({headless:true,executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const level of ['N5','N4','N3','N2','N1']){
  const page=await browser.newPage({viewport:{width:1240,height:880}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/data/json/vocab/*.json',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(vocabulary)}));
  await page.route('**/data/json/grammar/*.json',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(grammar)}));
  await page.goto('http://127.0.0.1:'+PORT+'/exams/?level='+level,{waitUntil:'domcontentloaded'});
  assert.equal(await page.locator('.fulltest-tabs button').count(),4,'Only one JLPT category alongside NAT/JFT/BJT');
  assert.equal(await page.locator('#legacy-level-section').isVisible(),false,'Duplicate old level panel should be hidden');
  assert.equal(await page.locator('#papers .studio-paper-card').count(),20,'Existing 20 papers stay available');
  await page.locator('.fulltest-tabs button[data-category="NAT"]').click();
  assert.equal(await page.locator('.fulltest-empty').isVisible(),true,'NAT study card should be visible');
  assert.equal(await page.locator('.fulltest-empty a.fulltest-study-link').getAttribute('href'),'../exam-plus/?exam=NAT');
  assert.equal(await page.locator('#paper-collection').isVisible(),false,'Never present JLPT papers as NAT');
  await page.locator('.fulltest-tabs button[data-category="JFT"]').click();
  assert.equal(await page.locator('.fulltest-empty').isVisible(),true,'JFT study card should be visible');
  assert.equal(await page.locator('.fulltest-empty a.fulltest-study-link').getAttribute('href'),'../exam-plus/?exam=JFT');
  await page.locator('.fulltest-tabs button[data-category="BJT"]').click();
  assert.equal(await page.locator('.fulltest-empty a.fulltest-study-link').getAttribute('href'),'../exam-plus/?exam=BJT');
  assert.equal(await page.locator('#paper-collection').isVisible(),false,'JLPT papers must not be mislabeled as BJT');
  await page.locator('.fulltest-tabs button[data-category="JLPT"]').click();
  await page.locator('#fulltest-levels .fulltest-level[data-level="'+level+'"]').click();
  assert.equal(await page.locator('#paper-collection').isVisible(),true,'Level selection must reveal paper cards');
  assert.equal(await page.locator('#studio-level').inputValue(),level);
  // Clicking an EXISTING paper card must open the single-question exam view.
  assert.equal(await page.locator('#papers .studio-paper-card').count(),20);
  await page.locator('#papers .studio-paper-card').first().click();
  assert.match(page.url(),/view=exam/);
  assert.match(page.url(),/paper=1/);
  await page.locator('#studio-test:not([hidden])').waitFor({timeout:14000});
  assert.equal(await page.locator('#studio-answers .studio-number').count(),100);
  assert.equal(await page.locator('#studio-answers .ns-sheet-row').count(),100,'Answer sheet needs 100 question rows');
  assert.equal(await page.locator('#studio-answers .ns-sheet-choice').count(),400,'Every question must have 4 answer chips');
  assert((await page.locator('#ns-language-bar .ns-exam-translate-language option').count())>=90,'Language selector must include 90+ languages');
  assert.match(await page.locator('#studio-paper-label').innerText(),new RegExp(level+' · Paper 01'));
  assert.equal(await page.locator('#studio-question .studio-choice').count(),4);
  assert.equal(await page.locator('#studio-question .studio-explanation').count(),0);
  assert.equal(await page.locator('#studio-question .ns-exam-glossary').count(),1,'Every paper question must include its own Kanji & vocabulary definitions');
  assert.equal(await page.locator('#studio-question .ns-glossary-note').textContent().then(x=>x.includes('question only')),true,'Exam glossary must not read hidden choices');
  assert.match(await page.locator('#studio-question .studio-prompt').innerText(),/例文|\u3010文法\u3011/,'Vocabulary/grammar items must display complete Japanese source examples');
  assert.equal(await page.locator('#studio-question .ns-translation-panel').count(),1,'Question must offer translation before answering');
  // All twenty papers per level: 100 questions, four answer choices and
  // clickable Japanese word candidates in their source prompts.
  const coverage=await page.evaluate(async currentLevel=>{
   const tap=window.NextStepExamWordTap,api=window.NextStepExamAPI;
   if(!tap?.segments)throw Error('Word-click helper not loaded');
   let papers=0,questions=0,missing=0;
   for(let paperNo=1;paperNo<=20;paperNo++){
    const list=await api.load(currentLevel,paperNo);
    if(list.length!==100)throw Error(currentLevel+' paper '+paperNo+' is not 100 questions');
    papers++;
    for(const q of list){
     questions++;
     if(!q.options||q.options.length!==4||!tap.segments(String(q.prompt||''),null).some(w=>w.interactive))missing++;
    }
   }
   return {papers,questions,missing};
  },level);
  assert.deepEqual(coverage,{papers:20,questions:2000,missing:0},'All 20 practice papers need tappable Japanese');
  assert((await page.locator('#studio-question .studio-prompt .ns-exam-tap-word').count())>0,'Question text should be tappable');
  assert((await page.locator('#studio-question .studio-choice-words .ns-exam-tap-word').count())>0,'Answer text beside each selection button should be tappable');
  await page.locator('#studio-question .studio-choice-words .ns-exam-tap-word').first().click();
  assert.equal(await page.locator('.ns-exam-word-dialog[open]').count(),1,'Word meanings must open in a dialog');
  assert.match(await page.locator('.ns-exam-word-head').innerText(),/[ぁ-んァ-ン一-龯]/);
  assert.equal(await page.locator('#studio-progress').innerText(),'Answered 0/100','Word click must NOT select an answer');
  assert.equal(await page.locator('.ns-exam-word-sound').count(),1,'Word pronunciation button must be available');
  assert.equal(await page.locator('.ns-exam-word-select').count(),1,'Word popup must offer an in-app language picker');
  assert.equal(await page.locator('.ns-exam-word-translate').count(),1,'Word popup must translate inside the same dialog');
  assert.equal(await page.locator('.ns-exam-word-dialog a[href*="translate.google.com"]').count(),0,'Word popup must not redirect to Google Translate');
  await page.route('https://api.mymemory.translated.net/get?**',route=>route.fulfill({
   status:200,contentType:'application/json',
   body:JSON.stringify({responseStatus:200,responseData:{translatedText:'In-app translation verified'}})
  }));
  await page.locator('.ns-exam-word-select').selectOption('fr');
  await page.locator('.ns-exam-word-meaning').getByText('In-app translation verified').waitFor({timeout:10000});
  assert.equal(await page.locator('.ns-exam-word-dialog[open]').count(),1,'Changing language must not leave the exam');
  assert.equal(await page.locator('#studio-progress').innerText(),'Answered 0/100','Translating words must not select an answer');
  assert.equal(await page.locator('#studio-question .studio-choice .ns-exam-tap-word').count(),0,'Answer buttons must not contain nested word controls');
  await page.locator('.ns-exam-word-close').click();

  await page.locator('#studio-practice-toggle').click();
  assert.equal(await page.locator('#studio-practice-toggle').getAttribute('aria-pressed'),'true');
  await page.locator('#studio-question .studio-choice').first().click();
  assert.equal(await page.locator('#studio-question .studio-explanation').count(),1,'Practice mode must reveal reasoning immediately');
  await page.locator('#studio-practice-toggle').click();
  assert.equal(await page.locator('#studio-question .studio-explanation').count(),0,'Exam mode must hide answers until submitted');
  assert.equal(await page.locator('#studio-progress').innerText(),'Answered 1/100');
  await page.locator('#studio-next').click();
  assert.equal(await page.locator('#studio-current').innerText(),'問題 2 / 100');
  await page.locator('#studio-sections [data-section="listening"]').click();
  assert.match(await page.locator('#studio-kind').innerText(),/聴解/);
  assert.equal(await page.getByRole('button',{name:/Play Japanese/}).count(),1);
  assert.equal(await page.locator('#studio-question').getByText(/女：/).count(),0,'transcript must remain hidden before submitting');
  await page.locator('#studio-answers .studio-number').nth(0).click();
  page.once('dialog',dialog=>dialog.accept());
  await page.locator('#studio-submit').click();
  assert.equal(await page.locator('#studio-results:not([hidden])').count(),1);
  assert.equal(await page.locator('#studio-question .studio-explain-option').count(),4);
  assert.equal(await page.locator('#studio-question .ns-exam-glossary').count(),1,'Glossary must remain under the reviewed question');
  assert.equal(await page.locator('#studio-question .ns-glossary-note').textContent().then(x=>x.includes('all choices')),true,'Review glossary must include option words');
  assert.equal(await page.locator('#studio-question .studio-explanation .ns-translation-panel').count(),1,'Four-option review needs multilingual explanations');
  assert.equal(await page.locator('#studio-answers .ns-sheet-choice.correct').count(),100,'Submitted answer sheet must mark one correct choice per question');
  await page.locator('#studio-sections [data-section="listening"]').click();
  assert.equal(await page.locator('#studio-question').getByText(/Listening Script/).count(),1);
  assert.equal(errors.length,0,level+' JS errors: '+errors.join('; '));
  console.log('PASS '+level+' studio answer sheet + timer + review + transcript');
  await page.close();
 }
})().catch(e=>{console.error('STUDIO TEST FAILED:',e);process.exitCode=1}).finally(async()=>{if(browser)await browser.close();server.kill()});
