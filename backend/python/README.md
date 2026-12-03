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

## Python-generated study experience on GitHub Pages

The public frontend now also offers `/study-lab/`. The deployment pipeline runs
`scripts/build-python-practice.py` to create **800 genuine practice cards** from the existing
Kanji and Vocabulary books (80 items × 2 kinds × 5 levels). Python runs during the
GitHub Actions build. The deployed browser quizzes run on static JSON and JavaScript:
**no always-on Python service is required** for these particular quizzes.

The Study Lab provides Japanese speech playback and microphone recognition when
the browser supports them, local progress tracking, and JSON export. Its answers
are sourced from existing dictionary meanings; results are not official JLPT scores.
The conversation coach and existing 3D flashcards remain accessible as separate
features. Practice history does **not** automatically sync across devices.

## Optional separate Python API deployment (Docker)

A container definition is included for deployment to a platform that can run a
Docker service; the container is **not deployed** by GitHub Pages.

From the repository root:

```bash
docker build -f backend/python/Dockerfile -t nextstep-python .
docker run --rm -p 8000:8000 nextstep-python
```

Visit `http://127.0.0.1:8000/docs` for documentation and
`http://127.0.0.1:8000/api/health` for a health check. Configure
HTTPS, ingress rate limiting, and operations/monitoring on the actual host.
Do not expose private API keys in the static frontend. The Python API and
the static quiz frontend are **not connected** until a running API URL is configured.

## Still requires owner-managed external setup

- Cloud login and synced progress: activate Firebase Auth/Firestore and deploy
  reviewed rules; see `auth/SETUP.md`. Guest progress is browser-local.
- Truly generative AI dialogue: requires a model runtime or AI provider, privacy
  policy and access controls. The existing conversation coach uses authored
  Japanese/Korean roleplay; do not label it unrestricted AI.
- High-quality recorded listening: requires licensed/native recorded clips and
  lesson review. Browser speech synthesis is not equivalent to official test audio.
- Native 3D meshes/models: existing flashcards use web 3D styling; Blender assets
  require an authored asset pipeline before they can be claimed as included.
