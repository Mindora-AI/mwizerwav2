# Mwizerwa AI — System Architecture & Architecture Decision Records (ADRs)

## 1. Executive Summary & Workspace Inspection

- **Workspace Status**: Clean greenfield directory (`d:\2026-projects\mwizerwa\mwizerwav1`). No legacy code or conflicting configurations exist.
- **Core Product Principle**: *Technology should make emotional self-care more accessible without compromising human connection, personal privacy, or user safety.*
- **Non-Clinical Boundary**: Mwizerwa AI is an offline-first emotional journaling, mood pattern reflection, and Rwanda mental wellness resource companion. It is **not** an AI therapist, crisis counselor, or clinical diagnostic device.

---

## 2. Logical & Physical System Architecture

```text
                        MWIZERWA MOBILE APP (React Native / Expo Dev Build)
                                                |
                 +------------------------------+------------------------------+
                 |                                                             |
        LOCAL APPLICATION (PRIMARY)                                  REMOTE SERVICES (OPTIONAL)
                 |                                                             |
      +----------+----------+                                        HTTPS / REST API (/api/v1)
      |                     |                                                  |
Presentation Layer   Application Layer                                 FASTAPI BACKEND
(Expo Router,        (Use Cases, Zustand,                                      |
 Reanimated,          TanStack Query Offline)                        Application & Domain Layer
 Clash Display UI)          |                                        (Resources, Therapists,
      |                     |                                         Phrases, Config, E2EE Sync)
      +----------+----------+                                                  |
                 |                                                   Infrastructure Layer
           Domain Layer                                              (SQLAlchemy 2.0 Async,
   (Entities, Value Objects, Ports)                                   Alembic, Pydantic v2)
                 |                                                             |
         Local Repositories                                         +----------+----------+
                 |                                                  |                     |
    SQLCipher Encrypted SQLite                                 PostgreSQL 16           Redis 7
  +--------------+--------------+                           (Public Content &     (Rate Limiting &
  |              |              |                            Opaque E2EE Blobs)    ETag Cache)
Journals     Analytics    Cached Public Data
  |
Local Audio Encryption (AES-256-GCM)
  |
Local AI Adapter Port (SentimentAnalyzer)
  |
Deterministic Mock Adapter (v0.1.0-mock) -> [Future On-Device / Consent-Based Model]
```

### Data Ownership Matrix

| Domain Data | Primary Source of Truth | Storage Mechanism | Encryption at Rest | Network Policy |
| :--- | :--- | :--- | :--- | :--- |
| **Journal Entries (Text)** | Mobile Device | SQLCipher SQLite (`journals` table) | AES-256 via SQLCipher (Key in OS Keystore/Keychain) | Never uploaded unless explicit E2EE Backup opt-in |
| **Voice Recordings (Audio)** | Mobile Device | App Sandbox Private FS | Per-file AES-256-GCM encrypted `.enc` blobs | Never uploaded automatically; deletable independently |
| **Sentiment Classifications** | Mobile Device | SQLCipher SQLite (`sentiment_results`) | AES-256 via SQLCipher | Computed locally via replaceable `SentimentAnalyzer` port |
| **Mood Analytics & PDFs** | Mobile Device | Derived in-memory / SQL aggregations | Temporary PDF in private cache, wiped after OS share | Generated 100% locally |
| **Kinyarwanda Phrase Library** | Bundled Seed + Backend | Bundled JSON + SQLite cache | SQLCipher SQLite | Offline-first; delta/ETag updates via `GET /api/v1/phrases` |
| **Rwanda Therapist Directory** | Bundled Seed + Backend | Bundled JSON + SQLite cache | SQLCipher SQLite | Offline-first; ETag updates via `GET /api/v1/therapists` |
| **Emergency Support (114)** | Mobile Device | Hardcoded verified constant + configurable override | N/A | Zero network dependency; confirmation modal -> OS Dialer |

---

## 3. Architecture Decision Records (ADRs)

### ADR-001: Expo Development Build with `@op-engineering/op-sqlite` (SQLCipher) or `expo-sqlite` SQLCipher
- **Context**: Standard Expo Go does not support custom native SQLCipher encryption or offline Vosk native bindings cleanly, and the specification forbids compromising encryption for Expo Go convenience.
- **Decision**: Use **Expo Prebuild / Development Builds** (`expo-dev-client`) with SQLCipher-enabled SQLite (`expo-sqlite` configured with `enableSQLCipher: true` via `app.config.ts` build properties, plus an abstraction layer `IDatabaseEngine` that verifies `PRAGMA cipher_version` on startup) and `expo-secure-store` (`WHEN_UNLOCKED_THIS_DEVICE_ONLY`) for storing the 256-bit database master key.
- **Consequences**: Requires native build for full SQLCipher runtime, while allowing unit/integration tests to run deterministically via an injected SQLite test adapter in Jest.

### ADR-002: Per-File Audio Encryption & Crash-Safe Recording Lifecycle
- **Context**: Voice recordings contain sensitive emotional speech. Interrupted recordings (low battery, OS kill, incoming phone call) must not lose audio or leave unencrypted temporary files exposed.
- **Decision**:
  1. Record into an isolated app-private staging file while persisting a `recording_session` checkpoint record in SQLCipher every 2 seconds.
  2. On pause/stop or recovery upon app relaunch, encrypt the audio payload using an authenticated cipher (AES-256-GCM key derived from the SecureStore master secret) and atomically remove the plaintext staging file.
  3. Users can delete the audio blob at any time while keeping the transcribed text entry intact.

### ADR-003: Offline Speech Recognition Architecture (Vosk Native Adapter + Explicit Consent Fallback)
- **Context**: Users must be able to transcribe speech offline (preferring Vosk), with any online transcription strictly opt-in per user consent.
- **Decision**: Define a strict `SpeechTranscriberPort` interface in `src/services/audio/transcriber.ts`:
  - `VoskOfflineTranscriber`: Primary implementation bridging offline model files stored in device storage, supporting live/recorded PCM buffer transcription without internet.
  - `ManualReviewTranscriber` / `OptInCloudTranscriber`: If the offline model for a specific language pack is not yet downloaded or fails, the user can immediately type/edit the transcript alongside their saved audio or explicitly consent to a single-request transcription. Recording never fails if transcription fails.

### ADR-004: Replaceable AI Sentiment Port & Deterministic Mock Adapter
- **Context**: The production AI sentiment model is developed separately. Both the mobile app (for offline local inference) and backend (for standardized contract compatibility) must define a clean boundary.
- **Decision**:
  - Implement the exact Python protocol `SentimentAnalyzer.analyze(text: str, language: str) -> SentimentResult` in the backend and the matching TypeScript interface `ISentimentAnalyzer.analyze(text: string, language: SupportedLanguage): Promise<SentimentResult>` on mobile.
  - Ship `DeterministicMockSentimentAnalyzer` (`model_version: "mock-deterministic-v1"`), which uses transparent, deterministic multilingual lexicon token scoring across Kinyarwanda (`rw`), English (`en`), and French (`fr`), always tagging `status: "mock_completed"` and displaying a clear UI badge indicating that results are generated by the non-clinical preview analyzer.
  - Execute sentiment analysis asynchronously *after* the journal entry database transaction commits. If `analyze()` throws or times out, the journal entry remains safely persisted with `processing_status = "analysis_skipped"` or `"analysis_failed"`.

### ADR-005: Modular Monolith Backend with ETag Content Versioning & Zero-Knowledge Optional Sync
- **Context**: The backend must distribute public wellness resources, verified Rwandan therapists, and the Kinyarwanda phrase library efficiently over unreliable networks, and optionally store encrypted backups without reading private journals.
- **Decision**:
  - Build a FastAPI modular monolith (`app/modules/{resources,therapists,phrase_library,configuration,synchronization,health}`).
  - Every public collection endpoint computes a deterministic `ETag` based on the latest `content_version` and supports `If-None-Match` (`304 Not Modified`) so mobile clients on 2G/3G networks in Rwanda consume near-zero bandwidth when content hasn't changed.
  - The `/api/v1/synchronization` module accepts only client-side encrypted ciphertext envelopes (`ciphertext_b64`, `nonce_b64`, `schema_version`, `client_entry_id`, `version_number`, `updated_at_client`) and enforces optimistic concurrency control (`version_number` check) so newer local entries are never silently overwritten.
