## Cross-platform web packaging and protected owner tools (review implementation)

The existing NextStep Study static HTML/CSS/JS remains the canonical N1–N5 learning source. The new [cross-platform packaging](cross-platform/README.md) stages the SAME website for Capacitor Android/iOS previews and Tauri Windows/macOS/Linux previews; no duplicate JLPT lessons, exam IDs, or new account database were created. The pre-existing native-expo Supabase prototype is kept unchanged and **not merged into Firebase identity without a migration**.

The [optional Firebase staff backend](backend/admin-functions/README.md) adds server-verified Owner/Admin/Moderator roles, account actions, MFA requirements, audit records, and stored settings. It requires deployment, owner role bootstrap, MFA enablement and tests. Native Firebase JavaScript token storage in Capacitor is NOT yet secure-storage backed. Review the [security checklist and blockers](SECURITY-CROSS-PLATFORM.md) before any production mobile release.

# NextStep Study — JLPT N5–N1

## 🇰🇷 Korean Complete Book (separate from JLPT)

The [Korean learner](korean/index.html) is reachable from the website homepage, the first-visit welcome page, and the Expo application's Study tab after the site deploys. It preserves all pre-existing Japanese URLs, paper IDs, data, and progress. This is **independent educational material**, not the official TOPIK, EPS-TOPIK, or a full licensed exam paper collection.

The initial learning collection includes **40 Hangul consonant/vowel characters, 178 unique starter vocabulary entries, 26 grammar patterns, 7 conversations, 8 short reading passages, and six writing prompts**. Lessons present Korean with manually authored Nepali and English explanations. Tap-to-play Korean voice uses device/browser text-to-speech (not an authentic exam listening recording). Optional browser speech recognition lets learners practice but is **not a reliable pronunciation grade**.

Additional tools: customizable topic search, reading comprehension, TOPIK I (Levels 1–2) and II (Levels 3–6) vocabulary quizzes, EPS-oriented workplace/safety practice, shuffled timed 10-question drills, flashcards, basic learned-word tracking, writing drafts, and actual completed-session statistics. Personal words can be imported/exported as JSON, saved to the current browser using a Korean-only localStorage key. Deleting Korean study data does not clear JLPT progress.

**Expansion and important limitations:** The book is not literally infinite. Its reviewed offline starter dataset covers only the included terms; search never silently invents translations for unknown Korean words. For broader lookup, learners can open the official [National Institute of Korean Language dictionary](https://krdict.korean.go.kr/m/eng). To extend the shipped content, add validated `Korean|English|Nepali|Level` rows to `korean/data.js` and run `node scripts/test-korean-book.cjs .`. Browser-only personal words remain constrained by device storage and are not synced across devices. TOPIK/EPS training presently comprises original *short vocabulary drills*, not a full-format, officially scored mock exam. Expanding into complete reading, writing and natural-voice listening mock papers requires separate editorial review and properly licensed audio.

Official exam information: [NIIED TOPIK](https://www.niied.go.kr/web/NIIED/contents/niiedEng/eng_topikOverview) and [HRD Korea EPS-TOPIK](https://epstopik.hrdkorea.or.kr/epstopik/home/main/mainPage.do?lang=en).


## 📱 New native Android + iPhone app (2026)

The new **React Native / Expo SDK 58** application lives in [native-expo/](native-expo/README.md). It uses the cream/indigo/yellow/mint/sky/coral design, five tabs, focus timer, flashcards, notes, timed quizzes, planner, stats, English/Nepali and dark mode. The N5–N1 study materials are accessible together from a level-based in-app WebView. Original JLPT content and exam IDs are preserved.

The Expo app has its own TypeScript/Expo GitHub Actions validator. It is **source code**, not a published App Store or Google Play Store app. Local study works without a cloud account. Optional authenticated backups require configuring Supabase, the supplied RLS migration and delete-account Edge Function. Never expose service-role secrets in the app. See [native-expo/README.md](native-expo/README.md) and [Privacy Policy](native-privacy/index.html).


Japanese self-study website, served as static HTML/CSS/JavaScript from GitHub Pages.

## Study levels

| Level | URL path | Materials |
| --- | --- | --- |
| JLPT N5 | `N5/` | Standalone interactive beginner study reader |
| JLPT N4 | `N4/` | Standalone interactive study notebook |
| JLPT N3 | `N3/` | Interactive reader and three downloadable PDF study books |
| JLPT N2 | `N2/` | Interactive 400-page kanji notebook (398 distinct N2-tagged kanji + 2 reviews), 300-page vocabulary notebook (1,778 tagged words), 300-page grammar notebook (123 tagged patterns), and detailed Japanese-language quizzes |
| JLPT N1 | `N1/` | Advanced reader with 700 kanji study entries, 1,000 vocabulary study items, 123 grammar patterns, interactive questions and furigana controls |

**N2 quizzes:** `N2/quiz.html` offers Japanese prompts and options, furigana show/hide, immediate right/wrong feedback, and explanations in Japanese, English and Nepali, plus additional unofficial BJT/JPT/J.TEST/NAT-inspired revision modes.

**N1 source:** `N1/` matches the files supplied in the uploaded `NextStep_Study.zip`. N1 source data is supplied in `N1/data/{kanji,grammar,vocab}.json` using the independently curated OpenJLPT N1-labeled collection (CC BY-SA 4.0). See `N1/THIRD-PARTY-NOTICE.txt`.

## Responsive design, professional UI and QA

The public website is designed to adapt to phones, tablets and desktop computers. Its original learning material is **not** rewritten by the responsive enhancements.

- **N1:** bilingual / trilingual reading cards with font-size choice, full multiline explanations, mobile one-column layout and desktop grid.
- **N2:** responsive Kanji, Vocabulary, Grammar notebooks and a dedicated Japanese practice interface.
- **N3:** its original 500-page interactive study collection renders in a Shadow DOM; `scripts/n3-responsive.css` is injected into that **Shadow DOM** at build time, making book selection, page layout and long Japanese/Nepali text more mobile-friendly.
- **N4 and N5:** publication applies `scripts/legacy-responsive.css` and `scripts/legacy-responsive.js` to existing self-contained books. On small phones, lesson tables with three or more labeled columns become labeled, vertically stacked study cards instead of being cut off. Standard tables retain desktop layouts.
- **Navigation:** N3, N4 and N5 now include a return link to the main JLPT collection.
- **SEO:** descriptions, canonical URLs, structured social preview metadata and sitemap are generated for published readers.

**Build-time QA:** `scripts/test-responsive.cjs` checks 11 N1/N2 mobile, tablet and desktop scenarios using Chromium. `scripts/test-all-readers.cjs` checks 16 additional N5-to-N1 layouts, N3 book controls, N4/N5 study tables, back-to-books links, N1 font settings, N2 navigation and immediate quiz feedback. All tests must pass **before** a site artifact is published. `scripts/audit-all-levels.cjs` provides an additional diagnostic-only browser audit across 28 route/viewport combinations.

**What has not been certified:** these automated browser checks do not independently proofread every word, Japanese pronunciation, translation, or all hundreds of printable pages. Very large legacy books (N3: >7 MB HTML, N4: >4 MB HTML) can take longer to parse on slow phones; a future authoring refactor could split their content into smaller, independently cached assets.

This public static website uses **HTML, CSS, vanilla JavaScript, Python (build-time), and GitHub Actions YAML**. Unnecessary Java/PHP/SQL frameworks were not added merely to increase the number of languages.

## Facebook / WhatsApp / Messenger social previews

This repository's GitHub Pages build creates **six branded 1200 × 630 JPEG cover pictures** every time the website is published. A small Python+Pillow script (`scripts/build-social-preview.py`) prepares artwork, then injects static **Open Graph** and **Twitter Card** metadata into the published HTML. This approach works for social crawlers that do not execute page JavaScript.

The following seven URLs receive link-preview metadata (N2 quizzes reuse the N2 cover): the home page, five N1–N5 book home pages, and N2 quiz page.

- **Home share photo**: https://dadalupendra.github.io/nextstep-study/assets/nextstep-facebook-cover.jpg
- **Book cover**: substitute `N5`, `N4`, `N3`, `N2` or `N1` in `assets/nextstep-N2-cover.jpg`.
- **Shareable main page**: https://dadalupendra.github.io/nextstep-study/
- **Meta Sharing Debugger**: https://developers.facebook.com/tools/debug/

**How to share:** Open the main website or use the “Share on Facebook” button. Facebook normally generates a clickable photo card, title and description from the link metadata. If it shows the old version, use the Sharing Debugger, paste the **page URL**, and select **Scrape Again**. Facebook controls how and whether the card is ultimately displayed; it may still show the link or domain underneath the image. To create an **image-only photo post**, save the social JPEG and upload it as a Facebook photo, then include your website link in the caption.

**Technology used:** HTML Open Graph tags, Python + Pillow for static photo generation, GitHub Actions YAML for publishing, JavaScript/CSS for the existing reader functionality. No Java, SQL server, PHP, TypeScript or paid hosting is necessary to make a GitHub Pages link preview.

## Automatic Updates (already configured)

**Content-source refresh:** The workflow `.github/workflows/auto-update-content.yml` checks the licensed OpenJLPT N1 and N2 datasets **every day at approximately 09:23 Japan time (00:23 UTC)**. GitHub may delay a scheduled run. If existing N1/N2 entries change safely, `scripts/update-content.cjs` validates their level tags, identities, counts and the size of the change, preserves custom Nepali grammar explanations and lesson order, and commits only genuine data updates. The educational test suite runs before any commit.

**Automatic publishing:** Any changed N1–N5 or homepage file on `main` launches `.github/workflows/deploy-site.yml` to test and publish the updated site. Nothing needs to be uploaded again when a validated source update is committed.

**Automatic display refresh:** N1 has a network-first service worker (with offline fallback), so online readers check for the newest version of HTML/JS/CSS and learning data rather than staying on an old cached copy. N1's daily practice changes each day based on the Japan local date. Normal browser/GitHub Pages caching can still introduce a short delay.

**Scope:** N1 and N2 existing source entries may refresh automatically. N5/N4/N3 books and their PDFs do not gain newly authored lessons automatically; they require editorial content updates in this repository. New or deleted N1/N2 target entries are deliberately not inserted without review, so the 400/300/300 study page and chapter structures remain consistent. If source verification fails, the workflow stops rather than publishing unsafe data.

**Check or manually trigger:** Visit **Actions → Automatically update JLPT N1 and N2 study data → Run workflow → main**. Successful runs can show `No upstream changes ... Nothing to publish`; that is expected and means the content is already up to date with the tracked source entries.

GitHub can suspend scheduled workflows after **60 days of inactivity in public repositories**. If automatic checks stop, review Actions, enable the workflow and push a regular update.

## Publish on GitHub Pages

For the prepared automated deployment, the repository owner must **enable GitHub Pages once**:
1. Open **Settings → Pages → Build and deployment**.
2. Set **Source = GitHub Actions** (not Deploy from a branch).
3. Open **Actions → Publish NextStep Study (N5–N1) → Run workflow → main → Run workflow**.
4. When the Pages deployment run succeeds, the public reader is available at the address below. Subsequent changes to N1–N5 or the homepage deploy automatically.

The website's visitor mode is read-only (visitors cannot change the upstream repository). However, **no publicly readable HTML/JS/PDF/data can be made impossible to copy**. Because this repository is public, its source code is also viewable; a separate private repository or a backend-only architecture would be needed to keep unshipped source logic confidential. Third-party study datasets have independent CC BY-SA attribution and reuse rights.

After deployment the address is:
`https://dadalupendra.github.io/nextstep-study/`

The GitHub repository contains all five JLPT level folders. No PHP or WordPress server is required. Browser-stored notes/progress remain local to each device/browser.

This is an **independent educational collection**, not an official JLPT syllabus or source of official previous examination papers. JLPT-level label lists are unofficial; the official tests do not supply exhaustive modern kanji/grammar/vocabulary lists.
