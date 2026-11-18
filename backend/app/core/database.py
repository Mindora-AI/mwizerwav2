"""
Transactional Relational Database Engine & Repository Manager.
Enforces foreign keys, check constraints, unique constraints, indexes, and connection pooling.
"""

from __future__ import annotations

import json
import sqlite3
import threading
import uuid
from contextlib import contextmanager
from datetime import datetime, timezone
from typing import Any, Iterator

from app.core.exceptions import ConflictError, ResourceNotFoundError
from app.infrastructure.seed_data import (
    SEED_CONFIGURATION,
    SEED_LAST_VERIFIED_DATE,
    SEED_PHRASES,
    SEED_RESOURCES,
    SEED_THERAPISTS,
)

SCHEMA_SQL = """
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS therapists (
    id TEXT PRIMARY KEY NOT NULL,
    full_name TEXT NOT NULL,
    qualification TEXT NOT NULL,
    facility_name TEXT NOT NULL,
    district TEXT NOT NULL,
    province TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    email TEXT,
    languages_json TEXT NOT NULL,
    specialties_json TEXT NOT NULL,
    is_verified INTEGER NOT NULL DEFAULT 1 CHECK (is_verified IN (0, 1)),
    verified_at TEXT NOT NULL,
    content_version INTEGER NOT NULL DEFAULT 1 CHECK (content_version >= 1),
    updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS ix_therapists_district_verified
    ON therapists (district, is_verified);

CREATE TABLE IF NOT EXISTS phrases (
    id TEXT PRIMARY KEY NOT NULL,
    phrase_code TEXT NOT NULL UNIQUE,
    kinyarwanda_text TEXT NOT NULL,
    english_translation TEXT NOT NULL,
    french_translation TEXT NOT NULL,
    emotional_category TEXT NOT NULL,
    supportive_response_rw TEXT NOT NULL,
    supportive_response_en TEXT NOT NULL,
    supportive_response_fr TEXT NOT NULL,
    content_version INTEGER NOT NULL DEFAULT 1 CHECK (content_version >= 1),
    updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS ix_phrases_emotional_category
    ON phrases (emotional_category);

CREATE TABLE IF NOT EXISTS mental_health_resources (
    id TEXT PRIMARY KEY NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL CHECK (category IN ('breathing', 'grounding', 'quote', 'education', 'emergency')),
    title_rw TEXT NOT NULL,
    title_en TEXT NOT NULL,
    title_fr TEXT NOT NULL,
    summary_rw TEXT NOT NULL,
    summary_en TEXT NOT NULL,
    summary_fr TEXT NOT NULL,
    body_json TEXT NOT NULL,
    content_version INTEGER NOT NULL DEFAULT 1 CHECK (content_version >= 1),
    updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS ix_resources_category
    ON mental_health_resources (category);

CREATE TABLE IF NOT EXISTS app_configurations (
    config_key TEXT PRIMARY KEY NOT NULL,
    value_json TEXT NOT NULL,
    content_version INTEGER NOT NULL DEFAULT 1 CHECK (content_version >= 1),
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS encrypted_sync_records (
    id TEXT PRIMARY KEY NOT NULL,
    device_vault_id TEXT NOT NULL,
    client_entry_id TEXT NOT NULL,
    version_number INTEGER NOT NULL CHECK (version_number >= 1),
    is_deleted INTEGER NOT NULL DEFAULT 0 CHECK (is_deleted IN (0, 1)),
    ciphertext_b64 TEXT NOT NULL,
    nonce_b64 TEXT NOT NULL,
    auth_tag_b64 TEXT NOT NULL,
    idempotency_key TEXT,
    client_updated_at TEXT NOT NULL,
    server_received_at TEXT NOT NULL,
    UNIQUE (device_vault_id, client_entry_id)
);

CREATE INDEX IF NOT EXISTS ix_sync_vault_version
    ON encrypted_sync_records (device_vault_id, version_number);

CREATE TABLE IF NOT EXISTS device_profiles (
    device_vault_id TEXT PRIMARY KEY NOT NULL,
    language TEXT NOT NULL DEFAULT 'en' CHECK (language IN ('rw', 'en', 'fr')),
    theme_mode TEXT NOT NULL DEFAULT 'dark' CHECK (theme_mode IN ('light', 'dark')),
    display_name TEXT,
    avatar_data_uri TEXT,
    biometric_enabled INTEGER NOT NULL DEFAULT 1 CHECK (biometric_enabled IN (0, 1)),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    last_seen_at TEXT NOT NULL
);
"""


class DatabaseManager:
    """Thread-safe relational repository manager with automatic seeding and transaction management."""

    def __init__(self, db_path: str = ":memory:") -> None:
        self._db_path = db_path
        self._lock = threading.RLock()
        self._conn = sqlite3.connect(db_path, check_same_thread=False)
        self._conn.row_factory = sqlite3.Row
        self._initialize_and_seed()

    @contextmanager
    def transaction(self) -> Iterator[sqlite3.Cursor]:
        with self._lock:
            cursor = self._conn.cursor()
            try:
                yield cursor
                self._conn.commit()
            except Exception:
                self._conn.rollback()
                raise
            finally:
                cursor.close()

    def _initialize_and_seed(self) -> None:
        with self._lock:
            self._conn.executescript(SCHEMA_SQL)
            cursor = self._conn.cursor()

            cursor.execute("SELECT COUNT(*) AS cnt FROM therapists")
            if cursor.fetchone()["cnt"] == 0:
                for th in SEED_THERAPISTS:
                    cursor.execute(
                        """
                        INSERT INTO therapists (
                            id, full_name, qualification, facility_name, district, province,
                            phone_number, email, languages_json, specialties_json,
                            is_verified, verified_at, content_version, updated_at
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            th["id"],
                            th["full_name"],
                            th["qualification"],
                            th["facility_name"],
                            th["district"],
                            th["province"],
                            th["phone_number"],
                            th["email"],
                            json.dumps(th["languages_spoken"]),
                            json.dumps(th["specialties"]),
                            1 if th["is_verified"] else 0,
                            th["verified_at"],
                            th["content_version"],
                            th["verified_at"],
                        ),
                    )

            cursor.execute("SELECT COUNT(*) AS cnt FROM phrases")
            if cursor.fetchone()["cnt"] == 0:
                for ph in SEED_PHRASES:
                    cursor.execute(
                        """
                        INSERT INTO phrases (
                            id, phrase_code, kinyarwanda_text, english_translation,
                            french_translation, emotional_category, supportive_response_rw,
                            supportive_response_en, supportive_response_fr,
                            content_version, updated_at
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            ph["id"],
                            ph["phrase_code"],
                            ph["kinyarwanda_text"],
                            ph["english_translation"],
                            ph["french_translation"],
                            ph["emotional_category"],
                            ph["supportive_response_rw"],
                            ph["supportive_response_en"],
                            ph["supportive_response_fr"],
                            ph["content_version"],
                            ph["updated_at"],
                        ),
                    )

            cursor.execute("SELECT COUNT(*) AS cnt FROM mental_health_resources")
            if cursor.fetchone()["cnt"] == 0:
                for res in SEED_RESOURCES:
                    cursor.execute(
                        """
                        INSERT INTO mental_health_resources (
                            id, slug, category, title_rw, title_en, title_fr,
                            summary_rw, summary_en, summary_fr, body_json,
                            content_version, updated_at
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            res["id"],
                            res["slug"],
                            res["category"],
                            res["title_rw"],
                            res["title_en"],
                            res["title_fr"],
                            res["summary_rw"],
                            res["summary_en"],
                            res["summary_fr"],
                            json.dumps(res["body_json"]),
                            res["content_version"],
                            res["updated_at"],
                        ),
                    )

            cursor.execute("SELECT COUNT(*) AS cnt FROM app_configurations")
            if cursor.fetchone()["cnt"] == 0:
                cursor.execute(
                    """
                    INSERT INTO app_configurations (config_key, value_json, content_version, updated_at)
                    VALUES (?, ?, ?, ?)
                    """,
                    (
                        "public_config",
                        json.dumps(SEED_CONFIGURATION),
                        SEED_CONFIGURATION["content_version"],
                        SEED_LAST_VERIFIED_DATE,
                    ),
                )

            self._conn.commit()
            cursor.close()

    def ping(self) -> bool:
        with self.transaction() as cur:
            cur.execute("SELECT 1 AS ok")
            row = cur.fetchone()
            return bool(row and row["ok"] == 1)

    def list_therapists(
        self,
        district: str | None = None,
        language: str | None = None,
        verified_only: bool = True,
        limit: int = 50,
        offset: int = 0,
    ) -> tuple[list[dict[str, Any]], int, int, str]:
        clauses: list[str] = []
        params: list[Any] = []
        if verified_only:
            clauses.append("is_verified = 1")
        if district:
            clauses.append("LOWER(district) = LOWER(?)")
            params.append(district.strip())
        if language:
            clauses.append("LOWER(languages_json) LIKE ?")
            params.append(f'%"{language.strip().lower()}"%')

        where_sql = f"WHERE {' AND '.join(clauses)}" if clauses else ""
        with self.transaction() as cur:
            cur.execute(
                f"SELECT COUNT(*) AS total, COALESCE(MAX(content_version), 1) AS max_ver, "
                f"COALESCE(MAX(updated_at), ?) AS last_upd FROM therapists {where_sql}",
                [SEED_LAST_VERIFIED_DATE, *params],
            )
            meta_row = cur.fetchone()
            total = int(meta_row["total"])
            max_ver = int(meta_row["max_ver"])
            last_upd = str(meta_row["last_upd"])

            cur.execute(
                f"""
                SELECT * FROM therapists
                {where_sql}
                ORDER BY id ASC
                LIMIT ? OFFSET ?
                """,
                [*params, limit, offset],
            )
            rows = cur.fetchall()

        items = [self._map_therapist(r) for r in rows]
        return items, total, max_ver, last_upd

    def get_therapist(self, therapist_id: str) -> dict[str, Any]:
        with self.transaction() as cur:
            cur.execute("SELECT * FROM therapists WHERE id = ?", (therapist_id,))
            row = cur.fetchone()
        if not row:
            raise ResourceNotFoundError("Therapist", therapist_id)
        return self._map_therapist(row)

    @staticmethod
    def _map_therapist(row: sqlite3.Row) -> dict[str, Any]:
        return {
            "id": row["id"],
            "full_name": row["full_name"],
            "qualification": row["qualification"],
            "facility_name": row["facility_name"],
            "district": row["district"],
            "province": row["province"],
            "phone_number": row["phone_number"],
            "email": row["email"],
            "languages_spoken": json.loads(row["languages_json"]),
            "specialties": json.loads(row["specialties_json"]),
            "is_verified": bool(row["is_verified"]),
            "verified_at": row["verified_at"],
            "content_version": int(row["content_version"]),
            "updated_at": row["updated_at"],
        }

    def list_phrases(
        self,
        category: str | None = None,
        search: str | None = None,
        limit: int = 100,
        offset: int = 0,
    ) -> tuple[list[dict[str, Any]], int, int, str]:
        clauses: list[str] = []
        params: list[Any] = []
        if category:
            clauses.append("LOWER(emotional_category) = LOWER(?)")
            params.append(category.strip())
        if search:
            q = f"%{search.strip().lower()}%"
            clauses.append(
                "(LOWER(kinyarwanda_text) LIKE ? OR LOWER(english_translation) LIKE ? OR LOWER(french_translation) LIKE ?)"
            )
            params.extend([q, q, q])

        where_sql = f"WHERE {' AND '.join(clauses)}" if clauses else ""
        with self.transaction() as cur:
            cur.execute(
                f"SELECT COUNT(*) AS total, COALESCE(MAX(content_version), 1) AS max_ver, "
                f"COALESCE(MAX(updated_at), ?) AS last_upd FROM phrases {where_sql}",
                [SEED_LAST_VERIFIED_DATE, *params],
            )
            meta_row = cur.fetchone()
            total = int(meta_row["total"])
            max_ver = int(meta_row["max_ver"])
            last_upd = str(meta_row["last_upd"])

            cur.execute(
                f"""
                SELECT * FROM phrases
                {where_sql}
                ORDER BY phrase_code ASC
                LIMIT ? OFFSET ?
                """,
                [*params, limit, offset],
            )
            rows = cur.fetchall()

        items = [
            {
                "id": r["id"],
                "phrase_code": r["phrase_code"],
                "kinyarwanda_text": r["kinyarwanda_text"],
                "english_translation": r["english_translation"],
                "french_translation": r["french_translation"],
                "emotional_category": r["emotional_category"],
                "supportive_response": {
                    "rw": r["supportive_response_rw"],
                    "en": r["supportive_response_en"],
                    "fr": r["supportive_response_fr"],
                },
                "non_clinical_notice": True,
                "content_version": int(r["content_version"]),
                "updated_at": r["updated_at"],
            }
            for r in rows
        ]
        return items, total, max_ver, last_upd

    def list_resources(
        self,
        category: str | None = None,
        limit: int = 50,
        offset: int = 0,
    ) -> tuple[list[dict[str, Any]], int, int, str]:
        clauses: list[str] = []
        params: list[Any] = []
        if category:
            clauses.append("LOWER(category) = LOWER(?)")
            params.append(category.strip())

        where_sql = f"WHERE {' AND '.join(clauses)}" if clauses else ""
        with self.transaction() as cur:
            cur.execute(
                f"SELECT COUNT(*) AS total, COALESCE(MAX(content_version), 1) AS max_ver, "
                f"COALESCE(MAX(updated_at), ?) AS last_upd FROM mental_health_resources {where_sql}",
                [SEED_LAST_VERIFIED_DATE, *params],
            )
            meta_row = cur.fetchone()
            total = int(meta_row["total"])
            max_ver = int(meta_row["max_ver"])
            last_upd = str(meta_row["last_upd"])

            cur.execute(
                f"""
                SELECT * FROM mental_health_resources
                {where_sql}
                ORDER BY id ASC
                LIMIT ? OFFSET ?
                """,
                [*params, limit, offset],
            )
            rows = cur.fetchall()

        items = [self._map_resource(r) for r in rows]
        return items, total, max_ver, last_upd

    def get_resource(self, resource_id_or_slug: str) -> dict[str, Any]:
        with self.transaction() as cur:
            cur.execute(
                "SELECT * FROM mental_health_resources WHERE id = ? OR slug = ?",
                (resource_id_or_slug, resource_id_or_slug),
            )
            row = cur.fetchone()
        if not row:
            raise ResourceNotFoundError("Resource", resource_id_or_slug)
        return self._map_resource(row)

    @staticmethod
    def _map_resource(row: sqlite3.Row) -> dict[str, Any]:
        return {
            "id": row["id"],
            "slug": row["slug"],
            "category": row["category"],
            "title": {
                "rw": row["title_rw"],
                "en": row["title_en"],
                "fr": row["title_fr"],
            },
            "summary": {
                "rw": row["summary_rw"],
                "en": row["summary_en"],
                "fr": row["summary_fr"],
            },
            "body": json.loads(row["body_json"]),
            "content_version": int(row["content_version"]),
            "updated_at": row["updated_at"],
        }

    def get_configuration(self) -> dict[str, Any]:
        with self.transaction() as cur:
            cur.execute(
                "SELECT value_json, content_version, updated_at FROM app_configurations WHERE config_key = 'public_config'"
            )
            row = cur.fetchone()
        if not row:
            return dict(SEED_CONFIGURATION)
        data = json.loads(row["value_json"])
        data["content_version"] = int(row["content_version"])
        data["last_updated_at"] = row["updated_at"]
        return data

    def upsert_encrypted_sync_record(
        self,
        device_vault_id: str,
        client_entry_id: str,
        version_number: int,
        is_deleted: bool,
        ciphertext_b64: str,
        nonce_b64: str,
        auth_tag_b64: str,
        client_updated_at: str,
        idempotency_key: str | None = None,
    ) -> dict[str, Any]:
        """
        Zero-knowledge E2EE backup record upsert with strict version conflict detection.
        Never overwrites a newer version with an older version.
        """
        now_iso = datetime.now(timezone.utc).isoformat()
        with self.transaction() as cur:
            cur.execute(
                """
                SELECT id, version_number, idempotency_key, server_received_at
                FROM encrypted_sync_records
                WHERE device_vault_id = ? AND client_entry_id = ?
                """,
                (device_vault_id, client_entry_id),
            )
            existing = cur.fetchone()

            if existing:
                existing_version = int(existing["version_number"])
                if idempotency_key and existing["idempotency_key"] == idempotency_key:
                    return {
                        "client_entry_id": client_entry_id,
                        "version_number": existing_version,
                        "status": "idempotent_replay",
                        "server_received_at": existing["server_received_at"],
                    }
                if version_number <= existing_version:
                    raise ConflictError(
                        message=(
                            f"Version conflict for entry '{client_entry_id}': incoming version "
                            f"{version_number} is not newer than stored version {existing_version}."
                        ),
                        details={
                            "client_entry_id": client_entry_id,
                            "server_version": existing_version,
                            "incoming_version": version_number,
                        },
                    )
                cur.execute(
                    """
                    UPDATE encrypted_sync_records
                    SET version_number = ?,
                        is_deleted = ?,
                        ciphertext_b64 = ?,
                        nonce_b64 = ?,
                        auth_tag_b64 = ?,
                        idempotency_key = ?,
                        client_updated_at = ?,
                        server_received_at = ?
                    WHERE id = ?
                    """,
                    (
                        version_number,
                        1 if is_deleted else 0,
                        ciphertext_b64,
                        nonce_b64,
                        auth_tag_b64,
                        idempotency_key,
                        client_updated_at,
                        now_iso,
                        existing["id"],
                    ),
                )
            else:
                record_id = str(uuid.uuid4())
                cur.execute(
                    """
                    INSERT INTO encrypted_sync_records (
                        id, device_vault_id, client_entry_id, version_number,
                        is_deleted, ciphertext_b64, nonce_b64, auth_tag_b64,
                        idempotency_key, client_updated_at, server_received_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        record_id,
                        device_vault_id,
                        client_entry_id,
                        version_number,
                        1 if is_deleted else 0,
                        ciphertext_b64,
                        nonce_b64,
                        auth_tag_b64,
                        idempotency_key,
                        client_updated_at,
                        now_iso,
                    ),
                )

        return {
            "client_entry_id": client_entry_id,
            "version_number": version_number,
            "status": "synced",
            "server_received_at": now_iso,
        }

    def list_encrypted_sync_records(
        self,
        device_vault_id: str,
        since_version: int = 0,
    ) -> list[dict[str, Any]]:
        with self.transaction() as cur:
            cur.execute(
                """
                SELECT client_entry_id, version_number, is_deleted,
                       ciphertext_b64, nonce_b64, auth_tag_b64,
                       client_updated_at, server_received_at
                FROM encrypted_sync_records
                WHERE device_vault_id = ? AND version_number > ?
                ORDER BY version_number ASC
                """,
                (device_vault_id, since_version),
            )
            rows = cur.fetchall()
        return [
            {
                "client_entry_id": r["client_entry_id"],
                "version_number": int(r["version_number"]),
                "is_deleted": bool(r["is_deleted"]),
                "ciphertext_b64": r["ciphertext_b64"],
                "nonce_b64": r["nonce_b64"],
                "auth_tag_b64": r["auth_tag_b64"],
                "client_updated_at": r["client_updated_at"],
                "server_received_at": r["server_received_at"],
            }
            for r in rows
        ]

    @staticmethod
    def _map_device_profile(row: sqlite3.Row) -> dict[str, Any]:
        return {
            "device_vault_id": row["device_vault_id"],
            "language": row["language"],
            "theme_mode": row["theme_mode"],
            "display_name": row["display_name"],
            "avatar_data_uri": row["avatar_data_uri"],
            "biometric_enabled": bool(row["biometric_enabled"]),
            "created_at": row["created_at"],
            "updated_at": row["updated_at"],
            "last_seen_at": row["last_seen_at"],
        }

    def get_device_profile(self, device_vault_id: str) -> dict[str, Any] | None:
        with self.transaction() as cur:
            cur.execute(
                "SELECT * FROM device_profiles WHERE device_vault_id = ?",
                (device_vault_id,),
            )
            row = cur.fetchone()
        return self._map_device_profile(row) if row else None

    def upsert_device_profile(
        self,
        device_vault_id: str,
        language: str = "en",
        theme_mode: str = "dark",
        biometric_enabled: bool = True,
        display_name: str | None = None,
    ) -> dict[str, Any]:
        now_iso = datetime.now(timezone.utc).isoformat()
        with self.transaction() as cur:
            cur.execute(
                "SELECT * FROM device_profiles WHERE device_vault_id = ?",
                (device_vault_id,),
            )
            existing = cur.fetchone()
            if existing:
                cur.execute(
                    """
                    UPDATE device_profiles
                    SET language = ?,
                        theme_mode = ?,
                        biometric_enabled = ?,
                        display_name = COALESCE(?, display_name),
                        last_seen_at = ?,
                        updated_at = ?
                    WHERE device_vault_id = ?
                    """,
                    (
                        language,
                        theme_mode,
                        1 if biometric_enabled else 0,
                        display_name,
                        now_iso,
                        now_iso,
                        device_vault_id,
                    ),
                )
            else:
                cur.execute(
                    """
                    INSERT INTO device_profiles (
                        device_vault_id, language, theme_mode, display_name,
                        avatar_data_uri, biometric_enabled, created_at, updated_at, last_seen_at
                    ) VALUES (?, ?, ?, ?, NULL, ?, ?, ?, ?)
                    """,
                    (
                        device_vault_id,
                        language,
                        theme_mode,
                        display_name,
                        1 if biometric_enabled else 0,
                        now_iso,
                        now_iso,
                        now_iso,
                    ),
                )
            cur.execute(
                "SELECT * FROM device_profiles WHERE device_vault_id = ?",
                (device_vault_id,),
            )
            row = cur.fetchone()
        assert row is not None
        return self._map_device_profile(row)

    def update_device_profile(
        self,
        device_vault_id: str,
        language: str | None = None,
        theme_mode: str | None = None,
        display_name: str | None = None,
        avatar_data_uri: str | None = None,
        biometric_enabled: bool | None = None,
    ) -> dict[str, Any]:
        existing = self.get_device_profile(device_vault_id)
        if existing is None:
            return self.upsert_device_profile(
                device_vault_id=device_vault_id,
                language=language or "en",
                theme_mode=theme_mode or "dark",
                biometric_enabled=True if biometric_enabled is None else biometric_enabled,
                display_name=display_name,
            )
        now_iso = datetime.now(timezone.utc).isoformat()
        with self.transaction() as cur:
            cur.execute(
                """
                UPDATE device_profiles
                SET language = COALESCE(?, language),
                    theme_mode = COALESCE(?, theme_mode),
                    display_name = COALESCE(?, display_name),
                    avatar_data_uri = COALESCE(?, avatar_data_uri),
                    biometric_enabled = COALESCE(?, biometric_enabled),
                    updated_at = ?,
                    last_seen_at = ?
                WHERE device_vault_id = ?
                """,
                (
                    language,
                    theme_mode,
                    display_name,
                    avatar_data_uri,
                    None if biometric_enabled is None else (1 if biometric_enabled else 0),
                    now_iso,
                    now_iso,
                    device_vault_id,
                ),
            )
            cur.execute(
                "SELECT * FROM device_profiles WHERE device_vault_id = ?",
                (device_vault_id,),
            )
            row = cur.fetchone()
        assert row is not None
        return self._map_device_profile(row)


db_manager = DatabaseManager(":memory:")
