"""Journal acknowledgement API. Private entries stay on-device by default."""

from __future__ import annotations

from typing import Literal

from fastapi import APIRouter, status
from pydantic import BaseModel, Field

from app.shared.interfaces.sentiment import DeterministicMockSentimentAnalyzer

router = APIRouter(prefix="/journal", tags=["Journal"])
sentiment_analyzer = DeterministicMockSentimentAnalyzer()

SupportedLang = Literal["rw", "en", "fr"]
EntryType = Literal["text", "voice"]


class JournalAckRequest(BaseModel):
    client_entry_id: str = Field(min_length=4, max_length=80)
    language: SupportedLang = "en"
    entry_type: EntryType = "text"
    persist_locally: bool = True
    content: str | None = Field(default=None, max_length=8000)


@router.post("/entries", status_code=status.HTTP_202_ACCEPTED)
async def acknowledge_journal_entry(payload: JournalAckRequest) -> dict[str, object]:
    """
    Does not store journal plaintext. Optional `content` is analyzed in-memory
    for a sentiment placeholder, then discarded. The mobile vault remains source of truth.
    """
    sentiment_label = "neutral"
    sentiment_status = "not_requested"
    if payload.content:
        result = await sentiment_analyzer.analyze(payload.content, payload.language)
        sentiment_label = result.sentiment
        sentiment_status = result.status

    return {
        "data": {
            "accepted": True,
            "storage": "client_local_primary",
            "persist_locally": True,
            "client_entry_id": payload.client_entry_id,
            "entry_type": payload.entry_type,
            "sentiment_placeholder": {
                "label": sentiment_label,
                "status": sentiment_status,
                "model_version": "mock-deterministic-v1",
            },
        }
    }
