#!/usr/bin/env python3
"""Regression: source audit must count actual data, not invented JLPT targets."""
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest

script = Path(__file__).with_name("audit-study-data.py")
spec = importlib.util.spec_from_file_location("nextstep_source_audit", script)
tool = importlib.util.module_from_spec(spec)
spec.loader.exec_module(tool)


class StudyContentAuditTests(unittest.TestCase):
    def test_real_repository_sources(self):
        repo = script.parent.parent
        report = tool.audit(repo)
        self.assertFalse(report["errors"], report["errors"])
        self.assertEqual(set(report["japanese"]), set(tool.LEVELS))
        for value in report["japanese"].values():
            self.assertGreaterEqual(value["kanji"]["total"], 1000)
            self.assertGreaterEqual(value["vocabulary"]["total"], 1000)
            self.assertEqual(value["kanji"]["total"], value["kanji"]["core"] + value["kanji"]["otherLevelReview"])
            self.assertEqual(value["vocabulary"]["total"], value["vocabulary"]["core"] + value["vocabulary"]["otherLevelReview"])
        self.assertEqual(report["korean"]["headwords"], report["korean"]["uniqueHeadwords"])
        self.assertGreaterEqual(report["korean"]["headwords"], 20000)

    def test_missing_source_causes_failure(self):
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory) / "study-data-report.json"
            self.assertEqual(tool.main([directory, "--output", str(output)]), 1)
            self.assertFalse(output.exists())


if __name__ == "__main__":
    unittest.main()
