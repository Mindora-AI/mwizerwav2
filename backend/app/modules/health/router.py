"""Health module: Liveness and Readiness endpoints (/api/v1/health)."""

from __future__ import annotations

from fastapi import APIRouter, Depends, Response, status

from app.core.database import DatabaseManager, db_manager
from app.core.logging import metrics_registry

router = APIRouter(prefix="/health", tags=["Health"])


def get_db() -> DatabaseManager:
    return db_manager


@router.get("/live", status_code=status.HTTP_200_OK)
async def liveness_check() -> dict[str, str]:
    """Liveness check confirming the ASGI process is responsive."""
    return {"status": "alive", "service": "mwizerwa-backend"}


@router.get("/ready", status_code=status.HTTP_200_OK)
async def readiness_check(
    response: Response,
    db: DatabaseManager = Depends(get_db),
) -> dict[str, object]:
    """Readiness check verifying relational database connectivity and telemetry status."""
    db_healthy = False
    try:
        db_healthy = db.ping()
    except Exception:
        db_healthy = False

    if not db_healthy:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
        return {
            "status": "degraded",
            "database": "unreachable",
        }

    return {
        "status": "ready",
        "database": "connected",
        "metrics": metrics_registry.snapshot(),
    }
