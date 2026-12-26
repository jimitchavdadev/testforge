import os
from contextlib import asynccontextmanager
from typing import Literal
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import desc, or_, text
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
_cors_raw = os.getenv("CORS_ORIGINS", "http://127.0.0.1:13807,http://localhost:13807")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in _cors_raw.split(",") if o.strip()],
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type"],
)


class ResultIngest(BaseModel):
    test_name: str = Field(..., min_length=2, max_length=160)
    owner_team: str = Field(default="Platform", min_length=2, max_length=80)
    status: Literal["PASS", "FAIL"] = "PASS"
    error_message: str = Field(default="", max_length=240)
    duration_ms: float = Field(default=120.0, ge=0, le=3_600_000)
    coverage_pct: float = Field(default=86.0, ge=0, le=100)

    @field_validator("status", mode="before")
    @classmethod
    def normalize_status(cls, v: object) -> object:
        return v.upper() if isinstance(v, str) else v

    @field_validator("test_name", "owner_team", mode="before")
    @classmethod
    def strip_text(cls, v: object) -> object:
        return v.strip() if isinstance(v, str) else v


@app.get("/api/health")
def health(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"status": "ok", "service": "testforge-api", "database": "connected", "executions": db.query(TestExecution).count()}


@app.get("/api/quality/overview")
def overview(search: str = "", status: str = "", db: Session = Depends(get_db)):
    q = db.query(TestExecution)
    if search.strip():
        pat = f"%{search.strip()}%"
        q = q.filter(or_(TestExecution.test_name.ilike(pat), TestExecution.owner_team.ilike(pat)))
    st = status.strip().upper()
    if st in ("PASS", "FAIL"):
        q = q.filter(TestExecution.status == st)
    rows = q.order_by(desc(TestExecution.id)).limit(80).all()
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
        "recent_runs": serialized[:20],
    }


@app.post("/api/quality/results", status_code=201)
def ingest_result(payload: ResultIngest, db: Session = Depends(get_db)):
    rec = TestExecution(
        test_name=payload.test_name,
        owner_team=payload.owner_team,
        status=payload.status,
        error_message=payload.error_message.strip(),
        duration_ms=payload.duration_ms,
        coverage_pct=payload.coverage_pct,
    )
    db.add(rec)
    db.commit()
    db.refresh(rec)
    return {"id": rec.id, "status": rec.status, "duration_ms": rec.duration_ms, "coverage_pct": rec.coverage_pct}


@app.delete("/api/quality/results/{result_id}")
def delete_result(result_id: int, db: Session = Depends(get_db)):
    rec = db.query(TestExecution).filter(TestExecution.id == result_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Execution record not found")
    db.delete(rec)
    db.commit()
    return {"deleted": result_id}
