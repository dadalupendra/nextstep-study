#!/usr/bin/env python3
"""Validate Hanabira's imported source JSON without altering source content."""
from pathlib import Path
import json
import sys

root = Path(sys.argv[1] if len(sys.argv) > 1 else "public-site")
expected = {"N5": 136, "N4": 124, "N3": 132, "N2": 191, "N1": 245}
total = 0
for level, count in expected.items():
    path = root / "mobile-app" / "data" / f"hanabira-grammar-{level}.json"
    assert path.is_file(), f"Missing Hanabira file: {path}"
    rows = json.loads(path.read_text(encoding="utf-8"))
    assert isinstance(rows, list) and len(rows) == count, (
        f"{level}: expected {count} grammar points, found {len(rows)}"
    )
    for index, row in enumerate(rows, start=1):
        assert isinstance(row, dict), (level, index, "record")
        assert isinstance(row.get("title"), str) and row["title"].strip(), (level, index, "title")
        assert isinstance(row.get("short_explanation"), str) and row["short_explanation"].strip(), (level, index, "meaning")
        assert isinstance(row.get("formation"), str), (level, index, "formation")
        assert isinstance(row.get("examples"), list), (level, index, "examples")
        assert all(isinstance(ex, dict) and ex.get("jp") and ex.get("en") for ex in row["examples"]), (
            level, index, "example language pair"
        )
    total += len(rows)
    print(f"PASS Hanabira {level}: {count} grammar points")
assert total == 828
print("PASS Hanabira 828 points, Japanese sample sentences and English translations")
