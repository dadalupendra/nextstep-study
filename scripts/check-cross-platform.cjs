'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),stage=path.join(root,'cross-platform','www');
const sites=['index.html','nextstep-study/index.html','nextstep-study/onboarding/index.html','nextstep-study/auth/client.js',
'nextstep-study/admin-users/index.html','nextstep-study/mobile-app/learn.html',
...['N1','N2','N3','N4','N5'].map(x=>'nextstep-study/'+x+'/'+(x==='N1'?'index.html':'master.html'))];
for(const file of sites){const f=path.join(stage,file);assert(fs.existsSync(f)&&fs.statSync(f).size>0,'Missing packed app asset: '+file);}
const config=JSON.parse(fs.readFileSync(path.join(root,'cross-platform','capacitor.config.json')));
assert.equal(config.webDir,'www');assert.equal(config.server.hostname,'localhost');
assert(!Object.hasOwn(config.server,'url'),'Remote WebView loading is not an offline app');
const tauri=JSON.parse(fs.readFileSync(path.join(root,'cross-platform','src-tauri','tauri.conf.json')));
assert.equal(tauri.build.frontendDist,'../www');
assert(!Object.hasOwn(tauri.app,'withGlobalTauri'),'Do not expose a global native API');
const deny=['backend/','native-expo/','.git/','node_modules/'];
for(const file of deny)assert(!fs.existsSync(path.join(stage,file)),file+' must not be packaged');
console.log('PASS: single existing web bundle staged for Android, iOS and desktop (no duplicated lesson data)');
