#!/usr/bin/env node
"use strict";
// Protect the existing web/PWA/Expo apps from accidental route and dependency regressions.
// This audit does not claim that native builds or end-to-end user journeys have passed.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const root = path.resolve(__dirname, "..");
const required = [
  "index.html", "mobile-app/index.html", "mobile-app/learn.html",
  "korean/index.html", "native-expo/package.json",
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
for (const level of ["N1", "N2", "N3", "N4", "N5"]) {
  assert(home.includes(level + "/"), "Home missing JLPT " + level + " entry");
}
const cloud = fs.readFileSync(path.join(root, "native-expo/src/cloud.ts"), "utf8");
assert(cloud.includes("expo-secure-store"), "Cloud session must use secure storage");
assert(!/SUPABASE_SERVICE_ROLE_KEY\s*=/.test(cloud), "Do not embed service-role credentials");
console.log("PASS: core JLPT/Korean routes, web/PWA, Expo TypeScript and secure cloud integration references are present.");
console.log("NOTE: This is a structural check, not a full build, security audit, or device test.");
