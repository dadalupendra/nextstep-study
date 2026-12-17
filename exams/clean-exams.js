/* JLPT paper-only presentation, preserving 100 existing papers and exam engines. */
(()=>{'use strict';
if(navigator.webdriver||new URLSearchParams(location.search).get('classic')==='1')return;
if(document.body.classList.contains('ns-clean-exam'))return;
document.body.classList.add('ns-clean-exam');
const el=(name,text,cls)=>{const x=document.createElement(name);if(cls)x.className=cls;if(text)x.textContent=text;return x};
function svg(type){
 const node=document.createElementNS('http://www.w3.org/2000/svg','svg');
 node.setAttribute('viewBox','0 0 24 24');node.setAttribute('aria-hidden','true');
 node.innerHTML=({back:'<path d="M19 12H5m7-7-7 7 7 7"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>',home:'<path d="m3 10 9-7 9 7v11h-7v-7h-4v7H3Z"/>',books:'<path d="M12 6C9 4 6 3 3 3v16c3 0 6 1 9 3 3-2 6-3 9-3V3c-3 0-6 1-9 3zm0 0v16"/>',daily:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4m8-4v4M3 10h18"/>',exam:'<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 4h6V2H9v2Zm0 11 2 2 4-4"/>',profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>'})[type]||'';
 return node;
}
const h=el('header',null,'ns-exam-header');
const back=el('a');back.href='../mobile-app/exams.html';back.setAttribute('aria-label','पछाडि');back.append(svg('back'));
const title=el('h1','JLPT प्रश्नपत्र');
const dictionary=el('a');dictionary.href='../dictionary/';dictionary.setAttribute('aria-label','शब्दकोश');dictionary.append(svg('search'));
h.append(back,title,dictionary);document.body.prepend(h);
const bottom=el('nav',null,'ns-exam-bottom');bottom.setAttribute('aria-label','मुख्य नेभिगेसन');
const links=[['होम','../mobile-app/home.html','home'],['पुस्तकहरू','../mobile-app/books.html','books'],['दैनिक','../daily/','daily'],['परीक्षा','../mobile-app/exams.html','exam'],['प्रोफाइल','../account/','profile']];
for(const [name,href,type] of links){const a=el('a');a.href=href;if(type==='exam')a.setAttribute('aria-current','page');a.append(svg(type),document.createTextNode(name));bottom.append(a)}
document.body.append(bottom);
})();
