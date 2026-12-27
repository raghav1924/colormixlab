import unittest
from fastapi.testclient import TestClient
from backend.main import app


class TestColorMixLabAPI(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    def test_health_and_list_mixes(self):
        health = self.client.get("/api/health")
        self.assertEqual(health.status_code, 200)
        self.assertEqual(health.json()["status"], "ok")

        res = self.client.get("/api/mixes")
        self.assertEqual(res.status_code, 200)
        self.assertGreaterEqual(len(res.json()), 2)

    def test_create_and_delete_mix(self):
        payload = {
            "id": "custom-test-1",
            "name": "Test Mix",
            "colorA": "#4F46E5",
            "colorB": "#10B981",
            "mixPct": 50,
            "space": "oklch",
            "hoverDeltaL": -0.08,
        }
        created = self.client.post("/api/mixes", json=payload)
        self.assertEqual(created.status_code, 201)
        deleted = self.client.delete("/api/mixes/custom-test-1")
        self.assertEqual(deleted.status_code, 200)


if __name__ == "__main__":
    unittest.main()
