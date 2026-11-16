# Mwizerwa AI — FastAPI Modular Monolith Backend

Offline-first mental wellness companion backend designed for Rwanda.

## Responsibilities
- Serves versioned public mental health resources (`GET /api/v1/resources`) with HTTP `ETag` / `304 Not Modified` support.
- Serves verified Rwanda mental health professionals directory (`GET /api/v1/therapists`).
- Serves the 52-phrase Kinyarwanda emotional phrase library (`GET /api/v1/phrases`).
- Serves public application configuration & Rwanda `114` helpline metadata (`GET /api/v1/configuration`).
- Provides optional, explicit opt-in zero-knowledge End-to-End Encrypted (E2EE) backup synchronization (`POST /api/v1/synchronization/push`, `GET /api/v1/synchronization/pull`).
- Exposes Liveness & Readiness checks (`GET /api/v1/health/live`, `GET /api/v1/health/ready`).

## Running Tests
```bash
python -m unittest discover -s backend/tests -t backend -v
```

## Running with Docker Compose
```bash
cd backend
docker compose up --build -d
```
