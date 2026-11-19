"""
Replaceable conversation responder port and placeholder adapter.

The UI and journal modules depend only on this contract. Swap
PlaceholderConversationResponder for the real AI model without changing routers.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Protocol, runtime_checkable

from app.core.config import Settings, get_settings
from app.core.logging import logger
from app.shared.interfaces.sentiment import DeterministicMockSentimentAnalyzer

EXERCISE_KEYWORDS: dict[str, tuple[str, ...]] = {
    "grounding": (
        "ground",
        "grounding",
        "anxious",
        "anxiety",
        "panic",
        "overwhelm",
        "overwhelmed",
        "5-4-3-2-1",
        "54321",
        "ubwoba",
        "guhangayika",
        "hangayitse",
        "anxi",
        "submerg",
        "peur",
        "inquiet",
        "stressed",
        "stress",
        "afraid",
        "worried",
    ),
    "breathing": (
        "breath",
        "breathe",
        "breathing",
        "inhale",
        "exhale",
        "umwuka",
        "guhumeka",
        "humeka",
        "respir",
        "inspire",
        "expire",
        "souffle",
        "4-4-6",
        "446",
        "chest",
        "tight",
    ),
    "quotes": (
        "quote",
        "quotes",
        "hope",
        "hopeful",
        "inspiration",
        "icyizere",
        "espoir",
        "humure",
        "encourage",
        "lonely",
        "irungu",
        "seul",
    ),
}

REPLIES: dict[str, dict[str, tuple[str, ...]]] = {
    "en": {
        "default": (
            "Thank you for sharing that. You do not have to hold it all at once. What feels most present for you right now?",
            "I hear you. Naming how the day feels is already a steady step. Stay with whatever is true, without rushing to fix it.",
        ),
        "breathing": (
            "When the body feels tight, a slower breath can open a little space. Would you like to try a short 4-4-6 breathing exercise?",
        ),
        "grounding": (
            "If thoughts are racing, coming back to the senses can help you feel here again. A 5-4-3-2-1 grounding exercise is ready if you want it.",
        ),
        "quotes": (
            "It is okay to look for a gentle word when the day feels heavy. A short reflection is here if you would like one.",
        ),
    },
    "rw": {
        "default": (
            "Urakoze kubisangiza. Ntugomba kubikikiza byose icyarimwe. Ni iki wumva cyane ubu?",
        ),
        "breathing": (
            "Iyo umubiri uhumanye, guhumeka gahoro bishobora kuguha umwanya. Urifuza kugerageza umwitozo wo guhumeka 4-4-6?",
        ),
        "grounding": (
            "Niba ibitekerezo byihuta, kugaruka ku byo ubona n’uko wumva bishobora kuguhumura. Umwitozo 5-4-3-2-1 urahari niba ubishaka.",
        ),
        "quotes": (
            "Birakwemerera gushaka ijambo ry’ihumure iyo umunsi urakomeye. Hari inigisho ngufi niba uyikeneye.",
        ),
    },
    "fr": {
        "default": (
            "Merci d’avoir partagé cela. Vous n’avez pas à tout porter d’un seul coup. Qu’est-ce qui est le plus présent pour vous maintenant ?",
        ),
        "breathing": (
            "Quand le corps se serre, un souffle plus lent peut ouvrir un peu d’espace. Voulez-vous essayer l’exercice de respiration 4-4-6 ?",
        ),
        "grounding": (
            "Si les pensées s’emballent, revenir aux sens peut vous ancrer ici. L’exercice 5-4-3-2-1 est prêt si vous le souhaitez.",
        ),
        "quotes": (
            "Il est permis de chercher une parole douce quand la journée est lourde. Une courte réflexion est là si vous en avez envie.",
        ),
    },
}


def match_wellness_exercise(text: str) -> str | None:
    haystack = (text or "").lower()
    if not haystack.strip():
        return None
    for exercise_id in ("grounding", "breathing", "quotes"):
        if any(keyword in haystack for keyword in EXERCISE_KEYWORDS[exercise_id]):
            return exercise_id
    return None


def pick_placeholder_reply(language: str, exercise: str | None, message: str) -> str:
    lang = language if language in REPLIES else "en"
    pack = REPLIES[lang]
    key = exercise if exercise in pack else "default"
    options = pack[key]
    index = abs(len(message)) % len(options)
    return options[index]


@dataclass(frozen=True)
class ConversationReply:
    reply_text: str
    recommended_exercise: str | None
    sentiment_placeholder: str
    is_placeholder: bool
    model_version: str
    session_id: str


@runtime_checkable
class ConversationResponder(Protocol):
    async def respond(self, message: str, language: str, session_id: str) -> ConversationReply:
        ...


class PlaceholderConversationResponder:
    MODEL_VERSION = "placeholder-supportive-v1"

    def __init__(self) -> None:
        self._sentiment = DeterministicMockSentimentAnalyzer()

    async def respond(self, message: str, language: str, session_id: str) -> ConversationReply:
        exercise = match_wellness_exercise(message)
        sentiment = await self._sentiment.analyze(message, language)
        reply_text = pick_placeholder_reply(language, exercise, message)
        return ConversationReply(
            reply_text=reply_text,
            recommended_exercise=exercise,
            sentiment_placeholder=sentiment.sentiment,
            is_placeholder=True,
            model_version=self.MODEL_VERSION,
            session_id=session_id or "local-session",
        )


def get_conversation_responder(settings: Settings | None = None) -> ConversationResponder:
    """
    Resolve the conversation responder.

    Default is the lightweight placeholder. When AI_ENGINE_ENABLED=true, wrap
    ai_engine ConversationManager; fall back to placeholder if unavailable.
    """
    cfg = settings or get_settings()
    if not cfg.ai_engine_enabled:
        return PlaceholderConversationResponder()

    try:
        from app.shared.interfaces.ai_engine_conversation import AfriqueQwenConversationResponder

        responder = AfriqueQwenConversationResponder(ai_engine_root=cfg.ai_engine_root)
        logger.info(
            "Conversation responder using ai_engine AfriqueQwen",
            extra={"structured_data": {"ai_engine_root": cfg.ai_engine_root}},
        )
        return responder
    except Exception as exc:
        logger.warning(
            "ai_engine unavailable; using placeholder conversation responder",
            extra={
                "structured_data": {
                    "ai_engine_root": cfg.ai_engine_root,
                    "error_type": type(exc).__name__,
                }
            },
        )
        return PlaceholderConversationResponder()
