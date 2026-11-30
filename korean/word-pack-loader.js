/* Validated, progressive, license-attributed Korean vocabulary packs.
 * Supports up to 200,000 total unique headwords (including the built-in book).
 * No generated/fake definitions. Network loading is on demand in small batches. */
(()=>{'use strict';
 const script=document.currentScript;
 const base=new URL('./word-packs/',script.src);
 const source=window.KOREAN_BOOK;
 const original=new Set(Object.values(source.categories).flat().map(
   row=>row.split('|')[0].normalize('NFC')));
 let request, loaded=[], manifest;
 const maxWords=200000, packSize=1000, concurrency=6;
 const valid=row=>row&&typeof row.ko==='string'&&/[가-힣]/u.test(row.ko)&&row.ko.length<=80&&
  typeof row.en==='string'&&row.en.length>0&&row.en.length<=240&&
  typeof row.ne==='string'&&row.ne.length<=240&&
  Number.isInteger(row.level)&&row.level>=0&&row.level<=6;
 async function readPack(item){
  if(!item||!/^pack-\d{4}\.json$/.test(item.file)||
     !Number.isInteger(item.count)||item.count<1||item.count>packSize)
   throw Error('Invalid Korean word pack description');
  const res=await fetch(new URL(item.file,base));
  if(!res.ok)throw Error('Missing Korean word pack '+item.file);
  const chunk=await res.json();
  if(!Array.isArray(chunk)||chunk.length!==item.count)
   throw Error('Korean word pack count mismatch: '+item.file);
  return chunk;
 }
 async function load(){
  if(request)return request;
  request=(async()=>{
   const response=await fetch(new URL('index.json',base));
   if(!response.ok)throw Error('Korean word pack manifest unavailable');
   const meta=await response.json();
   if(meta.schema!==1||meta.goal!==maxWords||!Array.isArray(meta.files)||
      meta.files.length>200||!Number.isInteger(meta.total)||meta.total<0||
      meta.total+original.size>maxWords)
    throw Error('Invalid Korean word pack manifest');
   if(meta.files.reduce((sum,item)=>sum+(item?.count||0),0)!==meta.total)
    throw Error('Korean word pack manifest has inconsistent counts');
   if(meta.files.length&&(!meta.source||!meta.license))
    throw Error('Expanded Korean word pack needs source and reuse license');
   manifest=meta;
   const seen=new Set(original), files=meta.files;
   for(let offset=0;offset<files.length;offset+=concurrency){
    const batch=files.slice(offset,offset+concurrency);
    const chunks=await Promise.all(batch.map(readPack));
    const accepted=[];
    for(let i=0;i<chunks.length;i++){
     for(const row of chunks[i]){
      if(!valid(row))throw Error('Invalid Korean headword in '+batch[i].file);
      const word=row.ko.normalize('NFC');
      if(seen.has(word))throw Error('Repeated Korean headword: '+word);
      seen.add(word);
      accepted.push({...row,ko:word});
     }
    }
    // Incremental publication keeps the UI responsive for large licensed packs.
    loaded.push(...accepted);
    window.NextStepKoreanExtraWords=loaded;
    window.dispatchEvent(new CustomEvent('nextstep-korean-wordpacks-ready',{
     detail:{words:accepted,total:loaded.length,expected:meta.total,
             source:meta.source,license:meta.license}
    }));
    await new Promise(resolve=>setTimeout(resolve,0));
   }
   if(loaded.length!==meta.total)
    throw Error('Korean word pack total does not match manifest');
   Object.freeze(loaded);
   return loaded;
  })();
  return request;
 }
 window.NextStepKoreanWordPacks=Object.freeze({
  load,get count(){return loaded.length},get manifest(){return manifest||null}
 });
 const nav=document.getElementById('navigation');
 nav?.addEventListener('click',event=>{
  const tab=event.target.closest('[data-tab]')?.dataset.tab;
  if(tab==='vocab'||tab==='dictionary')
   load().catch(err=>console.warn('Korean vocabulary packs unavailable:',err.message));
 });
 window.addEventListener('load',()=>{
  if(location.pathname.includes('/exam/')||
     ['vocab','dictionary'].includes(new URLSearchParams(location.search).get('tab')))
   load().catch(err=>console.warn('Korean vocabulary packs unavailable:',err.message));
 });
})();