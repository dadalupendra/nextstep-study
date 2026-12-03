# NextStep Study — Optional Python Backend

The live NextStep site is hosted on **GitHub Pages**. It runs HTML/CSS/JavaScript only; **GitHub Pages does not execute Python**. This folder adds a *separately deployable* source-backed Python API. Existing study pages remain intact and do not call this API yet.

## What Python now does
- `GET /api/health`: read-only health check.
- `GET /api/catalog`: authentic N5–N1 Kanji/vocabulary counts, imported grammar counts, and Korean corpus size.
- `GET /api/dictionary?q=学校&language=ja&level=N5`: Japanese word, Kanji, or grammar search with provenance labels.
- `GET /api/dictionary?q=가지&language=ko`: search the existing Korean word packs (Korean headwords / English meaning).
- `GET /api/quiz?level=N5&kind=vocab&count=10&seed=2026-12-03`: reproducible four-option questions drawn from **existing verified vocabulary**, not invented exam papers.

**Not included:** user accounts, personal progress, real-time AI conversation, audio generation, or any paid API. These need secure identity, hosting, and/or an API provider. No JLPT proficiency equivalence or official exam paper is claimed.

## Run locally (Python 3.10+)

From the repository root:

```bash
python -m pip install -r backend/python/requirements.txt
python -m uvicorn backend.python.main:app --host 127.0.0.1 --port 8000 --reload
```

Open `http://127.0.0.1:8000/docs` to try the API. To run tests:

```bash
python -m unittest discover -s backend/python/tests -v
```

For a separate deployment, set `NEXTSTEP_STUDY_ROOT` to a checked-out repository root containing `mobile-app/data` and `korean/lexicon/data`. Configure HTTPS hosting and access controls/rate limits before production release. The CORS allowlist includes the NextStep GitHub Pages origin for a future opt-in frontend connection. Do not embed private API keys in GitHub Pages JavaScript.
