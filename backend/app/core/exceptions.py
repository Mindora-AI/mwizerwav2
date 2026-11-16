"""Centralized domain and HTTP exceptions with safe user-facing messages."""

from __future__ import annotations

from typing import Any


class MwizerwaError(Exception):
    """Base application exception that never exposes internal stack traces or SQL details."""

    def __init__(
        self,
        code: str,
        message: str,
        status_code: int = 400,
        details: dict[str, Any] | None = None,
    ) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.status_code = status_code
        self.details = details or {}


class ResourceNotFoundError(MwizerwaError):
    def __init__(self, resource_name: str, identifier: str) -> None:
        super().__init__(
            code="RESOURCE_NOT_FOUND",
            message=f"{resource_name} '{identifier}' was not found.",
            status_code=404,
        )


class ConflictError(MwizerwaError):
    def __init__(self, message: str, details: dict[str, Any] | None = None) -> None:
        super().__init__(
            code="VERSION_CONFLICT",
            message=message,
            status_code=409,
            details=details,
        )


class AuthenticationError(MwizerwaError):
    def __init__(self, message: str = "Authentication credentials are missing or invalid.") -> None:
        super().__init__(
            code="AUTHENTICATION_REQUIRED",
            message=message,
            status_code=401,
        )


class RateLimitExceededError(MwizerwaError):
    def __init__(self, retry_after_seconds: int = 60) -> None:
        super().__init__(
            code="RATE_LIMIT_EXCEEDED",
            message="Too many requests. Please wait a moment and try again.",
            status_code=429,
            details={"retry_after_seconds": retry_after_seconds},
        )


class PayloadTooLargeError(MwizerwaError):
    def __init__(self, max_bytes: int) -> None:
        super().__init__(
            code="PAYLOAD_TOO_LARGE",
            message=f"Request body exceeds the maximum allowed size of {max_bytes} bytes.",
            status_code=413,
        )
