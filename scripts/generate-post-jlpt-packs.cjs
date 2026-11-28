'use strict';
/* Post-JLPT-SEASON INDEPENDENT practice releases.
 * Does NOT contain or reproduce actual JLPT question papers or leaked answers.
 * Generates release metadata only; the 100 questions come from the existing
 * validated NextStep Study vocabulary/grammar/reading/listening builders.
 * The first Sunday of July/December is a PRACTICE release policy, NOT a claim
 * about future official JLPT test dates. 2026-12-06 is officially confirmed.
 */
const fs=require('node:fs');
const path=require('node:path');
const RELEASE_HOUR_JST=21;
const START_YEAR=2026;
const LAST_YEAR=2035;
function firstSunday(year,month){
 if(!Number.isInteger(year)||!Number.isInteger(month)||month<1||month>12)throw Error('Invalid season');
 return 1+(7-new Date(Date.UTC(year,month-1,1)).getUTCDay())%7;
}
function releases(now=new Date()){
 if(!(now instanceof Date)||!Number.isFinite(now.getTime()))throw Error('Invalid release time');
 const result=[];
 const lastYear=Math.min(LAST_YEAR,now.getUTCFullYear());
 for(let year=START_YEAR;year<=lastYear;year++)for(const month of [7,12]){
  if(year===2026&&month===7)continue;
  const day=firstSunday(year,month);
  const date=year+'-'+String(month).padStart(2,'0')+'-'+String(day).padStart(2,'0');
  const release=year+'-'+String(month).padStart(2,'0')+'-'+String(day).padStart(2,'0')+'T'+String(RELEASE_HOUR_JST).padStart(2,'0')+':00:00+09:00';
  if(now.getTime()<new Date(release).getTime())continue;
  const number=(year-2026)*2+(month===7?0:1)-1;
  result.push({
   id:year+'-'+String(month).padStart(2,'0'),
   title:(month===7?'July ':'December ')+year,
   practicePaper:21+number,
   releaseAt:release,
   officialDateConfirmed:year===2026&&month===12,
   kind:'independent-nextstep-practice',
   notice:'New practice selection from existing licensed study sources; not a real JLPT exam paper. Some sources and question templates may recur.'
  });
 }
 return result;
}
function nextRelease(now=new Date()){
 for(let year=Math.max(START_YEAR,now.getUTCFullYear());year<=LAST_YEAR;year++)for(const month of [7,12]){
  if(year===2026&&month===7)continue;
  const day=firstSunday(year,month);
  const date=year+'-'+String(month).padStart(2,'0')+'-'+String(day).padStart(2,'0');
  const at=date+'T21:00:00+09:00';
  if(new Date(at)>now)return {season:year+'-'+String(month).padStart(2,'0'),
   date,releaseAt:at,officialDateConfirmed:date==='2026-12-06'};
 }
 return null;
}
function manifest(now=new Date()){
 return {schemaVersion:1,createdAt:now.toISOString(),timeZone:'Asia/Tokyo',
  releaseRule:'Seasonal practice only: first Sunday of July and December, 21:00 JST. Future official test dates not automatically verified.',
  questionCount:100,levels:['N5','N4','N3','N2','N1'],nextRelease:nextRelease(now),releases:releases(now)};
}
function write(output,now=new Date()){
 const doc=manifest(now);
 fs.mkdirSync(path.dirname(output),{recursive:true});
 fs.writeFileSync(output,JSON.stringify(doc,null,2)+'\n','utf8');
 return doc;
}
if(require.main===module){
 const output=process.argv[2]||'public-site/exams/post-jlpt/packs.json';
 const at=process.argv[3]?new Date(process.argv[3]):new Date();
 const doc=write(output,at);
 console.log('Post-JLPT independent practice packs: '+doc.releases.length+' published through '+doc.createdAt);
}
module.exports={firstSunday,releases,nextRelease,manifest,write};
