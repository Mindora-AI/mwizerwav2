"""Phrase library module: Curated Kinyarwanda emotional expressions (/api/v1/phrases)."""

from __future__ import annotations

from fastapi import APIRouter, Depends, Header, Query, Response, status

from app.core.database import DatabaseManager
from app.core.security import compute_etag
from app.modules.health.router import get_db

router = APIRouter(prefix="/phrases", tags=["Phrase Library"])


@router.get("", status_code=status.HTTP_200_OK, response_model=None)
async def list_phrases(
    response: Response,
    category: str | None = Query(default=None, max_length=64),
    search: str | None = Query(default=None, max_length=120),
    limit: int = Query(default=100, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    if_none_match: str | None = Header(default=None, alias="If-None-Match"),
    db: DatabaseManager = Depends(get_db),
) -> Response | dict[str, object]:
    items, total, content_version, last_updated_at = db.list_phrases(
        category=category,
        search=search,
        limit=limit,
        offset=offset,
    )
    etag = compute_etag(
        namespace="phrases",
        content_version=content_version,
        record_count=total,
        extra=f"{category or 'all'}:{search or ''}:{limit}:{offset}",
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
            "disclaimer": "Emotional phrase reflections are supportive cultural expressions, not medical assessments.",
        },
    }
