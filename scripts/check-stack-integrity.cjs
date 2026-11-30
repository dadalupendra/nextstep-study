#!/usr/bin/env node
"use strict";
// Protect the existing web/PWA/Expo apps from accidental route and dependency regressions.
// This audit does not claim that native builds or end-to-end user journeys have passed.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const required = [
  "index.html", "mobile-app/index.html", "mobile-app/learn.html",
  "korean/index.html", "language-options.js", "native-expo/package.json",
  "native-expo/tsconfig.json", "native-expo/src/cloud.ts",
  ...["N1", "N2", "N3", "N4", "N5"].map(level => level + "/index.html")
];
for (const file of required) {
  assert(fs.statSync(path.join(root, file)).isFile(), "Required route or source missing: " + file);
}
const pkg = JSON.parse(fs.readFileSync(path.join(root, "native-expo/package.json"), "utf8"));
for (const dep of ["expo", "react", "react-native", "react-native-webview", "expo-secure-store", "@supabase/supabase-js"]) {
  assert(pkg.dependencies?.[dep], "Native dependency missing: " + dep);
}
assert(pkg.devDependencies?.typescript, "Native TypeScript is required");
assert(pkg.scripts?.check, "Native type check script missing");
const home = fs.readFileSync(path.join(root, "index.html"), "utf8");
assert(home.includes("korean/index.html"), "Home must link to Korean study");
assert(home.includes('id="ns-language-selection-status"'), "Selected language status missing");
assert(home.includes("updateLanguageStatus()"), "Language selection status must update");
for (const level of ["N1", "N2", "N3", "N4", "N5"]) {
  assert(home.includes(level + "/"), "Home missing JLPT " + level + " entry");
}
const library = fs.readFileSync(path.join(root, "mobile-app/learn.html"), "utf8");
assert(library.includes("catch{}navigate(n,section)"), "Changing JLPT level must stay inside the unified library");
assert(library.includes('<script src="../language-options.js?v=20261130-166"></script>'),
  "Library must load the canonical 165-language catalog before its language picker");
const sharedLanguages = fs.readFileSync(path.join(root, "mobile-app/shared-languages.js"), "utf8");
assert(sharedLanguages.includes("const catalog = window.NextStepLanguages;"), "Library missing shared catalog integration");
assert(sharedLanguages.includes("localStorage.setItem('nextstep-home-lang', code)"),
  "Language changes must synchronize back to homepage");
assert(sharedLanguages.includes("localStorage.getItem('nextstep-home-lang')"),
  "Homepage-selected language must be honored by the Library");
const cloud = fs.readFileSync(path.join(root, "native-expo/src/cloud.ts"), "utf8");
assert(cloud.includes("expo-secure-store"), "Cloud session must use secure storage");
assert(!/SUPABASE_SERVICE_ROLE_KEY\s*=/.test(cloud), "Do not embed service-role credentials");
// Test the exact shared language catalog as shipped rather than assuming
// every selectable language has a full authored UI translation.
const languageContext = {window: {}, Intl};
vm.runInNewContext(fs.readFileSync(path.join(root, "language-options.js"), "utf8"), languageContext, {timeout: 3000});
const languages = languageContext.window.NextStepLanguages;
assert(languages && languages.codes.length >= 100, "Expected 100+ selectable languages");
assert.equal(new Set(languages.codes).size, languages.codes.length, "Duplicate language codes");
for (const code of ["ja", "ne", "en", "hi", "ko"]) {
  assert(languages.has(code), "Required language missing: " + code);
  assert(languages.label(code), "Missing display label: " + code);
}
assert.equal(languages.ui("ko"), "en", "Untranslated homepage UI must retain fallback");
// Avoid stale scripts after a release: the homepage and the offline shell must
// request the same language catalog version.
const serviceWorker = fs.readFileSync(path.join(root, "sw.js"), "utf8");
const homepageVersion = home.match(/language-options\.js\?v=([^"'<> ]+)/)?.[1];
const swVersion = serviceWorker.match(/language-options\.js\?v=([^"'<> ]+)/)?.[1];
assert(homepageVersion && swVersion && homepageVersion === swVersion,
  "Homepage and PWA offline language script versions do not match");
assert(!serviceWorker.includes("if(req.mode==='navigate'){const home=await cache.match(ROOT.href)"),
  "Offline lessons must not silently display the homepage");
console.log("PASS: " + languages.codes.length + " unique selectable languages; homepage fallback is explicit.");
console.log("PASS: core JLPT/Korean routes, web/PWA, Expo TypeScript and secure cloud integration references are present.");
console.log("NOTE: This is a structural check, not a full build, security audit, or device test.");
