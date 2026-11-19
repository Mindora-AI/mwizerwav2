# Mwizerwa AI — FastAPI Modular Monolith Backend

Offline-first mental wellness companion backend designed for Rwanda.

## Responsibilities
- Serves versioned public mental health resources (`GET /api/v1/resources`) with HTTP `ETag` / `304 Not Modified` support.
- Serves verified Rwanda mental health professionals directory (`GET /api/v1/therapists`).
- Serves the 52-phrase Kinyarwanda emotional phrase library (`GET /api/v1/phrases`).
- Serves public application configuration & Rwanda `114` helpline metadata (`GET /api/v1/configuration`).
- Provides optional, explicit opt-in zero-knowledge End-to-End Encrypted (E2EE) backup synchronization (`POST /api/v1/synchronization/push`, `GET /api/v1/synchronization/pull`).
- Exposes conversation check-in replies (`POST /api/v1/conversation/messages`).
- Exposes Liveness & Readiness checks (`GET /api/v1/health/live`, `GET /api/v1/health/ready`).

## Conversation AI (ai_engine)

Config lives in `backend/.env` (see `.env.example`). On import, `app.core.config` loads that file so you do **not** need shell exports every time.

1. Set up `ai_engine` and download the LLM: `python scripts/download_models.py --model llm`
2. Ensure `AI_ENGINE_ENABLED=true` in `backend/.env`
3. Start the API bound to all interfaces (required for Expo Go on a phone):

```bash
# Git Bash / Linux / macOS
cd mwizerwav1/backend
./start_dev.sh
# or:
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

```powershell
# PowerShell only (do NOT paste $env:... into Git Bash)
cd mwizerwav1\backend
.\start_dev.ps1
```

Startup must log `Conversation responder using ai_engine AfriqueQwen`. If you see `ai_engine unavailable`, the model/deps are missing.

### Mobile pairing
Put your PC LAN IP in `mobile/.env` as `EXPO_PUBLIC_API_BASE_URL` (use the IP from Expo’s `Metro: exp://IP:8081` line), then restart Expo with cache clear:

```bash
cd mwizerwav1/mobile
npx expo start -c
```

## Running Tests
```bash
python -m unittest discover -s backend/tests -t backend -v
```

## Running with Docker Compose
```bash
cd backend
docker compose up --build -d
```
