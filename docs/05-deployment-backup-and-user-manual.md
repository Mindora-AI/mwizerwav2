# Mwizerwa AI — Deployment, Backup & Recovery, and User Manual (Phase 8 Deliverables)

## 1. Deployment & CI/CD Guide

### 1.1 Backend Deployment (Docker & PostgreSQL 16)
1. Provision environment secrets (never committed to source control):
   - `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`
   - `DATABASE_URL`
   - `REDIS_URL`
   - `ALLOWED_ORIGINS=https://mwizerwa.rw`
2. Build and launch stack:
   ```bash
   cd backend
   docker compose up --build -d
   ```
3. Run database migrations before traffic cutover:
   ```bash
   docker compose exec api alembic upgrade head
   ```
4. Verify health probes:
   - Liveness: `GET /api/v1/health/live` -> `200 OK`
   - Readiness: `GET /api/v1/health/ready` -> `200 OK`
5. **Rollback Strategy**:
   - Container rollback: redeploy previous immutable image tag and run `alembic downgrade -1` if schema migration rollback is required.

### 1.2 Mobile Android Release Build (APK / AAB)
1. Run strict checks and automated E2E verification before packaging:
   ```bash
   tsc --noEmit -p mobile/tsconfig.json
   node --experimental-strip-types mobile/tests/runMobileTests.ts
   ```
2. Build signed Android App Bundle (`.aab`) for Play Store or `.apk` for direct distribution in Rwanda:
   ```bash
   cd mobile
   eas build --platform android --profile production
   ```

---

## 2. Database Backup & Recovery Procedures

### 2.1 Backend PostgreSQL Backup & Restore
- **Automated Daily Encrypted Snapshot**:
  ```bash
  pg_dump -Fc --no-acl --no-owner "$DATABASE_URL" | gpg --symmetric --cipher-algo AES256 -o "mwizerwa_backup_$(date +%F).dump.gpg"
  ```
- **Point-in-Time Restore Verification**:
  ```bash
  gpg --decrypt mwizerwa_backup_YYYY-MM-DD.dump.gpg | pg_restore -d "$DATABASE_URL" --clean --if-exists
  ```

### 2.2 Mobile Local Data Ownership & Optional E2EE Recovery
- **Default Mode (Local-Only)**: All journal entries and audio recordings live exclusively inside the device's SQLCipher database and encrypted sandbox storage (`allowBackup="false"` prevents unencrypted Android cloud dumps).
- **Optional E2EE Backup**: Only when explicitly enabled by the user in Settings, entries are encrypted on-device with AES-256-GCM before upload (`POST /api/v1/synchronization/push`). The server never possesses the decryption key.

---

## 3. User Manual Summary (Kinyarwanda / English / Français)

1. **First Launch (No Account Needed)**: Choose Kinyarwanda, English, or French, review how local encryption works, optionally enable Fingerprint/Face Unlock, and enter the app without creating any online account.
2. **Writing or Recording a Journal Entry**:
   - Tap **Journal** to write or **Voice** to record offline.
   - Selecting a mood is optional.
   - Voice recordings are transcribed offline and can be edited before saving. You can delete the audio recording at any time while keeping the written text.
3. **Viewing Mood Insights & Exporting a Weekly PDF**:
   - Open **Insights** to view Daily, Weekly, Monthly, or Custom trends once at least 3 entries exist in the period.
   - Tap **Weekly PDF Summary**, explicitly select which excerpts you wish to include, preview the report, and share or save it using your phone's share sheet.
4. **Rwanda Mental Health Resources & Emergency 114**:
   - Browse 52 Kinyarwanda emotional phrases, practice 4-4-6 breathing or 5-4-3-2-1 grounding, or view 12 verified mental health professionals across Rwanda.
   - Tap **Help 114** at the top of any screen and confirm to open your phone dialer to Rwanda Biomedical Centre's toll-free **114** helpline.
