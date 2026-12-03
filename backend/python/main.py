"""Optional FastAPI service; GitHub Pages itself cannot run Python."""
from __future__ import annotations

from datetime import datetime
from typing import Literal

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

from .study_service import LEVELS, catalog, jp_search, ko_search, make_quiz

app = FastAPI(
    title="NextStep Study — Source-Backed Python API",
    description="Read-only Korean and Japanese dictionary plus JLPT practice quizzes from real study JSON.",
    version="1.0.0",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://dadalupendra.github.io", "http://localhost:4173", "http://127.0.0.1:4173"],
    allow_methods=["GET"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "nextstep-study-python"}


@app.get("/api/catalog")
def study_catalog():
    return catalog()


@app.get("/api/dictionary")
def dictionary(
    q: str = Query(min_length=1, max_length=80),
    language: Literal["ja", "ko"] = "ja",
    level: Literal["N5", "N4", "N3", "N2", "N1"] | None = None,
    kind: Literal["all", "kanji", "vocab", "grammar"] = "all",
    limit: int = Query(default=20, ge=1, le=40),
):
    if language == "ko":
        # Korean packs have no JLPT-specific level.
        return {"query": q, "language": language, "results": ko_search(q, limit)}
    return {"query": q, "language": language, "results": jp_search(q, level, kind, limit)}


@app.get("/api/quiz")
def quiz(
    level: Literal["N5", "N4", "N3", "N2", "N1"] = "N5",
    kind: Literal["vocab", "kanji"] = "vocab",
    count: int = Query(default=10, ge=1, le=20),
    seed: str = Query(default="", max_length=60),
):
    # A JST date is useful for consistent daily cards across Japan-based learners.
    from datetime import timezone, timedelta
    today_jst = datetime.now(timezone(timedelta(hours=9))).date().isoformat()
    effective_seed = seed or today_jst
    return {"level": level, "kind": kind, "seed": effective_seed,
            "questions": make_quiz(level, kind, count, effective_seed)}
