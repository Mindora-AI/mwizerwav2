"""Configuration module: Public application configuration and Rwanda 114 helpline metadata (/api/v1/configuration)."""

from __future__ import annotations

from fastapi import APIRouter, Depends, Header, Response, status

from app.core.database import DatabaseManager
from app.core.security import compute_etag
from app.modules.health.router import get_db

router = APIRouter(prefix="/configuration", tags=["Configuration"])


@router.get("", status_code=status.HTTP_200_OK, response_model=None)
async def get_configuration(
    response: Response,
    if_none_match: str | None = Header(default=None, alias="If-None-Match"),
    db: DatabaseManager = Depends(get_db),
) -> Response | dict[str, object]:
    config_data = db.get_configuration()
    content_version = int(config_data.get("content_version", 1))
    etag = compute_etag(
        namespace="configuration",
        content_version=content_version,
        record_count=1,
    )
    if if_none_match and if_none_match.strip() == etag:
        return Response(status_code=status.HTTP_304_NOT_MODIFIED, headers={"ETag": etag})

    response.headers["ETag"] = etag
    response.headers["Cache-Control"] = "public, max-age=300"
    return {
        "data": config_data,
        "meta": {
            "content_version": content_version,
            "last_updated_at": config_data.get("last_updated_at"),
        },
    }
