# TestForge — Feature Verification Matrix

| Feature | Requirement | UI | Backend | Database | Tests | Verification | Result | Evidence |
|---|---|---|---|---|---|---|---|---|
| Health Check | Verify API & PostgreSQL connectivity | N/A | `GET /api/health` | `SELECT 1` + count | `test_testforge.py` | Live HTTP + pytest | Pass | `{"status":"ok","database":"connected"}` |
| Flakiness & KMeans Clustering | Compute flip rate, TF-IDF+KMeans clusters, readiness | `page.tsx` | `compute_flakiness_and_readiness` | `test_executions` | `test_testforge.py`, `testforge.spec.ts` | Pytest + Playwright | Pass | `READY` / `HOLD`, clusters rendered |
| Ingest CI Result | Validate status/duration/coverage & persist | `page.tsx` | `POST /api/quality/results` | `TestExecution` insert | `test_testforge.py`, `testforge.spec.ts` | Pytest + Playwright + reload | Pass | `422` on invalid; valid persisted |
| Search & Filter Runs | Filter executions by test name, team, status | `page.tsx`, `RunsTable.tsx` | `GET /api/quality/overview?search=&status=` | SQLAlchemy `ilike` filter | `test_testforge.py`, `testforge.spec.ts` | Pytest + Playwright | Pass | Filtered `FAIL` row verified |
| Delete CI Run | Delete execution record and return `404` if missing | `RunsTable.tsx` | `DELETE /api/quality/results/{id}` | `db.delete` | `test_testforge.py`, `testforge.spec.ts` | Pytest + Playwright + reload | Pass | Removed from DOM & DB |
