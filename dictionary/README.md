# NextStep Japanese Notebook and Dictionary (November 2026)

The **existing** NextStep Study website remains the only JLPT N1–N5 learning source. This update does not delete or duplicate lesson records, questions, paper IDs, progress, account settings, the 3D Kanji viewer, or user language preferences.

## What changed

- `nextstep-notebook.css`: light lined-paper presentation on all existing learning pages; dark navy triple-language blocks from the legacy readers are explicitly replaced with readable, high-contrast Japanese/English/Nepali panels. Headings use handwritten-style fonts (Yomogi/Kalam) when available, with system fallbacks.
- `nextstep-navigation.js`: universal **Back**, Home, level Library and **Dictionary** navigation, injected once per published HTML document. On pages directly opened without a safe same-origin history entry, Back falls back to the selected level's Library or Home. Desktop: double-click selected Japanese words to open a one-click dictionary link.
- `dictionary/`: **one new shared search page**, not an extra login or a separate app. Search the actual N1–N5 kanji/vocabulary/grammar JSON records by Japanese character, reading, romaji, English meaning or formation. Results show level, reading, onyomi/kunyomi, English source meaning, available Nepali content, examples, related local words and translations in the language already selected in NextStep.
- Online single kanji details from `https://kanjiapi.dev/v1/kanji/{char}` and optional JMdict-based related words from `/v1/words/{char}`. These are not a substitute for a full searchable JMdict index across arbitrary English/Japanese queries. An external Jisho link is provided for wider terms.
- Unknown character drawing: mouse, pen or touch canvas; candidate matches come from the pinned open-source Hanzi Lookup WASM engine **if its external dependencies can load**. This is a Chinese-character recognizer covering many shared Japanese kanji; it is not guaranteed to recognize all Japanese-only variants or poor stroke order. The real user selects a candidate before looking it up.
- User-initiated online Japanese place/name/topic search via Wikidata. General topics may appear, and the service does **not** promise complete coverage of every location in Japan.
- `scripts/n3-responsive.css`: notebook palette inside N3's Shadow DOM, which cannot be styled by normal site-wide CSS.
- `scripts/apply-unified-design.cjs`: deploy-only insertion of one shared notebook style and one navigation script on all existing pages; existing master books and generated reading pages stay untouched.
- PWA cache version refreshed for the dictionary shell (remote APIs and WASM still require connectivity).

## How to use

Open `/dictionary/` from Home or any book's navigation. Search `党`, `ねこ`, `学校`, or an English keyword. For an unknown character, draw ONE character on the canvas, press **Find Kanji**, choose a candidate, and review readings and meaning in your selected language. Press **Back / पछाडि** on Grammar or another book to return to the previous page or the level library.

## Sources and privacy

The canonical OpenJLPT third-party notices in N1–N5 directories remain applicable. See `dictionary/CREDITS.txt` for KanjiAPI, Wikidata, optional Hanzi Lookup LGPL/Arphic code and translation-service details. Third-party services require network access and may receive the search term or text being translated. Never send passwords or private notes.

## Remaining limitations and validation

- Source JS syntax/CSS braces validated, but GitHub Pages deployment, production Chrome/Safari/Firefox visuals, mobile handwriting recognition and offline behavior require real runtime testing before describing them as verified. A pinned external JS/WASM engine is still a security and availability dependency; a production release should vendor, checksum and audit it.
- The local dictionary covers the records present in N1–N5 sources, **not every possible word or Japanese place**. KanjiAPI and Wikidata expand coverage online, but can be unavailable or incomplete. Multilingual translations are best-effort and provider-dependent.
- On devices without Google fonts, headings use legible system fallbacks; source details remain the authoritative record.

Run `node scripts/test-unified-design.cjs public-site` and `node scripts/test-notebook-dictionary.cjs public-site` in the existing GitHub Pages build. Existing browser regressions must pass before public release.
