#!/usr/bin/env python3
"""Deterministic, offline test of the 2000-word level/review split."""
import importlib.util
import pathlib
file = pathlib.Path(__file__).with_name("build-book-word-bank.py")
spec = importlib.util.spec_from_file_location("word_bank", file)
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)
levels = ("N5", "N4", "N3", "N2", "N1")
data = {}
for i, level in enumerate(levels):
    # Unique, source-shaped fixtures are used only in this unit test.
    data[level] = [
        {"word": "語" + str(i) + "番" + str(n), "reading": "ごばん" + str(n),
         "meanings": ["test value " + str(i) + "/" + str(n)],
         "sourceLevel": level}
        for n in range(750 + i * 75)
    ]
for level in levels:
    p = m.make_pack(level, data)
    assert p["count"] == 2000
    assert p["nativeCount"] == len(data[level])
    assert p["reviewCount"] == 2000 - len(data[level])
    assert len({w["word"] for w in p["words"]}) == 2000
    assert all(w["sourceLevel"] == level for w in p["words"][:p["nativeCount"]])
    assert all(w["sourceLevel"] != level for w in p["words"][p["nativeCount"]:])
try:
    m.make_pack("N5", {"N5":data["N5"]}, 2000)
    raise AssertionError("Must reject invented 2,000 count")
except ValueError:
    pass
print("PASS 5 banks: 2,000 distinct verified-shaped words, native + review provenance; no fake counts")
