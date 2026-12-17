#!/usr/bin/env node
'use strict';
// Verifies release configuration only; does NOT claim physical-device or store approval.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=(p)=>fs.readFileSync(path.join(root,p),'utf8');
const app=JSON.parse(read('app.json')).expo;
const eas=JSON.parse(read('eas.json'));
const src=read('App.tsx');
assert(app.name==='NextStep Study');
assert(app.ios?.bundleIdentifier&&/^[a-z][\w]*(\.[a-z][\w]*)+$/i.test(app.ios.bundleIdentifier));
assert(app.android?.package&&/^[a-z][\w]*(\.[a-z][\w]*)+$/i.test(app.android.package));
assert(Number.isInteger(app.android.versionCode)&&app.android.versionCode>=1);
assert(/^\d+$/.test(app.ios.buildNumber));
assert(app.icon&&fs.existsSync(path.join(root,app.icon)),'Generate PNG store icon before building');
assert(app.android.adaptiveIcon?.foregroundImage&&fs.existsSync(path.join(root,app.android.adaptiveIcon.foregroundImage)));
assert(eas.build?.preview?.android?.buildType==='apk','Android preview must produce an APK');
assert(eas.build?.production?.android?.buildType==='app-bundle','Android production must produce an AAB');
assert(eas.build?.production?.distribution==='store','Production builds must use store distribution');
assert(app.extra?.privacyPolicy?.startsWith('https://'),'Privacy policy required');
assert(src.includes('WebView')&&src.includes('AsyncStorage')&&src.includes('Delete my local data'),'Native learning and deletion controls missing');
assert(src.includes('Updates & Upcoming Features'),'Update center navigation missing');
// Expo project ownership and account enrollment are checked manually, not asserted here.
console.log('PASS: release configuration and store icons validated (not store submitted).');
