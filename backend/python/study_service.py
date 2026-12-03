"""Read-only, source-backed Japanese/Korean data for NextStep's optional Python API.

All search results and quiz answers come from existing repository JSON.
No machine-translated answers, fabricated questions, or private progress storage.
"""
from __future__ import annotations

import json
import random
from functools import lru_cache
from pathlib import Path

LEVELS = ("N5", "N4", "N3", "N2", "N1")
ROOT = Path(__file__).resolve().parents[2]


def source_root() -> Path:
    import os
    return Path(os.environ.get("NEXTSTEP_STUDY_ROOT", str(ROOT))).resolve()


def load_json(path: Path):
    with path.open(encoding="utf-8") as file:
        return json.load(file)


@lru_cache(maxsize=24)
def japanese_pack(level: str, kind: str):
    if level not in LEVELS or kind not in ("kanji", "vocab", "grammar"):
        raise ValueError("Unsupported Japanese source")
    root = source_root()
    name = ("hanabira-grammar-" if kind == "grammar" else "book-" + kind + "-") + level + ".json"
    doc = load_json(root / "mobile-app" / "data" / name)
    if kind == "grammar":
        return doc
    return doc["items"] if kind == "kanji" else doc["words"]


@lru_cache(maxsize=1)
def korean_pack():
    directory = source_root() / "korean" / "lexicon" / "data"
    manifest = load_json(directory / "manifest.json")
    if not isinstance(manifest.get("files"), list):
        raise ValueError("Invalid Korean source manifest")
    result = []
    seen = set()
    for file in manifest["files"]:
        name = file["file"]
        if not name.startswith("pack-common-") or not name.endswith(".json") or "/" in name:
            raise ValueError("Unsafe Korean pack path")
        records = load_json(directory / name)["words"]
        if len(records) != file["count"]:
            raise ValueError("Korean pack metadata mismatch")
        for row in records:
            headword = row.get("ko", "")
            if headword and headword not in seen:
                result.append(row)
                seen.add(headword)
    if len(result) != manifest["total"]:
        raise ValueError("Korean source count mismatch or duplicates")
    return result


def primary_meaning(row: dict) -> str:
    meanings = row.get("meanings")
    if isinstance(meanings, list):
        return next((str(item).strip() for item in meanings if str(item).strip()), "")
    return ""


def jp_search(query: str, level: str | None = None, kind: str = "all", limit: int = 20):
    if kind not in ("all", "kanji", "vocab", "grammar"):
        raise ValueError("Invalid Japanese search type")
    needle = query.strip().casefold()
    if not needle:
        return []
    found = []
    seen = set()
    kinds = ("vocab", "kanji", "grammar") if kind == "all" else (kind,)
    for selection in ((level,) if level else LEVELS):
        for source_kind in kinds:
            for row in japanese_pack(selection, source_kind):
                word = (row.get("title", "") if source_kind == "grammar"
                        else row.get("character", "") if source_kind == "kanji"
                        else row.get("word", ""))
                reading = str(row.get("reading", ""))
                meaning = str(row.get("short_explanation", "")) if source_kind == "grammar" else primary_meaning(row)
                search_values = (str(word), reading, meaning)
                ranked = [value.casefold() for value in search_values if value]
                if not any(needle in value for value in ranked):
                    continue
                source_level = row.get("sourceLevel", selection)
                key = (source_kind, str(word), str(source_level))
                if key in seen:
                    continue
                seen.add(key)
                score = 0 if needle in ranked[:2] else (1 if any(value.startswith(needle) for value in ranked) else 2)
                found.append((score, len(str(word)), {
                    "language": "ja", "type": source_kind, "level": selection,
                    "sourceLevel": source_level, "crossLevelReview": source_level != selection,
                    "term": str(word), "reading": reading, "meaning": meaning,
                }))
    return [row for _, _, row in sorted(found, key=lambda item: (item[0], item[1], item[2]["term"]))[:limit]]


def ko_search(query: str, limit: int = 20):
    needle = query.strip().casefold()
    if not needle:
        return []
    found = []
    for row in korean_pack():
        term = str(row.get("ko", ""))
        meaning = str(row.get("en", ""))
        if needle not in term.casefold() and needle not in meaning.casefold():
            continue
        score = 0 if term.casefold() == needle else (1 if term.casefold().startswith(needle) else 2)
        found.append((score, len(term), {
            "language": "ko", "term": term, "meaning": meaning,
            "definitionKorean": str(row.get("definition", "")),
            "examples": row.get("examples", [])[:3],
        }))
    return [item for _, _, item in sorted(found, key=lambda x: (x[0], x[1], x[2]["term"]))[:limit]]


def make_quiz(level: str, kind: str = "vocab", count: int = 10, seed: str = "daily"):
    if level not in LEVELS or kind not in ("vocab", "kanji"):
        raise ValueError("Quiz level/kind must be one of N5-N1 and vocab/kanji")
    pool = []
    for row in japanese_pack(level, kind):
        term = row.get("word", "") if kind == "vocab" else row.get("character", "")
        meaning = primary_meaning(row)
        if term and meaning:
            pool.append((term, meaning, row))
    if len(pool) < 4:
        raise ValueError("Not enough genuine source data for a quiz")
    rng = random.Random(f"{level}:{kind}:{seed}")
    rng.shuffle(pool)
    distinct_answers = sorted({meaning for _, meaning, _ in pool})
    questions = []
    for term, answer, source in pool[:count]:
        other_answers = [text for text in distinct_answers if text != answer]
        if len(other_answers) < 3:
            raise ValueError("Not enough distinct verified answer meanings")
        options = rng.sample(other_answers, 3) + [answer]
        rng.shuffle(options)
        questions.append({
            "term": term, "kind": kind, "level": level,
            "sourceLevel": source.get("sourceLevel", level),
            "crossLevelReview": source.get("sourceLevel", level) != level,
            "reading": source.get("reading", "") if kind == "vocab" else "",
            "question": "Choose the English meaning",
            "options": options, "correctIndex": options.index(answer),
        })
    return questions


def catalog():
    root = source_root()
    levels = []
    for level in LEVELS:
        data = root / "mobile-app" / "data"
        kanji = load_json(data / f"book-kanji-{level}.json")
        vocab = load_json(data / f"book-vocab-{level}.json")
        grammar = japanese_pack(level, "grammar")
        levels.append({
            "level": level,
            "kanji": {"total": kanji["total"], "core": kanji["coreCount"]},
            "vocabulary": {"total": vocab["count"], "core": vocab["nativeCount"]},
            "grammarImported": len(grammar),
        })
    manifest = load_json(root / "korean" / "lexicon" / "data" / "manifest.json")
    return {
        "levels": levels, "koreanHeadwords": manifest["total"],
        "disclaimer": "Unofficial level-organized source data; totals include explicitly marked cross-level review.",
    }
