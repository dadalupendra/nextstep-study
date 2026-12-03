#!/usr/bin/env python3
"""Test genuine Python-generated NextStep practice data without a web server."""
import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

file = Path(__file__).with_name("build-python-practice.py")
spec = importlib.util.spec_from_file_location("nextstep_python_practice", file)
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)


class PythonPracticeTests(unittest.TestCase):
    def test_actual_source_packs(self):
        root = file.parent.parent
        for level in mod.LEVELS:
            for kind in mod.KINDS:
                result = mod.build_one(root, level, kind)
                self.assertEqual(result["count"], mod.COUNT)
                self.assertEqual(len(result["questions"]), mod.COUNT)
                self.assertEqual(len({q["term"] for q in result["questions"]}), mod.COUNT)
                for question in result["questions"]:
                    self.assertEqual(len(question["options"]), 4)
                    self.assertEqual(len(set(question["options"])), 4)
                    self.assertIn(question["sourceLevel"], mod.LEVELS)
                    self.assertEqual(question["crossLevelReview"],
                                     question["sourceLevel"] != level)
                    self.assertIn(question["correctIndex"], range(4))
                    self.assertTrue(question["options"][question["correctIndex"]])

    def test_writes_real_json(self):
        root = file.parent.parent
        with tempfile.TemporaryDirectory() as path:
            output = Path(path)
            summary = mod.publish(root, output)
            self.assertEqual(len(summary), 10)
            self.assertEqual(sum(summary.values()), 800)
            index = json.loads((output / "index.json").read_text(encoding="utf8"))
            self.assertEqual(index["total"], 800)

    def test_reject_unknown_level(self):
        with self.assertRaises(ValueError):
            mod.build_one(file.parent.parent, "N6", "kanji")


if __name__ == "__main__":
    unittest.main()
