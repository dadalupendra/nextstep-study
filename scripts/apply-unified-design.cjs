#!/usr/bin/env node
/* Put the SAME screenshot-matched visual stylesheet last on EVERY deployed HTML page.
 * Existing Japanese learning data, JS listeners, IDs, URLs and HTML content are preserved.
 * Also refresh the browser address bar theme from legacy navy to current cream.
 */
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(process.argv[2]||'public-site');
const css=path.join(root,'nextstep-design.css');
const notebook=path.join(root,'nextstep-notebook.css');
const navigation=path.join(root,'nextstep-navigation.js');
const bookTheme=path.join(root,'mobile-app','complete-book.css');
for(const file of [css,notebook,navigation,bookTheme])if(!fs.existsSync(file))throw Error('Missing shared design/navigation source: '+file);
const expected=['index.html','N1/index.html','N2/master.html','N3/master.html',
  'N4/master.html','N5/master.html','mobile-app/index.html','mobile-app/learn.html',
  'exams/index.html','feedback/index.html','onboarding/index.html','admin-users/index.html'];
for(const name of expected)if(!fs.existsSync(path.join(root,name)))throw Error('Page missing: '+name);
let total=0,skipped=0;
function walk(dir){
 for(const ent of fs.readdirSync(dir,{withFileTypes:true})){
  if(ent.name.startsWith('.')||['node_modules','target'].includes(ent.name))continue;
  const file=path.join(dir,ent.name);
  if(ent.isDirectory()){walk(file);continue;}
  if(!ent.isFile()||!ent.name.toLowerCase().endsWith('.html'))continue;
  let html=fs.readFileSync(file,'utf8');
  if(!/<head(?:\s[^>]*)?>/i.test(html)||!/<\/head\s*>/i.test(html)){skipped++;continue;}
  const before=html;
  const url=path.relative(path.dirname(file),css).split(path.sep).join('/')+'?v=20261130-language-compact-v1';
  const noteUrl=path.relative(path.dirname(file),notebook).split(path.sep).join('/')+'?v=20261129-r2';
  const navUrl=path.relative(path.dirname(file),navigation).split(path.sep).join('/')+'?v=20261129-sakura-refresh1';
  const isLessonBook=html.includes('complete-book.css');
  const bookUrl=path.relative(path.dirname(file),bookTheme).split(path.sep).join('/')+'?v=20261129-book2';
  // Avoid duplicate stylesheet links if the script is rerun or a source link exists.
  html=html.replace(/<link\b[^>]*\b(?:data-ns-current-design\b|href=["'][^"']*nextstep-design\.css(?:\?[^"']*)?["'])[^>]*>\s*/gi,'');
  html=html.replace(/<link\b[^>]*\bhref=["'][^"']*nextstep-notebook\.css(?:\?[^"']*)?["'][^>]*>\s*/gi,'');
  html=html.replace(/<script\b[^>]*\bsrc=["'][^"']*nextstep-navigation\.js(?:\?[^"']*)?["'][^>]*>\s*<\/script>\s*/gi,'');
  if(isLessonBook)html=html.replace(/<link\b[^>]*\bhref=["'][^"']*complete-book\.css(?:\?[^"']*)?["'][^>]*>\s*/gi,'');
  const tag='<link rel="stylesheet" href="'+url+'" data-ns-current-design="home-pastel-2026">';
  const paperTag='<link rel="stylesheet" href="'+noteUrl+'" data-ns-paper-design="notebook-2026">';
  const navTag='<script src="'+navUrl+'" data-ns-navigation="back-and-dictionary" defer></script>';
  const bookTag=isLessonBook?'<link rel="stylesheet" href="'+bookUrl+'" data-nextstep-book-redesign="notebook">':'';
  // Last in head: wins over old embedded navy and teal styles.
  html=html.replace(/<\/head\s*>/i,tag+'\n'+paperTag+'\n'+(bookTag?bookTag+'\n':'')+'</head>');
  if(/<\/body\s*>/i.test(html))html=html.replace(/<\/body\s*>/i,navTag+'\n</body>');
  const theme=/<meta\b[^>]*\bname=["']theme-color["'][^>]*>/i;
  if(theme.test(html)){
   html=html.replace(theme,tagText=>tagText.replace(/\bcontent\s*=\s*(["'])[^"']*\1/i,'content="#FFF9F5"'));
  }
  if(html!==before){fs.writeFileSync(file,html);total++;}
 }
}
walk(root);
if(total===0)console.log('All existing HTML pages already use the current design; no duplicate injection required.');
console.log('Applied ONE shared NextStep screenshot theme to '+total+' deployed pages; skipped '+skipped+' non-HTML-shells.');
