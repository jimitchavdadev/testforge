# TestForge — End-to-End Test Report

- **Backend:** FastAPI + Pandas + scikit-learn (`127.0.0.1:14807`) + PostgreSQL 16 (`127.0.0.1:16207`)
- **Frontend:** Next.js 15 (`127.0.0.1:13807`)
- **Playwright (`frontend/e2e/testforge.spec.ts`):** `2 passed (2.6s)`
  1. Full CI quality lifecycle: flakiness & KMeans clusters -> ingest `FAIL` run -> reload persistence -> search & filter -> delete -> reload -> responsive (`1280x800`, `768x1024`, `375x812`) with zero overflow/errors.
  2. Validation alert on `coverage_pct > 100`.
- **Screenshots:** `docs/assets/screenshots/{dashboard,tablet-dashboard,mobile-dashboard}.png`.
