#!/usr/bin/env bash
# Git Bash / macOS / Linux — start API with AI engine enabled.
set -euo pipefail
cd "$(dirname "$0")"
export AI_ENGINE_ENABLED="${AI_ENGINE_ENABLED:-true}"
export AI_ENGINE_ROOT="${AI_ENGINE_ROOT:-D:/2026-projects/mwizerwa/ai_engine}"
exec python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
