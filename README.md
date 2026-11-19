# Mwizerwa AI — Offline-First Mental Wellness Companion for Rwanda

> **Product Philosophy:** *Feel. Journal. Seek help when you're ready.*
>
> **Core Principle:** *Technology should make emotional self-care more accessible without compromising human connection, personal privacy, or user safety.*

---

## Repository Structure

```text
mwizerwav1/
├── docker-compose.yml                         # API + Postgres + Redis + landing
├── docker-compose.ai.yml                      # Overlay: AfriqueQwen in API
├── DOCKER.md                                  # Docker runbook
├── landing/                                   # Marketing site (Vite + React)
├── docs/
│   ├── 01-architecture-and-adr.md            # System Architecture & ADRs
│   ├── 02-database-and-api-contracts.md       # SQLCipher, PostgreSQL & REST API Contracts
│   ├── 03-security-threat-model-and-journeys.md # STRIDE Threat Model & Journeys A-F
│   ├── 04-ui-ux-design-system.md              # Clash Display & Brand Palette Tokens
│   └── 05-deployment-backup-and-user-manual.md # Deployment, Backup/Recovery & User Manual
├── backend/                                   # FastAPI Modular Monolith (/api/v1)
│   ├── app/
│   │   ├── core/                              # Config, Security, Logging, Database, Exceptions
│   │   ├── infrastructure/                    # SQLAlchemy 2.0 ORM Models & Rwanda Seed Data
│   │   ├── modules/                           # health, resources, therapists, phrase_library, configuration, synchronization
│   │   ├── shared/interfaces/sentiment.py     # SentimentAnalyzer Protocol & DeterministicMockSentimentAnalyzer
│   │   └── main.py                            # FastAPI Application Entrypoint
│   ├── migrations/                            # Alembic Migrations
│   ├── tests/                                 # Automated Backend Test Suite
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── pyproject.toml
└── mobile/                                    # React Native / Expo Dev Build (Strict TypeScript)
    ├── app/                                   # Expo Router Navigation & Screens
    ├── src/
    │   ├── core/                              # Error Translation & AES-256-GCM / SQLCipher Key Lifecycle
    │   ├── database/                          # Encrypted SQLCipher Connection, Migrations & Repositories
    │   ├── features/                          # Onboarding, Biometrics, Mood Analytics, 52 Phrases, 12 Therapists, Emergency 114, Wellness
    │   ├── localization/                      # Kinyarwanda (rw), English (en), French (fr)
    │   ├── services/                          # AI Mock Sentiment Port, Offline Voice/Vosk, Local PDF Export, ETag/E2EE Sync
    │   ├── shared/                            # Brand Color Palette, Clash Display Typography, Selective Glass Components
    │   └── store/                             # Lightweight Application State
    ├── tests/runMobileTests.ts                # 15-Scenario Automated Mobile Test Suite
    ├── app.config.ts
    ├── eas.json
    ├── package.json
    └── tsconfig.json
```

## Docker

```bash
cd mwizerwav1
cp .env.docker.example .env
docker compose up --build -d
# API http://localhost:8000  |  Landing http://localhost:8080
```

With AfriqueQwen: `docker compose -f docker-compose.yml -f docker-compose.ai.yml up --build -d`  
Full details: [DOCKER.md](DOCKER.md). Mobile stays on Expo and points at the API URL.

## Quick Verification Commands

```bash
# 1. Verify Strict TypeScript Compilation
tsc --noEmit -p mobile/tsconfig.json

# 2. Run Mobile Unit, Integration & 15-Scenario E2E Suite
node --experimental-strip-types mobile/tests/runMobileTests.ts

# 3. Run FastAPI Backend Automated Test Suite
python -m unittest discover -s backend/tests -t backend -v
```
