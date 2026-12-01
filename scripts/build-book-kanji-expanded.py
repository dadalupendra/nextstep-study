#!/usr/bin/env python3
"""Build one deduplicated 1,200+ Kanji list for each JLPT Book.

The first rows belong to that Book's own source level; the supplementary rows
are clearly tagged with their actual source level. These source groupings are
NOT an official JLPT Kanji syllabus. No synthetic characters or meanings.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else "public-site")
LEVELS = ("N5", "N4", "N3", "N2", "N1")
PRIORITY = {
    "N5": ("N4", "N3", "N2", "N1"),
    "N4": ("N5", "N3", "N2", "N1"),
    "N3": ("N4", "N2", "N5", "N1"),
    "N2": ("N3", "N1", "N4", "N5"),
    "N1": ("N2", "N3", "N4", "N5"),
}
TARGET = 1200
source = {}
for level in LEVELS:
    path = ROOT / level / "data" / "kanji.json"
    rows = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(rows, list):
        raise ValueError(f"{path}: expected list of Kanji")
    seen = set()
    canonical = []
    for row in rows:
        if not isinstance(row, dict):
            continue
        char = row.get("character")
        if not isinstance(char, str) or len(char) != 1 or char in seen:
            continue
        if not row.get("meanings") or not (row.get("onyomi") or row.get("kunyomi")):
            continue
        canonical.append(row)
        seen.add(char)
    source[level] = canonical

all_distinct = len({x["character"] for rows in source.values() for x in rows})
if all_distinct < TARGET:
    raise ValueError(f"Only {all_distinct} unique sourced Kanji found, need >= {TARGET}")

out = ROOT / "mobile-app" / "data"
out.mkdir(parents=True, exist_ok=True)
for level in LEVELS:
    seen = set()
    items = []

    def append(source_level: str) -> None:
        for kanji in source[source_level]:
            if kanji["character"] in seen:
                continue
            if source_level != level and len(items) >= max(TARGET, len(source[level])):
                return
            seen.add(kanji["character"])
            # Keep the actual original source-level label and the study fields.
            entry = {
                key: kanji[key] for key in (
                    "character", "meanings", "onyomi", "kunyomi", "radical",
                    "strokes", "words", "grade", "freq"
                ) if key in kanji
            }
            entry["sourceLevel"] = source_level
            items.append(entry)

    append(level)
    for other in PRIORITY[level]:
        if len(items) >= TARGET:
            break
        append(other)
    if len(items) < TARGET:
        raise ValueError(f"{level}: only {len(items)} authentic unique Kanji")
    core_count = len(source[level])
    assert all(x["sourceLevel"] == level for x in items[:core_count])
    assert all(x["sourceLevel"] != level for x in items[core_count:])
    assert len({x["character"] for x in items}) == len(items)
    doc = {
        "level": level,
        "type": "reference-kanji",
        "source": "Existing level-organized Kanji study datasets",
        "disclaimer": "Original source levels plus supplementary cross-level practice; not an official JLPT list",
        "coreCount": core_count,
        "total": len(items),
        "items": items,
    }
    dest = out / f"book-kanji-{level}.json"
    dest.write_text(json.dumps(doc, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"PASS {level}: {core_count} core + {len(items)-core_count} clearly labeled supplemental = {len(items)} distinct Kanji; {dest.stat().st_size} bytes")
