#!/usr/bin/env python3
"""Build honest 2,000-word JLPT book banks from the existing attributed sources.

The native level's words come FIRST; missing slots are filled with visibly
marked, cross-level review entries. Never label a review word as native
to the selected JLPT level. Never duplicate or synthesize Japanese words.
Data: original OpenJLPT licensed sources already included in the app.
"""
from __future__ import annotations
import importlib.util
import json
import pathlib
import sys

LEVELS = ("N5", "N4", "N3", "N2", "N1")
TARGET = 2000


def load_originals(root: pathlib.Path):
    helper = pathlib.Path(__file__).with_name("build-extra-vocab.py")
    spec = importlib.util.spec_from_file_location("nextstep_source_vocab", helper)
    if not spec or not spec.loader:
        raise RuntimeError("Verified vocabulary parser missing")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    data = {level: module.load_level(root, level) for level in LEVELS}
    for level, words in data.items():
        if not words:
            raise ValueError(level + ": source vocabulary empty or unavailable")
    return data


def make_pack(level: str, data: dict, target: int = TARGET):
    if level not in data:
        raise ValueError("Unknown JLPT level " + level)
    chosen, seen = [], set()

    def add(item, original):
        word = str(item.get("word") or "").strip()
        reading = str(item.get("reading") or "").strip()
        meanings = item.get("meanings")
        if (not word or not reading or not isinstance(meanings, list)
                or not any(str(x).strip() for x in meanings) or word in seen):
            return False
        seen.add(word)
        row = dict(item)
        row["sourceLevel"] = str(item.get("sourceLevel") or level)
        row["review"] = not original
        chosen.append(row)
        return True

    for item in data[level]:
        if len(chosen) == target:
            break
        add(item, True)
    native = len(chosen)
    if native < target:
        levels = sorted((s for s in LEVELS if s != level and data.get(s)),
                        key=lambda s: (abs(LEVELS.index(s) - LEVELS.index(level)),
                                       LEVELS.index(s)))
        offsets = {s: 0 for s in levels}
        while len(chosen) < target:
            moved = False
            for source in levels:
                pool = data[source]
                while offsets[source] < len(pool):
                    item = pool[offsets[source]]
                    offsets[source] += 1
                    if add(item, False):
                        moved = True
                        break
                if len(chosen) >= target:
                    break
            if not moved:
                break
    if len(chosen) < target:
        raise ValueError(f"{level}: only {len(chosen)} sourced unique words; not claiming {target}")
    if len(seen) != len(chosen):
        raise ValueError(level + " contains duplicate Japanese words")
    if any(v["review"] == (v["sourceLevel"] == level) for v in chosen):
        raise ValueError(level + ": incorrect review provenance")
    return {
        "level": level,
        "kind": "sourced-level-plus-cross-level-review",
        "count": len(chosen),
        "nativeCount": native,
        "reviewCount": len(chosen) - native,
        "lessonSize": 25,
        "source": "OpenJLPT community learning data (CC BY-SA 4.0)",
        "notice": "Level-specific vocabulary first; cross-level revision words are marked. Not an official JLPT vocabulary list.",
        "words": chosen
    }


def build(root: pathlib.Path, output: pathlib.Path):
    data = load_originals(root)
    output.mkdir(parents=True, exist_ok=True)
    packs = {level: make_pack(level, data) for level in LEVELS}
    for level, pack in packs.items():
        name = output / ("book-vocab-" + level + ".json")
        name.write_text(json.dumps(pack, ensure_ascii=False,
                                   separators=(",", ":")) + "\n", encoding="utf-8")
        print(level, "2,000 real unique words:", pack["nativeCount"],
              "native,", pack["reviewCount"], "cross-level review")
    return packs


if __name__ == "__main__":
    root = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public-site")
    build(root, root / "mobile-app" / "data")
