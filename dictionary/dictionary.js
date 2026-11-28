/* NextStep Japanese dictionary. Existing N1-N5 source files remain authoritative.
 * Online KanjiAPI enriches local content, Wikidata is an optional *explicit* place/topic lookup.
 * All untrusted text is rendered via textContent; no private notes are transmitted.
 */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const language=window.NextStepLanguages,translator=window.NextStepTranslate;
const langSelect=$('dictLang');if(language?.fill)language.fill(langSelect,language.get('ne'));
else{for(const [code,name] of Object.entries({ne:'नेपाली',en:'English',ja:'日本語',si:'සිංහල',hi:'हिन्दी'}))langSelect.add(new Option(name,code));langSelect.value='ne';}
const state={all:[],dataPromise:null,searchNumber:0,lastQuery:'',worker:null,workerReady:false,points:[],strokes:[],drawing:false};
const card=(className='dict-result')=>{const el=document.createElement('article');el.className=className;return el};
const el=(tag,text,className)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=String(text??'');if(className)node.className=className;return node};
const appendText=(parent,label,text)=>{if(text===null||text===undefined||text==='')return;const dl=parent.querySelector('dl')||parent.appendChild(document.createElement('dl'));dl.append(el('dt',label),el('dd',text))};
const currentLang=()=>langSelect.value||'ne';
const gloss=x=>Array.isArray(x.meanings)?x.meanings.join('; '):String(x.meaning||x.meaning_en||x.english||'');
const japanese=x=>String(x.character||x.word||x.pattern||x.kanji||'');
const readings=x=>[...(Array.isArray(x.onyomi)?x.onyomi:[]),...(Array.isArray(x.kunyomi)?x.kunyomi:[])].join('、')||x.reading||x.romaji||'';
const safeType=type=>['kanji','vocab','grammar'].includes(type);
const isKanji=s=>/[\u3400-\u9fff\u{20000}-\u{2ebef}]/u.test(s);
const singleKanji=s=>Array.from(s).length===1&&isKanji(s);
const unique=(rows)=>{
 const map=new Map();
 for(const row of rows){
  const value=row.value,key=row.type+'|'+japanese(value)+'|'+(value.reading||'');
  const old=map.get(key);
  if(!old){map.set(key,{...row,levels:[row.level]});continue}
  if(!old.levels.includes(row.level))old.levels.push(row.level);
  if(gloss(value).length>gloss(old.value).length)old.value=value;
 }
 return [...map.values()];
};
async function loadLocal(){
 if(state.dataPromise)return state.dataPromise;
 state.dataPromise=(async()=>{
  const tasks=[];
  for(const level of ['N5','N4','N3','N2','N1'])for(const type of ['kanji','vocab','grammar']){
   const url=new URL('../'+level+'/data/'+type+'.json',location.href);
   tasks.push(fetch(url).then(async r=>{if(!r.ok)throw Error('HTTP '+r.status);const raw=await r.json();
     const rows=Array.isArray(raw)?raw:(raw&&Array.isArray(raw.items)?raw.items:[]);
     return rows.filter(x=>x&&typeof x==='object').map(value=>({level,type,value}));
   }).catch(()=>[]));
  }
  const found=(await Promise.all(tasks)).flat();
  state.all=unique(found);
  return state.all;
 })();
 return state.dataPromise;
}
function hit(row,q){
 const x=row.value,parts=[japanese(x),x.reading,x.romaji,x.meaning,x.meaning_ne,
  gloss(x),x.formation,...(x.onyomi||[]),...(x.kunyomi||[])];
 return parts.some(v=>String(v||'').toLowerCase().includes(q));
}
function labelLevels(row){return row.levels.join(' · ')}
function translateMeaning(container,text,from='en'){
 const target=currentLang();if(!text){container.textContent='Meaning not supplied in source.';return}
 if(from===target||!translator?.requestTranslation){container.textContent=text;return}
 container.textContent='⏳ Translating…';
 translator.requestTranslation(text,from,target).then(result=>{
  if(container.isConnected&&currentLang()===target)container.textContent=result;
 }).catch(()=>{if(container.isConnected&&currentLang()===target)container.textContent='Translation unavailable — English source: '+text;});
}
function meaningNode(parent,text,from='en',auto=false){
 const box=el('div',undefined,'meaning');
 const source=el('p','English source: '+(text||'Meaning not supplied in source'));box.append(source);
 const trans=el('p',text||'No meaning available','meaning-translation');box.append(trans);
 if(currentLang()!=='en'&&text){
  const trigger=el('button','🌐 Translate into '+(language?.names?.[currentLang()]||currentLang()));
  trigger.type='button';trigger.onclick=()=>translateMeaning(trans,text,from);box.append(trigger);
  if(auto)translateMeaning(trans,text,from);
 }
 parent.append(box);return box;
}
function linkButton(parent,word,label='🔎 Lookup this word'){
 const b=el('button',label);b.type='button';b.onclick=()=>search(word);parent.append(b);return b;
}
function recordCard(row,auto=false){
 const {value:x,type,levels}=row,r=card();
 const h=el('h3',japanese(x));h.lang='ja';r.append(h);
 r.append(el('p',type.toUpperCase()+' · '+labelLevels(row),'meta'));
 if(type==='kanji'){appendText(r,'音読み',Array.isArray(x.onyomi)?x.onyomi.join(' · '):'');appendText(r,'訓読み',Array.isArray(x.kunyomi)?x.kunyomi.join(' · '):'');
 appendText(r,'部首 / Radical',x.radical);appendText(r,'画数 / Strokes',x.strokes);}
 else{appendText(r,'読み方',x.reading||'');appendText(r,'Romaji',x.romaji||'');appendText(r,'品詞',Array.isArray(x.pos)?x.pos.join(', '):x.pos||'');}
 if(type==='grammar')appendText(r,'Formation / 接続',x.formation);
 const localNepali=x.meaning_ne;
 if(currentLang()==='ne'&&localNepali)meaningNode(r,String(localNepali),'ne',false);
 else meaningNode(r,gloss(x),'en',auto);
 if(Array.isArray(x.examples)&&x.examples.length){
  const box=el('div',undefined,'book-examples');
  for(const e of x.examples.slice(0,2)){
   if(!e)continue;
   const p=el('p',typeof e==='string'?e:e.ja||'');p.lang='ja';box.append(p);
   if(e.en)box.append(el('p',e.en,'meta'));
  }
  r.append(box);
 }
 if(type==='kanji'&&Array.isArray(x.words)&&x.words.length){
  const tags=el('div',undefined,'tags');for(const word of x.words.slice(0,10))linkButton(tags,word,word+' →');r.append(tags);
 }
 r.append(el('p','NextStep '+labelLevels(row)+' lesson data','meta'));return r;
}
function apiCard(data,auto=false){
 const r=card(),char=String(data.kanji||'');
 const title=el('h3',char);title.lang='ja';r.append(title);
 r.append(el('p','KanjiAPI · KANJIDIC dictionary','meta'));
 appendText(r,'音読み',Array.isArray(data.on_readings)?data.on_readings.join(' · '):'');
 appendText(r,'訓読み',Array.isArray(data.kun_readings)?data.kun_readings.join(' · '):'');
 appendText(r,'人名読み',Array.isArray(data.name_readings)?data.name_readings.join(' · '):'');
 appendText(r,'画数',data.stroke_count);
 appendText(r,'JLPT (API)',data.jlpt==null?'not specified':'N'+data.jlpt);
 appendText(r,'Grade',data.grade);
 meaningNode(r,(data.meanings||[]).join('; '),'en',auto);
 const actions=el('div',undefined,'dict-actions');
 const btn=el('button','📚 All linked Japanese words');btn.type='button';
 btn.onclick=()=>showRelatedWords(char,r,btn);actions.append(btn);
 r.append(actions);
 return r;
}
async function json(url,signal){const resp=await fetch(url,{signal,mode:'cors',credentials:'omit'});if(!resp.ok)throw Error('HTTP '+resp.status);return resp.json()}
async function showRelatedWords(char,cardEl,button){
 button.disabled=true;button.textContent='Loading real dictionary words…';
 try{
  const data=await json('https://kanjiapi.dev/v1/words/'+encodeURIComponent(char));
  const results=el('div',undefined,'dict-result-list');
  for(const item of (Array.isArray(data)?data:[]).slice(0,35)){
   const variant=(item.variants||[]).find(v=>v.written?.includes(char))||item.variants?.[0];
   if(!variant)continue;
   const p=el('p',variant.written+' — '+(variant.pronounced||'')+' · '+(item.meanings||[]).flatMap(v=>v.glosses||[]).slice(0,2).join('; '));
   results.append(p);
  }
  if(!results.childNodes.length)results.append(el('p','No associated words available.'));
  cardEl.append(results);button.remove();
 }catch(e){button.textContent='Retry linked words (internet needed)';button.disabled=false;}
}
async function onlineKanji(query,requestId){
 if(!singleKanji(query))return;
 const status=$('status');
 try{
  const data=await json('https://kanjiapi.dev/v1/kanji/'+encodeURIComponent(query));
  if(requestId!==state.searchNumber)return;
  $('results').prepend(apiCard(data,true));
 }catch(e){if(requestId===state.searchNumber)status.textContent='Local results shown. Additional KanjiAPI data unavailable (network/API).';}
}
async function search(raw){
 const q=String(raw||'').trim().slice(0,80);
 if(!q)return;
 const seq=++state.searchNumber;state.lastQuery=q;$('query').value=q;
 const params=new URLSearchParams(location.search);params.set('q',q);history.replaceState(null,'',location.pathname+'?'+params.toString());
 const out=$('results');out.replaceChildren(el('p','⏳ Searching existing N1–N5 study files…'));
 $('status').textContent='Searching local learning materials…';
 try{
  const all=await loadLocal();if(seq!==state.searchNumber)return;
  const needle=q.toLocaleLowerCase(),matches=all.filter(row=>hit(row,needle)).sort((a,b)=>{
    const s=row=>{const v=japanese(row.value).toLowerCase();return v===needle?0:v.startsWith(needle)?1:2};
    return s(a)-s(b);
  });
  out.replaceChildren();const subset=matches.slice(0,35);
  for(const [i,row] of subset.entries())out.append(recordCard(row,i<6));
  if(!subset.length)out.append(el('p','No matching record in the bundled JLPT lists. Single kanji may still be found through KanjiAPI online. For wider words, use the external dictionary link below.'));
  const ext=el('a','🌐 Find other Japanese words on Jisho.org ↗');
  ext.href='https://jisho.org/search/'+encodeURIComponent(q);ext.rel='noopener noreferrer';ext.target='_blank';out.append(ext);
  $('status').textContent=matches.length+' matching source record(s); '+all.length+' unique N1–N5 records loaded. Online kanji data loads separately.';
  await onlineKanji(q,seq);
 }catch(e){if(seq===state.searchNumber){out.replaceChildren(el('p','Source dictionary unavailable. Reload when your internet connection returns.'));$('status').textContent='Failed to load study data.';}}
}
$('searchForm').addEventListener('submit',e=>{e.preventDefault();search($('query').value)});
langSelect.addEventListener('change',()=>{language?.set?.(langSelect.value);if(state.lastQuery)search(state.lastQuery)});
window.addEventListener(language?.event||'nextstep-meaning-language',()=>{if(langSelect.value!==language.get('ne')){langSelect.value=language.get('ne');if(state.lastQuery)search(state.lastQuery)}});
$('dictSpeak').onclick=()=>{
 const q=$('query').value.trim();if(!q)return $('status').textContent='Type a Japanese word to hear its pronunciation.';
 if(!('speechSynthesis' in window))return $('status').textContent='Speech synthesis is not supported by this browser.';
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(q);u.lang='ja-JP';u.rate=.82;speechSynthesis.speak(u);
};
/* User-requested search for Japan places/names, on demand only (no autocomplete).
 * Wikidata returns general topics and names; do NOT imply that every match is a location.
 */
$('placeForm').addEventListener('submit',async e=>{
 e.preventDefault();const q=$('placeQuery').value.trim().slice(0,70),area=$('places');if(!q)return;
 area.replaceChildren();$('placeStatus').textContent='Looking up Wikidata items…';
 const languageCode=isKanji(q)||/[\u3040-\u30ff]/.test(q)?'ja':'en';
 const url=new URL('https://www.wikidata.org/w/api.php');
 url.search=new URLSearchParams({action:'wbsearchentities',search:q,language:languageCode,uselang:languageCode,
  format:'json',origin:'*',limit:'10',type:'item'}).toString();
 try{
  const data=await json(url.href);const arr=Array.isArray(data.search)?data.search:[];
  if(!arr.length)area.append(el('p','No matching Wikidata entry found.'));
  for(const item of arr){
   if(!/^Q[1-9]\d*$/.test(String(item.id)))continue;
   const box=card(),heading=el('h3',item.label||item.id);box.append(heading);
   box.append(el('p',item.description||'No verified description provided','meta'));
   const a=el('a','Read source on Wikidata ↗');a.href='https://www.wikidata.org/wiki/'+item.id;a.target='_blank';a.rel='noopener noreferrer';box.append(a);
   area.append(box);
  }
  $('placeStatus').textContent=arr.length+' matching topic/name candidate(s). Verify the source before treating it as a specific place.';
 }catch(e){area.append(el('p','Wikidata unavailable. Try again with internet.'));$('placeStatus').textContent='Search unavailable (network/API).';}
});
/* Real drawing canvas: no pretend recognition. Recognition is optional, asynchronous
 * and explicitly identifies uncertain suggestions from a Chinese-character engine.
 */
const canvas=$('kanjiCanvas'),ctx=canvas.getContext('2d');
function drawBackground(){
 ctx.clearRect(0,0,330,330);ctx.fillStyle='#fffefa';ctx.fillRect(0,0,330,330);
 ctx.strokeStyle='#d9e5e8';ctx.lineWidth=1;ctx.setLineDash([5,6]);ctx.beginPath();
 ctx.moveTo(165,0);ctx.lineTo(165,330);ctx.moveTo(0,165);ctx.lineTo(330,165);ctx.stroke();ctx.setLineDash([]);
}
function repaint(){
 drawBackground();ctx.strokeStyle='#24364c';ctx.lineWidth=8;ctx.lineCap='round';ctx.lineJoin='round';
 for(const stroke of state.strokes){
  ctx.beginPath();stroke.forEach(([x,y],i)=>{if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)});ctx.stroke();
  if(stroke.length===1){ctx.beginPath();ctx.arc(stroke[0][0],stroke[0][1],4,0,2*Math.PI);ctx.fill();}
 }
}
const coords=event=>{const rect=canvas.getBoundingClientRect();return [
 Math.max(0,Math.min(330,(event.clientX-rect.left)*330/rect.width)),
 Math.max(0,Math.min(330,(event.clientY-rect.top)*330/rect.height))];};
canvas.addEventListener('pointerdown',event=>{if(event.button!==0&&event.pointerType==='mouse')return;event.preventDefault();
 state.drawing=true;state.points=[coords(event)];canvas.setPointerCapture(event.pointerId);repaint();});
canvas.addEventListener('pointermove',event=>{if(!state.drawing)return;event.preventDefault();
 const pt=coords(event),last=state.points.at(-1);if(Math.hypot(pt[0]-last[0],pt[1]-last[1])<2)return;
 state.points.push(pt);repaint();ctx.strokeStyle='#24364c';ctx.lineWidth=8;ctx.lineCap='round';ctx.lineJoin='round';
 ctx.beginPath();state.points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();});
function endStroke(event){if(!state.drawing)return;state.drawing=false;
 if(state.points.length===1)state.points.push([state.points[0][0]+.5,state.points[0][1]+.5]);
 state.strokes.push(state.points);state.points=[];repaint();}
canvas.addEventListener('pointerup',endStroke);canvas.addEventListener('pointercancel',endStroke);
$('undoStroke').onclick=()=>{state.strokes.pop();repaint();};
$('clearCanvas').onclick=()=>{state.strokes=[];state.points=[];repaint();$('candidates').replaceChildren();$('drawStatus').textContent='Canvas cleared.';};
repaint();
function worker(){
 if(state.worker)return state.worker;
 if(typeof Worker==='undefined')throw Error('This browser does not support handwriting recognition workers.');
 const w=new Worker('./recognizer.worker.js?v=20261129');state.worker=w;
 w.onmessage=e=>{
  if(e.data?.type==='ready'){state.workerReady=true;$('drawStatus').textContent='Recognition engine ready. Press Find Kanji again if needed.';if(state.strokes.length)sendDrawing();}
  else if(e.data?.type==='matches'){
   const matches=Array.isArray(e.data.matches)?e.data.matches:[],area=$('candidates');area.replaceChildren();
   for(const x of matches.slice(0,12)){
    const c=String(x.hanzi||'');if(!singleKanji(c))continue;
    const b=el('button',c);b.type='button';b.title='Look up '+c;b.onclick=()=>search(c);area.append(b);
   }
   $('drawStatus').textContent=area.childNodes.length?'Choose the correct candidate; recognition is approximate.':'No character candidates. Try a neater drawing.';
  }else if(e.data?.type==='error'){$('drawStatus').textContent='Recognizer unavailable: '+e.data.message+'. You may type/paste the kanji or use your device handwriting keyboard.';}
 };
 w.onerror=()=>{$('drawStatus').textContent='The optional handwriting engine could not load. Please type or use a Japanese handwriting keyboard.';};
 w.postMessage({type:'init'});return w;
}
function sendDrawing(){if(!state.strokes.length)return;
 const scaled=state.strokes.map(stroke=>stroke.map(([x,y])=>[Math.round(x*255/330),Math.round(y*255/330)]));
 state.worker.postMessage({type:'lookup',strokes:scaled,limit:12});
 $('drawStatus').textContent='Comparing your drawing with known character shapes…';
}
$('recognize').onclick=()=>{
 if(!state.strokes.length)return $('drawStatus').textContent='First draw a kanji on the canvas.';
 try{worker();if(state.workerReady)sendDrawing();else $('drawStatus').textContent='Loading optional recognition engine (internet required)…';}
 catch(e){$('drawStatus').textContent=e.message;}
};
const q=new URLSearchParams(location.search).get('q');if(q)search(q.slice(0,80));
})();
