'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const {chromium}=require('playwright-core');
const ROOT=path.resolve(process.argv[2]||'public-site'),PORT=8941;
const CHROME=process.env.CHROME_PATH||['/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/google-chrome-stable'].find(fs.existsSync);
if(!CHROME)throw Error('Chrome needed for onboarding E2E');
const rules=fs.readFileSync(path.resolve('auth/firestore.rules'),'utf8');
assert(rules.includes('allow list: if isAdmin()'),'Only admin may list private profiles');
assert(rules.includes('function verifiedEmail()') && (rules.match(/return verifiedEmail\(\)/g)||[]).length===2,'Owner and delegated admin access must require verified emails');
assert(rules.includes('allow list: if isOwner()'),'Only the trusted owner may view admin role records');
assert(rules.includes('allow create: if isOwner()'),'Only the trusted owner may grant a delegated role');
assert(rules.includes('allow update: if isOwner()'),'Only the trusted owner may revoke or change a delegated role');
assert(rules.includes("request.resource.data.role in ['editor','viewer']"),'Admin clients must never create an owner');
assert(rules.includes('allow delete: if false'),'Roles must be disabled, not silently deleted');
const server=spawn('python3',['-m','http.server',String(PORT),'--bind','127.0.0.1','--directory',ROOT],{stdio:'ignore'});
(async()=>{
 await new Promise(resolve=>setTimeout(resolve,750));
 const browser=await chromium.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const width of [390,1280]){
   const context=await browser.newContext({viewport:{width,height:850},serviceWorkers:'block'});
   // Exercise the disconnected fallback explicitly, independent of live provider setup.
   await context.route('**/auth/firebase-config.js', route=>route.fulfill({
    contentType:'application/javascript',body:'window.NEXTSTEP_FIREBASE_CONFIG=null;'
   }));
   const page=await context.newPage(),errors=[];
   page.on('pageerror',err=>errors.push(err.message));
   await page.goto('http://127.0.0.1:'+PORT+'/?welcome=1',{waitUntil:'domcontentloaded'});
   await page.waitForURL(url=>url.pathname.endsWith('/onboarding/'),{timeout:11000});
   assert.equal(await page.locator('.screen:not([hidden])').count(),1);
   await page.locator('#welcomeNext').click();
   assert((await page.locator('#lang option').count())>=150,'Onboarding must offer 150+ shared language choices');
   await page.locator('#lang').selectOption('ne');
   await page.locator('#languageNext').click();
   await page.locator('input[name=level][value=N3]').check();
   await page.locator('input[name=goal][value=reading]').check();
   await page.locator('#minutes').selectOption('60');
   await page.locator('#goalNext').click();
   assert.equal(await page.locator('#google').isDisabled(),true,'Unconfigured Google login cannot pretend to work');
   assert.equal(await page.locator('#facebook').isDisabled(),true,'Unconfigured Facebook login must remain disabled');
   assert.equal(await page.locator('#phone').isDisabled(),true,'Billing-dependent Phone OTP must remain disabled');
   await page.locator('#guest').click();
   await page.waitForURL(url=>url.pathname==='/',{timeout:12000});
   assert.equal(await page.locator('#learnerHome').isVisible(),true);
   assert((await page.locator('#learnerSummary').innerText()).includes('60 min'));
   assert((await page.locator('#learnerShortcuts a').count())>=1,'Actual learner goal link must be preserved');
   assert.equal(await page.locator('#learnerShortcuts a[href*="section=reading"]').count(),1,'Selected reading goal must open real study content');
   assert.equal(await page.getByText('Change preferences',{exact:false}).count(),0,'Removed Home preferences shortcut must stay removed');
   assert.equal(await page.locator('#homeDailyChallenge').count(),1,'One compact Daily Challenge link required at top');
   assert.match(await page.locator('#homeDailyChallenge').getAttribute('href'),/daily\/\?level=N3/);
   assert.equal(await page.locator('.ns-dictionary-feature').count(),0,'Duplicate dictionary promotion must be removed');
   assert.equal(await page.locator('#daily-reminder-root').count(),0,'Long Daily reminder dashboard must not appear on Home');
   const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('nextstep-onboarding')));
   assert.equal(saved.level,'N3');assert.equal(saved.lang,'ne');assert(saved.goals.includes('reading'));
   assert.equal(await page.locator('.levels .level').count(),0,'JLPT level cards must not appear on main Home');
   assert.equal(await page.locator('#sakuraWelcome').innerText(),'JLPT N3 Study Guide','The learner’s chosen level must appear in the current Home title');
   assert.equal(await page.locator('#sakuraDailyValue').innerText(),'60 min','Target must use actual onboarding choice, not fake progress');
   assert.equal(await page.locator('#sakuraProgressPercent').innerText(),'0%','Unsaved focus time must not be fabricated');
   assert.equal(await page.locator('#sakuraExam').getAttribute('href'),'./exams/?level=N3','Mock exam must follow the chosen target');
   assert.equal(await page.locator('#sakuraBooks').count(),1,'Home must open the JLPT level chooser in Books');
   assert.match(await page.locator('.sakura-bottom > a').first().innerText(),/\bHome\b/,'First bottom tab must remain Home, regardless of its icon');
   assert.equal(await page.locator('.sakura-bottom > a').count(),5,'Bottom navigation must have five tabs only');
   assert.equal(await page.locator('#bottomLang').count(),0,'Language picker must no longer be at the bottom');
   assert.equal(await page.locator('header .ns-header-korean').count(),0,'No duplicate Korean circle in the top header');
   assert.equal(await page.locator('main .ns-korean-banner').count(),1,'Korean Book has exactly one illustrated sidebar banner');
   assert.equal(await page.locator('main .ns-korean-banner-link').getAttribute('href'),'./korean/index.html','Korean banner opens the actual book');
   assert.equal(await page.locator('main .ns-korean-banner img').count(),1,'Banner must include an illustrated graphic');
   assert.equal(await page.locator('header #lang').inputValue(),'ne','Chosen language must persist in the compact top picker');
   assert.equal(await page.locator('#ns-language-toggle').innerText(),'🌐','Circular language button must display only the globe symbol');
   assert.equal(await page.locator('#ns-language-panel').isVisible(),false,'Language options should stay compact until opened');
   await page.locator('#ns-language-toggle').click();
   assert.equal(await page.locator('#ns-language-panel').isVisible(),true,'Language circle must open its selector');
   assert((await page.locator('header #lang option').count())>=150,'Homepage globe menu must offer 150+ language choices');
   assert.equal(await page.locator('#ns-language-panel-title').count(),0,'No stale duplicate header title');
   await page.locator('#ns-language-search').fill('korean');
   assert((await page.locator('header #lang option').count())>=1,'Language search must find Korean');
   assert((await page.locator('header #lang option').count())<150,'Language search must narrow results');
   await page.locator('#ns-language-search').fill('');
   assert((await page.locator('header #lang option').count())>=150,'Clearing search must restore every language');
   await page.locator('header #lang').selectOption('en');
   assert.equal(await page.locator('#sakuraDailyLabel').innerText(),'Daily target','Home UI must change to English');
   assert.equal(await page.locator('#ns-language-panel').isVisible(),false,'Language menu must close after selection');
   await page.locator('#ns-language-toggle').click();
   await page.locator('header #lang').selectOption('ne');
   assert.equal(await page.locator('#sakuraDailyLabel').innerText(),'दैनिक लक्ष्य','Nepali Home UI must restore');
   assert.equal(await page.locator('footer a[href*="credits"]').count(),0,'Sources & Credits footer link must be hidden on Home');
   await page.goto('http://127.0.0.1:'+PORT+'/account/',{waitUntil:'domcontentloaded'});
   assert((await page.locator('#status').innerText()).includes('Guest Mode'),'Guest should never appear as verified login');
   await page.goto('http://127.0.0.1:'+PORT+'/admin-users/',{waitUntil:'domcontentloaded'});
   assert.equal(await page.locator('#directory').isVisible(),false,'Admin must not show fabricated or public account list');
   assert((await page.locator('#status').innerText()).includes('Not connected'));
   assert.deepEqual(errors,[],'Uncaught errors '+errors.join('; '));
   console.log('PASS '+width+'px welcome→language→goals→honest guest→personalized home, private profile/admin safeguards');
   await context.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error('ONBOARDING REGRESSION FAIL',e);process.exitCode=1}).finally(()=>server.kill());
