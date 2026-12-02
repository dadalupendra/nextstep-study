'use strict';
/* A real Chromium regression for the learner screenshot: N2 grammar must not
   use the giant, two-column green textbook grid or sticky Furigana overlay. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const {chromium}=require('playwright-core');
const root=path.resolve(process.argv[2]||'public-site'),port=8969;
const chrome=process.env.CHROME_PATH||
 ['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(fs.existsSync);
if(!chrome)throw Error('Chromium required for Grammar layout check');
const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1','--directory',root],{stdio:'ignore'});
async function run(){
 await new Promise(r=>setTimeout(r,800));
 const browser=await chromium.launch({executablePath:chrome,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const width of [1280,390]){
   const page=await browser.newPage({viewport:{width,height:850},serviceWorkers:'block'});
   const errors=[];page.on('pageerror',error=>errors.push(error.message));
   const response=await page.goto('http://127.0.0.1:'+port+'/N2/master.html?section=grammar&preview=1',{waitUntil:'domcontentloaded'});
   assert.equal(response.status(),200);
   const grid=page.locator('#nsBankPanel .ns-course-grammar-grid');
   await page.locator('#nsBankPanel .ns-course-grammar-paper').first().waitFor({state:'visible',timeout:35000});
   await page.locator('#nsFiveFuriganaSwitch').waitFor({state:'visible',timeout:10000});
   const info=await page.evaluate(()=>{
    const grid=document.querySelector('#nsBankPanel .ns-course-grammar-grid');
    const paper=grid.querySelector('.ns-course-grammar-paper');
    const bar=document.querySelector('.ns-five-furigana-bar');
    const layout=getComputedStyle(grid),box=getComputedStyle(paper),heading=getComputedStyle(paper.querySelector('h4'));
    return {
     columns:layout.gridTemplateColumns,gridWidth:grid.getBoundingClientRect().width,
     paperWidth:paper.getBoundingClientRect().width,
     headingSize:parseFloat(heading.fontSize),borderTop:parseFloat(box.borderTopWidth),
     barPosition:getComputedStyle(bar).position,
     footerPosition:getComputedStyle(document.querySelector('.ns-five-bottom')).position,
     pageOverflow:document.documentElement.scrollWidth-window.innerWidth
    };
   });
   assert(Math.abs(info.gridWidth-info.paperWidth)<4,'Grammar split into two columns '+JSON.stringify(info));
   assert(info.headingSize>=18&&info.headingSize<=26,'Grammar heading too large '+JSON.stringify(info));
   assert(info.borderTop>=4,'Grammar card lost book-style border '+JSON.stringify(info));
   assert.equal(info.barPosition,'relative','Furigana bar obscures scrollable Grammar');
   assert.equal(info.footerPosition,width>=900?'relative':'fixed',
    'Navigation must not overlay desktop Grammar or abandon mobile navigation');
   assert(info.pageOverflow<=4,'Grammar page overflows '+JSON.stringify(info));
   const field=page.locator('#nsBankPanel .ns-course-grammar-search');
   await field.fill('おまけに');
   const card=page.locator('#nsBankPanel .ns-course-grammar-paper').first();
   await card.waitFor({state:'visible',timeout:15000});
   const title=(await card.locator('h4').textContent()).trim();
   assert(title.includes('おまけに')&&!title.includes('~omake ni'),
    'Romaji should not clutter Japanese grammar title '+title);
   assert((await card.locator('.ns-course-grammar-romaji').first().textContent()).includes('omake ni'),
    'Separated reading should remain available');
   assert.equal(await card.locator(':scope > .ns-course-grammar-sample').count(),1,
    'Only one example should be expanded by default');
   assert(await card.locator('.ns-course-grammar-more-examples').count()===1,
    'Other sourced grammar examples must remain available');
   assert.equal(errors.length,0,'Grammar JavaScript exceptions: '+errors.join('; '));
   console.log('PASS N2 Grammar '+width+'px: one column, compact heading, readable example, no sticky toolbar.');
   await page.close();
  }
 }finally{await browser.close()}
}
run().catch(e=>{console.error('GRAMMAR LAYOUT FAIL:',e);process.exitCode=1})
 .finally(()=>server.kill());
