# NextStep Study: 125 original Complete Book lessons

N5 Lessons 1-25; N4 Lessons 26-50; N3 Lessons 51-75; N2 Lessons 76-100; N1 Lessons 101-125.

These are original NextStep lessons, not official JLPT units or a reproduction of Minna no Nihongo. Minna no Nihongo's original elementary textbooks use 25 + 25 beginner lessons, but all content here comes from this project's existing source datasets. The N3-N1 continuation numbering is a NextStep choice.

Each level's 2,000 distinct words come from the existing OpenJLPT-derived source bank. These are NOT all guaranteed to belong to that JLPT level. Every course lesson contains 80 unique words and blends native-level words with separately labeled cross-level preview or revision. Each level-specific Kanji and Grammar source entry is distributed across the 25 lessons, and Japanese source examples are shown where provided. Audio is device speech synthesis, not native recorded exam listening. Each lesson has an original 10-question meaning-recognition review and browser-local study progress. Native chapter IDs, notes, saved progress, exam IDs, original Japanese material and word lists are preserved.

Provenance: the app's existing OpenJLPT/community data (see LICENSE files and THIRD-PARTY-NOTICE, CC BY-SA 4.0).
3A Corporation beginner textbook structure: https://www.3anet.co.jp/en/series.html
Official JLPT specifications and unavailable fixed modern word/grammar lists: https://www.jlpt.jp/e/faq/index.html

No publisher-exact lessons, textbook passages or proprietary audio are claimed.

## Full study library visible inside each lesson (29 November 2026)

Every one of the 125 Complete Book lessons now provides a **shared, searchable and paginated** full reference. In addition to the lesson-specific 80-word focus, each lesson can browse its level's generated **2,000 distinct sourced words** (native words and clearly labeled cross-level review), **2,383 unique Kanji** combined from the N5–N1 source JSON files, **526 distinct original grammar patterns**, **828 Hanabira grammar entries** (including some overlapping patterns), and **24 tagged particle patterns** from the original dataset. Counts were checked against the repository data; page content shows actual loaded counts and does not claim an unavailable source is loaded.

A shared reference is **not** 2,383 unique new Kanji assigned to each chapter. N5 has 84 tagged Kanji in its native dataset; adding 500 N5-only characters per chapter would be misleading. The 25 original focused lessons per level, their URLs/IDs, reading/quiz content, notes and saved progress have not been overwritten. The full reference is rendered in pages to keep mobile reading usable, and existing publisher content is not copied.

## Hanabira grammar source (29 November 2026)

NextStep imports the five Hanabira open-content JSON grammar files without editing them: N5 136, N4 124, N3 132, N2 191 and N1 245 = **828** source entries. Each focused lesson receives its own share of that level's entries **in addition to** existing grammar and particles. A shared full-reference panel makes all 828 available with search, paging, example sentences, pattern formation, explanation and visible source credit. The additional Hanabira filter is a view of the same grammar records, not a duplicate book. Shared Grammar (All) omits exact duplicate pattern strings.

**Credit:** [hanabira.org](https://hanabira.org/japanese/grammar-downloads) / [open content repository](https://github.com/tristcoil/hanabira.org-japanese-content). The authors state that grammar data may be reused for personal or commercial purposes with attribution under their Creative Commons terms, without specifying a more detailed license variant on the linked public About page. Original OpenJLPT material retains its existing licensing/attribution. Hanabira itself warns its material may contain errors or unnatural sentences and may require further human review.

Automated source integrity: `scripts/test-hanabira-import.cjs` validates the 828 entries, examples, adapter conversion and N1–N5 page wiring during GitHub Pages builds. Browser regressions: `scripts/test-full-lesson-library.cjs` checks sourced cards, search, pagination, grammar sections and particles. This source-level check does not itself guarantee a successful live deployment or perfect Japanese linguistic correctness.
