"""
Clean, replaceable AI Sentiment Integration Port & Deterministic Mock Adapter.

Matches Section 1.5 of the Mwizerwa AI specification:
- Never claims clinical diagnosis, suicide prediction, or treatment advice.
- Explicitly identifies mock results (`model_version="mock-deterministic-v1"`, `status="mock_completed"`).
- Replaceable without modifying journaling or API domain modules.
"""

from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Protocol, runtime_checkable


@dataclass(frozen=True)
class SentimentResult:
    sentiment: str  # "positive" | "neutral" | "negative"
    confidence: float | None
    model_version: str | None
    status: str


@runtime_checkable
class SentimentAnalyzer(Protocol):
    async def analyze(
        self,
        text: str,
        language: str,
    ) -> SentimentResult:
        ...


POSITIVE_LEXICON: dict[str, frozenset[str]] = {
    "rw": frozenset(
        {
            "ibyishimo",
            "nishimye",
            "amahoro",
            "icyizere",
            "ndatuje",
            "byiza",
            "shimira",
            "ndanezerewe",
            "umunezero",
            "imbaraga",
            "ihumure",
            "urukundo",
        }
    ),
    "en": frozenset(
        {
            "calm",
            "grateful",
            "peaceful",
            "hopeful",
            "happy",
            "relieved",
            "strong",
            "joy",
            "better",
            "thankful",
            "confident",
            "supported",
        }
    ),
    "fr": frozenset(
        {
            "calme",
            "reconnaissant",
            "paisible",
            "espoir",
            "heureux",
            "heureuse",
            "soulage",
            "fort",
            "joie",
            "mieux",
            "serein",
            "confiant",
        }
    ),
}

NEGATIVE_LEXICON: dict[str, frozenset[str]] = {
    "rw": frozenset(
        {
            "agahinda",
            "ubwoba",
            "ndaniwe",
            "umunaniro",
            "irungu",
            "ububabare",
            "ndababaye",
            "umujinya",
            "guhangayika",
            " stress",
            "kwiheba",
            "remerewe",
        }
    ),
    "en": frozenset(
        {
            "sad",
            "anxious",
            "tired",
            "exhausted",
            "lonely",
            "overwhelmed",
            "afraid",
            "angry",
            "worried",
            "heavy",
            "stressed",
            "hurt",
        }
    ),
    "fr": frozenset(
        {
            "triste",
            "anxieux",
            "fatigue",
            "epuise",
            "seul",
            "submerge",
            "peur",
            "colere",
            "inquiet",
            "lourd",
            "stresse",
            "blesse",
        }
    ),
}


class DeterministicMockSentimentAnalyzer:
    """
    Deterministic, side-effect-free mock sentiment adapter.
    Clearly marks every output with `model_version="mock-deterministic-v1"`
    and `status="mock_completed"` so it never masquerades as clinical AI inference.
    """

    MODEL_VERSION = "mock-deterministic-v1"

    async def analyze(
        self,
        text: str,
        language: str,
    ) -> SentimentResult:
        normalized_text = (text or "").strip().lower()
        if not normalized_text:
            return SentimentResult(
                sentiment="neutral",
                confidence=None,
                model_version=self.MODEL_VERSION,
                status="mock_empty_input",
            )

        lang_key = language.lower() if language.lower() in ("rw", "en", "fr") else "en"
        tokens = re.findall(r"[a-zA-Z\u00C0-\u017F']+", normalized_text)

        pos_words = POSITIVE_LEXICON["rw"] | POSITIVE_LEXICON["en"] | POSITIVE_LEXICON["fr"] | POSITIVE_LEXICON[lang_key]
        neg_words = NEGATIVE_LEXICON["rw"] | NEGATIVE_LEXICON["en"] | NEGATIVE_LEXICON["fr"] | NEGATIVE_LEXICON[lang_key]

        pos_hits = sum(1 for token in tokens if token in pos_words)
        neg_hits = sum(1 for token in tokens if token in neg_words)
        total_hits = pos_hits + neg_hits

        if total_hits == 0 or pos_hits == neg_hits:
            return SentimentResult(
                sentiment="neutral",
                confidence=0.60,
                model_version=self.MODEL_VERSION,
                status="mock_completed",
            )

        if pos_hits > neg_hits:
            confidence = min(0.92, round(0.62 + (pos_hits - neg_hits) * 0.08, 2))
            return SentimentResult(
                sentiment="positive",
                confidence=confidence,
                model_version=self.MODEL_VERSION,
                status="mock_completed",
            )

        confidence = min(0.92, round(0.62 + (neg_hits - pos_hits) * 0.08, 2))
        return SentimentResult(
            sentiment="negative",
            confidence=confidence,
            model_version=self.MODEL_VERSION,
            status="mock_completed",
        )
