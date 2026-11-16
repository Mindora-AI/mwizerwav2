"""Core configuration, security, logging, database, and exception primitives for Mwizerwa AI Backend."""

from __future__ import annotations

import os
from dataclasses import dataclass, field


def _parse_origins(raw: str) -> list[str]:
    return [origin.strip() for origin in raw.split(",") if origin.strip()]


@dataclass(frozen=True)
class Settings:
    """Immutable application settings loaded from environment variables."""

    app_name: str = field(default_factory=lambda: os.getenv("APP_NAME", "Mwizerwa AI API"))
    app_version: str = field(default_factory=lambda: os.getenv("APP_VERSION", "1.0.0"))
    app_env: str = field(default_factory=lambda: os.getenv("APP_ENV", "development"))
    api_v1_prefix: str = "/api/v1"
    database_url: str = field(
        default_factory=lambda: os.getenv(
            "DATABASE_URL",
            "sqlite:///./mwizerwa_public.db",
        )
    )
    redis_url: str | None = field(default_factory=lambda: os.getenv("REDIS_URL"))
    allowed_origins: list[str] = field(
        default_factory=lambda: _parse_origins(
            os.getenv("ALLOWED_ORIGINS", "https://mwizerwa.rw,http://localhost:8081")
        )
    )
    rate_limit_per_minute: int = field(
        default_factory=lambda: int(os.getenv("RATE_LIMIT_PER_MINUTE", "120"))
    )
    max_request_body_bytes: int = field(
        default_factory=lambda: int(os.getenv("MAX_REQUEST_BODY_BYTES", str(256 * 1024)))
    )
    admin_api_key_hash: str = field(
        default_factory=lambda: os.getenv("ADMIN_API_KEY_HASH", "")
    )
    emergency_hotline_rwanda: str = "114"


def get_settings() -> Settings:
    return Settings()
