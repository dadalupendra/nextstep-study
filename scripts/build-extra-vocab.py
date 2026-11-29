#!/usr/bin/env python3
"""Build 600 additional *cross-level* vocabulary cards for each JLPT Library level.

Source: existing OpenJLPT (CC BY-SA 4.0) records already shipped by NextStep.
NEVER invent a word, a meaning, a reading, a Japanese example or an official
JLPT level designation. New cards are extra review words from OTHER source
levels. Original kanji, vocabulary, grammar and saved progress stay unchanged.
"""
from __future__ import annotations

import json
import pathlib
import sys
from collections import defaultdict

LEVELS = ("N5", "N4", "N3", "N2", "N1")
LIMIT = 600


def compact(record, level):
    if isinstance(record, list):
        if len(record) < 3:
            return None
        word, reading, meaning = record[:3]
        example = {
            "ja": str(record[5] or "") if len(record) > 5 else "",
            "en": str(record[6] or "") if len(record) > 6 else "",
            "furigana": str(record[9] or "") if len(record) > 9 else "",
        }
        meanings = [meaning]
    elif isinstance(record, dict):
        word = record.get("word")
        reading = record.get("reading")
        meanings = record.get("meanings", [])
        if isinstance(meanings, str):
            meanings = [meanings]
        examples = record.get("examples") or []
        example = next((x for x in examples if isinstance(x, dict) and x.get("ja")), None) if isinstance(examples, list) else None
    else:
        return None
    word, reading = str(word or "").strip(), str(reading or "").strip()
    meanings = [str(x).strip() for x in meanings if str(x).strip()][:3] if isinstance(meanings, list) else []
    if not word or not reading or not meanings or len(word) > 50 or len(reading) > 70:
        return None
    if not any("\u3040" <= ch <= "\u30ff" or "\u3400" <= ch <= "\u9fff" for ch in word):
        return None
    out = {"word": word, "reading": reading, "meanings": meanings, "sourceLevel": level}
    if isinstance(example, dict) and example.get("ja"):
        out["examples"] = [{"ja": str(example["ja"])[:250],
                            "en": str(example.get("en") or "")[:300],
                            "furigana": str(example.get("furigana") or "")[:400]}]
    return out


def load_level(root, level):
    if level == "N2":
        source = root / "N2" / "data.js"
        raw = source.read_text(encoding="utf-8")
        prefix = "window.NEXTSTEP_N2_DATA="
        start = raw.find(prefix)
        if start < 0:
            raise ValueError("N2 data.js missing trusted source declaration")
        decoder = json.JSONDecoder()
        payload, _ = decoder.raw_decode(raw[start + len(prefix):].lstrip())
        records = payload.get("words", [])
    else:
        source = root / level / "data" / "vocab.json"
        if not source.exists():
            if level == "N3":
                # N3 is fetched separately by the deployment workflow.
                return []
            raise FileNotFoundError(f"{level} original vocab source missing: {source}")
        records = json.loads(source.read_text(encoding="utf-8"))
        if isinstance(records, dict):
            records = records.get("words", [])
    result = []
    seen = set()
    for value in records:
        if isinstance(value, dict) and value.get("level") and value["level"] != level:
            raise ValueError(f"{level} source contains a differently labeled item")
        item = compact(value, level)
        if item and item["word"] not in seen:
            seen.add(item["word"])
            result.append(item)
    if not result:
        raise ValueError(f"No valid {level} vocabulary records")
    return result


def allocate(data, level, limit=LIMIT):
    index = LEVELS.index(level)
    origins = sorted((k for k in LEVELS if k != level and data.get(k)),
                     key=lambda k: (abs(LEVELS.index(k) - index), LEVELS.index(k)))
    own = {row["word"] for row in data[level]}
    extra, seen = [], set(own)
    offsets = defaultdict(int)
    # Round robin keeps actual provenance visible and avoids a whole pack
    # consisting of only very easy or very difficult source-level words.
    while len(extra) < limit:
        progressed = False
        for origin in origins:
            pool = data[origin]
            while offsets[origin] < len(pool):
                item = pool[offsets[origin]]
                offsets[origin] += 1
                if item["word"] not in seen:
                    seen.add(item["word"])
                    extra.append(item)
                    progressed = True
                    break
            if len(extra) >= limit:
                break
        if not progressed:
            break
    return extra


def build(root, destination, required=LIMIT):
    data = {level: load_level(root, level) for level in LEVELS}
    destination.mkdir(parents=True, exist_ok=True)
    counts = {}
    generated = {}
    for level in LEVELS:
        words = allocate(data, level, required)
        if len(words) < required:
            raise ValueError(f"{level}: only {len(words)} verified extra words; {required} required. Never fill with fake/repeated data.")
        if len({w["word"] for w in words}) != required:
            raise ValueError(f"Duplicate extra vocabulary for {level}")
        if {w["word"] for w in words} & {w["word"] for w in data[level]}:
            raise ValueError(f"Original {level} vocabulary was duplicated")
        generated[level] = {
            "level": level, "count": len(words), "kind": "cross-level-vocabulary-review",
            "notice": "Supplementary vocabulary from other labeled levels, not 600 new kanji characters or grammar patterns and not an official JLPT list.",
            "source": "OpenJLPT licensed teaching data; see N1–N5 attribution and CC BY-SA 4.0",
            "words": words,
        }
        counts[level] = len(words)
    for level, payload in generated.items():
        output = destination / f"extension-{level}.json"
        output.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
        print(f"Built {len(payload['words'])} verified cross-level extras for {level} in {output}")
    return counts


if __name__ == "__main__":
    folder = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public-site")
    print("Extension counts:", build(folder, folder / "mobile-app" / "data"))
