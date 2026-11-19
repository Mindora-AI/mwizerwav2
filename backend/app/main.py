"""
Mwizerwa AI FastAPI Modular Monolith Entrypoint.
Provides public mental health resources, verified Rwandan therapists, Kinyarwanda emotional phrase library,
app configuration, and optional zero-knowledge E2EE backup synchronization.
"""

from __future__ import annotations

import time
import uuid
from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import Settings, get_settings
from app.core.exceptions import MwizerwaError, PayloadTooLargeError
from app.core.logging import logger, metrics_registry
from app.core.security import SlidingWindowRateLimiter
from app.modules.community.router import router as community_router
from app.modules.configuration.router import router as configuration_router
from app.modules.conversation.router import router as conversation_router
from app.modules.exercises.router import router as exercises_router
from app.modules.health.router import router as health_router
from app.modules.journal.router import router as journal_router
from app.modules.mood.router import router as mood_router
from app.modules.phrase_library.router import router as phrase_router
from app.modules.profile.router import router as profile_router
from app.modules.resources.router import router as resources_router
from app.modules.synchronization.router import router as sync_router
from app.modules.therapists.router import router as therapists_router


def create_app(settings: Settings | None = None) -> FastAPI:
    cfg = settings or get_settings()
    rate_limiter = SlidingWindowRateLimiter(max_requests_per_minute=cfg.rate_limit_per_minute)

    application = FastAPI(
        title=cfg.app_name,
        version=cfg.app_version,
        description=(
            "Offline-first mental wellness companion backend for Rwanda. "
            "Serves versioned public content and optional zero-knowledge E2EE backup."
        ),
        docs_url="/api/docs" if cfg.app_env != "production" else None,
        redoc_url=None,
    )

    application.state.settings = cfg
    application.state.rate_limiter = rate_limiter

    from app.shared.interfaces.conversation import get_conversation_responder

    application.state.conversation_responder = get_conversation_responder(cfg)

    application.add_middleware(
        CORSMiddleware,
        allow_origins=cfg.allowed_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=[
            "Accept",
            "Content-Type",
            "If-None-Match",
            "X-Vault-Token",
            "Idempotency-Key",
        ],
        expose_headers=["ETag", "X-Request-Id"],
    )

    @application.middleware("http")
    async def security_and_observability_middleware(request: Request, call_next):
        request_id = request.headers.get("X-Request-Id") or f"req_{uuid.uuid4().hex[:12]}"
        request.state.request_id = request_id
        start_ns = time.perf_counter_ns()

        try:
            content_length = request.headers.get("content-length")
            if content_length and int(content_length) > cfg.max_request_body_bytes:
                raise PayloadTooLargeError(cfg.max_request_body_bytes)

            client_host = request.client.host if request.client else "local"
            rate_limiter.check(client_host)

            response = await call_next(request)
        except MwizerwaError as exc:
            duration_ms = (time.perf_counter_ns() - start_ns) / 1_000_000
            metrics_registry.record_request(request.url.path, exc.status_code, duration_ms)
            response = JSONResponse(
                status_code=exc.status_code,
                content={
                    "error": {
                        "code": exc.code,
                        "message": exc.message,
                        "details": exc.details,
                        "request_id": request_id,
                    }
                },
            )
        except Exception:
            duration_ms = (time.perf_counter_ns() - start_ns) / 1_000_000
            metrics_registry.record_request(request.url.path, 500, duration_ms)
            logger.error(
                "Unhandled server exception",
                extra={"structured_data": {"path": request.url.path, "request_id": request_id}},
            )
            response = JSONResponse(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                content={
                    "error": {
                        "code": "INTERNAL_SERVER_ERROR",
                        "message": "The service encountered an unexpected error. Your local journal data is unaffected.",
                        "request_id": request_id,
                    }
                },
            )
        else:
            duration_ms = (time.perf_counter_ns() - start_ns) / 1_000_000
            metrics_registry.record_request(request.url.path, response.status_code, duration_ms)

        response.headers["X-Request-Id"] = request_id
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["Strict-Transport-Security"] = "max-age=63072000; includeSubDomains; preload"
        response.headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'"
        return response

    @application.exception_handler(MwizerwaError)
    async def handle_domain_error(request: Request, exc: MwizerwaError) -> JSONResponse:
        request_id = getattr(request.state, "request_id", "req_unknown")
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "error": {
                    "code": exc.code,
                    "message": exc.message,
                    "details": exc.details,
                    "request_id": request_id,
                }
            },
        )

    @application.exception_handler(RequestValidationError)
    async def handle_validation_error(request: Request, exc: RequestValidationError) -> JSONResponse:
        request_id = getattr(request.state, "request_id", "req_unknown")
        sanitized_errors = [
            {
                "field": ".".join(str(loc) for loc in err.get("loc", [])),
                "message": err.get("msg", "Invalid value"),
            }
            for err in exc.errors()
        ]
        return JSONResponse(
            status_code=getattr(status, "HTTP_422_UNPROCESSABLE_CONTENT", 422),
            content={
                "error": {
                    "code": "VALIDATION_ERROR",
                    "message": "One or more request parameters are invalid.",
                    "details": {"fields": sanitized_errors},
                    "request_id": request_id,
                }
            },
        )

    api_prefix = cfg.api_v1_prefix
    application.include_router(health_router, prefix=api_prefix)
    application.include_router(resources_router, prefix=api_prefix)
    application.include_router(therapists_router, prefix=api_prefix)
    application.include_router(phrase_router, prefix=api_prefix)
    application.include_router(configuration_router, prefix=api_prefix)
    application.include_router(sync_router, prefix=api_prefix)
    application.include_router(conversation_router, prefix=api_prefix)
    application.include_router(journal_router, prefix=api_prefix)
    application.include_router(mood_router, prefix=api_prefix)
    application.include_router(exercises_router, prefix=api_prefix)
    application.include_router(community_router, prefix=api_prefix)
    application.include_router(profile_router, prefix=api_prefix)

    return application


app = create_app()
