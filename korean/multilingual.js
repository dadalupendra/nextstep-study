/* Optional multilingual meanings for Korean Book. Original curated Korean/English/Nepali remain untouched.
 * Third-party MyMemory service receives ONLY source study text, not notes or user IDs. */
(()=>{'use strict';
const view=document.getElementById('view'),picker=document.getElementById('meaningLang');
const batch=document.getElementById('koreanTranslateVisible'),status=document.getElementById('koreanTranslateStatus');
if(!view||!picker||!batch)return;
const words=new Map(Object.values(window.KOREAN_BOOK.categories).flat().map(row=>{
 const [ko,en,ne]=row.split('|');return [ko,{en,ne}];
}));
const memory=new Map();
function current(){return picker.value}
async function translate(text,lang){
 if(lang==='en')return text;
 if(!text.trim())throw Error('No source meaning');
 const key=lang+'|'+text;if(memory.has(key))return memory.get(key);
 const bytes=new TextEncoder().encode(text).length;
 if(bytes>450)throw Error('Passage exceeds service size limit');
 const req=await fetch('https://api.mymemory.translated.net/get?'+new URLSearchParams({q:text,langpair:'en|'+lang}),{signal:AbortSignal.timeout(12000)});
 if(!req.ok)throw Error('Translation HTTP '+req.status);
 const result=await req.json();
 if(Number(result.responseStatus)!==200||result.quotaFinished||!result.responseData?.translatedText||/MYMEMORY WARNING/i.test(result.responseData.translatedText))
  throw Error('Translation unavailable, language unsupported or free quota reached');
 const box=document.createElement('textarea');box.innerHTML=result.responseData.translatedText;const answer=box.value;
 memory.set(key,answer);return answer;
}
function cards(){return [...view.querySelectorAll('.word-card')].filter(card=>card.querySelector('.ko'))}
function addTools(){
 for(const card of cards()){
  if(card.dataset.translationTools==='1')continue;
  const ko=card.querySelector('.ko')?.textContent?.trim(),entry=words.get(ko);
  if(!entry)continue;
  const div=document.createElement('div');div.className='korean-multilingual-tools';
  const button=document.createElement('button');button.type='button';button.className='btn secondary small';button.dataset.koreanTranslate=ko;button.textContent='🌐 Meaning in selected language';
  const result=document.createElement('p');result.className='korean-multilingual-result';result.setAttribute('role','status');
  div.append(button,result);card.append(div);card.dataset.translationTools='1';
 }
}
async function translateCard(card){
 const ko=card.querySelector('[data-korean-translate]')?.dataset.koreanTranslate||card.querySelector('.ko')?.textContent?.trim();
 const entry=words.get(ko);if(!entry)return false;
 const lang=current(),output=card.querySelector('.korean-multilingual-result');
 const btn=card.querySelector('[data-korean-translate]');
 if(!output||!btn)return false;
 if(lang==='ne'||lang==='en'){output.textContent=lang==='ne'?entry.ne:entry.en;output.lang=lang;return true}
 btn.disabled=true;output.textContent='⏳ Translating…';
 try{const result=await translate(entry.en,lang);if(card.isConnected&&current()===lang){output.textContent=result+' · automated translation';output.lang=lang;}return true}
 catch(e){if(card.isConnected)output.textContent='Translation unavailable: '+e.message;return false}
 finally{btn.disabled=false}
}
view.addEventListener('click',event=>{
 const btn=event.target.closest('[data-korean-translate]');if(btn){const card=btn.closest('.word-card');if(card)translateCard(card);}
});
batch.addEventListener('click',async()=>{
 const selected=cards().slice(0,12);if(!selected.length){status.textContent='Open the Vocabulary chapter to translate visible cards.';return}
 batch.disabled=true;
 let n=0;for(const card of selected){if(!await translateCard(card))break;n++;status.textContent=n+'/'+selected.length+' visible meanings translated.'}
 batch.disabled=false;
 if(n<selected.length)status.textContent='Translated '+n+'/'+selected.length+'. Free service may be unavailable or limited; original definitions remain visible.';
});
const observe=new MutationObserver(()=>addTools());
observe.observe(view,{childList:true,subtree:false});
addTools();
})();