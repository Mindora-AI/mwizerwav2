"""Conversation module: placeholder check-in replies (/api/v1/conversation)."""

from __future__ import annotations

from typing import Literal

from fastapi import APIRouter, status
from pydantic import BaseModel, Field

from app.shared.interfaces.conversation import PlaceholderConversationResponder

router = APIRouter(prefix="/conversation", tags=["Conversation"])
responder = PlaceholderConversationResponder()

SupportedLang = Literal["rw", "en", "fr"]


class ConversationMessageRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    language: SupportedLang = "en"
    session_id: str = Field(default="local-session", max_length=80)


@router.post("/messages", status_code=status.HTTP_200_OK)
async def send_conversation_message(payload: ConversationMessageRequest) -> dict[str, object]:
    """
    Placeholder AI reply. Replace `PlaceholderConversationResponder` with the
    production model. Private journal text is not persisted by this endpoint.
    """
    reply = await responder.respond(payload.message, payload.language, payload.session_id)
    return {
        "data": {
            "reply_text": reply.reply_text,
            "recommended_exercise": reply.recommended_exercise,
            "sentiment_placeholder": reply.sentiment_placeholder,
            "is_placeholder": reply.is_placeholder,
            "model_version": reply.model_version,
            "session_id": reply.session_id,
            "non_clinical_notice": "Supportive companion reply only. Not a diagnosis or treatment.",
        }
    }
