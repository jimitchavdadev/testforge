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


def test_testforge_api_ingest_and_overview():
    with TestClient(app) as client:
        assert client.get("/api/health").status_code == 200
        res = client.post(
            "/api/quality/results",
            json={"test_name": "unit/tax.spec.ts", "owner_team": "Billing", "status": "PASS", "coverage_pct": 91.5},
        )
        assert res.status_code == 200
        ov = client.get("/api/quality/overview").json()
        assert ov["metrics"]["total_runs"] >= 5
