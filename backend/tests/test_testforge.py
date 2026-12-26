from fastapi.testclient import TestClient
from app.main import app
from app.quality import compute_flakiness_and_readiness


def test_flakiness_detection_and_clustering():
    records = [
        {"test_name": "t1", "owner_team": "Core", "status": "PASS", "error_message": "", "coverage_pct": 90.0},
        {"test_name": "t1", "owner_team": "Core", "status": "FAIL", "error_message": "Timeout waiting for DB", "coverage_pct": 90.0},
        {"test_name": "t2", "owner_team": "Core", "status": "PASS", "error_message": "", "coverage_pct": 92.0},
    ]
    res = compute_flakiness_and_readiness(records)
    assert len(res["flaky_tests"]) == 1
    assert res["flaky_tests"][0]["test_name"] == "t1"
    assert len(res["failure_clusters"]) == 1


def test_stopword_only_error_clustering_does_not_crash():
    records = [
        {"test_name": "t1", "owner_team": "Core", "status": "FAIL", "error_message": "is the", "coverage_pct": 80.0},
        {"test_name": "t2", "owner_team": "Core", "status": "FAIL", "error_message": "at in", "coverage_pct": 80.0},
    ]
    res = compute_flakiness_and_readiness(records)
    assert len(res["failure_clusters"]) == 1


def test_testforge_api_ingest_validation_filter_and_delete():
    with TestClient(app) as client:
        h = client.get("/api/health")
        assert h.status_code == 200
        assert h.json()["database"] == "connected"

        bad = client.post("/api/quality/results", json={"test_name": "u1", "status": "UNKNOWN", "coverage_pct": 120})
        assert bad.status_code == 422

        res = client.post(
            "/api/quality/results",
            json={"test_name": "unit/tax.spec.ts", "owner_team": "Billing", "status": "PASS", "duration_ms": 55, "coverage_pct": 91.5},
        )
        assert res.status_code == 201
        rid = res.json()["id"]

        ov = client.get("/api/quality/overview?search=unit/tax.spec.ts").json()
        assert any(r["id"] == rid for r in ov["recent_runs"])

        assert client.delete(f"/api/quality/results/{rid}").status_code == 200
        assert client.delete(f"/api/quality/results/{rid}").status_code == 404
