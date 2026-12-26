#!/usr/bin/env python3
"""Prebuild verifiable JLPT practice cards for GitHub Pages using Python.

Each question and every answer option comes from existing source-backed
Japanese book JSON. The browser needs no Python server to study these packs.
"""
from __future__ import annotations

import argparse
import json
import os
import random
import shutil
from datetime import datetime, timezone
from pathlib import Path

LEVELS = ("N5", "N4", "N3", "N2", "N1")
KINDS = ("kanji", "vocab")
COUNT = 80


def get_meaning(item):
    values = item.get("meanings", [])
    if not isinstance(values, list):
        return ""
    return next((str(value).strip() for value in values if str(value).strip()), "")


def build_one(root: Path, level: str, kind: str, amount: int = COUNT) -> dict:
    if level not in LEVELS or kind not in KINDS or not 1 <= amount <= 120:
        raise ValueError("Unsupported study level, type, or pack size")
    source = root / "mobile-app" / "data" / f"book-{kind}-{level}.json"
    doc = json.loads(source.read_text(encoding="utf-8"))
    rows = doc["items"] if kind == "kanji" else doc["words"]
    clean, seen_terms = [], set()
    for row in rows:
        if not isinstance(row, dict):
            continue
        term = str(row.get("character" if kind == "kanji" else "word", "")).strip()
        meaning = get_meaning(row)
        source_level = row.get("sourceLevel")
        if (not term or not meaning or term in seen_terms or source_level not in LEVELS):
            continue
        if kind == "vocab" and not str(row.get("reading", "")).strip():
            continue
        if kind == "vocab" and row.get("review") != (source_level != level):
            raise ValueError(f"{level} {term}: incorrect source-level review label")
        seen_terms.add(term)
        clean.append((term, meaning, str(row.get("reading", "")), source_level))
    if len(clean) < amount:
        raise ValueError(f"{level}/{kind}: {len(clean)} genuine entries < {amount}")
    answer_bank = sorted(set(item[1] for item in clean))
    if len(answer_bank) < 4:
        raise ValueError(f"{level}/{kind}: not enough real distinct meanings")
    rng = random.Random(f"nextstep-python-practice-v1:{level}:{kind}")
    rng.shuffle(clean)
    questions = []
    for term, answer, reading, source_level in clean[:amount]:
        alternate = [meaning for meaning in answer_bank if meaning != answer]
        choices = rng.sample(alternate, 3) + [answer]
        rng.shuffle(choices)
        questions.append({
            "term": term, "reading": reading, "kind": kind, "level": level,
            "sourceLevel": source_level, "crossLevelReview": source_level != level,
            "question": "Choose the English meaning",
            "options": choices,
            "correctIndex": choices.index(answer),
        })
    if len(questions) != amount:
        raise ValueError("Pack generation lost source items")
    return {
        "schema": 1, "level": level, "kind": kind, "count": len(questions),
        "source": doc.get("source", "Existing source-backed Japanese study JSON"),
        "notice": "Unofficial JLPT practice. Cross-level review is explicitly labeled; not past exam papers.",
        "questions": questions,
    }


def publish(root: Path, output: Path):
    output.mkdir(parents=True, exist_ok=True)
    summary = {}
    for level in LEVELS:
        for kind in KINDS:
            result = build_one(root, level, kind)
            target = output / f"{level}-{kind}.json"
            target.write_text(json.dumps(result, ensure_ascii=False, separators=(",", ":")) + "\n",
                              encoding="utf-8")
            summary[f"{level}-{kind}"] = result["count"]
            print(f"PASS Python study pack: {level} {kind} {result['count']} source-backed practice cards")
    (output / "index.json").write_text(
        json.dumps({"schema": 1, "packs": summary, "total": sum(summary.values())}, indent=2) + "\n",
        encoding="utf-8",
    )
    return summary



def publish_static_sections(root: Path):
    """Copy source sections the deploy workflow does not copy itself.

    Dictionary, credits, updates and study-lab pages must ship in the
    publishing folder or they 404 and the Update Center cannot load.
    Also writes the release marker installed apps check for updates.
    """
    source_root = Path.cwd()
    if root.resolve() == source_root.resolve():
        return  # source tree itself; sections already in place
    for name in ("dictionary", "credits", "updates", "study-lab"):
        src = source_root / name
        if src.is_dir() and (root / name).resolve() != src.resolve():
            shutil.copytree(src, root / name, dirs_exist_ok=True)
    updates_json = source_root / "updates.json"
    if updates_json.is_file():
        shutil.copyfile(updates_json, root / "updates.json")
    sha = os.environ.get("GITHUB_SHA", "").strip()
    if len(sha) >= 7:
        payload = {"schema": 1, "version": sha[:12], "commit": sha,
                   "publishedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
                   "channel": "GitHub Pages"}
        (root / "release-info.json").write_text(
            json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print("Release marker created:", payload["version"])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", nargs="?", type=Path, default=Path("public-site"))
    arguments = parser.parse_args()
    publish(arguments.root, arguments.root / "study-lab" / "packs")
    publish_static_sections(arguments.root)
