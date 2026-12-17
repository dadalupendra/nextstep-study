/* NextStep Study: +600 extra sourced words for Kanji, Vocabulary & Grammar.
 * The added records are cross-level study/review, not new JLPT-level allocations
 * and never replace the existing curriculum or grammar patterns. */
(function(window,document){'use strict';
const root=document.getElementById('extraWords');if(!root)return;
let state={level:'N2',section:'kanji',lang:'ne',items:[],query:'',page:0,expanded:false,req:0,loaded:false};
const cache=new Map();
const make=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
function speech(value){
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(value);u.lang='ja-JP';u.rate=.87;
 const v=speechSynthesis.getVoices().find(x=>/^ja([_-]|$)/i.test(x.lang||''));if(v)u.voice=v;speechSynthesis.speak(u)
}
function card(record){
 const node=make('article','ns-extra-item');node.append(make('div','ns-extra-word',record.word));
 node.append(make('div','ns-extra-reading',record.reading));
 const definition=make('p','ns-extra-meaning',Array.isArray(record.meanings)?record.meanings.slice(0,3).join('; '):'');
 definition.setAttribute('data-book-meaning','');definition.dataset.ja=record.word;node.append(definition);
 node.append(make('span','ns-extra-source','Source level: '+record.sourceLevel));
 const ex=(Array.isArray(record.examples)?record.examples.find(e=>e&&e.ja):null);
 if(ex){const line=make('p','ns-extra-example',ex.ja);line.lang='ja';node.append(line);
  if(ex.en){const english=make('p','ns-extra-example',ex.en);english.setAttribute('data-book-meaning','');english.dataset.ja=ex.ja;node.append(english);}}
 const play=make('button','ns-g-audio','🔊 Listen');play.type='button';play.setAttribute('aria-label','Hear '+record.word+' in Japanese');play.addEventListener('click',()=>speech(record.word));
 node.append(play);return node;
}
function render(){
 const {level,section,lang,items,query,page,expanded}=state;
 root.hidden=!['kanji','vocab','grammar'].includes(section);if(root.hidden)return;
 root.replaceChildren();
 const head=make('div','ns-extension-head');
 head.append(make('h2',null,'📚 '+level+' · Extra 600 Words'));
 const button=make('button','ns-extra-launch',expanded?'Hide extra words':'Browse extra words');
 button.type='button';button.setAttribute('aria-expanded',String(expanded));
 button.addEventListener('click',()=>{state.expanded=!state.expanded;render();if(state.expanded&&!state.loaded)load()});
 head.append(button);root.append(head);
 root.append(make('p','ns-extension-desc','Verified cross-level vocabulary review · available from Kanji, Vocabulary and Grammar · original '+level+' patterns and saved progress unchanged'));
 if(!expanded)return;
 if(!state.loaded){root.append(make('p','ns-extra-count','Loading sourced vocabulary…'));return;}
 const label=make('label',null,'🔎 Search extra vocabulary');label.style.display='block';
 const input=make('input','ns-extra-search');input.type='search';input.value=query;input.placeholder='Kanji, reading or meaning';input.setAttribute('aria-label','Search the 600 additional words');
 input.addEventListener('input',()=>{state.query=input.value;state.page=0;drawItems();});
 label.append(input);root.append(label);
 const list=make('div','ns-extra-list');list.id='ns-extra-list';root.append(list);
 const pager=make('div','ns-extra-pager');pager.id='ns-extra-pager';root.append(pager);
 drawItems();
}
function drawItems(){
 const filtered=state.items.filter(w=>[w.word,w.reading,...(w.meanings||[])].join(' ').toLocaleLowerCase().includes(state.query.toLocaleLowerCase()));
 const pages=Math.max(1,Math.ceil(filtered.length/12));state.page=Math.min(state.page,pages-1);
 const list=document.getElementById('ns-extra-list'),bar=document.getElementById('ns-extra-pager');if(!list||!bar)return;
 list.replaceChildren();bar.replaceChildren();
 filtered.slice(state.page*12,state.page*12+12).forEach(item=>list.append(card(item)));
 if(!filtered.length)list.append(make('p','ns-extra-count','No matching words in this extension.'));
 const back=make('button',null,'← Previous');back.disabled=state.page===0;back.addEventListener('click',()=>{state.page--;drawItems();root.scrollIntoView({block:'start'})});
 const next=make('button',null,'Next →');next.disabled=state.page+1>=pages;next.addEventListener('click',()=>{state.page++;drawItems();root.scrollIntoView({block:'start'})});
 bar.append(back,make('span','ns-extra-count',(state.page+1)+' / '+pages+' · '+filtered.length+' sourced words'),next);
 window.NextStepMeanings?.apply?.(list);
}
async function load(){
 const level=state.level,id=++state.req;
 if(cache.has(level)){state.items=cache.get(level);state.loaded=true;render();return;}
 try{
  const result=await fetch('./data/extension-'+level+'.json',{cache:'force-cache'});
  if(!result.ok)throw Error('Extension data unavailable');
  const value=await result.json(),entries=Array.isArray(value.words)?value.words:[];
  if(id!==state.req||level!==state.level)return;
  const unique=new Set();
  state.items=entries.filter(x=>{if(!x||!x.word||!x.reading||!Array.isArray(x.meanings)||!x.meanings.length||!x.sourceLevel||unique.has(x.word))return false;unique.add(x.word);return true});
  cache.set(level,state.items);state.loaded=true;render();
 }catch(e){if(id!==state.req)return;root.append(make('p','ns-extra-count','Extra words unavailable. Check connection and try again.')); }
}
function show({level,section,language}){
 if(level!==state.level){state.req++;state.level=level;state.items=[];state.loaded=false;state.query='';state.page=0;state.expanded=false;}
 state.section=section;state.lang=language||'ne';render();
}
window.NextStepExtraWords={show};
const q=new URLSearchParams(location.search);
const current=q.get('level')||'N2',section=q.get('section')||'kanji';
show({level:current,section,language:window.NextStepLanguages?.get?.('ne')||'ne'});
})(window,document);
