# Mwizerwa AI — Security Threat Model & Complete User Journeys

## 1. Security Threat Model (STRIDE Analysis)

| Threat Category | Threat Scenario | Mitigation & Engineering Control |
| :--- | :--- | :--- |
| **Spoofing / Unauthorized Device Access** | Someone borrows or steals the user's unlocked/locked phone and tries to read private journals. | - OS-level Biometric Lock (`expo-local-authentication`) required on launch and after configurable inactivity timeout (default 2 minutes in background).<br>- Biometric unlock gates access to the encryption key in `SecureStore` (`WHEN_UNLOCKED_THIS_DEVICE_ONLY`), not just a visual overlay.<br>- Exponential backoff lockout after repeated failed attempts. |
| **Tampering / At-Rest Data Extraction** | Physical extraction of SQLite DB file or audio files via ADB backup or root access. | - `allowBackup="false"` on Android.<br>- SQLCipher 256-bit AES encryption for SQLite.<br>- Per-file AES-256-GCM encryption for recorded audio files.<br>- Temporary PDF exports written to app-private cache and deleted immediately after OS share sheet completion. |
| **Information Disclosure in Logs / Telemetry / Crash Reports** | Journal text, transcripts, or sentiment details leaked to console logs, HTTP logs, or OpenTelemetry spans. | - Strict log redaction filter in both mobile logger and FastAPI structlog/OpenTelemetry middleware.<br>- Never log request/response bodies containing journal or sync payloads.<br>- Zero third-party analytics SDKs tracking emotional behavior. |
| **Network Interception / Unconsented Upload** | Sensitive journal entries or audio uploaded silently or over insecure transport. | - Zero automatic cloud uploads of journals or audio.<br>- Online transcription fallback disabled by default; requires explicit per-action user consent.<br>- Optional backup uses client-side AES-256-GCM end-to-end encryption (server stores opaque ciphertext only).<br>- Strict TLS/HTTPS enforcement, CORS allowlist, security headers (`HSTS`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`). |
| **Denial of Service / Unreliable Connectivity** | Backend unreachable, 2G network drops mid-request, or API rate spike. | - Local-first execution: all journaling, voice recording, sentiment mock, mood charts, wellness tools, phrase library, and emergency 114 work 100% in airplane mode.<br>- Bounded timeouts (5s connect / 8s read), exponential backoff with jitter, rate limiting on FastAPI (`slowapi`/token bucket). |
| **Clinical Misinterpretation Harm** | User mistakes sentiment classification or Kinyarwanda phrase match for a medical diagnosis or crisis intervention. | - Prominent non-clinical disclaimers during onboarding, on mood insights, and on sentiment badges.<br>- Persistent 1-tap access to Rwanda Mental Health Helpline **114** with confirmation dialog and offline fallback guidance. |

---

## 2. Complete User Journeys Specification

### Journey A: First-Time User Onboarding
- **Flow**: `Launch -> Welcome -> Language Selection (Kinyarwanda / English / Français) -> Privacy & Local Storage Explanation -> Biometric Lock Setup (Optional Skip) -> Non-Clinical Wellness & Emergency 114 Disclaimer -> Home Dashboard`.
- **Validation & Security**: No cloud account creation, email, or phone number required. Preferences persisted locally. If device lacks biometric hardware, gracefully explains status and continues without error.
- **Offline Behavior**: 100% functional on first launch with zero internet connection.

### Journey B: Text Journaling
- **Flow**: `Home -> New Journal Entry -> Write Thoughts (auto-save draft every 3s) -> Optional User Mood Tag (never mandatory) -> Save Entry -> SQLCipher Transaction Commit -> Immediate UI Confirmation -> Async SentimentAnalyzer Port Execution -> Entry & Dashboard Updated`.
- **Error & Recovery**: If database is busy, retries with backoff and displays friendly localized message while keeping text intact in editor state. If `SentimentAnalyzer` fails, entry remains saved with `status: analysis_failed` and user can retry or ignore.

### Journey C: Voice Journaling
- **Flow**: `Home -> Voice Journal -> Microphone Permission Check -> Start Recording (live timer + waveform indicator + checkpoint persistence) -> Pause / Resume / Cancel -> Stop & Encrypt Audio -> Offline Transcription (Vosk adapter) -> User Reviews & Edits Transcript -> Confirm Save -> Local DB Commit + Async Sentiment Analysis -> Entry Detail View (with independent "Delete Audio Recording" button)`.
- **Edge Cases**:
  - Permission denied: Explains why microphone access is needed and offers deep-link to OS Settings or switching to Text Journal.
  - Recording interrupted (incoming call / backgrounding): Safely pauses and checkpoints the recording so user can resume or transcribe what was captured.
  - Independent audio deletion: Wipes the encrypted audio blob from disk and sets `recording_state = 'deleted'` while preserving the text journal entry.

### Journey D: Mood Insights & Analytics
- **Flow**: `Home -> Mood Insights -> Select Range (Daily / Weekly / Monthly / Custom Date Range) -> Query Local SQLCipher Repository -> Compute Aggregations -> Render Distribution & Trend Visualizations -> Tap Entry to Inspect`.
- **Integrity Rules**: When fewer than 3 entries exist in the selected range, displays a calm "Not enough entries yet for trend calculation" state rather than misleading percentages. Displays explicit non-clinical reminder banner.

### Journey E: Weekly PDF Report Export
- **Flow**: `Journal / Insights -> Weekly PDF Export -> Select 7-Day Window -> Preview Summary Metrics -> Explicitly Toggle Which Journal Excerpts to Include -> Add Optional Personal Reflection Notes -> Preview Rendered HTML/PDF -> Generate Local PDF -> Open Native OS Share Sheet -> Scrub Temporary File`.
- **Privacy Guarantee**: Excerpts are opt-in per entry (unchecked by default or explicitly chosen by user). Never emailed or transmitted to counselors automatically.

### Journey F: Emergency Support (114)
- **Flow**: `Persistent Header/Floating Emergency Action -> Emergency Support Modal/Screen -> Prominent Display of Rwanda Mental Health Helpline 114 (RBC) -> Tap "Call 114" -> Confirmation Dialog ("Call Rwanda Mental Health Helpline 114 now?") -> Native OS Dialer (tel:114)`.
- **Fallback**: If device cannot place cellular calls (e.g., tablet or no SIM), displays clear offline crisis steps, nearest district hospital guidance, and copyable number.
