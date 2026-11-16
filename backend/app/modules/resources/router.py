"""Resources module: Public offline-syncable mental health resources (/api/v1/resources)."""

from __future__ import annotations

from typing import Literal

from fastapi import APIRouter, Depends, Header, Query, Response, status

from app.core.database import DatabaseManager, db_manager
from app.core.security import compute_etag
from app.modules.health.router import get_db

router = APIRouter(prefix="/resources", tags=["Resources"])

ResourceCategory = Literal["breathing", "grounding", "quote", "education", "emergency"]


@router.get("", status_code=status.HTTP_200_OK, response_model=None)
async def list_resources(
    response: Response,
    category: ResourceCategory | None = Query(default=None),
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    if_none_match: str | None = Header(default=None, alias="If-None-Match"),
    db: DatabaseManager = Depends(get_db),
) -> Response | dict[str, object]:
    items, total, content_version, last_updated_at = db.list_resources(
        category=category,
        limit=limit,
        offset=offset,
    )
    etag = compute_etag(
        namespace="resources",
        content_version=content_version,
        record_count=total,
        extra=f"{category or 'all'}:{limit}:{offset}",
    )
    if if_none_match and if_none_match.strip() == etag:
        return Response(status_code=status.HTTP_304_NOT_MODIFIED, headers={"ETag": etag})

    response.headers["ETag"] = etag
    response.headers["Cache-Control"] = "public, max-age=300"
    return {
        "data": items,
        "meta": {
            "total": total,
            "limit": limit,
            "offset": offset,
            "content_version": content_version,
            "last_updated_at": last_updated_at,
        },
    }


@router.get("/{resource_id}", status_code=status.HTTP_200_OK, response_model=None)
async def get_resource(
    resource_id: str,
    response: Response,
    if_none_match: str | None = Header(default=None, alias="If-None-Match"),
    db: DatabaseManager = Depends(get_db),
) -> Response | dict[str, object]:
    resource = db.get_resource(resource_id)
    etag = compute_etag(
        namespace=f"resource-{resource['id']}",
        content_version=resource["content_version"],
        record_count=1,
    )
    if if_none_match and if_none_match.strip() == etag:
        return Response(status_code=status.HTTP_304_NOT_MODIFIED, headers={"ETag": etag})

    response.headers["ETag"] = etag
    return {"data": resource}
