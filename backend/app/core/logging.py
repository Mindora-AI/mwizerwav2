"""Privacy-preserving structured logging and OpenTelemetry-compatible telemetry collector."""

from __future__ import annotations

import json
import logging
import sys
import time
from collections import defaultdict
from datetime import datetime, timezone
from typing import Any

SENSITIVE_KEYS: frozenset[str] = frozenset(
    {
        "content",
        "journal",
        "transcript",
        "audio",
        "ciphertext_b64",
        "nonce_b64",
        "auth_tag_b64",
        "authorization",
        "x-vault-token",
        "x-admin-key",
        "password",
        "secret",
    }
)


def redact_sensitive_fields(payload: dict[str, Any]) -> dict[str, Any]:
    """Recursively scrub any field that could hold private journal or credential data."""
    sanitized: dict[str, Any] = {}
    for key, value in payload.items():
        if key.lower() in SENSITIVE_KEYS:
            sanitized[key] = "[REDACTED]"
        elif isinstance(value, dict):
            sanitized[key] = redact_sensitive_fields(value)
        else:
            sanitized[key] = value
    return sanitized


class StructuredJsonFormatter(logging.Formatter):
    """Emits OpenTelemetry-compatible JSON log lines with automatic sensitive field scrubbing."""

    def format(self, record: logging.LogRecord) -> str:
        base: dict[str, Any] = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "severity": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
        }
        extra_fields = getattr(record, "structured_data", None)
        if isinstance(extra_fields, dict):
            base.update(redact_sensitive_fields(extra_fields))
        return json.dumps(base, ensure_ascii=False)


def configure_logging() -> logging.Logger:
    logger = logging.getLogger("mwizerwa")
    if not logger.handlers:
        handler = logging.StreamHandler(sys.stdout)
        handler.setFormatter(StructuredJsonFormatter())
        logger.addHandler(handler)
        logger.setLevel(logging.INFO)
        logger.propagate = False
    return logger


class ObservabilityMetrics:
    """Privacy-safe OpenTelemetry-compatible metric counters and latency histograms."""

    def __init__(self) -> None:
        self.started_at = time.time()
        self.request_counts: dict[str, int] = defaultdict(int)
        self.error_counts: dict[str, int] = defaultdict(int)
        self.latency_ms_sum: dict[str, float] = defaultdict(float)

    def record_request(self, route: str, status_code: int, duration_ms: float) -> None:
        key = f"{route}:{status_code}"
        self.request_counts[key] += 1
        self.latency_ms_sum[route] += duration_ms
        if status_code >= 400:
            self.error_counts[route] += 1

    def snapshot(self) -> dict[str, Any]:
        return {
            "uptime_seconds": round(time.time() - self.started_at, 2),
            "requests_total": dict(self.request_counts),
            "errors_total": dict(self.error_counts),
            "latency_ms_sum": {k: round(v, 2) for k, v in self.latency_ms_sum.items()},
        }


metrics_registry = ObservabilityMetrics()
logger = configure_logging()
