# NEXTSTEP Korean Book expansion (30 Nov 2026)

## Routes
- `korean/index.html`: the existing original Korean book, with 165 selectable explanation-language codes and optional translation of up to 12 visible source-backed vocabulary meanings.
- `korean/practice-1000/index.html?page=1` through `?page=1000`: 1,000 stable numbered *generated practice pages*. Each page presents a combination of 8 source-backed Korean vocabulary words, one grammar explanation, an existing reading passage, a dialogue and a short quiz. All 1,000 page numbers are navigable. Their content **reuses and recombines** the existing curated material; do not advertise 1,000 independently authored unique lessons or official textbooks.
- `korean/official-exams/index.html`: direct links to official TOPIK released-exam resources and HRD Korea's EPS-TOPIK published sample-question page.
- `korean/exam/index.html`: original NextStep TOPIK I / II / EPS-TOPIK-style mocks. No official question content is copied into the app.

## Languages and meanings
- `language-options.js` is the same 165-code picker used by the homepage, not 165 hand-authored language translations.
- The current vetted local vocabulary dataset includes English and Nepali meanings; Korean is the study language.
- Clicking Korean words opens curated meanings where an exact headword exists. Forms without an exact entry are identified as unknown and can be sent to the optional machine translation service.
- For other selected languages the page uses online translation by request. The provider is MyMemory: machine translations may be inaccurate, unsupported or blocked by free quotas. Batch translation stops and reports partial progress on failure. Do **not** imply that every word has guaranteed professionally verified translations in every language.
- Only selected study text and language codes are passed to this third-party endpoint. Personal notes, quiz answers and login details are not sent.
- Korean speech uses device Korean text-to-speech, not authentic official exam recordings.

## Learner data
- Notes and completed-page markers are separate, page-specific localStorage keys on the same device. Existing Korean Book storage keys, JLPT books, practice paper IDs and user progress are not removed.
- If browser storage is disabled, notes may not persist.

## Official exam materials
- TOPIK released papers: https://www.topik.go.kr/ (Study > Past-paper practice or Learning Materials); a deep URL may redirect to the official homepage.
- EPS released sample book: https://epstopik.hrdkorea.or.kr/epstopik/book/pub/publicbookDesc.do?lang=en.
- Official TOPIK/EPS content is linked, not scraped or republished. Seek permission and verify licensing before putting official PDFs/audio inside the app.

## QA
`node scripts/test-korean-expanded-book.cjs public-site` tests 1/500/1000 in Chromium, 165-language selection, Korean token tap, existing word-card reader, and official links.
The GitHub Pages deployment runs the test after building `public-site`. A passing structural/browser test does not certify translations, educational level accuracy, or external exam availability.
