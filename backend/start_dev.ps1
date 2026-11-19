# PowerShell — start API with AI engine enabled.
Set-Location $PSScriptRoot
$env:AI_ENGINE_ENABLED = if ($env:AI_ENGINE_ENABLED) { $env:AI_ENGINE_ENABLED } else { "true" }
$env:AI_ENGINE_ROOT = if ($env:AI_ENGINE_ROOT) { $env:AI_ENGINE_ROOT } else { "D:\2026-projects\mwizerwa\ai_engine" }
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
