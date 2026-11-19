# Mwizerwa — Docker

Runs the **API**, **Postgres**, **Redis**, and **landing** site.  
The **mobile** app stays on Expo/device and points at the API URL.

## Quick start (API without local LLM)

```bash
cd mwizerwav1
cp .env.docker.example .env
docker compose up --build -d
```

| Service | URL |
|---|---|
| API health | http://localhost:8000/api/v1/health/live |
| API docs | http://localhost:8000/api/docs |
| Landing | http://localhost:8080 |

```bash
docker compose down
```

## With AfriqueQwen conversation AI

1. Download the GGUF on the host (once):

```bash
cd ../ai_engine
python scripts/download_models.py --model llm
```

2. Start with the AI overlay (installs `llama-cpp-python` in the image, mounts `ai_engine`):

```bash
cd ../mwizerwav1
docker compose -f docker-compose.yml -f docker-compose.ai.yml up --build -d
```

Expect API logs: `Conversation responder using ai_engine AfriqueQwen`.

First chat reply can take 1–2+ minutes on CPU.

### Mobile → Docker API

In `mobile/.env`:

```env
EXPO_PUBLIC_API_BASE_URL=http://YOUR_LAN_IP:8000
```

Then `npx expo start -c`. Phone and PC must be on the same network; API already listens on `0.0.0.0`.

## Backend-only compose

```bash
cd backend
docker compose up --build -d
```

## Not containerized

| Piece | Reason |
|---|---|
| Expo mobile | Runs on device / emulator |
| ASR / TTS | Not exposed by the API yet |

## Rebuild tips

```bash
docker compose build --no-cache api
docker compose -f docker-compose.yml -f docker-compose.ai.yml build --no-cache api
```
