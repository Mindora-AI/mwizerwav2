"""
SQLAlchemy 2.0 Declarative ORM Models for PostgreSQL.
Defines strict constraints, indexes, and zero-knowledge encrypted sync records.
"""

from __future__ import annotations

try:
    from sqlalchemy import (
        JSON,
        Boolean,
        CheckConstraint,
        DateTime,
        Index,
        Integer,
        String,
        Text,
        UniqueConstraint,
        func,
    )
    from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

    class Base(DeclarativeBase):
        pass

    class TherapistModel(Base):
        __tablename__ = "therapists"
        __table_args__ = (
            CheckConstraint("content_version >= 1", name="ck_therapists_content_version_pos"),
            Index("ix_therapists_district_verified", "district", "is_verified"),
        )

        id: Mapped[str] = mapped_column(String(64), primary_key=True)
        full_name: Mapped[str] = mapped_column(String(180), nullable=False)
        qualification: Mapped[str] = mapped_column(String(200), nullable=False)
        facility_name: Mapped[str] = mapped_column(String(200), nullable=False)
        district: Mapped[str] = mapped_column(String(80), nullable=False, index=True)
        province: Mapped[str] = mapped_column(String(80), nullable=False)
        phone_number: Mapped[str] = mapped_column(String(40), nullable=False)
        email: Mapped[str | None] = mapped_column(String(160), nullable=True)
        languages_spoken: Mapped[list[str]] = mapped_column(JSON, nullable=False)
        specialties: Mapped[list[str]] = mapped_column(JSON, nullable=False)
        is_verified: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
        verified_at: Mapped[str] = mapped_column(String(40), nullable=False)
        content_version: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
        updated_at: Mapped[str] = mapped_column(
            String(40), nullable=False, server_default=func.now()
        )

    class PhraseModel(Base):
        __tablename__ = "phrases"
        __table_args__ = (
            UniqueConstraint("phrase_code", name="uq_phrases_phrase_code"),
            CheckConstraint("content_version >= 1", name="ck_phrases_content_version_pos"),
            Index("ix_phrases_emotional_category", "emotional_category"),
        )

        id: Mapped[str] = mapped_column(String(64), primary_key=True)
        phrase_code: Mapped[str] = mapped_column(String(64), nullable=False)
        kinyarwanda_text: Mapped[str] = mapped_column(Text, nullable=False)
        english_translation: Mapped[str] = mapped_column(Text, nullable=False)
        french_translation: Mapped[str] = mapped_column(Text, nullable=False)
        emotional_category: Mapped[str] = mapped_column(String(64), nullable=False)
        supportive_response_rw: Mapped[str] = mapped_column(Text, nullable=False)
        supportive_response_en: Mapped[str] = mapped_column(Text, nullable=False)
        supportive_response_fr: Mapped[str] = mapped_column(Text, nullable=False)
        content_version: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
        updated_at: Mapped[str] = mapped_column(String(40), nullable=False)

    class MentalHealthResourceModel(Base):
        __tablename__ = "mental_health_resources"
        __table_args__ = (
            UniqueConstraint("slug", name="uq_resources_slug"),
            CheckConstraint(
                "category IN ('breathing', 'grounding', 'quote', 'education', 'emergency')",
                name="ck_resources_category_valid",
            ),
            Index("ix_resources_category", "category"),
        )

        id: Mapped[str] = mapped_column(String(64), primary_key=True)
        slug: Mapped[str] = mapped_column(String(100), nullable=False)
        category: Mapped[str] = mapped_column(String(64), nullable=False)
        title_rw: Mapped[str] = mapped_column(String(240), nullable=False)
        title_en: Mapped[str] = mapped_column(String(240), nullable=False)
        title_fr: Mapped[str] = mapped_column(String(240), nullable=False)
        summary_rw: Mapped[str] = mapped_column(Text, nullable=False)
        summary_en: Mapped[str] = mapped_column(Text, nullable=False)
        summary_fr: Mapped[str] = mapped_column(Text, nullable=False)
        body_json: Mapped[dict] = mapped_column(JSON, nullable=False)
        content_version: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
        updated_at: Mapped[str] = mapped_column(String(40), nullable=False)

    class EncryptedSyncRecordModel(Base):
        __tablename__ = "encrypted_sync_records"
        __table_args__ = (
            UniqueConstraint(
                "device_vault_id",
                "client_entry_id",
                name="uq_sync_vault_entry",
            ),
            CheckConstraint("version_number >= 1", name="ck_sync_version_pos"),
            Index("ix_sync_vault_version", "device_vault_id", "version_number"),
        )

        id: Mapped[str] = mapped_column(String(64), primary_key=True)
        device_vault_id: Mapped[str] = mapped_column(String(128), nullable=False)
        client_entry_id: Mapped[str] = mapped_column(String(64), nullable=False)
        version_number: Mapped[int] = mapped_column(Integer, nullable=False)
        is_deleted: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
        ciphertext_b64: Mapped[str] = mapped_column(Text, nullable=False)
        nonce_b64: Mapped[str] = mapped_column(String(128), nullable=False)
        auth_tag_b64: Mapped[str] = mapped_column(String(128), nullable=False)
        idempotency_key: Mapped[str | None] = mapped_column(String(128), nullable=True)
        client_updated_at: Mapped[str] = mapped_column(String(40), nullable=False)
        server_received_at: Mapped[str] = mapped_column(String(40), nullable=False)

except ImportError:  # pragma: no cover - fallback when running in slim environment without SQLAlchemy wheel
    Base = object  # type: ignore[misc,assignment]
