"""Security utilities: ETag calculation, rate limiting, vault token verification, and HTTP headers."""

from __future__ import annotations

import hashlib
import hmac
import time
from collections import deque
from typing import Deque

from app.core.exceptions import AuthenticationError, RateLimitExceededError


def compute_etag(namespace: str, content_version: int, record_count: int, extra: str = "") -> str:
    """Compute a weak HTTP ETag for versioned offline-first collection caching."""
    digest_input = f"{namespace}:v{content_version}:n{record_count}:{extra}".encode("utf-8")
    short_hash = hashlib.sha256(digest_input).hexdigest()[:16]
    return f'W/"{namespace}-v{content_version}-{short_hash}"'


def verify_vault_token(vault_token: str | None) -> str:
    """
    Validate an anonymous client-generated device vault token used for zero-knowledge E2EE sync.
    Does not require personal identity (no email or phone number), only a cryptographically
    high-entropy token >= 32 chars from which the server derives an opaque pseudonymous vault ID.
    """
    if not vault_token or len(vault_token.strip()) < 32:
        raise AuthenticationError(
            "A valid high-entropy X-Vault-Token header (minimum 32 characters) is required for E2EE sync."
        )
    normalized = vault_token.strip().encode("utf-8")
    return hashlib.sha256(b"mwizerwa-vault-v1:" + normalized).hexdigest()


def verify_admin_key(provided_key: str | None, expected_sha256_hex: str) -> None:
    """Constant-time verification of administrative API key for protected content mutations."""
    if not expected_sha256_hex:
        raise AuthenticationError("Administrative mutations are disabled on this instance.")
    if not provided_key:
        raise AuthenticationError("Missing X-Admin-Key header.")
    candidate_hash = hashlib.sha256(provided_key.encode("utf-8")).hexdigest()
    if not hmac.compare_digest(candidate_hash, expected_sha256_hex.lower()):
        raise AuthenticationError("Invalid administrative credentials.")


class SlidingWindowRateLimiter:
    """Bounded sliding-window rate limiter per client key."""

    def __init__(self, max_requests_per_minute: int = 120) -> None:
        self.max_requests = max_requests_per_minute
        self._buckets: dict[str, Deque[float]] = {}

    def check(self, client_key: str, now: float | None = None) -> None:
        current = now if now is not None else time.monotonic()
        window_start = current - 60.0
        bucket = self._buckets.get(client_key)
        if bucket is None:
            bucket = deque()
            self._buckets[client_key] = bucket

        while bucket and bucket[0] < window_start:
            bucket.popleft()

        if len(bucket) >= self.max_requests:
            raise RateLimitExceededError(retry_after_seconds=60)

        bucket.append(current)
