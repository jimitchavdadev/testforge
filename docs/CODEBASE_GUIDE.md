# Codebase Guide — TestForge: Software Quality Intelligence (D07)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. Directory & File Inventory
Total tracked source/config files (excluding `node_modules`, `.next`, `.git`, build caches): **24**

```text
.env
.env.example
.gitignore
CHANGELOG.md
PROJECT_STATUS.md
README.md
TESTING.md
docker-compose.host.yml
docker-compose.yml
backend/requirements.txt
backend/app/__init__.py
backend/app/db.py
backend/app/main.py
backend/app/quality.py
backend/tests/test_testforge.py
frontend/next-env.d.ts
frontend/next.config.ts
frontend/package-lock.json
frontend/package.json
frontend/playwright.config.ts
frontend/tsconfig.json
frontend/e2e/testforge.spec.ts
frontend/src/app/layout.tsx
frontend/src/app/page.tsx
```

## 2. Entry Points & Key Files
- **Frontend entry/pages:**
- `frontend/src/app/page.tsx`
- **Test suites:**
- `backend/tests/test_testforge.py`
- `frontend/e2e/testforge.spec.ts`

## 3. Dependency Management
- **Backend packages:** celery, fastapi, httpx, pandas, psycopg[binary], pydantic, pytest, redis, scikit-learn, sqlalchemy, uvicorn[standard]
- **Frontend packages:** @playwright/test, @types/node, @types/react, @types/react-dom, next, react, react-dom, typescript
