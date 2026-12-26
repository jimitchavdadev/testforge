# TestForge — Defect Register

| ID | Priority | Feature | Description | Root Cause | Remediation Applied | Verification | Status |
|---|---|---|---|---|---|---|---|
| TF-001 | P1 | Test Runner | `pytest` failed with `No module named 'app'` | Missing `pytest.ini` (`pythonpath = .`) | Added `backend/pytest.ini` | `pytest -v` (`3/3` passed) | Closed |
| TF-002 | P1 | Validation & Clustering | `status` unvalidated, `coverage_pct` unbounded, stop-word crash in `TfidfVectorizer` | Missing `Literal`/bounds and `try/except ValueError` | Hardened `ResultIngest` & `quality.py` | `test_testforge.py`, Playwright | Closed |
| TF-003 | P1 | Missing UI | `recent_runs` never displayed; no delete/filter/error UI | Incomplete `page.tsx` | Added `RunsTable.tsx`, delete, search/filter, error alerts | `testforge.spec.ts` | Closed |
| TF-004 | P2 | Security & CORS | `allow_origins=["*"]` with `allow_credentials=True` | Hardcoded permissive CORS | Env-driven `CORS_ORIGINS` with `allow_credentials=False` | Code review | Closed |
| TF-005 | P2 | Responsive CSS | Mobile `375px` viewport overflowed horizontally | Fixed multi-column inline grids | Added `globals.css` with `min-width: 0` & media query | Playwright viewport check | Closed |
