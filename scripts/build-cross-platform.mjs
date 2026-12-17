/* Package the EXISTING GitHub Pages source, never generate duplicate lesson data. */
import {cp, mkdir, rm, readFile, writeFile, stat, readdir, unlink} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=path.join(root,'cross-platform','www');
const app=path.join(out,'nextstep-study');
const directories=[
 'N1','N2','N3','N4','N5','mobile-app','daily','kanji-3d','study-hub',
 'onboarding','auth','account','admin-users','privacy','terms','native-privacy',
 'install','icons','exams','exam-plus','feedback'
];
const single=[
 'index.html','unified-theme.css','kanji-compounds.js','daily-100.js',
 'daily-reminder.js','daily-reminder.css','community-config.js',
 'manifest.webmanifest','sw.js','.nojekyll'
];
const required=['index.html','mobile-app/learn.html','N1/index.html','N2/master.html',
'N3/master.html','N4/master.html','N5/master.html','exams/index.html',
'onboarding/index.html','auth/client.js','admin-users/index.html','privacy/index.html'];
async function ensureFile(relative){const f=path.join(root,relative);const s=await stat(f);if(!s.isFile()||!s.size)throw new Error('Missing source: '+relative);return f;}
await Promise.all(required.map(ensureFile));
await rm(out,{force:true,recursive:true});await mkdir(app,{recursive:true});
for(const dir of directories){
 const src=path.join(root,dir);
 await cp(src,path.join(app,dir),{recursive:true,filter:src=>!/(^|[/\\])(?:\.git|node_modules|__pycache__|target)(?:[/\\]|$)/.test(src)});
}
for(const name of single){await cp(path.join(root,name),path.join(app,name));}
// Never package backend source, private keys, credential files, or native source tree.
const privateExtensions=/\.(?:pem|key|p12|jks|keystore|mobileprovision|env|ps1|bat)$/i;
async function sanitize(folder){
 for(const entry of await readdir(folder,{withFileTypes:true})){
  const absolute=path.join(folder,entry.name);
  if(entry.isDirectory())await sanitize(absolute);
  else if(entry.isSymbolicLink()||privateExtensions.test(entry.name)||/^\.env(?:\.|$)/.test(entry.name))await unlink(absolute);
 }
}
await sanitize(app);
// Keep the original /nextstep-study/ base path so every JLPT link works locally.
const landing='<!doctype html><html lang="en"><head><meta charset="utf-8">'+
'<meta name="viewport" content="width=device-width,initial-scale=1">'+
'<meta http-equiv="refresh" content="0;url=./nextstep-study/index.html">'+
'<title>NextStep Study</title></head><body>'+
'<a href="./nextstep-study/index.html">Open NextStep Study</a></body></html>';
await writeFile(path.join(out,'index.html'),landing);
const manifest=JSON.parse(await readFile(path.join(app,'manifest.webmanifest'),'utf8'));
if(!manifest.start_url.includes('/nextstep-study/'))throw Error('Unexpected PWA base path');
console.log('Static NextStep Study packaged at cross-platform/www/nextstep-study/');
console.log('Source lesson IDs, data and routes are unmodified. No cloud account is bundled.');
