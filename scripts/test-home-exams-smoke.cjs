#!/usr/bin/env node
'use strict';
/* Fail deployment when the new homepage and JLPT paper assets are missing.
   No production data is modified by this test. */
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||'.');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const required=['index.html','nextstep-home-refresh.css','exams/index.html','exams/studio.js','exams/worksheet.js','exams/worksheet-ui.css','exams/full-papers.js','korean/index.html','updates/index.html','updates/updates.js','updates/updates.css','updates.json','release-info.json'];
for(const file of required){
 const target=path.join(root,file);
 assert(fs.existsSync(target),'Missing published asset: '+file);
 assert(fs.statSync(target).size>100,'Empty published asset: '+file);
}
const home=read('index.html');
const design=read('nextstep-home-refresh.css');
const exams=read('exams/index.html');
const studio=read('exams/studio.js');
const worksheet=read('exams/worksheet.js');
assert(home.includes('nextstep-home-refresh.css'),'New homepage stylesheet must be linked');
const shortcuts=home.match(/<section class="ns-shortcuts"[^>]*>([\s\S]*?)<\/section>/);
assert(shortcuts,'Five JLPT subject shortcuts missing');
const shortcutSubjects=[...shortcuts[1].matchAll(/data-study-section="([^"]+)"/g)].map(match=>match[1]).sort();
assert.deepEqual(shortcutSubjects,['grammar','kanji','listening','reading','vocab'],'Only five distinct JLPT subjects should appear in shortcut row');
for(const removed of ['nsShortcutExam','nsShortcutPlan','nsShortcutDaily'])
 assert(!home.includes(removed),'Removed duplicate link or stale script reference: '+removed);
for(const retained of ['id="sakuraExam"','id="nsTodayLink"','id="sakuraResume"','id="homeDailyChallenge"'])
 assert(home.includes(retained),'Core existing user feature accidentally removed: '+retained);

assert(home.includes('id="ns-update-link"')&&home.includes('checkHomeRelease'),'Homepage update alert missing');
const roadmap=JSON.parse(read('updates.json'));
const release=JSON.parse(read('release-info.json'));
assert(Array.isArray(roadmap.upcoming),'Upcoming roadmap missing');
assert(/^[a-f0-9]{12}$/.test(release.version),'Release marker invalid');
new Function(read('updates/updates.js'));
// Parse the homepage's actual embedded runtime JS, not only linked scripts.
for(const script of home.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
 if(!/\bsrc\s*=/.test(script[1]))new Function(script[2]);
}
assert(home.includes('renderExamDate()'),'Homepage must expire stale JLPT calendar dates');
assert(read('updates/index.html').includes('id="apply-update"'),'Apply update control missing');
assert(home.includes('class="ns-japanese-book-visual"'),'Homepage must have the generic Japanese textbook cover');
assert(!home.includes('id="sakuraGoalValue"'),'Remove the misleading N5 circle on textbook');
assert(!home.includes('id="sakuraBooks"'),'Remove the redundant change-level-in-Books link');
assert((home.match(/data-choose-level="N[1-5]"/g)||[]).length===5,'Exactly five JLPT target picker buttons required');
assert(design.includes('.ns-level-card>button') && design.includes('.ns-japanese-book-visual'),'Modern level cards and Japanese book design CSS required');
assert(home.includes('ns-home-sidebar') && home.includes('class="ns-korean-banner"') && !home.includes('class="ns-header-circle ns-header-korean"'),
 'Korean Book must be pictured in the sidebar, not duplicated in the top bar');
assert(home.includes('src="./images/korean-study-banner.svg"'),'Sidebar illustration missing from Korean Book banner');
assert(read('images/korean-study-banner.svg').includes('<svg'),'Korean banner graphic not published');
assert(home.includes('href="./korean/index.html"'),'Korean book link missing');
assert(home.includes('id="ns-language-toggle"') && home.includes('id="ns-language-panel"'),'Circular language menu is missing');
assert(home.includes('id="ns-language-list"') && home.includes('id="ns-language-search"'),
 '165-language search and list must be available directly in globe popup');
assert(home.includes('id="lang" aria-label="Saved language choice" hidden'),
 'Legacy English native dropdown must stay hidden while retaining saved preferences');
assert(!home.includes('id="ns-more-languages"'),'Do not reintroduce a nested More Languages dropdown');
assert(design.includes('.ns-language-option[aria-pressed="true"]'),
 'Clearly highlight the selected language in the new design');
const themePublisher=fs.readFileSync(path.resolve(__dirname,'apply-unified-design.cjs'),'utf8');
assert(themePublisher.includes("const pagePath=path.relative(root,file)"),
 'Deployment must resolve source file path, not use an undefined name variable');

assert(home.includes('language-options.js'),'Homepage needs shared multilingual list');
assert(read('onboarding/index.html').includes('language-options.js'),'Onboarding needs shared multilingual list');
const langScript=read('language-options.js');
const languageMatch=langScript.match(/const codes=(\[[^;]+\]);/);
assert(languageMatch,'Shared language array missing');
const languageList=JSON.parse(languageMatch[1]);
assert(new Set(languageList).size>=150,'Expected at least 150 distinct selectable language codes');
assert(languageList.includes('ne')&&languageList.includes('ja')&&languageList.includes('en')&&languageList.includes('ko'),'Core languages missing');
assert(home.includes('ns-lang-notice'),'Home must disclose untranslated labels honestly');
new Function(langScript);

assert(home.includes('id="nsSidebarMin"') && home.includes('id="nsSidebarStreak"'),'Factual progress values missing');
assert(design.includes('ns-header-circle') && design.includes('ns-language-panel'),'Circular header styles missing');
const globalCssPos=home.lastIndexOf('nextstep-design.css');
const homeCssPos=home.lastIndexOf('nextstep-home-refresh.css');
assert(homeCssPos>globalCssPos,'Homepage-specific CSS must load AFTER global theme in published HTML');
const koreanHtml=read('korean/index.html');
assert(koreanHtml.includes('book-polish.css'),'Korean textbook polish CSS not loaded');
assert(koreanHtml.lastIndexOf('book-polish.css')>koreanHtml.lastIndexOf('nextstep-design.css'),
 'Korean book CSS must load AFTER global theme in published HTML');
assert(!read('nextstep-navigation.js').includes('Update Design'),
 'Broken old Update Design shortcut is still injected into header');

for(const level of ['N5','N4','N3','N2','N1'])assert(home.includes('data-level="'+level+'"'),'Homepage level missing: '+level);
assert(home.includes('id="nsTodayLink"'),'Daily challenge entry missing');
for(let paper=1;paper<=20;paper++)assert(exams.includes('<option value="'+paper+'">Paper '+String(paper).padStart(2,'0')+'</option>'),'Missing legacy paper '+paper);
for(const ref of ['worksheet.js','worksheet-ui.css','id="studio-worksheet"'])assert(exams.includes(ref),'Missing worksheet entry: '+ref);
assert(studio.includes('getWorksheetData()'),'Worksheet cannot access loaded paper');
assert(worksheet.includes('questions.length!==100'),'Worksheet must preserve paper length');
assert(worksheet.includes('window.print()'),'A4 printing unavailable');
assert(worksheet.includes('名前') && worksheet.includes('受験番号'),'Candidate fields missing');
for(const type of ['文字・語彙','文法','読解','聴解'])assert(worksheet.includes(type),'Worksheet subject missing: '+type);
for(const file of ['exams/worksheet.js','exams/studio.js'])new Function(read(file));
console.log('PASS: homepage, Korean sidebar, real progress, original paper selectors, worksheet and JavaScript parsing');
