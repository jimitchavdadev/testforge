from contextlib import asynccontextmanager
from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy import desc
from sqlalchemy.orm import Session

from .db import SessionLocal, TestExecution, get_db, init_db
from .quality import compute_flakiness_and_readiness


def _seed_if_empty(db: Session) -> None:
    if db.query(TestExecution).count() > 0:
        return
    db.add_all(
        [
            TestExecution(test_name="e2e/checkout.spec.ts", owner_team="Payments", status="PASS", error_message="", duration_ms=420, coverage_pct=88.0),
            TestExecution(test_name="e2e/checkout.spec.ts", owner_team="Payments", status="FAIL", error_message="Timeout waiting for Stripe webhook 200", duration_ms=3000, coverage_pct=88.0),
            TestExecution(test_name="e2e/checkout.spec.ts", owner_team="Payments", status="PASS", error_message="", duration_ms=450, coverage_pct=88.5),
            TestExecution(test_name="unit/ledger.spec.ts", owner_team="CoreFinance", status="PASS", error_message="", duration_ms=42, coverage_pct=94.0),
            TestExecution(test_name="integration/auth.spec.ts", owner_team="Identity", status="FAIL", error_message="Redis connection timeout during session revoke", duration_ms=1500, coverage_pct=81.0),
        ]
    )
    db.commit()


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    db = SessionLocal()
    try:
        _seed_if_empty(db)
    finally:
        db.close()
    yield


app = FastAPI(title="TestForge API", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ResultIngest(BaseModel):
    test_name: str = Field(..., min_length=2)
    owner_team: str = Field(default="Platform")
    status: str = Field(default="PASS")
    error_message: str = Field(default="")
    coverage_pct: float = Field(default=86.0)


@app.get("/api/health")
def health(db: Session = Depends(get_db)):
    return {"status": "ok", "service": "testforge-api", "executions": db.query(TestExecution).count()}


@app.get("/api/quality/overview")
def overview(db: Session = Depends(get_db)):
    rows = db.query(TestExecution).order_by(desc(TestExecution.id)).limit(80).all()
    serialized = [
        {
            "id": r.id,
            "test_name": r.test_name,
            "owner_team": r.owner_team,
            "status": r.status,
            "error_message": r.error_message,
            "duration_ms": r.duration_ms,
            "coverage_pct": r.coverage_pct,
        }
        for r in rows
    ]
    analytics = compute_flakiness_and_readiness(serialized)
    return {
        "metrics": {
            "total_runs": len(serialized),
            "flaky_count": len(analytics["flaky_tests"]),
            "avg_coverage": analytics["avg_coverage"],
            "release_readiness": analytics["release_readiness"],
        },
        **analytics,
        "recent_runs": serialized[:15],
    }


@app.post("/api/quality/results")
def ingest_result(payload: ResultIngest, db: Session = Depends(get_db)):
    rec = TestExecution(
        test_name=payload.test_name,
        owner_team=payload.owner_team,
        status=payload.status.upper(),
        error_message=payload.error_message,
        coverage_pct=payload.coverage_pct,
    )
    db.add(rec)
    db.commit()
    db.refresh(rec)
    return {"id": rec.id, "status": rec.status}
