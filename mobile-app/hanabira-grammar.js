/* Hanabira JLPT Grammar (N5-N1) source adapter.
 * Imported source files are unmodified JSON from:
 * https://github.com/tristcoil/hanabira.org-japanese-content
 * License stated by author: Creative Commons, with credit to hanabira.org.
 * Preserve original NextStep/OpenJLPT entries and learner progress. */
(()=>{'use strict';
if(window.NextStepHanabiraGrammar)return;
const sourceUrl='https://hanabira.org/japanese/grammar-downloads';
const sourceRepo='https://github.com/tristcoil/hanabira.org-japanese-content';
function adapt(rows,level){
 if(!Array.isArray(rows))return [];
 return rows.map((row,index)=>{
  if(!row||typeof row!=='object')return null;
  const pattern=String(row.title||'').trim(),meaning=String(row.short_explanation||'').trim();
  if(!pattern||!meaning)return null;
  return {
   id:'hanabira-'+level.toLowerCase()+'-'+String(index+1).padStart(3,'0'),
   pattern,meaning,
   formation:String(row.formation||'').trim(),
   notes:String(row.long_explanation||'').trim(),
   examples:(Array.isArray(row.examples)?row.examples:[])
    .filter(ex=>ex&&typeof ex.jp==='string'&&ex.jp.trim())
    .map(ex=>({ja:ex.jp,en:String(ex.en||''),romaji:String(ex.romaji||'')})),
   level,sourceLevel:level,source:'Hanabira',
   sourceUrl,sourceRepo
  };
 }).filter(Boolean);
}
window.NextStepHanabiraGrammar=Object.freeze({adapt,sourceUrl,sourceRepo});
})();