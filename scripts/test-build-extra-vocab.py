#!/usr/bin/env python3
"""Synthetic tests for provenance-safe cross-level extra vocabulary selection."""
from pathlib import Path
import importlib.util
import json
import tempfile

path = Path(__file__).with_name("build-extra-vocab.py")
spec = importlib.util.spec_from_file_location("extra_vocab", path)
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

with tempfile.TemporaryDirectory() as temp:
    root = Path(temp)
    for i, level in enumerate(mod.LEVELS):
        entries = []
        for n in range(760):
            record = {
                "word": "語" + str(i) + "番" + str(n),
                "reading": "ごばん" + str(n),
                "meanings": [f"word {i} / {n}"],
                "level": level,
                "examples": [{"ja": f"語{i}番{n}を勉強します。", "en": "I study this word."}],
            }
            entries.append(record)
        if level == "N2":
            (root / level).mkdir(parents=True)
            (root / level / "data.js").write_text(
                "window.NEXTSTEP_N2_DATA=" + json.dumps({
                    "words": [[r["word"], r["reading"], r["meanings"][0], "", "", r["examples"][0]["ja"], r["examples"][0]["en"]] for r in entries]
                }, ensure_ascii=False) + ";", encoding="utf-8")
        else:
            path = root / level / "data" / "vocab.json"
            path.parent.mkdir(parents=True)
            path.write_text(json.dumps(entries, ensure_ascii=False), encoding="utf-8")
    counts = mod.build(root, root / "mobile-app" / "data")
    assert all(n == 600 for n in counts.values()), counts
    for level in mod.LEVELS:
        pack = json.loads((root / "mobile-app" / "data" / f"extension-{level}.json").read_text())
        assert pack["kind"] == "cross-level-vocabulary-review"
        assert len(pack["words"]) == 600
        assert len({v["word"] for v in pack["words"]}) == 600
        assert all(v["sourceLevel"] != level for v in pack["words"])
    assert mod.compact({"word": "学", "reading": "", "meanings": ["study"]}, "N4") is None
    assert mod.compact({"word": "", "reading": "あ", "meanings": ["a"]}, "N4") is None
    print("PASS all five levels: exactly 600 unique source-backed extras; no fabricated readings or same-level repeats.")
