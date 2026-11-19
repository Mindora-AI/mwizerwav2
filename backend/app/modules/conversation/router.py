"""Conversation module: check-in replies via replaceable AI responder (/api/v1/conversation)."""

from __future__ import annotations

from typing import Literal

from fastapi import APIRouter, Request, status
from pydantic import BaseModel, Field

from app.shared.interfaces.conversation import (
    ConversationResponder,
    PlaceholderConversationResponder,
)

router = APIRouter(prefix="/conversation", tags=["Conversation"])

SupportedLang = Literal["rw", "en", "fr"]


class ConversationMessageRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    language: SupportedLang = "en"
    session_id: str = Field(default="local-session", max_length=80)


def _responder_from_request(request: Request) -> ConversationResponder:
    responder = getattr(request.app.state, "conversation_responder", None)
    if responder is not None:
        return responder
    return PlaceholderConversationResponder()


@router.post("/messages", status_code=status.HTTP_200_OK)
async def send_conversation_message(
    payload: ConversationMessageRequest,
    request: Request,
) -> dict[str, object]:
    """
    Supportive companion reply. Uses ai_engine AfriqueQwen when AI_ENGINE_ENABLED
    is true; otherwise the placeholder responder. Private journal text is not
    persisted by this endpoint.
    """
    responder = _responder_from_request(request)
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
