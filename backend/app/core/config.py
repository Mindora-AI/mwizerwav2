"""Core configuration, security, logging, database, and exception primitives for Mwizerwa AI Backend."""

from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path


def _load_dotenv(path: Path) -> None:
    """Load KEY=VALUE pairs from a .env file without overriding existing env vars."""
    if not path.is_file():
        return
    try:
        raw = path.read_text(encoding="utf-8")
    except OSError:
        return
    for line in raw.splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("#") or "=" not in stripped:
            continue
        key, value = stripped.split("=", 1)
        key = key.strip()
        value = value.strip().strip("'").strip('"')
        if key and key not in os.environ:
            os.environ[key] = value


# Load backend/.env once at import time (shell env still wins).
_load_dotenv(Path(__file__).resolve().parents[2] / ".env")


def _parse_origins(raw: str) -> list[str]:
    return [origin.strip() for origin in raw.split(",") if origin.strip()]


def _parse_bool(raw: str | None, default: bool = False) -> bool:
    if raw is None or raw.strip() == "":
        return default
    return raw.strip().lower() in {"1", "true", "yes", "on"}


def _default_ai_engine_root() -> str:
    # backend/app/core/config.py -> workspace root / ai_engine (local monorepo).
    # In Docker the tree is shorter (/app/...), so fall back safely.
    path = Path(__file__).resolve()
    try:
        workspace_root = path.parents[4]
        return str(workspace_root / "ai_engine")
    except IndexError:
        return "/ai_engine"


@dataclass(frozen=True)
class Settings:
    """Immutable application settings loaded from environment variables / .env."""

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
            os.getenv(
                "ALLOWED_ORIGINS",
                "https://mwizerwa.rw,http://localhost:8081,http://127.0.0.1:8081",
            )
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
    ai_engine_enabled: bool = field(
        default_factory=lambda: _parse_bool(os.getenv("AI_ENGINE_ENABLED"), default=False)
    )
    ai_engine_root: str = field(
        # Use `or` so _default_ai_engine_root() is not evaluated when env is set
        # (unlike getenv's default arg, which is always evaluated).
        default_factory=lambda: os.getenv("AI_ENGINE_ROOT") or _default_ai_engine_root()
    )


def get_settings() -> Settings:
    return Settings()
