# NEXTSTEP Study — duplicate audit and cleanup
Date: 2026-11-30

## Repository-level findings
- Examined the GitHub main-branch recursive file tree (352 paths / 301 files at audit time).
- **One exact-content duplicated pair** was identified by Git blob SHA: `N4/LICENSE.txt` and `N5/LICENSE.txt` (17,984 bytes each). **Both are retained intentionally** because redistributed study material must keep its applicable license notice. Removing one is not a safe cleanup.
- N2/N3/N4/N5 `master.js` files have a similar reader structure but **different level-specific logic and/or data**; they are not byte-identical and their existing routes and data must be preserved.
- N1–N5 `master.html` files, exam scripts, Korean book sources, language data and individual JLPT papers are not eligible for automatic deletion solely because their names, styles or UI roles seem similar.
- Initial static review of `index.html`, `mobile-app/learn.html`, `N5/master.html` and `exams/index.html` found no repeated identical script/CSS URLs within a single page.

## Visible duplication actually cleaned
The homepage's former 10-item Quick Access/shortcut strip repeated items that already had dedicated navigation:
- **Mock Exam** was already available from the hero / Exam navigation.
- **Study Books** was already available from Study navigation and the per-level book selector.
- **Challenge** was already in the top bar / dedicated Daily Challenge section.
- **AI Tutor** was already in the top header.
- **Dictionary** was already in the top header and navigation.

The shortcut strip now shows **exactly five distinct subjects** — Kanji, Vocabulary, Grammar, Reading and Listening. Their original URLs remain unchanged. References in homepage JavaScript to the three removed shortcut IDs were also removed so rendering cannot crash from missing elements. Exam, Challenge, AI, Dictionary and Books remain accessible through their original primary controls. No lesson material or paper was deleted.

## Automated regression guard
Run `node scripts/audit-duplicate-resources.cjs .` to inspect the local repository, or `node scripts/audit-duplicate-resources.cjs public-site` after a site build.
The check reports duplicate content hashes and duplicate stylesheet/script loads per page; it treats repeated level-specific legal notices as intentional. Pass `--strict` if you want reported unexpected duplicated resources to fail the process. The homepage's **five unique study-subject shortcuts** and its core Exam, Daily, and Resume links are always mandatory assertions. The GitHub Pages workflow now runs this audit.

## What is not yet proven
No claim is made that every dictionary record, Japanese reading passage, mock-exam question or grammar entry is semantically unique; they require separate content-level similarity review and human validation before any deletion. Nor is it claimed that every possible live page has been tested end-to-end by a browser after these changes. The CI duplicate audit is not a substitute for that test.

## Rules for future cleanup
1. Preserve all original JLPT level IDs, books, routes, exam paper IDs, lesson progress, personal notes and Korean study content.
2. Treat identical licensing/attribution files as intentionally replicated legal metadata.
3. De-duplicate links and UI controls before removing source content.
4. Only delete an actual source file after proving that nothing references it (including offline caches, lazy loading, GitHub Actions and downloads).
5. Prefer the unified `master.html` reader for N2–N5 but keep source readers accessible until their merged content is verified.
