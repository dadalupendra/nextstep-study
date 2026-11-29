# Korean Book — GitHub Pages 404 troubleshooting

## Expected routes

- Book: https://dadalupendra.github.io/nextstep-study/korean/index.html
- Full independent mock exams: https://dadalupendra.github.io/nextstep-study/korean/exam/index.html
- Korean Guided / on-device AI Tutor: https://dadalupendra.github.io/nextstep-study/korean/tutor/index.html

These files are committed in the repository. A GitHub commit **does not** mean the current GitHub Pages build has successfully deployed them.

## Required Pages setup (one-time repository-owner action)

1. Open https://github.com/dadalupendra/nextstep-study/settings/pages.
2. Under **Build and deployment**, set **Source: GitHub Actions**.
3. Open https://github.com/dadalupendra/nextstep-study/actions/workflows/deploy-site.yml.
4. Trigger **Run workflow → main** (if enabled), or push a commit to `main`.
5. Check the entire **build → deploy → Confirm newly published Korean pages are reachable** chain is green. An incomplete or failed **deploy** leaves the previous website in place. PR checks alone are NOT deployment.
6. Try the *explicit* `korean/index.html` link shown above and refresh it. The directory alias `/korean/` should also work after a successful deploy.

If Source is **Deploy from a branch**, the project's generated `public-site/` artifact is not published by the repository's custom GitHub Actions deployment workflow. Select **GitHub Actions** to use the tested publishing flow. Alternatively, branch deployment requires maintaining the entire site tree in its configured source directory; this repository's deployment process is designed for **GitHub Actions**.

## Changes included in the Korean update

- The GitHub Pages builder explicitly copies the full `korean/` subtree into `public-site/korean/`.
- New original PBT-style exam engine, UI and tutor pages are checked by `node scripts/test-korean-exams.cjs` both before and after packaging.
- The workflow includes a post-deploy HTTP request to both the Korean page and exam engine. An HTTP 404 fails that step rather than announcing publication.
- Homepage, first-run Welcome, and the native Expo reader use the explicit `korean/index.html` path.
- Existing JLPT N5–N1 files, IDs, courses and saved progress are kept.

## Scope and limits

TOPIK I PBT-style: 30 Listening, 40 Reading / 100 minutes.
TOPIK II PBT-style: 50 Listening, 50 Reading, 4 Writing / 180 minutes.
EPS-TOPIK-style: 20 Listening, 20 Reading / 50 minutes.

The section sizes/timers are verified against NIIED and HRD Korea's published PBT test descriptions. **Question content, audio and scores are independently developed study practice, not official past papers, recordings or equivalent exam grades.**

The system supports as many generated study attempts as browser storage permits, but that does **not** mean infinite independently verified words, passages, pronunciations, or generative AI. Questions draw from an expandable local item bank and therefore can repeat across attempts. Writing is saved and shown alongside an example; real evaluation requires a qualified person. Audio uses Korean device speech synthesis, not a prerecorded native speaker. The guided tutor works without a model; optional generative AI depends on a supported browser with an on-device LanguageModel.

Official sources:
- https://www.niied.go.kr/web/NIIED/contents/niiedEng/eng_topikOverview
- https://epstopik.hrdkorea.or.kr/epstopik/abot/exam/selectTopikDesc.do?lang=en
