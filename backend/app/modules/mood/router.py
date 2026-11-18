"""Mood trends API. Aggregates belong on-device; this endpoint documents the contract."""

from __future__ import annotations

from typing import Literal

from fastapi import APIRouter, Query, status
from pydantic import BaseModel, Field

router = APIRouter(prefix="/mood", tags=["Mood"])

Period = Literal["daily", "weekly", "monthly"]
Sentiment = Literal["positive", "neutral", "negative"]


class MoodPointIn(BaseModel):
    date: str = Field(min_length=8, max_length=32)
    sentiment: Sentiment
    count: int = Field(default=1, ge=0, le=1000)


class MoodAggregateRequest(BaseModel):
    period: Period = "weekly"
    points: list[MoodPointIn] = Field(default_factory=list, max_length=366)


@router.get("/trends", status_code=status.HTTP_200_OK)
async def get_mood_trends(
    period: Period = Query(default="weekly"),
) -> dict[str, object]:
    return {
        "data": {
            "source": "client_local_primary",
            "period": period,
            "points": [],
            "notice": "Mood trends are computed on-device from encrypted journal entries. This endpoint is a contract placeholder.",
        }
    }


@router.post("/trends", status_code=status.HTTP_200_OK)
async def summarize_mood_trends(payload: MoodAggregateRequest) -> dict[str, object]:
    """Accepts anonymized daily counts only — never journal text."""
    totals = {"positive": 0, "neutral": 0, "negative": 0}
    for point in payload.points:
        totals[point.sentiment] += point.count
    return {
        "data": {
            "source": "client_provided_aggregates",
            "period": payload.period,
            "totals": totals,
            "points": [item.model_dump() for item in payload.points],
            "notice": "No journal plaintext is stored. Replace this summarizer with richer analytics later if needed.",
        }
    }
