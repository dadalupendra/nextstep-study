> **Update (30 November 2026):** The vocabulary target is now **200,000** unique Korean headwords. This legacy documentation path retains its original name. Verified available content has not been inflated.

# Korean vocabulary / grammar expansion and real exam access

## Current verified content (30 November 2026)
- **178 distinct source-local Korean headwords** (real Korean words with curated English and Nepali explanations).
- **26 original grammar points**.
- **15 individually drawn, original SVG vocabulary pictures**, linked to real headwords.
- **1,000 numbered practice pages** that combine this material; they are **not 1,000 unique lessons**.
- New illustrated TOPIK I/II/EPS-TOPIK **mock exams**. They remain original practice, not official papers.

Do not advertise **200,000 existing words or grammar entries**. The 200,000-word corpus is a **target**, and is not present in this repository.

## Genuine exam sizes (paper-based)
- TOPIK I: 30 listening, 40 reading = **70**, 100 minutes.
- TOPIK II: 50 listening, 50 reading, 4 writing = **104**, 180 minutes.
- EPS-TOPIK: 20 listening, 20 reading = **40**, 50 minutes.
- Listening/Reading questions include **vocabulary, grammar, visual interpretation, dialogues, notices and reading passages** as appropriate; no separate official 200k-question grammar paper exists.

Sources:
- NIIED TOPIK official format: https://www.niied.go.kr/web/NIIED/contents/niiedEng/eng_topikOverview
- HRD Korea EPS official test description: https://epstopik.hrdkorea.or.kr/epstopik/abot/exam/selectTopikDesc.do?lang=en
- Official released TOPIK practice: https://www.topik.go.kr/TWSTDY/TWSTDY0090.do
- Official EPS-TOPIK open test and audio: https://epstopik.hrdkorea.or.kr/epstopik/book/pub/publicWorkBookList.do?lang=en

Some official URLs redirect users to a home page. Exam publishers' material is copyright-protected. Do not mirror question PDFs/audio/images in this public repository without permission; linking to the official portal is safer.

## Expanding to 200,000 actual Korean words
1. **Obtain a permitted dataset** with Korean headwords and authentic English meanings from a source you are allowed to redistribute. The National Institute of Korean Language's Korean Basic Dictionary offers an authenticated OpenAPI and a separate reuse policy. A valid API key, compliance with licensing rules, and potentially a server-side import are required. Never place a secret API key in the browser or public GitHub repository.
2. Prepare UTF-8 JSON with array objects like:
```json
[
  {"ko":"과학","en":"science","ne":"विज्ञान","level":3,"category":"Education & Language","pos":"noun"},
  {"ko":"문화","en":"culture","ne":"संस्कृति","level":2,"category":"People & Family","pos":"noun"}
]
```
   These are **illustrative sample rows**, not claims that the data was imported.
3. On an authorized local clone, run:
```bash
node scripts/import-korean-vocab.cjs /path/to/licensed-words.json --source="PUBLISHER_OR_DATASET_URL" --license="EXPLICIT_REUSE_PERMISSION"
node scripts/test-korean-picture-bank.cjs .
```
4. The importer **deduplicates against the 178 built-in headwords**, refuses repeated imported headwords, validates fields and generates 1,000-word JSON shards in `korean/word-packs/` plus an honest manifest count. It **does not invent translations, images, examples, grammar or exam papers**, and the imported dataset must still be reviewed by humans.
5. The existing Korean Book and mock exams can load the additional packs while keeping source books, original lessons, IDs and browser progress unchanged.
6. To expand **illustrations**, create and label accurate, permitted pictures and add verified headword entries to `korean/picture-map.js`. Never assign an unrelated stock image simply to make the picture count grow.

## Explanations and translations
- The built-in material provides Nepali + English definitions.
- The 165 language options are user preferences, **not 165 complete authored translations**. Other languages depend on optional machine translation (availability and accuracy are not guaranteed).
- Real exam listening files should be used from providers. Device text-to-speech is **not** equivalent to official human-recorded exam audio.

## Verification
- `node scripts/test-korean-picture-bank.cjs .` checks pictured headwords, original SVGs, question totals, question-ID uniqueness, official-resource URLs and the 200k corpus manifest.
- `node scripts/test-korean-expanded-book.cjs public-site` checks real rendered Korean book, image vocab and 1,000-page picture examples using Chromium.
- `.github/workflows/deploy-site.yml` runs both checks as part of the GitHub Pages pipeline. GitHub commit does not guarantee a successful deployment.
