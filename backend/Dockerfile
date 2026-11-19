# Mwizerwa API — slim by default; build with --build-arg ENABLE_AI=1 for AfriqueQwen
FROM python:3.12-slim-bookworm AS base

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

WORKDIR /app

RUN groupadd --gid 10001 mwizerwa && \
    useradd --uid 10001 --gid mwizerwa --shell /bin/bash --create-home mwizerwa

RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    && rm -rf /var/lib/apt/lists/*

COPY pyproject.toml README.md ./
COPY app ./app
COPY migrations ./migrations
COPY alembic.ini ./

RUN pip install --upgrade pip && \
    pip install .

# CPU GGUF inference for optional AI profile (models + ai_engine sources mounted at runtime)
ARG ENABLE_AI=0
RUN if [ "$ENABLE_AI" = "1" ]; then \
      pip install "llama-cpp-python==0.3.19" "jinja2>=3.1.0"; \
    fi

RUN chown -R mwizerwa:mwizerwa /app

USER mwizerwa

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/api/v1/health/live', timeout=3)" || exit 1

# Single worker keeps in-memory conversation sessions consistent when AI is enabled
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "1", "--proxy-headers"]
