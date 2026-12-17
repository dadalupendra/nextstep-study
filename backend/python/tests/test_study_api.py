"""Real-source API smoke tests. No paid AI API or external network required."""
import unittest
from fastapi.testclient import TestClient
from backend.python.main import app

client = TestClient(app)


class PythonStudyApiTests(unittest.TestCase):
    def test_health_catalog(self):
        self.assertEqual(client.get("/api/health").json()["status"], "ok")
        response = client.get("/api/catalog")
        self.assertEqual(response.status_code, 200)
        catalog = response.json()
        self.assertEqual(len(catalog["levels"]), 5)
        self.assertGreaterEqual(catalog["koreanHeadwords"], 20000)
        self.assertGreaterEqual(catalog["levels"][0]["vocabulary"]["total"], 1000)

    def test_japanese_kanji_and_vocabulary(self):
        for term, kind in [("日", "kanji"), ("会う", "vocab")]:
            response = client.get("/api/dictionary", params={"q": term, "level": "N5", "kind": kind})
            self.assertEqual(response.status_code, 200)
            found = response.json()["results"]
            self.assertTrue(found, (term, kind))
            self.assertTrue(any(entry["term"] == term and entry["meaning"] for entry in found))

    def test_korean_search_uses_source(self):
        response = client.get("/api/dictionary", params={"q": "가지", "language": "ko", "limit": 6})
        self.assertEqual(response.status_code, 200)
        found = response.json()["results"]
        self.assertGreater(len(found), 0)
        self.assertTrue(all(entry["language"] == "ko" and entry["meaning"] for entry in found))

    def test_quiz_repeatable_and_derived_from_source(self):
        params = {"level": "N5", "kind": "vocab", "count": 8, "seed": "2026-12-03"}
        a = client.get("/api/quiz", params=params).json()
        b = client.get("/api/quiz", params=params).json()
        self.assertEqual(a, b)
        self.assertEqual(len(a["questions"]), 8)
        for question in a["questions"]:
            self.assertEqual(len(question["options"]), 4)
            self.assertEqual(len(set(question["options"])), 4)
            self.assertGreaterEqual(question["correctIndex"], 0)
            self.assertLess(question["correctIndex"], 4)
            self.assertTrue(question["term"])
            self.assertTrue(question["options"][question["correctIndex"]])

    def test_input_bounds(self):
        self.assertEqual(client.get("/api/dictionary", params={"q": ""}).status_code, 422)
        self.assertEqual(client.get("/api/quiz", params={"count": 100}).status_code, 422)
        self.assertEqual(client.get("/api/quiz", params={"level": "N6"}).status_code, 422)


if __name__ == "__main__":
    unittest.main()
