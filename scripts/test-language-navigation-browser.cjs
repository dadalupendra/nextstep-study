#!/usr/bin/env node
'use strict';
// Browser-level regression for unified language choice and level navigation.
// Tests published files; no remote translation API, authentication or personal data.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {spawn} = require('node:child_process');
const {chromium} = require('playwright-core');
const root = path.resolve(process.argv[2] || 'public-site');
const executablePath = process.env.CHROME_PATH ||
  ['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(fs.existsSync);
if (!executablePath) throw new Error('Chromium is required for language/navigation regression');
const port = 8968;
const host = 'http://127.0.0.1:' + port;
const server = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '--directory', root], {stdio:'ignore'});
let browser;
(async () => {
  await new Promise(resolve => setTimeout(resolve, 900));
  browser = await chromium.launch({executablePath, headless:true, args:['--no-sandbox','--disable-dev-shm-usage']});
  const page = await browser.newPage({serviceWorkers:'block', viewport:{width:390,height:844}});
  await page.addInitScript(() => {
    localStorage.setItem('nextstep-onboarded','1');
  });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  let response = await page.goto(host + '/mobile-app/learn.html?level=N5&section=grammar&view=legacy', {waitUntil:'domcontentloaded'});
  assert.equal(response.status(), 200);
  await page.locator('#lang option').first().waitFor({state:'attached'});
  assert((await page.locator('#lang option').count()) >= 150, 'Library language selector needs full catalog');
  await page.locator('#lang').selectOption('ko');
  assert.equal(await page.evaluate(() => localStorage.getItem('nextstep-home-lang')), 'ko',
    'Library selection must sync to homepage');
  await page.locator('#levels button').filter({hasText:'N4'}).click();
  await page.waitForURL(/learn\.html\?level=N4&section=grammar/);
  assert.equal(await page.locator('#heading').textContent(), 'JLPT N4 Library',
    'Changing level should remain in same Library');
  response = await page.goto(host + '/index.html', {waitUntil:'domcontentloaded'});
  assert.equal(response.status(), 200);
  await page.locator('#ns-language-toggle').click();
  assert((await page.locator('#ns-language-selection-status').textContent()).includes('Korean'),
    'Homepage must retain Korean choice and disclose English fallback');
  assert.equal(await page.locator('#ns-language-list [aria-pressed="true"]').count(), 1,
    'Only one language should be selected');
  assert((await page.locator('#ns-language-list .ns-language-option').count()) >= 150,
    'All languages must appear immediately in compact scrollable list');
  assert.equal(await page.locator('#ns-language-browse').count(), 0,
    'Do not hide languages behind a second Browse all button');
  const columns = await page.locator('#ns-language-list').evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  assert(columns >= 2, 'Language picker must use compact multiple columns');
  await page.locator('#ns-language-search').fill('Nepali');
  assert((await page.locator('#ns-language-list .ns-language-option').count()) >= 1,
    'Search must filter the full language catalog');
  assert.equal(errors.length, 0, 'Browser JS errors: ' + errors.join('; '));
  console.log('PASS: 150+ languages, shared selection, visible fallback and same-page JLPT level navigation');
})().catch(e => {console.error('LANGUAGE/NAVIGATION TEST FAILED:', e); process.exitCode=1;})
  .finally(async()=>{if(browser) await browser.close(); server.kill();});
