'use strict';
/* Canonical JLPT study navigation: static + redirect contract regression.
 * No browser, credential, network or service-worker dependencies. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(process.argv[2]||'.');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const levels=['N5','N4','N3','N2','N1'];
const master=read('mobile-app/learn.html');
const script=master.match(/<script data-nextstep-single-level-route>([\s\S]*?)<\/script>/)?.[1];
assert(script,'Library must route main subjects to a single canonical Book');
const ui=read('mobile-app/single-level-ui.js');
const css=read('mobile-app/single-level-ui.css');
const bank=read('mobile-app/book-word-bank.js');
new vm.Script(ui,{filename:'single-level-ui.js'});
new vm.Script(bank,{filename:'book-word-bank.js'});
assert(ui.includes('nsSingleLanguage')&&ui.includes('nsSingleTextSize'),'Language and text-size controls must exist');
assert(ui.includes('nextstep-selected-level'),'Level switch must preserve shared level');
assert(css.includes('.ns-single-bottom')&&css.includes('@media(max-width:750px)'),'Mobile book layout missing');
assert(css.includes('.ns-global-reference'),'Global study list must avoid duplicate chapter cards');
assert(bank.includes("scope:'all'")&&bank.includes("state.scope==='all'"),'The Book must open a single combined vocabulary/Kanji source by default');
assert(bank.includes("tab.hidden=true")&&bank.includes("legacyStudy"),'Numbered duplicate lesson tab must be hidden while old lesson links remain compatible');
assert(css.includes('#nsBankTab[hidden]')&&css.includes('#nsFullLessonLibrary'),'Duplicate lesson navigation and reference cards must be hidden');
const origin='https://example.test/nextstep-study/mobile-app/learn.html';
function route(level,section,view=''){
 const location={search:'?level='+level+'&section='+section+(view?'&view='+view:''),href:origin,redirect:null};
 location.replace=value=>{location.redirect=value};
 vm.runInNewContext(script,{location,URL,URLSearchParams},{timeout:1000});
 return location.redirect?new URL(location.redirect):null;
}
for(const level of levels){
 const file=level==='N1'?'index.html':'master.html';
 const page=read(level+'/'+file);
 for(const src of ['single-level-ui.js','single-level-ui.css','textbook-green.css','book-word-bank.js'])
  assert(page.includes(src),level+' missing '+src);
 assert(page.indexOf('book-word-bank.js')<page.indexOf('single-level-ui.js'),level+' scripts must load after the Book engine');
 assert(page.includes('language-options.js'),level+' should reuse the 150+ language catalog');
 for(const section of ['grammar','kanji','vocab','original']){
  const next=route(level,section);
  assert(next&&next.pathname.endsWith('/'+level+'/'+file),level+' '+section+' duplicated route was not consolidated');
  assert.equal(next.searchParams.get('section'),section==='original'?'course':section);
 }
 assert.equal(route(level,'kanji','3d'),null,'Explicit 3D Kanji practice must remain available');
 assert.equal(route(level,'vocab','3d'),null,'Explicit 3D Vocabulary practice must remain available');
 assert.equal(route(level,'grammar','legacy'),null,'Old learning bookmarks and internal tests must be preserved');
 console.log('PASS '+level+': one Grammar, Vocabulary, Kanji view; old lesson deep links and 3D retained');
}
assert(master.includes('href=\\"../credits/\\"')||master.includes('href="../credits/"'),'Source attribution must link to Credits');
assert(!master.includes('🌸 Hanabira · Creative Commons source'),'Publisher credit must not interrupt study cards');
console.log('PASS canonical routing, compatibility, level/language/size and attribution');
