
# Mwizerwa AI — Database Schemas & REST API Contracts

## 1. Mobile Local Database Schema (SQLCipher Encrypted SQLite)

All local tables use explicit constraints, indexes for fast offline filtering/pagination, and strict migration tracking (`schema_migrations`).

### 1.1 `schema_migrations`

```sql
CREATE TABLE IF NOT EXISTS schema_migrations (
    version INTEGER PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    applied_at TEXT NOT NULL
);
```

### 1.2 `journal_entries`

Stores both text and voice journal entries. Mood/sentiment is never required before saving.

```sql
CREATE TABLE IF NOT EXISTS journal_entries (
    id TEXT PRIMARY KEY NOT NULL,                      -- UUID v4
    entry_type TEXT NOT NULL CHECK (entry_type IN ('text', 'voice')),
    title TEXT NOT NULL DEFAULT '',
    content TEXT NOT NULL,
    language TEXT NOT NULL DEFAULT 'rw' CHECK (language IN ('rw', 'en', 'fr')),
    user_mood_tag TEXT CHECK (user_mood_tag IN ('positive', 'neutral', 'negative', NULL)),
    is_draft INTEGER NOT NULL DEFAULT 0 CHECK (is_draft IN (0, 1)),
    processing_status TEXT NOT NULL DEFAULT 'saved_locally'
        CHECK (processing_status IN (
            'draft',
            'saved_locally',
            'analyzing_sentiment',
            'analysis_completed',
            'analysis_skipped',
            'analysis_failed'
        )),
    sentiment_label TEXT CHECK (sentiment_label IN ('positive', 'neutral', 'negative', NULL)),
    sentiment_confidence REAL CHECK (sentiment_confidence IS NULL OR (sentiment_confidence >= 0.0 AND sentiment_confidence <= 1.0)),
    sentiment_model_version TEXT,
    sentiment_status TEXT,
    audio_recording_id TEXT,
    version INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,                          -- ISO-8601 UTC
    updated_at TEXT NOT NULL,                          -- ISO-8601 UTC
    deleted_at TEXT                                    -- Soft-delete timestamp before permanent purge
);

CREATE INDEX IF NOT EXISTS idx_journal_entries_created_at ON journal_entries(created_at DESC) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_journal_entries_sentiment ON journal_entries(sentiment_label, created_at DESC) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_journal_entries_draft ON journal_entries(is_draft) WHERE deleted_at IS NULL;
```

### 1.3 `audio_recordings`

Managed independently so a user can delete the encrypted audio file while retaining their transcribed journal entry.

```sql
CREATE TABLE IF NOT EXISTS audio_recordings (
    id TEXT PRIMARY KEY NOT NULL,                      -- UUID v4
    journal_entry_id TEXT,
    encrypted_file_uri TEXT NOT NULL,
    encryption_iv_b64 TEXT NOT NULL,
    encryption_tag_b64 TEXT NOT NULL,
    duration_ms INTEGER NOT NULL CHECK (duration_ms >= 0),
    sample_rate INTEGER NOT NULL DEFAULT 16000,
    mime_type TEXT NOT NULL DEFAULT 'audio/m4a',
    transcription_source TEXT NOT NULL DEFAULT 'offline_vosk'
        CHECK (transcription_source IN ('offline_vosk', 'manual_edit', 'online_consent')),
    recording_state TEXT NOT NULL DEFAULT 'completed'
        CHECK (recording_state IN ('recording', 'paused', 'interrupted', 'completed', 'deleted')),
    created_at TEXT NOT NULL,
    deleted_at TEXT,
    FOREIGN KEY (journal_entry_id) REFERENCES journal_entries(id) ON DELETE SET NULL
);
```

### 1.4 `cached_phrases`, `cached_therapists`, `cached_resources`, `sync_outbox`

```sql
CREATE TABLE IF NOT EXISTS cached_phrases (
    id TEXT PRIMARY KEY NOT NULL,
    kinyarwanda_text TEXT NOT NULL,
    english_translation TEXT NOT NULL,
    french_translation TEXT NOT NULL,
    emotional_category TEXT NOT NULL,
    supportive_response_rw TEXT NOT NULL,
    supportive_response_en TEXT NOT NULL,
    supportive_response_fr TEXT NOT NULL,
    content_version INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS cached_therapists (
    id TEXT PRIMARY KEY NOT NULL,
    full_name TEXT NOT NULL,
    qualification TEXT NOT NULL,
    facility_name TEXT NOT NULL,
    district TEXT NOT NULL,
    province TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    email TEXT,
    languages_csv TEXT NOT NULL,                       -- e.g. 'rw,en,fr'
    specialties_csv TEXT NOT NULL,
    is_verified INTEGER NOT NULL DEFAULT 1,
    verified_at TEXT NOT NULL,
    last_synced_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sync_outbox (
    id TEXT PRIMARY KEY NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    operation TEXT NOT NULL CHECK (operation IN ('upsert', 'delete')),
    version INTEGER NOT NULL,
    encrypted_payload_b64 TEXT NOT NULL,
    nonce_b64 TEXT NOT NULL,
    retry_count INTEGER NOT NULL DEFAULT 0,
    last_error TEXT,
    created_at TEXT NOT NULL
);
```

---

## 2. Backend PostgreSQL Schema (SQLAlchemy 2.0 + Alembic)

1. **`therapists`**:
   - `id` (UUID PK), `full_name` (VARCHAR 160, NOT NULL), `title_rw`, `title_en`, `title_fr`, `facility_name` (VARCHAR 200), `district` (VARCHAR 80, indexed), `province` (VARCHAR 80), `phone_contact` (VARCHAR 40, NOT NULL), `email_contact` (VARCHAR 160), `languages_spoken` (ARRAY/JSONB `["rw","en","fr"]`), `is_verified` (BOOLEAN, NOT NULL), `verified_at` (TIMESTAMPTZ, NOT NULL), `updated_at` (TIMESTAMPTZ, NOT NULL), `content_version` (INTEGER, NOT NULL).
2. **`phrases`**:
   - `id` (UUID PK), `phrase_code` (VARCHAR 64 UNIQUE), `kinyarwanda_text` (TEXT NOT NULL), `english_translation` (TEXT NOT NULL), `french_translation` (TEXT NOT NULL), `emotional_category` (VARCHAR 64 NOT NULL, indexed), `supportive_response_rw` (TEXT NOT NULL), `supportive_response_en` (TEXT NOT NULL), `supportive_response_fr` (TEXT NOT NULL), `is_active` (BOOLEAN DEFAULT TRUE), `content_version` (INTEGER NOT NULL), `updated_at` (TIMESTAMPTZ NOT NULL).
3. **`mental_health_resources`**:
   - `id` (UUID PK), `slug` (VARCHAR 100 UNIQUE), `category` (VARCHAR 64: `breathing`, `grounding`, `quote`, `education`, `emergency`), `title_rw`, `title_en`, `title_fr`, `summary_rw`, `summary_en`, `summary_fr`, `body_json` (JSONB), `is_published` (BOOLEAN), `content_version` (INTEGER), `updated_at` (TIMESTAMPTZ).
4. **`app_configurations`**:
   - `key` (VARCHAR 100 PK), `value_json` (JSONB NOT NULL), `content_version` (INTEGER NOT NULL), `updated_at` (TIMESTAMPTZ NOT NULL).
5. **`encrypted_sync_records`** (Zero-Knowledge Optional Backup):
   - `id` (UUID PK), `device_vault_id` (VARCHAR 128 NOT NULL, indexed), `client_entry_id` (UUID NOT NULL), `version_number` (INTEGER NOT NULL CHECK `version_number >= 1`), `is_deleted` (BOOLEAN NOT NULL DEFAULT FALSE), `ciphertext_b64` (TEXT NOT NULL), `nonce_b64` (VARCHAR 64 NOT NULL), `auth_tag_b64` (VARCHAR 64 NOT NULL), `client_updated_at` (TIMESTAMPTZ NOT NULL), `server_received_at` (TIMESTAMPTZ NOT NULL), UNIQUE(`device_vault_id`, `client_entry_id`).

---

## 3. REST API Contracts (`/api/v1`)

All endpoints return a consistent envelope, enforce strict Pydantic v2 validation, support `ETag` / `If-None-Match` for public collections, and return structured errors.

### Standard Response Envelope

```json
{
  "data": [...],
  "meta": {
    "total": 52,
    "limit": 50,
    "offset": 0,
    "content_version": 3,
    "last_updated_at": "2026-11-16T09:00:00Z"
  }
}
```

### Standard Error Envelope

```json
{
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "The requested therapist record could not be found.",
    "request_id": "req_9f8c7b6a"
  }
}
```

### Endpoints Summary

| Method & Path                         | Purpose                                                                           | Query Params / Headers                                                                  | Status Codes                                   |
| :------------------------------------ | :-------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------- | :--------------------------------------------- |
| `GET /api/v1/health/live`           | Liveness probe                                                                    | None                                                                                    | `200 OK`                                     |
| `GET /api/v1/health/ready`          | Readiness probe (verifies DB + Redis if configured)                               | None                                                                                    | `200 OK`, `503 Service Unavailable`        |
| `GET /api/v1/resources`             | Paginated public mental health resources                                          | `category`, `limit`, `offset`, `If-None-Match`                                  | `200 OK`, `304 Not Modified`, `422`      |
| `GET /api/v1/resources/{id}`        | Single mental health resource by UUID or slug                                     | `If-None-Match`                                                                       | `200 OK`, `304`, `404 Not Found`         |
| `GET /api/v1/therapists`            | Verified Rwanda mental health professionals                                       | `district`, `language`, `verified_only`, `limit`, `offset`, `If-None-Match` | `200 OK`, `304 Not Modified`, `422`      |
| `GET /api/v1/therapists/{id}`       | Single verified therapist details                                                 | `If-None-Match`                                                                       | `200 OK`, `304`, `404 Not Found`         |
| `GET /api/v1/phrases`               | Curated Kinyarwanda emotional phrase library (>=50 items)                         | `category`, `search`, `limit`, `offset`, `If-None-Match`                      | `200 OK`, `304 Not Modified`, `422`      |
| `GET /api/v1/configuration`         | Public app configuration (emergency hotline `114`, min versions, feature flags) | `If-None-Match`                                                                       | `200 OK`, `304 Not Modified`               |
| `POST /api/v1/synchronization/push` | Explicit opt-in E2EE journal backup push (idempotent + version-checked)           | Header: `X-Vault-Token`, `Idempotency-Key`                                          | `200 OK`, `401`, `409 Conflict`, `422` |
| `GET /api/v1/synchronization/pull`  | Explicit opt-in E2EE journal backup pull since version                            | Header: `X-Vault-Token`, `since_version`                                            | `200 OK`, `401 Unauthorized`               |
