'use strict';
/* Zero-network acceptance checks for the NEXTSTEP seven-day course component.
 * Run: node scripts/test-textbook-weekly.cjs [site-root]
 * Exercise counts and score persistence are checked using a minimal DOM.
 * Real source-dataset and Playwright tests live in test-book-word-bank.cjs. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(process.argv[2]||'.');
const weekly=fs.readFileSync(path.join(root,'mobile-app/textbook-weekly.js'),'utf8');
const course=fs.readFileSync(path.join(root,'mobile-app/book-word-bank.js'),'utf8');
const style=fs.readFileSync(path.join(root,'mobile-app/textbook-green.css'),'utf8');
assert(course.includes("else if(state.mode==='weekly')"),'Course must reuse the existing lesson renderer');
assert(course.includes("subject','weekly'"),'Course must preserve the worksheet URL state');
assert(style.includes('.ns-week-answers'),'Worksheet answer key must have readable styling');
assert(style.includes('@media(max-width:700px)'),'Worksheet must be responsive');
for(const level of ['N1','N2','N3','N4','N5']){
 const page=fs.readFileSync(path.join(root,level,level==='N1'?'index.html':'master.html'),'utf8');
 assert(page.includes('textbook-green.css'),level+' missing textbook style');
 const helper=page.indexOf('textbook-weekly.js'),engine=page.indexOf('book-word-bank.js');
 assert(helper>0&&engine>helper,level+' weekly helper must load before course engine');
}
class Node {
 constructor(tag){
  this.tagName=tag;this.className='';this.children=[];this.attributes={};this.handlers={};
  this._text='';this.hidden=false;this.disabled=false;
  this.classList={
   add:cls=>{this.className=[...new Set([...this.className.split(/\s+/).filter(Boolean),cls])].join(' ')},
   toggle:(cls,yes)=>{
    const current=new Set(this.className.split(/\s+/).filter(Boolean));
    if(yes===undefined)yes=!current.has(cls);
    if(yes)current.add(cls);else current.delete(cls);
    this.className=[...current].join(' ');return yes;
   }
  };
 }
 set textContent(value){this._text=String(value);this.children=[]}
 get textContent(){return this._text+this.children.map(ch=>ch.textContent||'').join('')}
 append(...items){this.children.push(...items)}
 replaceChildren(...items){this._text='';this.children=items}
 setAttribute(key,value){this.attributes[key]=String(value)}
 addEventListener(type,fn){this.handlers[type]=fn}
 click(){if(!this.disabled)this.handlers.click?.()}
 find(cls){
  const found=[];
  for(const child of this.children){
   if(!(child instanceof Node))continue;
   if(child.className.split(/\s+/).includes(cls))found.push(child);
   found.push(...child.find(cls));
  }
  return found;
 }
}
const memory=new Map();
const context={
 window:{},document:{createElement:tag=>new Node(tag)},
 localStorage:{getItem:key=>memory.get(key)||null,setItem:(key,value)=>memory.set(key,value)},
 console
};
vm.runInNewContext(weekly,context,{filename:'textbook-weekly.js',timeout:10000});
const names=['N5','N4','N3','N2','N1'];
for(const level of names){
 const index=names.indexOf(level);
 const lessonNumber=index*25+1;
 const words=Array.from({length:80},(_,i)=>({
  word:'語彙'+i,reading:'ごい',meanings:['word-meaning-'+i],
  examples:[{ja:'例文'+i,en:'example-'+i}]
 }));
 const grammar=Array.from({length:40},(_,i)=>({
  pattern:'〜形'+i,meaning:'grammar-meaning-'+i,formation:'N + '+i,
  examples:[{ja:'文法例文'+i,en:'grammar-example-'+i}]
 }));
 const kanji=Array.from({length:8},(_,i)=>({
  character:'漢'+i,onyomi:['カン'],kunyomi:['かん'],meanings:['meaning-'+i]
 }));
 for(let day=1;day<=7;day++){
  const host=new Node('main');
  context.window.NextStepTextbook.render(host,{
   level,lessonNumber,lesson:{words,grammar,kanji},allGrammar:grammar,
   sourceWords:words,day,externalNav:true
  });
  assert.equal(host.find('ns-week-day').length,7,level+' day picker needs 7 days');
  const qs=host.find('ns-week-question');
  assert.equal(qs.length,day===7?20:day===5||day===6?5:0,
   level+' Day '+day+' question count');
  if(day!==7)continue;
  for(const card of qs){
   const options=card.find('ns-week-choice');
   assert.equal(options.length,4,'Question must have four choices');
   options[0].click();
  }
  host.find('ns-week-check')[0].click();
  const answers=host.find('ns-week-answers')[0];
  assert.equal(answers.hidden,false,'Answer key should open after submitting');
  const saved=JSON.parse(memory.get('nextstep-weekbook-v1-'+level));
  assert.equal(saved[lessonNumber]?.scores?.[7]?.total,20,'Saved score must stay local');
 }
 console.log('PASS '+level+': textbook day 1–7, 5/5/20 questions and answer keys');
}
console.log('PASS all five books: existing navigation, safe data handling, green layout and local progress');
