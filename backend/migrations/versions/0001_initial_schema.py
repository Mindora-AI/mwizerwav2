"""Alembic Initial Migration: 0001_initial_schema."""

from __future__ import annotations

revision = "0001_initial_schema"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    from alembic import op
    import sqlalchemy as sa

    op.create_table(
        "therapists",
        sa.Column("id", sa.String(length=64), primary_key=True),
        sa.Column("full_name", sa.String(length=180), nullable=False),
        sa.Column("qualification", sa.String(length=200), nullable=False),
        sa.Column("facility_name", sa.String(length=200), nullable=False),
        sa.Column("district", sa.String(length=80), nullable=False),
        sa.Column("province", sa.String(length=80), nullable=False),
        sa.Column("phone_number", sa.String(length=40), nullable=False),
        sa.Column("email", sa.String(length=160), nullable=True),
        sa.Column("languages_spoken", sa.JSON(), nullable=False),
        sa.Column("specialties", sa.JSON(), nullable=False),
        sa.Column("is_verified", sa.Boolean(), nullable=False, server_default=sa.text("true")),
        sa.Column("verified_at", sa.String(length=40), nullable=False),
        sa.Column("content_version", sa.Integer(), nullable=False, server_default="1"),
        sa.Column("updated_at", sa.String(length=40), nullable=False),
        sa.CheckConstraint("content_version >= 1", name="ck_therapists_content_version_pos"),
    )
    op.create_index("ix_therapists_district_verified", "therapists", ["district", "is_verified"])

    op.create_table(
        "phrases",
        sa.Column("id", sa.String(length=64), primary_key=True),
        sa.Column("phrase_code", sa.String(length=64), nullable=False, unique=True),
        sa.Column("kinyarwanda_text", sa.Text(), nullable=False),
        sa.Column("english_translation", sa.Text(), nullable=False),
        sa.Column("french_translation", sa.Text(), nullable=False),
        sa.Column("emotional_category", sa.String(length=64), nullable=False),
        sa.Column("supportive_response_rw", sa.Text(), nullable=False),
        sa.Column("supportive_response_en", sa.Text(), nullable=False),
        sa.Column("supportive_response_fr", sa.Text(), nullable=False),
        sa.Column("content_version", sa.Integer(), nullable=False, server_default="1"),
        sa.Column("updated_at", sa.String(length=40), nullable=False),
        sa.CheckConstraint("content_version >= 1", name="ck_phrases_content_version_pos"),
    )
    op.create_index("ix_phrases_emotional_category", "phrases", ["emotional_category"])

    op.create_table(
        "mental_health_resources",
        sa.Column("id", sa.String(length=64), primary_key=True),
        sa.Column("slug", sa.String(length=100), nullable=False, unique=True),
        sa.Column("category", sa.String(length=64), nullable=False),
        sa.Column("title_rw", sa.String(length=240), nullable=False),
        sa.Column("title_en", sa.String(length=240), nullable=False),
        sa.Column("title_fr", sa.String(length=240), nullable=False),
        sa.Column("summary_rw", sa.Text(), nullable=False),
        sa.Column("summary_en", sa.Text(), nullable=False),
        sa.Column("summary_fr", sa.Text(), nullable=False),
        sa.Column("body_json", sa.JSON(), nullable=False),
        sa.Column("content_version", sa.Integer(), nullable=False, server_default="1"),
        sa.Column("updated_at", sa.String(length=40), nullable=False),
    )
    op.create_index("ix_resources_category", "mental_health_resources", ["category"])

    op.create_table(
        "encrypted_sync_records",
        sa.Column("id", sa.String(length=64), primary_key=True),
        sa.Column("device_vault_id", sa.String(length=128), nullable=False),
        sa.Column("client_entry_id", sa.String(length=64), nullable=False),
        sa.Column("version_number", sa.Integer(), nullable=False),
        sa.Column("is_deleted", sa.Boolean(), nullable=False, server_default=sa.text("false")),
        sa.Column("ciphertext_b64", sa.Text(), nullable=False),
        sa.Column("nonce_b64", sa.String(length=128), nullable=False),
        sa.Column("auth_tag_b64", sa.String(length=128), nullable=False),
        sa.Column("idempotency_key", sa.String(length=128), nullable=True),
        sa.Column("client_updated_at", sa.String(length=40), nullable=False),
        sa.Column("server_received_at", sa.String(length=40), nullable=False),
        sa.UniqueConstraint("device_vault_id", "client_entry_id", name="uq_sync_vault_entry"),
        sa.CheckConstraint("version_number >= 1", name="ck_sync_version_pos"),
    )
    op.create_index(
        "ix_sync_vault_version",
        "encrypted_sync_records",
        ["device_vault_id", "version_number"],
    )


def downgrade() -> None:
    from alembic import op

    op.drop_table("encrypted_sync_records")
    op.drop_table("mental_health_resources")
    op.drop_table("phrases")
    op.drop_table("therapists")
