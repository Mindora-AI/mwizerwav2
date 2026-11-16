"""Therapists module: Verified mental health professionals in Rwanda (/api/v1/therapists)."""

from __future__ import annotations

from typing import Literal

from fastapi import APIRouter, Depends, Header, Query, Response, status

from app.core.database import DatabaseManager, db_manager
from app.core.security import compute_etag
from app.modules.health.router import get_db

router = APIRouter(prefix="/therapists", tags=["Therapists"])

SupportedLang = Literal["rw", "en", "fr"]


@router.get("", status_code=status.HTTP_200_OK, response_model=None)
async def list_therapists(
    response: Response,
    district: str | None = Query(default=None, max_length=80),
    language: SupportedLang | None = Query(default=None),
    verified_only: bool = Query(default=True),
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    if_none_match: str | None = Header(default=None, alias="If-None-Match"),
    db: DatabaseManager = Depends(get_db),
) -> Response | dict[str, object]:
    items, total, content_version, last_updated_at = db.list_therapists(
        district=district,
        language=language,
        verified_only=verified_only,
        limit=limit,
        offset=offset,
    )
    etag = compute_etag(
        namespace="therapists",
        content_version=content_version,
        record_count=total,
        extra=f"{district or 'all'}:{language or 'all'}:{verified_only}:{limit}:{offset}",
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
            "verification_policy": "All directory contacts are verified prior to publication; users initiate contact directly.",
        },
    }


@router.get("/{therapist_id}", status_code=status.HTTP_200_OK, response_model=None)
async def get_therapist(
    therapist_id: str,
    response: Response,
    if_none_match: str | None = Header(default=None, alias="If-None-Match"),
    db: DatabaseManager = Depends(get_db),
) -> Response | dict[str, object]:
    therapist = db.get_therapist(therapist_id)
    etag = compute_etag(
        namespace=f"therapist-{therapist['id']}",
        content_version=therapist["content_version"],
        record_count=1,
    )
    if if_none_match and if_none_match.strip() == etag:
        return Response(status_code=status.HTTP_304_NOT_MODIFIED, headers={"ETag": etag})

    response.headers["ETag"] = etag
    return {"data": therapist}
