import os
from datetime import datetime, timezone
from sqlalchemy import Column, DateTime, Float, Integer, String, create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+psycopg://testforge:testforge_dev_password@127.0.0.1:16207/testforge",
)

engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class TestExecution(Base):
    __tablename__ = "test_executions"

    id = Column(Integer, primary_key=True, index=True)
    test_name = Column(String(160), nullable=False, index=True)
    owner_team = Column(String(80), nullable=False)
    status = Column(String(24), nullable=False)  # PASS | FAIL
    error_message = Column(String(240), nullable=False, default="")
    duration_ms = Column(Float, nullable=False, default=120.0)
    coverage_pct = Column(Float, nullable=False, default=85.0)
    executed_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))


def init_db() -> None:
    Base.metadata.create_all(bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
