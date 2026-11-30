/* Load owner-supplied, source-attributed Korean word packs on demand.
 * No fabricated entries; ordinary readers see the true word count.
 * Works across Korean Book and Korean Mock Exam pages from one source. */
(()=>{'use strict';
 const script=document.currentScript;
 const base=new URL('./word-packs/',script.src);
 const source=window.KOREAN_BOOK;
 const original=new Set(Object.values(source.categories).flat().map(row=>row.split('|')[0].normalize('NFC')));
 let request;
 let loaded=[];
 const valid=row=>row&&typeof row.ko==='string'&&/[가-힣]/u.test(row.ko)&&row.ko.length<=80&&
  typeof row.en==='string'&&row.en.length>0&&row.en.length<=240&&
  typeof row.ne==='string'&&row.ne.length<=240&&
  Number.isInteger(row.level)&&row.level>=0&&row.level<=6;
 async function load(){
  if(request)return request;
  request=(async()=>{
   const metaResponse=await fetch(new URL('index.json',base));
   if(!metaResponse.ok)throw Error('Korean word pack manifest unavailable');
   const meta=await metaResponse.json();
   if(meta.schema!==1||!Array.isArray(meta.files)||meta.files.length>25||!Number.isInteger(meta.total)||meta.total<0||meta.total>20000)
    throw Error('Invalid Korean word pack manifest');
   if(meta.files.length&&!meta.source)throw Error('Expanded Korean word pack has no source provenance');
   const seen=new Set(original),words=[];
   for(const item of meta.files){
    if(!/^pack-\d{4}\.json$/.test(item.file))throw Error('Invalid word pack filename');
    const res=await fetch(new URL(item.file,base));
    if(!res.ok)throw Error('Missing Korean word pack '+item.file);
    const chunk=await res.json();
    if(!Array.isArray(chunk)||chunk.length>1000)throw Error('Invalid Korean word pack size');
    for(const x of chunk){
     if(!valid(x)||seen.has(x.ko))throw Error('Duplicate or invalid sourced headword in '+item.file);
     seen.add(x.ko);words.push(x);
    }
   }
   if(words.length!==meta.total)throw Error('Korean word pack count does not match manifest');
   loaded=words;
   window.NextStepKoreanExtraWords=Object.freeze(words);
   window.dispatchEvent(new CustomEvent('nextstep-korean-wordpacks-ready',{detail:{words,total:words.length,source:meta.source,license:meta.license}}));
   return words;
  })();
  return request;
 }
 window.NextStepKoreanWordPacks=Object.freeze({load,get count(){return loaded.length}});
 const nav=document.getElementById('navigation');
 nav?.addEventListener('click',e=>{
  const tab=e.target.closest('[data-tab]')?.dataset.tab;
  if(tab==='vocab'||tab==='dictionary')load().catch(err=>console.warn('Korean extra vocabulary not available:',err.message));
 });
 window.addEventListener('load',()=>{
  if(location.pathname.includes('/exam/')||['vocab','dictionary'].includes(new URLSearchParams(location.search).get('tab')))
   load().catch(err=>console.warn('Korean extra vocabulary not available:',err.message));
 });
})();