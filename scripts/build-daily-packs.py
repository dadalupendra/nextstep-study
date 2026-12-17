#!/usr/bin/env python3
"""Build compact, complete Daily 3D JLPT source packs from existing licensed files.

This produces ONLY copies of sourced Kanji/Vocabulary, never invented cards.
The N3 vocabulary source is first downloaded by the existing verified build.
N2 uses its tracked original OpenJLPT data.js when no vocabulary JSON exists.
"""
import json
import sys
from pathlib import Path

root = Path(sys.argv[1] if len(sys.argv) > 1 else "public-site")
out = root / "daily" / "packs"
out.mkdir(parents=True, exist_ok=True)

def read_json(file):
    with file.open(encoding="utf-8") as stream:
        data = json.load(stream)
    if not isinstance(data, list):
        raise ValueError(f"Expected a JSON array: {file}")
    return data

def clean_example(entry):
    if not isinstance(entry, dict) or not isinstance(entry.get("ja"), str):
        return None
    return {key: entry[key] for key in ("ja", "en", "furigana")
            if isinstance(entry.get(key), str) and entry[key]}

def compact_kanji(entry):
    if not isinstance(entry, dict):
        return None
    result = {key: entry[key] for key in
              ("character", "meanings", "onyomi", "kunyomi", "radical",
               "strokes", "words", "level", "grade")
              if key in entry and entry[key] not in (None, "")}
    examples = [x for x in (clean_example(e) for e in entry.get("examples", [])) if x]
    if examples:
        result["examples"] = examples[:3]
    return result if result.get("character") and result.get("meanings") else None

def compact_word(entry):
    if not isinstance(entry, dict):
        return None
    result = {key: entry[key] for key in
              ("word", "reading", "meanings", "pos", "part_of_speech", "romaji", "level")
              if key in entry and entry[key] not in (None, "")}
    examples = [x for x in (clean_example(e) for e in entry.get("examples", [])) if x]
    if examples:
        result["examples"] = examples[:3]
    return result if result.get("word") and result.get("reading") and result.get("meanings") else None

def n2_vocab():
    source = (root / "N2" / "data.js").read_text(encoding="utf-8")
    marker = "window.NEXTSTEP_N2_DATA="
    start = source.find(marker)
    if start < 0:
        raise ValueError("N2 OpenJLPT vocabulary cannot be found")
    encoded = source[start+len(marker):].strip().removesuffix(";")
    words = json.loads(encoded)["words"]
    entries = []
    for entry in words:
        examples = []
        for j, e, f in ((5, 6, 9), (7, 8, 10)):
            if len(entry) > j and entry[j]:
                examples.append({"ja": entry[j], "en": entry[e] if len(entry)>e else "",
                                 "furigana": entry[f] if len(entry)>f else ""})
        entries.append({"word": entry[0], "reading": entry[1], "meanings": [entry[2]],
                        "pos": str(entry[4] if len(entry)>4 else "").split(", "),
                        "examples": examples})
    return entries

for level in ("N5", "N4", "N3", "N2", "N1"):
    kanji = [v for x in read_json(root/level/"data"/"kanji.json")
             if (v:=compact_kanji(x))]
    vocab_file = root/level/"data"/"vocab.json"
    raw_vocab = read_json(vocab_file) if vocab_file.is_file() else (n2_vocab() if level=="N2" else [])
    vocab = [v for x in raw_vocab if (v:=compact_word(x))]
    if len(kanji) < 10 or len(vocab) < 10:
        raise ValueError(f"{level} needs >=10 verified Kanji and Vocabulary, got {len(kanji)}/{len(vocab)}")
    pack = {"level":level,"source":"Existing OpenJLPT study datasets (CC BY-SA 4.0)",
            "kanji":kanji,"vocab":vocab}
    dest = out / (level+".json")
    dest.write_text(json.dumps(pack, ensure_ascii=False, separators=(",",":"))+"\n", encoding="utf-8")
    print(f"PASS {level} compact daily pack: {len(kanji)} Kanji, {len(vocab)} Vocabulary, {dest.stat().st_size} bytes")
