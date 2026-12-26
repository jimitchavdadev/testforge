# TestForge — Software Quality Intelligence

![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=flat-square&logo=fastapi)
![scikit-learn](https://img.shields.io/badge/scikit--learn-1.6-F7931E?style=flat-square&logo=scikitlearn)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql)
![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=nextdotjs)

TestForge (`D07`) is a full-stack CI quality intelligence platform that ingests test execution history into PostgreSQL, detects flaky tests via Pandas flip-rate aggregation, clusters failure messages with TF-IDF + KMeans, and computes release-readiness gates (`READY` / `HOLD`).

## Table of Contents
- [Implemented Features](#implemented-features)
- [Application Screenshots](#application-screenshots)
- [System Architecture](#system-architecture)
- [Database & API Overview](#database--api-overview)
- [Local Setup & Running](#local-setup--running)
- [Testing & Verification Results](#testing--verification-results)
- [Known Limitations & Roadmap](#known-limitations--roadmap)
- [Documentation Index](#documentation-index)

## Implemented Features
- **Flaky-Test Detection:** Computes per-test flip rates (`fails / runs`) across `(test_name, owner_team)`.
- **KMeans Failure Clustering:** Vectorizes failure messages with `TfidfVectorizer` and groups recurring errors using `KMeans`.
- **Release-Readiness Gate:** Flags `HOLD` when flaky test count `> 1` or average coverage `< 75.0%`.
- **CI Execution Explorer:** Search by test/team, filter by `PASS`/`FAIL`, ingest runs, and delete records.

## Application Screenshots

| Screenshot | What It Demonstrates | Verification |
|---|---|---|
| `docs/assets/screenshots/dashboard.png` | Quality KPIs, flaky tests, KMeans clusters, ingest form, and recent runs | `testforge.spec.ts` |
| `docs/assets/screenshots/mobile-dashboard.png` | Responsive mobile (`375x812`) layout with zero horizontal overflow | `testforge.spec.ts` |

![TestForge Desktop Dashboard](docs/assets/screenshots/dashboard.png)

<details>
<summary>Mobile Responsive View</summary>

![TestForge Mobile Dashboard](docs/assets/screenshots/mobile-dashboard.png)

</details>

## System Architecture
```mermaid
flowchart LR
    UI["Next.js 15 UI (:13807)"] -->|HTTP / JSON| API["FastAPI Backend (:14807)"]
    API -->|SQLAlchemy| PG["PostgreSQL 16 (:16207)"]
    API -->|Pandas + KMeans| ML["Flakiness & Clustering Engine"]
```

## Database & API Overview
- **Model:** `TestExecution` (`id`, `test_name`, `owner_team`, `status`, `error_message`, `duration_ms`, `coverage_pct`, `executed_at`).
- **Endpoints:** `GET /api/health`, `GET /api/quality/overview?search=&status=`, `POST /api/quality/results`, `DELETE /api/quality/results/{id}`.

## Local Setup & Running
1. Start PostgreSQL & Redis:
   ```bash
   cp .env.example .env
   docker compose -f docker-compose.yml -f docker-compose.host.yml up -d
   ```
2. Run FastAPI backend (`http://127.0.0.1:14807`):
   ```bash
   python3 -m venv backend/.venv
   backend/.venv/bin/pip install -r backend/requirements.txt
   set -a && source .env && set +a
   backend/.venv/bin/uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 14807
   ```
3. Build & start Next.js frontend (`http://127.0.0.1:13807`):
   ```bash
   cd frontend && npm install && npm run build && npm start
   ```

## Testing & Verification Results
- **Backend Pytest (`cd backend && .venv/bin/pytest -v`):** 3/3 passed against PostgreSQL `16207`.
- **Frontend Build (`cd frontend && npm run build`):** `next build` passed.
- **Playwright Browser E2E (`cd frontend && npx playwright test`):** 2/2 passed (2.6s) against live FastAPI + Next.js.

## Known Limitations & Roadmap
- Redis container is provisioned for async Celery ingestion, while current API ingestion executes synchronously.
- Runs as an unauthenticated local console; CI token auth is planned.

## Documentation Index
- [Audit Report](docs/AUDIT_REPORT.md) · [Feature Matrix](docs/FEATURE_VERIFICATION_MATRIX.md) · [Defect Register](docs/DEFECT_REGISTER.md) · [E2E Report](docs/E2E_TEST_REPORT.md) · [Security Audit](docs/SECURITY_AUDIT.md) · [Code Quality](docs/CODE_QUALITY_REPORT.md) · [Remediation](docs/REMEDIATION_REPORT.md) · [Final Quality Gate](docs/FINAL_QUALITY_REPORT.md)

## License

Copyright 2026 Jimit Chavda. Licensed under the [Apache License, Version 2.0](LICENSE).
