# Development and Setup — TestForge: Software Quality Intelligence (D07)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. Environment Variables (`.env.example`)
- `POSTGRES_USER`
- `POSTGRES_PASSWORD`
- `POSTGRES_DB`
- `DATABASE_URL`
- `REDIS_URL`
- `API_PORT`
- `WEB_PORT`

## 2. Setup Instructions (from `README.md`)
# TestForge — Software Quality Intelligence

TestForge (`D07`) ingests CI test execution history, detects flaky tests via Pandas flip-rate aggregation, clusters failure messages using TF-IDF + KMeans, tracks coverage trends, and computes release-readiness gates.

## Quick Start

1. Start PostgreSQL and Redis:
   ```bash
   cp .env.example .env
   docker compose -f docker-compose.yml -f docker-compose.host.yml up -d
   ```
2. Run FastAPI backend (`http://127.0.0.1:14807`):
   ```bash
   python3 -m venv /tmp/testforge-venv
   /tmp/testforge-venv/bin/pip install -r backend/requirements.txt
   set -a && source .env && set +a
   /tmp/testforge-venv/bin/uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 14807
   ```
3. Build & run Next.js frontend (`http://127.0.0.1:13807`):
   ```bash
   cd frontend && npm install && npm run build && npm start
   ```

