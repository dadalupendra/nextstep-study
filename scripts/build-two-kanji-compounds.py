#!/usr/bin/env python3
"""Generate verified two-Kanji compounds from the five existing 2,000-word books.

The input book vocabulary is already sourced, deduplicated and tagged with
its real origin level. Never synthesize Kanji combinations or their meanings.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

root = Path(sys.argv[1] if len(sys.argv) > 1 else "public-site")
levels = ("N5", "N4", "N3", "N2", "N1")
# Exactly two CJK ideographs, excluding Kana, Latin and punctuation.
two_kanji = re.compile(r"^[\u3400-\u9fff\U00020000-\U0002fa1f]{2}$")
seen: set[str] = set()
entries: list[dict] = []

# Native entries first. All data must originate in the existing OpenJLPT books.
for level in levels:
    pack_path = root / "mobile-app" / "data" / f"book-vocab-{level}.json"
    pack = json.loads(pack_path.read_text(encoding="utf-8"))
    if pack.get("level") != level or len(pack.get("words", [])) != 2000:
        raise ValueError(f"{pack_path}: expected a complete 2,000-word source pack")
    for row in pack["words"][:pack["nativeCount"]]:
        word = str(row.get("word", "")).strip()
        reading = str(row.get("reading", "")).strip()
        meanings = [str(m).strip() for m in row.get("meanings", []) if str(m).strip()]
        source_level = row.get("sourceLevel")
        if (not two_kanji.fullmatch(word) or word in seen or not reading or
                not meanings or source_level != level):
            continue
        seen.add(word)
        record = {"word": word, "reading": reading, "meanings": meanings[:5],
                  "sourceLevel": source_level}
        if row.get("pos"):
            record["pos"] = row["pos"]
        entries.append(record)

# Every word must be an actually sourced two-Kanji term, with a reading and
# a meaning. No guarantee is made for every possible Kanji pair.
if not entries:
    raise ValueError("No genuine two-Kanji vocabulary found")
if len(entries) != len({r["word"] for r in entries}):
    raise ValueError("Duplicate two-Kanji terms")

target = root / "mobile-app" / "data" / "book-2kanji-compounds.json"
target.parent.mkdir(parents=True, exist_ok=True)
doc = {
    "kind": "sourced-two-kanji-compounds",
    "source": "Existing OpenJLPT source-backed native-level vocabulary (CC BY-SA 4.0)",
    "count": len(entries),
    "notice": "Only verified vocabulary, not invented combinations or an official JLPT list.",
    "words": entries,
}
target.write_text(json.dumps(doc, ensure_ascii=False, separators=(",", ":")) + "\n",
                  encoding="utf-8")
print(f"PASS: {len(entries)} unique, sourced 2-Kanji compounds with reading and meanings")
