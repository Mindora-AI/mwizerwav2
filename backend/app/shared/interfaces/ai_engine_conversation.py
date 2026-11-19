"""
AfriqueQwen conversation adapter.

Wraps ai_engine's ConversationManager without modifying ai_engine.
ASR/TTS remain deferred; this adapter only covers text chat.
"""

from __future__ import annotations

import asyncio
import sys
import threading
from pathlib import Path
from typing import Any, Callable

from app.core.logging import logger
from app.shared.interfaces.conversation import (
    ConversationReply,
    PlaceholderConversationResponder,
    match_wellness_exercise,
)
from app.shared.interfaces.sentiment import DeterministicMockSentimentAnalyzer


class AfriqueQwenConversationResponder:
    """Production text responder backed by ai_engine ConversationManager."""

    MODEL_VERSION = "afriqueqwen-conversation-v1"

    def __init__(
        self,
        ai_engine_root: str | Path,
        manager_factory: Callable[[], Any] | None = None,
    ) -> None:
        self._ai_engine_root = Path(ai_engine_root).resolve()
        self._sentiment = DeterministicMockSentimentAnalyzer()
        self._fallback = PlaceholderConversationResponder()
        self._sessions: dict[str, Any] = {}
        self._lock = threading.Lock()
        self._manager_factory = manager_factory or self._default_manager_factory

        # Custom factories (tests) skip the real ai_engine import/model probe.
        if manager_factory is None:
            self._ensure_ai_engine_importable()
            self._ensure_llm_weights_present()

        probe = self._manager_factory()
        if probe is None or not hasattr(probe, "generate_response"):
            raise RuntimeError("ai_engine ConversationManager factory returned an invalid manager")

    def _ensure_ai_engine_importable(self) -> None:
        if not self._ai_engine_root.exists():
            raise FileNotFoundError(f"ai_engine root not found: {self._ai_engine_root}")

        root = str(self._ai_engine_root)
        if root not in sys.path:
            sys.path.insert(0, root)

        try:
            from src.llm import ConversationManager  # noqa: F401
        except Exception as exc:  # pragma: no cover - exercised via factory fallback
            raise ImportError(
                f"Unable to import ai_engine ConversationManager from {self._ai_engine_root}"
            ) from exc

    def _ensure_llm_weights_present(self) -> None:
        model_path = (
            self._ai_engine_root
            / "models"
            / "afriqueqwen"
            / "AfriqueQwen3.5-4B-Instruct-v1.i1-Q4_K_M.gguf"
        )
        if not model_path.is_file():
            raise FileNotFoundError(
                "AfriqueQwen GGUF not found. From ai_engine run: "
                "python scripts/download_models.py  "
                f"(expected at {model_path})"
            )

    def _default_manager_factory(self) -> Any:
        from src.llm import ConversationManager

        return ConversationManager()

    def _get_manager(self, session_id: str) -> Any:
        key = session_id or "local-session"
        with self._lock:
            manager = self._sessions.get(key)
            if manager is None:
                manager = self._manager_factory()
                self._sessions[key] = manager
            return manager

    def _generate_sync(self, session_id: str, message: str) -> str:
        manager = self._get_manager(session_id)
        return manager.generate_response(message)

    async def respond(self, message: str, language: str, session_id: str) -> ConversationReply:
        exercise = match_wellness_exercise(message)
        sentiment = await self._sentiment.analyze(message, language)
        resolved_session = session_id or "local-session"

        try:
            reply_text = await asyncio.to_thread(self._generate_sync, resolved_session, message)
        except Exception as exc:
            logger.warning(
                "ai_engine inference failed; using placeholder reply",
                extra={
                    "structured_data": {
                        "session_id": resolved_session,
                        "error_type": type(exc).__name__,
                    }
                },
            )
            return await self._fallback.respond(message, language, resolved_session)

        if not reply_text or not str(reply_text).strip():
            return await self._fallback.respond(message, language, resolved_session)

        return ConversationReply(
            reply_text=str(reply_text).strip(),
            recommended_exercise=exercise,
            sentiment_placeholder=sentiment.sentiment,
            is_placeholder=False,
            model_version=self.MODEL_VERSION,
            session_id=resolved_session,
        )
