# NextStep Study: 125 original Complete Book lessons

N5 Lessons 1-25; N4 Lessons 26-50; N3 Lessons 51-75; N2 Lessons 76-100; N1 Lessons 101-125.

These are original NextStep lessons, not official JLPT units or a reproduction of Minna no Nihongo. Minna no Nihongo's original elementary textbooks use 25 + 25 beginner lessons, but all content here comes from this project's existing source datasets. The N3-N1 continuation numbering is a NextStep choice.

Each level's 2,000 distinct words come from the existing OpenJLPT-derived source bank. These are NOT all guaranteed to belong to that JLPT level. Every course lesson contains 80 unique words and blends native-level words with separately labeled cross-level preview or revision. Each level-specific Kanji and Grammar source entry is distributed across the 25 lessons, and Japanese source examples are shown where provided. Audio is device speech synthesis, not native recorded exam listening. Each lesson has an original 10-question meaning-recognition review and browser-local study progress. Native chapter IDs, notes, saved progress, exam IDs, original Japanese material and word lists are preserved.

Provenance: the app's existing OpenJLPT/community data (see LICENSE files and THIRD-PARTY-NOTICE, CC BY-SA 4.0).
3A Corporation beginner textbook structure: https://www.3anet.co.jp/en/series.html
Official JLPT specifications and unavailable fixed modern word/grammar lists: https://www.jlpt.jp/e/faq/index.html

No publisher-exact lessons, textbook passages or proprietary audio are claimed.

## One Grammar Book and Vocabulary/Kanji Reference (29 November 2026)

Every one of the 125 NextStep Course lessons has focused Vocabulary, Kanji, Grammar, Particles, Reading and Quiz sections. The main Grammar tab and the Lesson Grammar control now open the **same** canonical source-backed Grammar Book; the legacy native Grammar source arrays are still retained as data and historical notes, but their separate visible Grammar cards are hidden while the course Grammar view is active. The active Grammar Book shows:

- **This lesson:** that chapter's level-specific original Grammar plus allocated additional entries, with exact duplicate pattern strings displayed only once.
- **All N5/N4/N3/N2/N1 Grammar:** all unique original plus imported patterns for the chosen level, in one paginated and searchable view.
- **One Formation box per pattern:** meaning, usage notes, Japanese examples, optional text-to-speech and learner-selected-language explanations. Particle focus uses the same component.
- **No second Grammar Library:** the supplementary reference below the focused lesson contains Vocabulary (2,000 sourced words per level, explicitly labelled cross-level where relevant) and 2,383 source-backed Kanji across N5-N1, but no duplicate Grammar/Particle card collection. Counts in the reference report what actually loaded.

No source entries, chapter IDs, study progress, quizzes or original reader source files were deleted. The shared Vocabulary/Kanji reference is not 2,383 different new Kanji taught in one chapter; this is a cross-level dictionary.

## Added Grammar data and attribution

NextStep retains original JSON from [Hanabira](https://hanabira.org/japanese/grammar-downloads): N5 136, N4 124, N3 132, N2 191 and N1 245 = **828 records**. All are distributed across their respective level's 25 lessons and available through **All [level] Grammar** in the single Grammar Book. Exact duplicate title strings are shown once, without deleting their original source record. Wordings/notes may still need independent Japanese-language review.

**Credit:** [hanabira.org](https://hanabira.org/japanese/grammar-downloads) / [open content repository](https://github.com/tristcoil/hanabira.org-japanese-content). The authors state that grammar data may be reused for personal or commercial purposes with attribution under their Creative Commons terms, without specifying a more detailed license variant on the linked public About page. Original OpenJLPT material retains its existing licensing/attribution. Hanabira itself warns its material may contain errors or unnatural sentences and may require further human review.

Automated source integrity: `scripts/test-hanabira-import.cjs` validates the 828 entries, examples, adapter conversion and N1–N5 page wiring during GitHub Pages builds. Browser regressions: `scripts/test-full-lesson-library.cjs` checks one Grammar Book, deduplicated Grammar navigation, one Formation card, source-backed vocabulary/Kanji reference, lesson/level search, and particles. This source-level check does not itself guarantee a successful live deployment or perfect Japanese linguistic correctness.
