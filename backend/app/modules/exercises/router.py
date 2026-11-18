"""Exercise catalog and recommendation placeholders (/api/v1/exercises)."""

from __future__ import annotations

from typing import Literal

from fastapi import APIRouter, Query, status

from app.shared.interfaces.conversation import match_wellness_exercise

router = APIRouter(prefix="/exercises", tags=["Exercises"])

SupportedLang = Literal["rw", "en", "fr"]

EXERCISE_CATALOG = [
    {
        "id": "breathing",
        "section": "breathing",
        "title": {"rw": "Guhumeka 4-4-6", "en": "4-4-6 Breathing", "fr": "Respiration 4-4-6"},
    },
    {
        "id": "grounding",
        "section": "grounding",
        "title": {"rw": "Umwitozo 5-4-3-2-1", "en": "5-4-3-2-1 Grounding", "fr": "Ancrage 5-4-3-2-1"},
    },
    {
        "id": "quotes",
        "section": "phrases",
        "title": {"rw": "Inigisho", "en": "Gentle quotes", "fr": "Paroles douces"},
    },
]


@router.get("", status_code=status.HTTP_200_OK)
async def list_exercises() -> dict[str, object]:
    return {
        "data": EXERCISE_CATALOG,
        "meta": {"total": len(EXERCISE_CATALOG), "source": "offline_catalog"},
    }


@router.get("/recommendations", status_code=status.HTTP_200_OK)
async def recommend_exercise(
    text: str = Query(default="", max_length=4000),
    language: SupportedLang = Query(default="en"),
) -> dict[str, object]:
    recommended = match_wellness_exercise(text)
    return {
        "data": {
            "recommended_exercise": recommended,
            "catalog": [item["id"] for item in EXERCISE_CATALOG],
            "language": language,
            "is_placeholder": True,
        }
    }
