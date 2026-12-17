#!/usr/bin/env python3
"""Check sourced NextStep data and produce transparent public study counts.

This is a build-time Python tool. It never alters lesson data, fabricates
Japanese words, or presents cross-level review as native JLPT vocabulary.
"""
from __future__ import annotations

import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

LEVELS = ("N5", "N4", "N3", "N2", "N1")


def read_json(filename):
    with Path(filename).open(encoding="utf-8") as stream:
        return json.load(stream)


def audit(root):
    root = Path(root)
    issues, notes = [], []
    output = {
        "schema": 1,
        "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "disclaimer": "Unofficial level-organized sources; expanded counts include labeled cross-level review.",
        "japanese": {}, "korean": {}, "warnings": notes, "errors": issues,
    }
    data = root / "mobile-app" / "data"
    for level in LEVELS:
        kanji = read_json(data / f"book-kanji-{level}.json")
        vocab = read_json(data / f"book-vocab-{level}.json")
        grammar = read_json(data / f"hanabira-grammar-{level}.json")
        rows = kanji["items"]
        words = vocab["words"]
        if not all(isinstance(x, dict) for x in rows + words):
            issues.append(f"{level}: non-object Kanji/Vocabulary row")
            continue
        if not isinstance(grammar, list) or not all(isinstance(x, dict) for x in grammar):
            issues.append(f"{level}: malformed grammar data")
            continue

        characters = [str(x.get("character", "")).strip() for x in rows]
        terms = [str(x.get("word", "")).strip() for x in words]
        if (not all(characters) or len(set(characters)) != len(rows)
                or not all(terms) or len(set(terms)) != len(words)):
            issues.append(f"{level}: duplicate or missing Kanji/Vocabulary term")
        if any(
            x.get("sourceLevel") not in LEVELS or
            not isinstance(x.get("meanings"), list) or
            not any(str(m).strip() for m in x["meanings"])
            for x in rows
        ):
            issues.append(f"{level}: Kanji missing meaning or source level")
        if any(
            x.get("sourceLevel") not in LEVELS or
            x.get("review") != (x.get("sourceLevel") != level) or
            not str(x.get("reading", "")).strip() or
            not isinstance(x.get("meanings"), list) or
            not any(str(m).strip() for m in x["meanings"])
            for x in words
        ):
            issues.append(f"{level}: Vocabulary missing reading, meaning, or honest review label")
        kanji_core = sum(x.get("sourceLevel") == level for x in rows)
        vocab_core = sum(x.get("sourceLevel") == level for x in words)
        if (kanji.get("total") != len(rows) or kanji.get("coreCount") != kanji_core
                or vocab.get("count") != len(words) or vocab.get("nativeCount") != vocab_core
                or vocab.get("reviewCount") != len(words) - vocab_core):
            issues.append(f"{level}: book count metadata mismatch")
        titles = [str(x.get("title", "")).strip() for x in grammar]
        unique_titles = len({title.casefold() for title in titles if title})
        if not all(titles):
            issues.append(f"{level}: grammar title is empty")
        if unique_titles < len(grammar):
            notes.append(f"{level}: {len(grammar) - unique_titles} repeated imported grammar titles, not counted twice")
        if len(rows) < 1000 or len(words) < 1000:
            issues.append(f"{level}: expanded Japanese Kanji/Vocabulary below 1000")
        if unique_titles < 1000:
            notes.append(f"{level}: {unique_titles} unique imported grammar titles, below the requested 1000 goal")
        output["japanese"][level] = {
            "kanji": {"total": len(rows), "core": kanji_core,
                      "otherLevelReview": len(rows) - kanji_core},
            "vocabulary": {"total": len(words), "core": vocab_core,
                           "otherLevelReview": len(words) - vocab_core},
            "grammar": {"imported": len(grammar), "uniqueTitles": unique_titles},
            "goals": {"expandedKanji1000": len(rows) >= 1000,
                      "expandedVocabulary1000": len(words) >= 1000,
                      "uniqueGrammar1000": unique_titles >= 1000},
        }

    folder = root / "korean" / "lexicon" / "data"
    manifest = read_json(folder / "manifest.json")
    index = read_json(folder / "index.json")
    seen, total = set(), 0
    files = manifest.get("files", [])
    for spec in files:
        name = spec.get("file", "")
        if not name.startswith("pack-common-") or not name.endswith(".json") or "/" in name or "\\" in name:
            issues.append("Korean manifest: invalid pack path")
            continue
        pack = read_json(folder / name)
        entries = pack.get("words", [])
        if len(entries) != spec.get("count"):
            issues.append(f"Korean {name}: pack count metadata mismatch")
        for row in entries:
            if (not isinstance(row, dict) or
                    not isinstance(row.get("ko"), str) or not row["ko"].strip() or
                    not isinstance(row.get("en"), str) or not row["en"].strip()):
                issues.append(f"Korean {name}: missing headword or meaning")
                continue
            if row["ko"] in seen:
                issues.append(f"Korean {name}: duplicate headword {row['ko']}")
            seen.add(row["ko"])
        total += len(entries)
    if total != manifest.get("total") or total != index.get("total"):
        issues.append("Korean verified total does not match manifest/index")
    output["korean"] = {
        "headwords": total, "uniqueHeadwords": len(seen), "packs": len(files),
        "source": manifest.get("source"), "license": manifest.get("license"),
    }
    return output


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path, nargs="?", default=Path("."))
    parser.add_argument("--output", type=Path, help="JSON output file to publish alongside the site")
    opts = parser.parse_args(argv)
    try:
        report = audit(opts.root)
    except (OSError, ValueError, TypeError, KeyError, json.JSONDecodeError) as error:
        print(f"FAIL data audit: {error}", file=sys.stderr)
        return 1
    if opts.output:
        opts.output.parent.mkdir(parents=True, exist_ok=True)
        opts.output.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for level, row in report["japanese"].items():
        print(f"{level}: {row['kanji']['total']} Kanji ({row['kanji']['core']} core), "
              f"{row['vocabulary']['total']} Vocabulary ({row['vocabulary']['core']} core), "
              f"{row['grammar']['uniqueTitles']} unique imported Grammar")
    print(f"Korean: {report['korean']['headwords']} source-backed headwords")
    print(f"{len(report['warnings'])} goal/transparency notes, {len(report['errors'])} structural errors")
    for issue in report["errors"]:
        print("ERROR: " + issue, file=sys.stderr)
    return 1 if report["errors"] else 0


if __name__ == "__main__":
    raise SystemExit(main())
