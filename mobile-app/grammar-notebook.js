/* NextStep grammar notebooks: additive enhancement, source records unchanged. */
(()=>{'use strict';
const langs=window.NextStepLanguages,trans=window.NextStepTranslate;if(!langs)return;
const words={
 en:['Meaning','Formation / 接続','Usage explanation','Example sentences','Study tip','Original source','Translation unavailable','Translating…'],
 ne:['अर्थ','बनावट / 接続','प्रयोग र व्याख्या','उदाहरण वाक्य','सम्झिने तरिका','मूल स्रोत','अनुवाद उपलब्ध छैन','अनुवाद हुँदैछ…'],
 si:['අර්ථය','ව්‍යාකරණ රටාව / 接続','භාවිතය සහ පැහැදිලි කිරීම','උදාහරණ වාක්‍ය','ඉගෙනීමේ උපදෙස','මුල් විස්තර','පරිවර්තනය නොමැත','පරිවර්තනය වෙමින්…'],
 hi:['अर्थ','बनावट / 接続','प्रयोग और व्याख्या','उदाहरण वाक्य','याद रखने की तरकीब','मूल स्रोत','अनुवाद उपलब्ध नहीं','अनुवाद हो रहा है…'],
 ja:['意味','接続・文型','使い方・説明','例文','学習のコツ','元の資料','翻訳は利用できません','翻訳中…']};
const keys=['meaning','formation','usage','examples','tip','source','unavailable','loading'];
const hint='Compare the formation and example sentences, then make your own sentence using the same pattern.';
const labelCache=new Map(),values=new WeakMap(),seen=new WeakSet();let generation=0,scheduled=false;
const current=()=>langs.get('ne'),make=(tag,cl,txt)=>{const e=document.createElement(tag);if(cl)e.className=cl;if(txt!==undefined)e.textContent=txt;return e;};
const label=(k,lang)=> (words[lang]||words.en)[keys.indexOf(k)];
function updateLabels(root){const lang=current(),token=generation;root.querySelectorAll('[data-grammar-label]').forEach(node=>{const key=node.dataset.grammarLabel;node.textContent=label(key,lang);node.lang=lang;if(words[lang]||!trans?.requestTranslation)return;const cacheKey=lang+'|'+key;if(!labelCache.has(cacheKey))labelCache.set(cacheKey,trans.requestTranslation(label(key,'en'),'en',lang).catch(()=>label(key,'ja')));labelCache.get(cacheKey).then(v=>{if(node.isConnected&&current()===lang&&generation===token)node.textContent=v;});});}
function translate(block){const item=values.get(block),out=block.querySelector('.ns-notebook-localized');if(!item||!out||!block.isConnected)return;const lang=current(),token=generation;if(lang===item.from){out.textContent=item.text;out.lang=lang;return;}out.textContent=label('loading',lang);out.lang=lang;if(!trans?.requestTranslation){out.textContent=label('unavailable',lang);return;}trans.requestTranslation(item.text,item.from,lang).then(v=>{if(block.isConnected&&current()===lang&&token===generation)out.textContent=v;}).catch(()=>{if(block.isConnected&&current()===lang&&token===generation)out.textContent=label('unavailable',lang);});}
function block(k,source){const e=make('section','ns-notebook-block');const h=make('h4','ns-notebook-subheading');h.dataset.grammarLabel=k;e.append(h,make('p','ns-notebook-localized'));values.set(e,{text:String(source).trim(),from:'en'});return e;}
let observer=null;if('IntersectionObserver' in window)observer=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting)translate(e.target);});},{rootMargin:'160px'});
function observe(root){root.querySelectorAll('.ns-notebook-block').forEach(el=>{if(seen.has(el))return;seen.add(el);if(observer)observer.observe(el);else translate(el);});}
function master(card){if(card.classList.contains('ns-grammar-paper')||!/^文法\s*#/.test(card.querySelector(':scope > .badge')?.textContent.trim()||''))return;card.classList.add('ns-grammar-paper');card.querySelector(':scope > h3[lang=ja]')?.classList.add('ns-notebook-pattern');
const meaning=card.querySelector(':scope > .meaning');if(meaning){meaning.classList.add('ns-notebook-meaning');const h=meaning.querySelector('b');if(h)h.dataset.grammarLabel='meaning';}
const fields=[...card.querySelectorAll(':scope > .field')],formation=fields.find(e=>/^(接続|Formation)/.test(e.textContent.trim())),examplesLabel=fields.find(e=>/^(例文|Examples)/.test(e.textContent.trim()));
if(formation){formation.classList.add('ns-notebook-formation');const b=formation.querySelector('b');if(b)b.dataset.grammarLabel='formation';/* Keep the existing Formation field only; an extra Formation block duplicated it. */}
if(examplesLabel){examplesLabel.classList.add('ns-notebook-examples-heading');const b=examplesLabel.querySelector('b');if(b)b.dataset.grammarLabel='examples';}
card.querySelectorAll(':scope > .example').forEach(e=>e.classList.add('ns-notebook-example'));
const triple=card.querySelector(':scope > .triple-detail'),button=card.querySelector(':scope > .tr-button');const ps=triple?.children[1]?.querySelectorAll(':scope > p')||[];const notes=ps.length>1?ps[1].textContent.trim():'';
if(triple){if(notes)triple.before(block('usage',notes));const tip=block('tip',hint);triple.before(tip);const details=make('details','ns-notebook-source'),summary=make('summary');summary.dataset.grammarLabel='source';details.append(summary,triple);if(button)details.append(button);tip.after(details);}else{if(notes)card.append(block('usage',notes));card.append(block('tip',hint));}
updateLabels(card);
}
function mobile(card){if(card.classList.contains('ns-grammar-paper')||card.querySelector('.pill.sky')?.textContent.trim()!=='grammar')return;card.classList.add('ns-grammar-paper','ns-mobile-grammar');card.querySelector(':scope > h3.jp')?.classList.add('ns-notebook-pattern');
[...card.querySelectorAll(':scope > p')].forEach(p=>{const h=p.querySelector(':scope > b'),title=h?.textContent.trim()||'';if(/^Meaning/i.test(title)){p.classList.add('ns-notebook-meaning');h.dataset.grammarLabel='meaning';}else if(/^Pattern/i.test(title)){p.classList.add('ns-notebook-formation');h.dataset.grammarLabel='formation';/* Retain the original Pattern field once; do not create a duplicate. */}else if(p.classList.contains('word'))p.classList.add('ns-notebook-example');});
const footer=card.querySelector(':scope > footer');if(footer)footer.before(block('tip',hint));updateLabels(card);
}
function detail(root){if(root.querySelector('.pill.sky')?.textContent.trim()!=='grammar'){root.classList.remove('ns-grammar-detail');return;}if(root.querySelector(':scope > .ns-notebook-block'))return;root.classList.add('ns-grammar-detail');root.querySelector(':scope > h2')?.classList.add('ns-notebook-pattern');
[...root.querySelectorAll(':scope > .detail-section')].forEach(s=>{const h=s.querySelector(':scope > strong');if(!h)return;const t=h.textContent;if(/^Meaning/i.test(t)){s.classList.add('ns-notebook-meaning');h.dataset.grammarLabel='meaning';}else if(/^Grammar formation/i.test(t)){s.classList.add('ns-notebook-formation');h.dataset.grammarLabel='formation';/* Retain the original formation section; no duplicate card. */}else if(/^Grammar notes/i.test(t)){s.classList.add('ns-notebook-usage');h.dataset.grammarLabel='usage';}else if(/^Example \d+/i.test(t))s.classList.add('ns-notebook-example');});root.append(block('tip',hint));updateLabels(root);
}
function decorate(){const root=document.getElementById('itemsView')||document.getElementById('content');if(root){root.querySelectorAll('.cards > .card').forEach(master);root.querySelectorAll('.cards > .entry').forEach(mobile);}const d=document.getElementById('detailBody');if(d)detail(d);if(root)observe(root);if(d)observe(d);}
const mutation=new MutationObserver(()=>{if(scheduled)return;scheduled=true;queueMicrotask(()=>{scheduled=false;decorate();});});['itemsView','content','detailBody'].forEach(id=>{const el=document.getElementById(id);if(el)mutation.observe(el,{childList:true,subtree:true});});
window.addEventListener(langs.event,()=>{generation++;document.querySelectorAll('.ns-grammar-paper,.ns-grammar-detail').forEach(updateLabels);document.querySelectorAll('.ns-notebook-block').forEach(el=>{if(!observer||el.getBoundingClientRect().top<innerHeight+160)translate(el);});});decorate();
})();